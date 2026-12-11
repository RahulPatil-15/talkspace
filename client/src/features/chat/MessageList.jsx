import { Fragment, useEffect, useRef } from "react";
import { Check, CheckCheck, Loader2 } from "lucide-react";
import { formatDay, formatTime } from "../../lib/utils";
import { useAuth } from "../auth/AuthContext";
import { useChat } from "./ChatContext";

export default function MessageList({ onOpenImage }) {
  const { authUser } = useAuth();
  const { messages, loadingMessages, selectedUser } = useChat();
  const listRef = useRef(null);
  const toBottom = () => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  };

  useEffect(toBottom, [messages]);

  return (
    <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6">
      {loadingMessages && <Loader2 className="mx-auto size-6 animate-spin text-muted" aria-label="Loading messages" />}
      {!loadingMessages && messages.length === 0 && (
        <p className="grid h-full place-items-center text-center text-sm text-muted">
          No messages yet. Say hello to {selectedUser.fullName.split(" ")[0]}.
        </p>
      )}

      <ol className="mx-auto max-w-3xl">
        {messages.map((message, index) => {
          const mine = message.senderId === authUser._id;
          const previous = messages[index - 1];
          const newDay = !previous || formatDay(previous.createdAt) !== formatDay(message.createdAt);
          const grouped = !newDay && previous.senderId === message.senderId;

          return (
            <Fragment key={message._id}>
              {newDay && (
                <li className="my-4 text-center">
                  <span className="rounded-full bg-raised px-3 py-1 text-xs text-muted">{formatDay(message.createdAt)}</span>
                </li>
              )}
              <li className={`flex animate-pop ${mine ? "justify-end" : "justify-start"} ${grouped ? "mt-1" : "mt-3"}`}>
                <div className={`max-w-[80%] rounded-2xl sm:max-w-[70%] ${message.image ? "p-1" : "px-3.5 py-2"} ${mine ? "rounded-br-md bg-accent text-white" : "rounded-bl-md bg-raised"}`}>
                  {message.image && (
                    <button onClick={() => onOpenImage(message.image)} className="block" aria-label="Open image">
                      <img src={message.image} alt="Shared photo" onLoad={toBottom} className="max-h-72 min-h-24 min-w-32 rounded-xl object-cover" />
                    </button>
                  )}
                  {message.text && <p className="text-sm leading-relaxed whitespace-pre-wrap wrap-anywhere">{message.text}</p>}
                  <span className={`mt-0.5 flex items-center justify-end gap-1 text-[11px] ${mine ? "text-indigo-200" : "text-muted"} ${message.image ? "px-2 pb-1" : ""}`}>
                    {formatTime(message.createdAt)}
                    {mine && (message.seen ? <CheckCheck className="size-3.5 text-emerald-300" aria-label="Seen" /> : <Check className="size-3.5" aria-label="Sent" />)}
                  </span>
                </div>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
