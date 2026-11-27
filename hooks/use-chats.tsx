import { useCollectionData } from "react-firebase-hooks/firestore";
import { collection, query, where } from "@firebase/firestore";
import firebase from "@/lib/firebase";
import { chatConverter } from "@/lib/chat";
import { User } from "@firebase/auth";

const useChats = (user: User | null | undefined) => {
  const [chats] = useCollectionData(
    user != null
      ? query(
          collection(firebase.firestore, "chats").withConverter(chatConverter),
          where("memberUIDs", "array-contains", user.uid),
        )
      : null,
  );
  if (user == null) return undefined;
  return chats?.flatMap((chat) => {
    const recipientIndex = chat.memberUIDs.findIndex((uid) => uid != user.uid);
    const recipientDisplayName = chat.memberDisplayNames[recipientIndex];
    const recipientPhotoURL = chat.memberPhotoURLs[recipientIndex];
    const recipientEmail = chat.memberEmails[recipientIndex];
    // Skip malformed chats, e.g. with no other member, instead of crashing.
    if (
      recipientDisplayName === undefined ||
      recipientPhotoURL === undefined ||
      recipientEmail === undefined
    ) {
      return [];
    }
    return [
      { ...chat, recipientDisplayName, recipientPhotoURL, recipientEmail },
    ];
  });
};

export default useChats;
