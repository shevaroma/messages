import { useEffect, useState } from "react";
import getSuggestions from "@/lib/suggestions";
import { Message } from "@/lib/message";
import { User } from "@firebase/auth";

const useSuggestions = (messages?: Message[], user?: User) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const lastMessage =
    messages !== undefined && messages.length > 0
      ? messages[messages.length - 1]
      : null;
  useEffect(() => {
    // Hide suggestions for the previous message while new ones load.
    setSuggestions([]);
    if (user === undefined || lastMessage?.sender === undefined) return;
    const content = lastMessage.content;
    if (lastMessage.sender === user.uid || content === undefined) return;
    // Ignore responses for a message that is no longer the last one.
    let cancelled = false;
    (async () => {
      const result = await getSuggestions(user, content);
      if (!cancelled) setSuggestions(result);
    })();
    return () => {
      cancelled = true;
    };
  }, [user, lastMessage?.sender, lastMessage?.content]);
  return suggestions;
};

export default useSuggestions;
