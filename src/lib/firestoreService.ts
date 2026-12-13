import {
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db, OperationType, handleFirestoreError } from "./firebase";
import { User } from "firebase/auth";

export interface FirestoreReflection {
  id: string;
  userId: string;
  userEmail: string;
  fruitName: string;
  userSituation: string;
  declaration: string;
  storySegment: string;
  prayer: string;
  studyQuestions: string[];
  userNotes: string;
  createdAt: any;
  updatedAt?: any;
}

// Save or sync reflection to Firestore under 'reflections' collection
export async function saveReflectionToFirestore(
  user: User,
  entry: {
    id?: string;
    fruitName: string;
    userSituation?: string;
    declaration?: string;
    story?: string;
    prayer?: string;
    questions?: string[];
    userNotes?: string;
  }
): Promise<string> {
  const docId = entry.id || "refl_" + Date.now();
  const ref = doc(db, "reflections", docId);

  try {
    await setDoc(
      ref,
      {
        id: docId,
        userId: user.uid,
        userEmail: user.email || "",
        fruitName: entry.fruitName,
        userSituation: entry.userSituation || "",
        declaration: entry.declaration || "",
        storySegment: entry.story || "",
        prayer: entry.prayer || "",
        studyQuestions: entry.questions || [],
        userNotes: entry.userNotes || "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return docId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `reflections/${docId}`);
  }
}

// Fetch all reflections for current user
export async function fetchUserReflections(userId: string): Promise<FirestoreReflection[]> {
  try {
    const q = query(
      collection(db, "reflections"),
      where("userId", "==", userId)
    );
    const snap = await getDocs(q);
    const results: FirestoreReflection[] = [];
    snap.forEach((d) => {
      results.push(d.data() as FirestoreReflection);
    });
    return results;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, "reflections");
  }
}

// Delete reflection from Firestore
export async function deleteReflectionFromFirestore(reflectionId: string): Promise<void> {
  const ref = doc(db, "reflections", reflectionId);
  try {
    await deleteDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `reflections/${reflectionId}`);
  }
}

// Subscribe to real-time updates for user reflections
export function subscribeToUserReflections(
  userId: string,
  onData: (reflections: FirestoreReflection[]) => void
) {
  const q = query(
    collection(db, "reflections"),
    where("userId", "==", userId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: FirestoreReflection[] = [];
      snapshot.forEach((d) => {
        items.push(d.data() as FirestoreReflection);
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, "reflections");
    }
  );
}
