// services/progressService.js
import { getFirestore, doc, updateDoc } from 'firebase-admin/firestore';

export async function updateProgress(uid, course, progressIncrement=1) {
  const userRef = db.collection('users').doc(uid);
  await userRef.update({ [`progress.${course}`]: FieldValue.increment(progressIncrement) });
}
