import React from "react";
import { Phone } from "lucide-react";
import { ChatMessage } from "../helpers";

interface MessageBoxProps {
  message: ChatMessage;
  onOptionClick?: (option: string) => void;
  idx:number
}

const MessageBox: React.FC<MessageBoxProps> = ({ message, onOptionClick , idx}) => {
  if (message.isLoading) {
    return (
      <div
        id={`msg-${message.id}-${message.isLoading ? "loader" : message.isOutgoing ? "outgoing" : "incoming"}-${idx}`}
        className="flex flex-col items-start gap-1"
      >
        <div className="rounded-2xl rounded-tl-sm bg-card border border-border px-4 py-3 shadow-sm">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:-0.3s]" />
            <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:-0.15s]" />
            <span className="w-2 h-2 rounded-full bg-muted-foreground/60 animate-bounce" />
          </div>
        </div>
      </div>
    );
  }

  if (message.isWelcome) {
    return (
      <div id={`msg-${message.id}-${message.isLoading ? "loader" : message.isOutgoing ? "outgoing" : "incoming"}-${idx}`} className="flex flex-col items-start gap-1">
        <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-card border border-border px-3.5 py-3 shadow-sm">
          <p className="text-xs sm:text-sm text-foreground leading-relaxed font-medium">
            {message.text}
          </p>

          {message.options && message.options.length > 0 && (
            <div className="mt-3 flex flex-col gap-2">
              {message.options.map((option, idx) => (
                <div
                  key={idx}
                //   type="button"
                  onClick={() => onOptionClick?.(option)}
                  className="w-full text-left px-2.5 py-2 rounded-xl border border-border bg-muted/30 hover:bg-[#1C4D8D]/10 hover:border-[#1C4D8D]/40 text-xs sm:text-sm leading-snug text-foreground transition-colors cursor-pointer shadow-2xs"
                >
                  {option}
                </div>
              ))}
            </div>
          )}
        </div>

        {message.timestamp && (
          <span className="text-[10px] text-muted-foreground px-1">
            {message.timestamp}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col gap-1 ${
        message.isOutgoing ? "items-end" : "items-start"
      }`}
      id={`msg-${message.id}-${message.isLoading ? "loader" : message.isOutgoing ? "outgoing" : "incoming"}-${idx}`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-sm ${
          message.isOutgoing
            ? "bg-[#1C4D8D] text-white rounded-tr-sm"
            : "bg-card border border-border text-foreground rounded-tl-sm"
        }`}
      >
        <div className="whitespace-pre-wrap">{message.text}</div>

        {!message.isOutgoing &&
          message.contacts &&
          message.contacts.length > 0 &&
          message.contacts[0]?.href && (
            <a
              href={message.contacts[0].href}
              title={
                message.contacts[0].label || message.contacts[0].value || "Call"
              }
              className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C4D8D]/10 hover:bg-[#1C4D8D]/20 text-[#1C4D8D] text-xs font-medium transition-colors"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>
                {message.contacts[0].value ||
                  message.contacts[0].label ||
                  "Call"}
              </span>
            </a>
          )}
      </div>

      {message.timestamp && (
        <span className="text-[10px] text-muted-foreground px-1">
          {message.timestamp}
        </span>
      )}
    </div>
  );
};

export default MessageBox;
