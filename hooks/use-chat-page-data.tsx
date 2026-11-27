import { useAuthState } from "react-firebase-hooks/auth";
import firebase from "@/lib/firebase";
import { useState } from "react";
import { collection, doc, limit, orderBy, query } from "@firebase/firestore";
import {
  useCollectionData,
  useDocumentData,
} from "react-firebase-hooks/firestore";
import { chatConverter } from "@/lib/chat";
import { Message, messageConverter } from "@/lib/message";

const MESSAGE_PAGE_SIZE = 50;

const useChatPageData = (chatID: string) => {
  const [user] = useAuthState(firebase.auth);
  const [messageLimit, setMessageLimit] = useState(MESSAGE_PAGE_SIZE);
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
  // Load only the latest messages; older ones are loaded on request. One extra
  // message is fetched to tell whether there are older ones.
  const [latestMessages, , messagesError] = useCollectionData(
    user != null
      ? query(
          messageCollectionReference,
          orderBy("timestamp", "desc"),
          limit(messageLimit + 1),
        )
      : null,
  );
  // Keep showing the previous messages while a larger page is loading.
  const [page, setPage] = useState<{
    messages: Message[];
    hasMoreMessages: boolean;
  }>();
  const [previousLatestMessages, setPreviousLatestMessages] =
    useState(latestMessages);
  if (latestMessages !== previousLatestMessages) {
    setPreviousLatestMessages(latestMessages);
    if (latestMessages !== undefined) {
      setPage({
        messages: latestMessages.slice(0, messageLimit).reverse(),
        hasMoreMessages: latestMessages.length > messageLimit,
      });
    }
  }
  if (user == null) return { status: "loading" } as const;
  // A chat the user is not a member of fails with a permission error.
  if (
    chatError !== undefined ||
    messagesError !== undefined ||
    (!chatLoading && chat === undefined) ||
    // A malformed chat, e.g. with no other member, cannot be shown.
    recipientIndex === -1
  ) {
    return { status: "not-found" } as const;
  }
  if (
    chat === undefined ||
    page === undefined ||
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
    messages: page.messages,
    hasMoreMessages: page.hasMoreMessages,
    loadMoreMessages: () => {
      setMessageLimit(page.messages.length + MESSAGE_PAGE_SIZE);
    },
    messageCollectionReference,
    recipientDisplayName,
    recipientPhotoURL,
    recipientEmail,
  } as const;
};

export default useChatPageData;
