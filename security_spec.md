# APWTH Youth Sanctuary — Firestore Security Specification (Phase 0)

## 1. Core Data Invariants
1. **Strict Executive Director Privilege (`tamispencer@apwth.org`)**: Only a verified Firebase user whose token satisfies `request.auth.token.email_verified == true && request.auth.token.email.lower() == 'tamispencer@apwth.org'` holds `isSuperAdmin()` access to participant PII (`community_inquiries`, `public_intakes`), staff Workspace quick pins (`pinned_docs`, `pinned_presentations`), and audit/security ledgers. Client custom claims (`request.auth.token.role`) are NEVER trusted.
2. **Public Intake Write-Only Isolation**: Public visitors may create sanitized, schema-validated records in `community_inquiries` and `public_intakes` with `status == 'pending'` and server-assigned timestamps (`request.time`), but can NEVER read, list, update, or delete any submitted intakes.
3. **Owner-Only User Artifacts**: `users`, `reflections`, `court_progress`, `music_creations`, `transcriptions`, and `chat_sessions` are strictly isolated to verified owners (`request.auth.uid == userId` / `resource.data.userId`) and `isSuperAdmin()`, with full field-whitelisting (`hasAll`/`hasOnly`), length caps, and immutable owner/createdAt enforcement.
4. **PII-Free Leaderboard**: `token_leaderboard` contains no email, phone, or address fields; writes require verified UID ownership (`request.auth.uid == entryId`) and strict integer bounds (`0 <= tokenBalance <= 1000000`) plus `updatedAt == request.time`.
5. **Path Hardening & Global Default Deny**: First rule in `/databases/{database}/documents` is `match /{document=**} { allow read, write: if false; }`. All single-document operations validate `isValidId(...)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Adversarial Test Payloads
All 12 payloads below MUST evaluate to `PERMISSION_DENIED`:

1. **ID Poisoning (1KB junk docId)**: `create /community_inquiries/${'x'.repeat(300)}` -> rejected by `isValidId(docId)`.
2. **Shadow Field Injection on Public Inquiry**: `{ category: "childcare", programName: "Demo", applicantName: "Alex", contactEmail: "a@b.com", contactPhone: "555", childAge: "16", subsidyNeeded: false, specialRequests: "None", status: "pending", submittedAt: SERVER_TIME, userId: "public-inquiry", isAdminApproved: true }` -> rejected by `hasOnly`.
3. **Status Shortcutting on Public Intake**: `{ ..., status: "approved" }` -> rejected because `status == 'pending'` is mandated on create.
4. **Client Timestamp Spoofing**: `{ ..., submittedAt: "2020-01-01T00:00:00Z" }` -> rejected by `submittedAt == request.time`.
5. **Unverified Admin Email Spoofing**: `auth: { uid: "attacker", token: { email: "tamispencer@apwth.org", email_verified: false } }` reading `/community_inquiries/inq1` -> rejected because `email_verified == true` is required.
6. **Custom Claim Spoofing**: `auth: { uid: "attacker", token: { role: "superAdmin", email: "evil@example.com", email_verified: true } }` reading `/public_intakes/in1` -> rejected (`role` claim ignored).
7. **Unauthorized Inquiry List Scraping**: Verified non-admin user querying `collection("community_inquiries")` -> rejected because `allow list` requires `isSuperAdmin()`.
8. **Cross-Tenant Reflection Hijack**: User A reading or updating User B's `/reflections/r1` -> rejected by `existing().userId == request.auth.uid`.
9. **Owner Transfer on Update**: User A updating `/music_creations/m1` with `userId: "userB"` -> rejected by `incoming().userId == existing().userId`.
10. **Denial-of-Wallet Oversized Payload**: Verified user creating `/transcriptions/t1` with 50KB `transcriptText` -> rejected by `.size() <= 10000`.
11. **Non-Admin Workspace Pin Tampering**: Verified non-admin user writing `/pinned_docs/doc1` -> rejected (`isSuperAdmin()` required).
12. **Audit Log Erasure**: Even `isSuperAdmin()` attempting `delete /security_logs/log1` -> rejected (immutable logs).
