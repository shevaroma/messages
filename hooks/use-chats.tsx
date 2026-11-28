import { useCollectionData } from "react-firebase-hooks/firestore";
import { collection, query, where } from "@firebase/firestore";
import firebase from "@/lib/firebase";
import { chatConverter } from "@/lib/chat";
import { User } from "@firebase/auth";

const useChats = (user: User | null | undefined) => {
  const [chats, , error] = useCollectionData(
    user != null
      ? query(
          collection(firebase.firestore, "chats").withConverter(chatConverter),
          where("memberUIDs", "array-contains", user.uid),
        )
      : null,
  );
  if (user == null) return { chats: undefined, error: undefined };
  return {
    error,
    chats: chats
      ?.flatMap((chat) => {
        const recipientIndex = chat.memberUIDs.findIndex(
          (uid) => uid != user.uid,
        );
        const recipientDisplayName = chat.memberDisplayNames[recipientIndex];
        const recipientPhotoURL = chat.memberPhotoURLs[recipientIndex];
        const recipientEmail = chat.memberEmails[recipientIndex];
        // Skip malformed chats without another member.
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
      })
      .sort((a, b) =>
        a.recipientDisplayName.localeCompare(b.recipientDisplayName),
      ),
  };
};

export default useChats;
