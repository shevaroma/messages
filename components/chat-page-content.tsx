"use client";

import { doc, updateDoc } from "@firebase/firestore";
import React, { useState } from "react";
import MessageForm from "@/components/message-form";
import useChatPageData from "@/hooks/use-chat-page-data";
import ForwardDialog from "@/components/forward-dialog";
import {
  addMessage,
  Message,
  updateMessageContent,
  updateMessageReaction,
} from "@/lib/message";
import ChatPageHeader from "@/components/chat-page-header";
import useFile from "@/hooks/use-file";
import useSuggestions from "@/hooks/use-suggestions";
import { Loader2, MessageSquare, MessageSquareOff } from "lucide-react";
import MessageList from "@/components/message-list";
import Header from "@/components/header";
import StatusMessage from "@/components/status-message";

const ChatPageContent = ({ chatID }: { chatID: string }) => {
  const data = useChatPageData(chatID);
  const [message, setMessage] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);
  const [editedMessageID, setEditedMessageID] = useState<string | null>(null);
  const [previousEditedMessageContent, setPreviousEditedMessageContent] =
    useState<string | null>(null);
  const [forwardDialogState, setForwardDialogState] = useState<{
    open: boolean;
    message: Message | null;
  }>({
    open: false,
    message: null,
  });
  const { file, setFile, fileDownloadURL, fileError, markFileSent } =
    useFile(chatID);
  const suggestions = useSuggestions(
    data.status === "ready" ? data.messages : undefined,
    data.status === "ready" ? data.user : undefined,
  );
  if (data.status === "loading") {
    return (
      <div className="flex flex-col w-full h-dvh">
        <Header />
        <StatusMessage icon={<Loader2 className="animate-spin" />}>
          Loading
        </StatusMessage>
      </div>
    );
  }
  if (data.status === "not-found") {
    return (
      <div className="flex flex-col w-full">
        <Header />
        <StatusMessage icon={<MessageSquareOff />}>
          Chat not found
        </StatusMessage>
      </div>
    );
  }
  return (
    <>
      <div className="w-full flex flex-col h-dvh">
        <ChatPageHeader
          theme={data.chat.theme}
          chatReference={data.chatReference}
          recipientDisplayName={data.recipientDisplayName}
          recipientPhotoURL={data.recipientPhotoURL}
          recipientEmail={data.recipientEmail}
        />
        {data.messages.length > 0 ? (
          <MessageList
            messages={data.messages}
            hasMoreMessages={data.hasMoreMessages}
            onLoadMoreMessages={data.loadMoreMessages}
            user={data.user}
            onRead={(message) => {
              const messageDoc = doc(
                data.messageCollectionReference,
                message.id,
              );
              void updateDoc(messageDoc, { read: true });
            }}
            theme={data.chat.theme}
            onForward={(message) => {
              setForwardDialogState({
                open: true,
                message: message,
              });
            }}
            onEdit={(message) => {
              if (message.content === undefined) return;
              setEditedMessageID(message.id);
              setPreviousEditedMessageContent(message.content);
              setMessage(message.content);
              setFile(undefined);
            }}
            onReact={(message, reaction) => {
              void updateMessageReaction(message.id, chatID, reaction);
            }}
          />
        ) : (
          <StatusMessage icon={<MessageSquare />}>
            No messages yet
          </StatusMessage>
        )}
        <MessageForm
          message={message}
          onMessageChange={setMessage}
          isEditing={editedMessageID !== null}
          onCancelEdit={() => {
            setEditedMessageID(null);
            setPreviousEditedMessageContent(null);
            setMessage("");
          }}
          isEditedMessageChanged={
            message.trim() !== previousEditedMessageContent
          }
          file={file}
          onFileChange={setFile}
          fileUploaded={fileDownloadURL !== undefined}
          onSend={() => {
            const trimmed = message.trim();
            setSendError(null);
            if (editedMessageID !== null) {
              updateMessageContent(editedMessageID, chatID, trimmed).catch(
                (error) => {
                  console.error("Failed to edit message", error);
                  setSendError("Couldn't save the edit.");
                },
              );
            } else {
              addMessage(
                chatID,
                trimmed.length === 0 ? undefined : trimmed,
                data.user,
                false,
                file?.name,
                fileDownloadURL,
              ).catch((error) => {
                console.error("Failed to send message", error);
                setSendError("Couldn't send the message.");
                // Restore the text unless something new was typed.
                setMessage((current) => (current === "" ? trimmed : current));
              });
              setMessage("");
              markFileSent();
            }
            setEditedMessageID(null);
            setPreviousEditedMessageContent(null);
            setMessage("");
          }}
          suggestions={suggestions}
          error={sendError ?? fileError}
        />
      </div>
      <ForwardDialog
        open={forwardDialogState.open}
        onOpenChange={(open) => {
          setForwardDialogState((previous) => ({
            open: open,
            message: previous.message,
          }));
        }}
        user={data.user}
        onForward={(chatID) => {
          if (forwardDialogState.message === null) return;
          void addMessage(
            chatID,
            forwardDialogState.message.content,
            data.user,
            true,
            forwardDialogState.message.fileName,
            forwardDialogState.message.fileDownloadURL,
          );
          setForwardDialogState((previous) => ({
            open: false,
            message: previous.message,
          }));
        }}
      />
    </>
  );
};

export default ChatPageContent;
