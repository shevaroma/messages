import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "@/lib/message";
import { User } from "@firebase/auth";
import Bubble from "@/components/bubble";
import themes from "@/app/themes";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

const MessageList = ({
  messages,
  user,
  onRead,
  theme,
  onForward,
  onEdit,
  onReact,
  hasMoreMessages,
  onLoadMoreMessages,
}: {
  messages: Message[];
  user: User;
  onRead: (message: Message) => void;
  theme: string;
  onForward: (message: Message) => void;
  onEdit: (message: Message) => void;
  onReact: (message: Message, reaction?: string) => void;
  hasMoreMessages: boolean;
  onLoadMoreMessages: () => void;
}) => {
  const viewport = useRef<HTMLDivElement>(null);
  const firstMessageID = messages[0]?.id;
  // Distance from the bottom, kept when older messages are added at the top.
  const distanceFromBottom = useRef<number | null>(null);
  useLayoutEffect(() => {
    const element = viewport.current;
    if (element === null || distanceFromBottom.current === null) return;
    element.scrollTop = element.scrollHeight - distanceFromBottom.current;
    distanceFromBottom.current = null;
  }, [firstMessageID]);
  const lastMessage = messages[messages.length - 1];
  const lastMessageID = lastMessage?.id;
  const lastMessageSent = lastMessage?.sender === user.uid;
  const previousLastMessageID = useRef(lastMessageID);
  const isAtBottom = useRef<boolean>(true);
  const blockScrollListener = useRef<boolean>(false);
  useEffect(() => {
    if (viewport.current === null) return;
    // Follow new messages only if the user is at the bottom or sent it, so
    // reading older messages is not interrupted.
    if (
      lastMessageID !== previousLastMessageID.current &&
      (isAtBottom.current || lastMessageSent)
    ) {
      viewport.current.scrollTo({
        top: viewport.current.scrollHeight,
        behavior: "smooth",
      });
    }
    previousLastMessageID.current = lastMessageID;
  }, [lastMessageID, lastMessageSent]);
  useEffect(() => {
    const element = viewport.current;
    if (element === null) return;
    element.scrollTop = element.scrollHeight;
    const onScroll = () => {
      if (blockScrollListener.current) {
        blockScrollListener.current = false;
        return;
      }
      isAtBottom.current =
        element.scrollHeight - element.scrollTop <= element.clientHeight + 1;
    };
    const resizeObserver = new ResizeObserver(() => {
      if (!isAtBottom.current) return;
      blockScrollListener.current = true;
      element.scrollTop = element.scrollHeight;
    });
    element.addEventListener("scroll", onScroll);
    resizeObserver.observe(element);
    return () => {
      element.removeEventListener("scroll", onScroll);
      resizeObserver.disconnect();
    };
  }, [viewport]);
  return (
    <ScrollArea className="flex-grow" viewportRef={viewport}>
      <div className="flex flex-col gap-2 p-4">
        {hasMoreMessages && (
          <Button
            variant="ghost"
            size="sm"
            className="self-center text-muted-foreground"
            onClick={() => {
              const element = viewport.current;
              if (element !== null) {
                distanceFromBottom.current =
                  element.scrollHeight - element.scrollTop;
              }
              onLoadMoreMessages();
            }}
          >
            Load earlier messages
          </Button>
        )}
        {messages.map((message) => {
          const sent = message.sender === user.uid;
          return (
            <Bubble
              message={message}
              key={message.id}
              onReact={
                !sent
                  ? (reaction) => {
                      onReact(message, reaction);
                    }
                  : null
              }
              onEdit={
                sent && message.content !== undefined && !message.forwarded
                  ? () => {
                      if (message.content === undefined) return;
                      onEdit(message);
                    }
                  : null
              }
              onForward={() => {
                onForward(message);
              }}
              sent={sent}
              theme={themes[theme]}
              onRead={() => {
                onRead(message);
              }}
            >
              {message.content}
            </Bubble>
          );
        })}
      </div>
    </ScrollArea>
  );
};

export default MessageList;
