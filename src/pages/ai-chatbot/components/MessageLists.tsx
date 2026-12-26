import React, { useEffect, useRef } from "react";
import MessageBox from "./MessageBox";
import { ChatMessage, scrollToBottom } from "../helpers";

interface MessageListsProps {
  messages: ChatMessage[];
  sendMessageFn?: (message: string) => void;
}

const MessageLists: React.FC<MessageListsProps> = ({
  messages,
  sendMessageFn,
}) => {
  const timerRef = useRef<number | undefined>(null);
  useEffect(() => {
    const message = messages[messages.length - 1];
    const idx = messages.length - 1;
    if (!!message) {
      const id = `#msg-${message.id}-${message.isLoading ? "loader" : message.isOutgoing ? "outgoing" : "incoming"}-${idx}`;
    //   console.log({ message, id });
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    //   timerRef.current = setTimeout(() => {
        scrollToBottom(id, true, "ai-chat-bot-message-container");
    //   }, 100);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [messages]);
  return (
    <div
      id="ai-chat-bot-message-container"
      className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3 bg-muted/20 overscroll-contain"
    >
      {messages.map((message, idx) => (
        <MessageBox
          key={`${message.id}-${idx}`}
          message={message}
          idx={idx}
          onOptionClick={sendMessageFn}
        />
      ))}
    </div>
  );
};

export default MessageLists;
