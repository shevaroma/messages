"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { collection, query, where } from "@firebase/firestore";
import firebase from "@/lib/firebase";
import { userConverter } from "@/lib/user";
import { useCollectionData } from "react-firebase-hooks/firestore";
import AvatarListItem from "@/components/avatar-list-item";
import { addChat } from "@/lib/chat";
import { User } from "@firebase/auth";
import useDebounce from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const NewChatDialog = ({
  open,
  onOpenChange,
  user,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User;
}) => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const debouncedEmail = useDebounce(email).trim().toLowerCase();
  const [recipients] = useCollectionData(
    debouncedEmail !== ""
      ? query(
          collection(firebase.firestore, "users").withConverter(userConverter),
          where("email", "==", debouncedEmail),
        )
      : null,
  );
  const handleOpenChange = (open: boolean) => {
    if (!open) setEmail("");
    onOpenChange(open);
  };
  const filteredRecipients = recipients?.filter(
    (recipient) => recipient.id !== user.uid,
  );
  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="p-0 gap-0">
        <div
          className={cn(
            "px-6 pt-6",
            (filteredRecipients === undefined ||
              filteredRecipients.length === 0) &&
              "pb-6",
          )}
        >
          <DialogHeader>
            <DialogTitle>New chat</DialogTitle>
            <DialogDescription className="sr-only">
              Find someone by email to start a chat.
            </DialogDescription>
          </DialogHeader>
          <Input
            placeholder="Recipient email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-6"
            type="email"
          />
        </div>
        {filteredRecipients !== undefined && filteredRecipients.length > 0 && (
          <div className="p-4">
            {filteredRecipients.map((recipient) => (
              <AvatarListItem
                key={recipient.id}
                displayName={recipient.displayName}
                email={recipient.email}
                photoURL={recipient.photoURL}
                onClick={async () => {
                  handleOpenChange(false);
                  const chatID = await addChat(user, recipient);
                  router.push(`/${chatID}`);
                }}
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default NewChatDialog;
