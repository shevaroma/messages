import ChatPageContent from "@/components/chat-page-content";

const ChatPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  // Reset all chat state, such as the draft and loaded pages, per chat.
  return <ChatPageContent key={id} chatID={id} />;
};

export default ChatPage;
