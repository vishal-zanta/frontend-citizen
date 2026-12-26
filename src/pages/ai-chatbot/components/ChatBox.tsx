import React, { useCallback, useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import ChatBoxHeader from "./ChatBoxHeader";
import MessageLists from "./MessageLists";
import MessageInput from "./MessageInput";
import {
  ChatMessage,
  formatWelcomeMessage,
  mapApiMessageToChatMessage,
  scrollToBottom,
} from "../helpers";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getChatHistory, getWelcomeMenu, sendChatMsg } from "../api";
import { getErrorToast } from "@/utils/helpers";

interface ChatBoxProps {
  onClose: () => void;
  onReset?: () => void;
  welcomeData?: any;
}

const ChatBox: React.FC<ChatBoxProps> = ({ onClose, onReset, welcomeData }) => {
  const ss = sessionStorage.getItem("chat-session-id");
  const [sessionId, setSessionId] = useState(() => {
    return ss ?? null;
  });
  const { data: chatHistoryMessages } = useQuery({
    queryKey: ["chat-messages", sessionId],
    queryFn: () => getChatHistory(sessionId),
    enabled: !!sessionId,
  });
  const sendMessageMutation = useMutation({
    mutationFn: sendChatMsg,
    onSuccess: (res: any) => {
      const apiMsg = res?.data?.data?.message ?? res?.data?.message;

      if (apiMsg && typeof apiMsg === "object") {
        // If backend echoes back the user's pending message, keep the loader until SSE delivers the bot reply
        if (apiMsg.role === "user") {
          return;
        }
        const mapped = mapApiMessageToChatMessage(apiMsg);
        setMessages((prev) => [
          ...prev.filter((msg) => !msg.isLoading),
          mapped,
        ]);
        return;
      }

      const replyText =
        typeof res?.data?.data?.reply === "string"
          ? res.data.data.reply
          : typeof res?.data?.reply === "string"
            ? res.data.reply
            : typeof apiMsg === "string"
              ? apiMsg
              : "";

      setMessages((prev) => {
        const withoutLoader = prev.filter((msg) => !msg.isLoading);
        if (!replyText) return withoutLoader;
        return [
          ...withoutLoader,
          {
            id: `${Date.now()}-bot`,
            text: replyText,
            isOutgoing: false,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          },
        ];
      });
    },
    onError: (error) => {
      getErrorToast(error);
      setMessages((prev) => prev.filter((msg) => !msg.isLoading));
    },
  });
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  //   console.log({ chatHistoryMessages });
  const connectToSSE = () => {
    console.log("Connecting to SSE : ");
    const es = new EventSource(
      `${String(import.meta.env.VITE_BASE_URL).replace("/v1", "")}/chat/stream/${sessionId}`,
    );
    es.onmessage = (evt: any) => {
      console.log("Event : ", evt);
    };
    es.onerror = (err: any) => {
      console.log("Error : ", err);
    };
    es.addEventListener("connected", (event: MessageEvent) => {
      console.log("Connected:", event.data);
    });

    // Heartbeat
    es.addEventListener("heartbeat", (event: MessageEvent) => {
      console.log("Heartbeat:", event.data);
    });
    es.addEventListener("message.created", (event: MessageEvent) => {
      try {
        const parsedData = JSON.parse(event.data);
        const mapped = mapApiMessageToChatMessage(parsedData);
        if (mapped.isOutgoing) return;
        console.log("Setting messages", mapped);
        const welcomeMsg = formatWelcomeMessage(welcomeData);

        setMessages((prev) => {
          const withoutLoader = prev.filter((msg) => !msg.isLoading);
          if (withoutLoader.some((msg) => msg.id === mapped.id)) {
            return withoutLoader;
          }
          return [
            ...withoutLoader,
            mapped,
            ...(!mapped.isAnswered ? [welcomeMsg] : []),
          ];
        });
      } catch (err) {
        console.error("Failed to parse message.created event:", err);
      }
    });
    return es;
  };

  useEffect(() => {
    let es = null;
    if (sessionId) {
      es = connectToSSE();
    } else {
      const randomId = uuidv4();
      setSessionId(randomId);
      sessionStorage.setItem("chat-session-id", randomId);
    }
    return () => {
      if (!!es) {
        es.close();
      }
    };
  }, [sessionId]);

  const generateNewSession = useCallback(() => {
    const randomId = uuidv4();
    setSessionId(randomId);
    sessionStorage.setItem("chat-session-id", randomId);
  }, []);

  useEffect(() => {
    if (sessionId) {
      const welcomeMsg = formatWelcomeMessage(welcomeData);
      if (
        !!chatHistoryMessages?.messages &&
        Array.isArray(chatHistoryMessages.messages) &&
        chatHistoryMessages.messages.length > 0
      ) {
        let appendWelcomeMsg = false;
        const mappedMsgs = chatHistoryMessages.messages.map(
          mapApiMessageToChatMessage,
        );
        const outgoingMsgs = [...mappedMsgs].filter((m) => m.isOutgoing);
        const lastOutgoingMsg = outgoingMsgs[outgoingMsgs.length - 1];
        if (lastOutgoingMsg && !lastOutgoingMsg.isAnswered) {
          appendWelcomeMsg = true;
        }

        setMessages([
          ...(welcomeMsg ? [welcomeMsg] : []),
          ...mappedMsgs,
          ...(appendWelcomeMsg ? [welcomeMsg] : []),
        ]);
      } else {
        // const welcomeMsg = formatWelcomeMessage(welcomeData);
        setMessages(welcomeMsg ? [welcomeMsg] : []);
      }
    }
  }, [sessionId, chatHistoryMessages, welcomeData]);

  const sendMessageFn = useCallback(
    (messageText: string) => {
      const trimmed = messageText.trim();
      if (!trimmed || !sessionId) return;

      const userMessage: ChatMessage = {
        id: `${Date.now()}-user`,
        text: trimmed,
        isOutgoing: true,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      const loaderMessage: ChatMessage = {
        id: "loader",
        text: "",
        isOutgoing: false,
        isLoading: true,
      };

      setMessages((prev) => [
        ...prev.filter((msg) => !msg.isLoading),
        userMessage,
        loaderMessage,
      ]);

      sendMessageMutation.mutate({
        sessionId,
        message: trimmed,
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          //   scrollToBottom();
        });
      });
    },
    [sessionId, sendMessageMutation],
  );

  return (
    <div className="fixed bottom-4 sm:bottom-6 right-3 sm:right-6 z-50 w-[95vw] sm:w-[410px] h-[580px] max-h-[88vh] bg-card rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200 light-only">
      <ChatBoxHeader
        onClose={onClose}
        onReset={onReset ?? generateNewSession}
      />
      <MessageLists messages={messages} sendMessageFn={sendMessageFn} />
      <MessageInput sendMessageFn={sendMessageFn} />
    </div>
  );
};

export default ChatBox;
