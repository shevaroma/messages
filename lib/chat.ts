import {
  collection,
  doc,
  FirestoreDataConverter,
  getDoc,
  getDocs,
  query,
  runTransaction,
  where,
  writeBatch,
} from "@firebase/firestore";
import { User as FirebaseUser } from "@firebase/auth";
import { User } from "@/lib/user";
import firebase from "@/lib/firebase";

type Chat = {
  id: string;
  memberUIDs: string[];
  memberDisplayNames: string[];
  memberPhotoURLs: string[];
  memberEmails: string[];
  theme: string;
};

const chat = (
  memberUIDs: string[],
  memberDisplayNames: string[],
  memberPhotoURLs: string[],
  memberEmails: string[],
): Chat => ({
  id: "",
  memberUIDs,
  memberDisplayNames,
  memberPhotoURLs,
  memberEmails,
  theme: "neutral",
});

const chatConverter: FirestoreDataConverter<Chat> = {
  toFirestore: (chat) => ({
    memberUIDs: chat.memberUIDs,
    memberDisplayNames: chat.memberDisplayNames,
    memberPhotoURLs: chat.memberPhotoURLs,
    memberEmails: chat.memberEmails,
    theme: chat.theme,
  }),
  fromFirestore: (snapshot, options) => {
    const data = snapshot.data(options);
    return {
      id: snapshot.id,
      memberUIDs: data.memberUIDs,
      memberDisplayNames: data.memberDisplayNames,
      memberPhotoURLs: data.memberPhotoURLs,
      memberEmails: data.memberEmails,
      theme: data.theme,
    };
  },
};

const addChat = async (user: FirebaseUser, recipient: User) => {
  const chatCollectionReference = collection(
    firebase.firestore,
    "chats",
  ).withConverter(chatConverter);
  // The ID is derived from both members, so concurrent or repeated requests
  // for the same pair end up in the same chat instead of duplicates.
  const chatReference = doc(
    chatCollectionReference,
    [user.uid, recipient.id].sort().join("_"),
  );
  if ((await getDoc(chatReference)).exists()) return chatReference.id;
  // Chats created before IDs were derived from the members have random IDs.
  const existingChats = await getDocs(
    query(
      chatCollectionReference,
      where("memberUIDs", "array-contains", user.uid),
    ),
  );
  const existingChat = existingChats.docs.find((snapshot) =>
    snapshot.data().memberUIDs.includes(recipient.id),
  );
  if (existingChat !== undefined) return existingChat.id;
  await runTransaction(firebase.firestore, async (transaction) => {
    if ((await transaction.get(chatReference)).exists()) return;
    transaction.set(
      chatReference,
      chat(
        [user.uid, recipient.id],
        [user.displayName ?? "", recipient.displayName],
        [user.photoURL ?? "", recipient.photoURL],
        // Stored in lowercase like in the users collection.
        [user.email?.toLowerCase() ?? "", recipient.email],
      ),
    );
  });
  return chatReference.id;
};

const BATCH_SIZE = 500;

const updateChats = async (user: FirebaseUser) => {
  const chatCollectionReference = collection(
    firebase.firestore,
    "chats",
  ).withConverter(chatConverter);
  const chats = await getDocs(
    query(
      chatCollectionReference,
      where("memberUIDs", "array-contains", user.uid),
    ),
  );
  const displayName = user.displayName ?? "";
  const email = user.email?.toLowerCase() ?? "";
  const photoURL = user.photoURL ?? "";
  const updates = chats.docs.flatMap((snapshot) => {
    const data = snapshot.data();
    const userIndex = data.memberUIDs.indexOf(user.uid);
    // Only write chats whose copy of the user's profile is out of date.
    if (
      data.memberDisplayNames[userIndex] === displayName &&
      data.memberEmails[userIndex] === email &&
      data.memberPhotoURLs[userIndex] === photoURL
    ) {
      return [];
    }
    const memberDisplayNames = [...data.memberDisplayNames];
    const memberEmails = [...data.memberEmails];
    const memberPhotoURLs = [...data.memberPhotoURLs];
    memberDisplayNames[userIndex] = displayName;
    memberEmails[userIndex] = email;
    memberPhotoURLs[userIndex] = photoURL;
    return [
      {
        reference: snapshot.ref,
        data: { memberDisplayNames, memberEmails, memberPhotoURLs },
      },
    ];
  });
  // A batch holds at most 500 writes.
  for (let start = 0; start < updates.length; start += BATCH_SIZE) {
    const batch = writeBatch(firebase.firestore);
    updates.slice(start, start + BATCH_SIZE).forEach(({ reference, data }) => {
      batch.update(reference, data);
    });
    await batch.commit();
  }
};

export type { Chat };
export { chatConverter, chat, addChat, updateChats };
