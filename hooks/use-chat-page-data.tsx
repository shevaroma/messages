import { useAuthState } from "react-firebase-hooks/auth";
import firebase from "@/lib/firebase";
import { collection, doc, orderBy, query } from "@firebase/firestore";
import {
  useCollectionData,
  useDocumentData,
} from "react-firebase-hooks/firestore";
import { chatConverter } from "@/lib/chat";
import { messageConverter } from "@/lib/message";

const useChatPageData = (chatID: string) => {
  const [user] = useAuthState(firebase.auth);
  const chatCollectionReference = collection(
    firebase.firestore,
    "chats",
  ).withConverter(chatConverter);
  const chatReference = doc(chatCollectionReference, chatID);
  // Wait for the signed-in user, otherwise the rules reject the queries.
  const [chat, chatLoading, chatError] = useDocumentData(
    user != null ? chatReference : null,
  );
  const recipientIndex =
    chat !== undefined && user != null
      ? chat.memberUIDs.findIndex((uid) => uid != user.uid)
      : null;
  const recipientDisplayName =
    chat !== undefined && recipientIndex !== null
      ? chat.memberDisplayNames[recipientIndex]
      : null;
  const recipientPhotoURL =
    chat !== undefined && recipientIndex !== null
      ? chat.memberPhotoURLs[recipientIndex]
      : null;
  const recipientEmail =
    chat !== undefined && recipientIndex !== null
      ? chat.memberEmails[recipientIndex]
      : null;
  const messageCollectionReference = collection(
    firebase.firestore,
    "chats",
    chatID,
    "messages",
  ).withConverter(messageConverter);
  const [messages, , messagesError] = useCollectionData(
    user != null
      ? query(messageCollectionReference, orderBy("timestamp"))
      : null,
  );
  if (user == null) return { status: "loading" } as const;
  // A chat the user is not a member of fails with a permission error.
  if (
    chatError !== undefined ||
    messagesError !== undefined ||
    (!chatLoading && chat === undefined)
  ) {
    return { status: "not-found" } as const;
  }
  if (
    chat === undefined ||
    messages === undefined ||
    recipientDisplayName == null ||
    recipientPhotoURL == null ||
    recipientEmail == null
  ) {
    return { status: "loading" } as const;
  }
  return {
    status: "ready",
    user,
    chat,
    chatReference,
    messages,
    messageCollectionReference,
    recipientDisplayName,
    recipientPhotoURL,
    recipientEmail,
  } as const;
};

export default useChatPageData;
