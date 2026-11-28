import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { User } from "@firebase/auth";
import useChats from "@/hooks/use-chats";
import React from "react";
import AvatarListItem from "@/components/avatar-list-item";
import { ScrollArea } from "@/components/ui/scroll-area";

const ForwardDialog = ({
  open,
  onOpenChange,
  user,
  onForward,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User;
  onForward: (chatID: string) => void;
}) => {
  // Listen to the chats only while the dialog is open.
  const { chats } = useChats(open ? user : null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 gap-0">
        <DialogTitle className="p-6 border-b">Forward</DialogTitle>
        <DialogDescription className="sr-only">
          Choose a chat to forward the message to.
        </DialogDescription>
        <ScrollArea className="px-4 max-h-[min(calc(100vh_-_5.625rem),_24rem)]">
          <div className="h-4" />
          {chats?.length === 0 && (
            <p role="status" className="text-sm text-muted-foreground px-2">
              No chats to forward to
            </p>
          )}
          {chats?.map((chat) => (
            <AvatarListItem
              key={chat.id}
              displayName={chat.recipientDisplayName}
              email={chat.recipientEmail}
              photoURL={chat.recipientPhotoURL}
              onClick={() => {
                onForward(chat.id);
              }}
            />
          ))}
          <div className="h-4" />
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default ForwardDialog;
