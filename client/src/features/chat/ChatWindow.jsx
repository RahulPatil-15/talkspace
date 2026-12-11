import { ArrowLeft, Info, MessagesSquare } from "lucide-react";
import Avatar from "../../components/Avatar";
import { BRAND } from "../../lib/brand";
import { useAuth } from "../auth/AuthContext";
import { useChat } from "./ChatContext";
import Composer from "./Composer";
import MessageList from "./MessageList";

export default function ChatWindow({ onShowDetails, onOpenImage }) {
  const { onlineUsers } = useAuth();
  const { selectedUser, setSelectedUser, typing } = useChat();

  if (!selectedUser) {
    return (
      <section className="grid h-full place-items-center p-8 text-center">
        <div className="max-w-xs">
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-accent/15">
            <MessagesSquare className="size-8 text-accent" />
          </span>
          <h2 className="mt-5 text-xl font-semibold">Welcome to {BRAND.name}</h2>
          <p className="mt-2 text-sm text-muted">Pick a person on the left to start a conversation.</p>
        </div>
      </section>
    );
  }

  const online = onlineUsers.includes(selectedUser._id);
  const isTyping = typing[selectedUser._id];

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col">
      <header className="flex items-center gap-3 border-b border-line bg-panel px-3 py-2.5">
        <button onClick={() => setSelectedUser(null)} aria-label="Back" className="icon-btn md:hidden">
          <ArrowLeft className="size-5" />
        </button>
        <Avatar user={selectedUser} size="sm" online={online} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">{selectedUser.fullName}</h2>
          <p className={`text-xs ${isTyping || online ? "text-online" : "text-muted"}`}>
            {isTyping ? "typing…" : online ? "Online" : "Offline"}
          </p>
        </div>
        <button onClick={onShowDetails} aria-label="Contact details" className="icon-btn">
          <Info className="size-5" />
        </button>
      </header>
      <MessageList key={`list-${selectedUser._id}`} onOpenImage={onOpenImage} />
      <Composer key={selectedUser._id} />
    </section>
  );
}
