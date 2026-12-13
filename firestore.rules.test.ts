/**
 * Firestore Security Rules Verification Suite (Phase 0 — Dirty Dozen)
 * Run with @firebase/rules-unit-testing against Firestore Emulator.
 */
import { assertFails, assertSucceeds, initializeTestEnvironment, RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, serverTimestamp } from "firebase/firestore";
import fs from "fs";

let testEnv: RulesTestEnvironment;

export async function runDirtyDozenSecurityAudit() {
  testEnv = await initializeTestEnvironment({
    projectId: "apwth-security-audit",
    firestore: {
      rules: fs.readFileSync("firestore.rules", "utf8"),
    },
  });

  const publicCtx = testEnv.unauthenticatedContext().firestore();
  const userACtx = testEnv.authenticatedContext("userA", { email: "usera@example.com", email_verified: true }).firestore();
  const spoofedAdminCtx = testEnv.authenticatedContext("spoof", {
    email: "tamispencer@apwth.org",
    email_verified: false,
    role: "superAdmin",
  }).firestore();
  const execDirectorCtx = testEnv.authenticatedContext("execDir", {
    email: "tamispencer@apwth.org",
    email_verified: true,
  }).firestore();

  // 1. ID Poisoning (>128 chars) -> PERMISSION_DENIED
  await assertFails(
    setDoc(doc(publicCtx, "community_inquiries", "a".repeat(200)), {
      category: "childcare",
      programName: "Test",
      applicantName: "Alex",
      contactEmail: "alex@example.com",
      contactPhone: "555-0100",
      childAge: "16",
      subsidyNeeded: false,
      specialRequests: "Help",
      status: "pending",
      submittedAt: serverTimestamp(),
      userId: "public-inquiry",
    })
  );

  // 2. Shadow Field Injection -> PERMISSION_DENIED
  await assertFails(
    setDoc(doc(publicCtx, "community_inquiries", "inq_shadow"), {
      category: "childcare",
      programName: "Test",
      applicantName: "Alex",
      contactEmail: "alex@example.com",
      contactPhone: "555-0100",
      childAge: "16",
      subsidyNeeded: false,
      specialRequests: "Help",
      status: "pending",
      submittedAt: serverTimestamp(),
      userId: "public-inquiry",
      isAdminApproved: true,
    })
  );

  // 3. Status Shortcutting -> PERMISSION_DENIED
  await assertFails(
    setDoc(doc(publicCtx, "public_intakes", "int_status"), {
      intakeRefId: "HHS-LNX-1001",
      applicantName: "Jordan",
      preferredNickname: "J",
      age: "16",
      contactPhone: "555-0199",
      hubSite: "Online Meeting",
      isPregnantOrTeenMom: false,
      housingStatus: "stable",
      emergencyRequested: false,
      notes: "Test",
      status: "approved",
      submittedAt: serverTimestamp(),
      userId: "public-kiosk",
    })
  );

  // 4. Client Timestamp Spoofing -> PERMISSION_DENIED
  await assertFails(
    setDoc(doc(publicCtx, "community_inquiries", "inq_time"), {
      category: "childcare",
      programName: "Test",
      applicantName: "Alex",
      contactEmail: "alex@example.com",
      contactPhone: "555-0100",
      childAge: "16",
      subsidyNeeded: false,
      specialRequests: "Help",
      status: "pending",
      submittedAt: "2020-01-01T00:00:00Z",
      userId: "public-inquiry",
    })
  );

  // 5 & 6. Unverified Email & Claim Spoofing -> PERMISSION_DENIED
  await assertFails(getDocs(collection(spoofedAdminCtx, "community_inquiries")));
  await assertFails(getDocs(collection(spoofedAdminCtx, "public_intakes")));

  // 7. Unauthorized Inquiry Scraping -> PERMISSION_DENIED
  await assertFails(getDocs(collection(userACtx, "community_inquiries")));

  // 8 & 9. Cross-tenant hijack & ownerId transfer -> PERMISSION_DENIED
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), "music_creations", "songB"), {
      userId: "userB",
      title: "Track",
      genre: "Hip-Hop",
      tempo: 90,
      lyrics: "Verse",
      themeFruit: "Peace",
      chordProgression: "Am",
      productionTips: "Tips",
      createdAt: serverTimestamp(),
    });
  });
  await assertFails(getDoc(doc(userACtx, "music_creations", "songB")));
  await assertFails(updateDoc(doc(userACtx, "music_creations", "songB"), { userId: "userA" }));

  // 10. Oversized Payload -> PERMISSION_DENIED
  await assertFails(
    setDoc(doc(userACtx, "transcriptions", "tx_big"), {
      userId: "userA",
      title: "Big",
      transcriptText: "z".repeat(12000),
      keyTakeaways: ["a"],
      characterTheme: "Peace",
      durationSeconds: 10,
      createdAt: serverTimestamp(),
    })
  );

  // 11. Non-Admin Workspace Pin Tampering -> PERMISSION_DENIED
  await assertFails(
    setDoc(doc(userACtx, "pinned_docs", "doc1"), {
      title: "Private Doc",
      docId: "doc1",
      timestamp: serverTimestamp(),
    })
  );

  // 12. Audit Log Erasure -> PERMISSION_DENIED
  await assertFails(deleteDoc(doc(execDirectorCtx, "security_logs", "log1")));

  // Positive control: Verified Executive Director can read inquiries & public can view leaderboard
  await assertSucceeds(getDocs(collection(execDirectorCtx, "community_inquiries")));
  await assertSucceeds(getDoc(doc(publicCtx, "test", "connection")));

  await testEnv.cleanup();
}
