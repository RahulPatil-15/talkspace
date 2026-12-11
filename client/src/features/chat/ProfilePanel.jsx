import { X } from "lucide-react";
import Avatar from "../../components/Avatar";
import { useAuth } from "../auth/AuthContext";
import { useChat } from "./ChatContext";

export default function ProfilePanel({ onClose, onOpenImage }) {
  const { onlineUsers } = useAuth();
  const { selectedUser, messages } = useChat();
  const images = messages.filter((message) => message.image);

  return (
    <aside className="flex h-full min-h-0 flex-col border-l border-line bg-panel">
      <div className="flex items-center justify-between p-3">
        <h2 className="pl-2 text-sm font-semibold">Details</h2>
        <button onClick={onClose} aria-label="Close details" className="icon-btn"><X className="size-5" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
        <div className="flex flex-col items-center text-center">
          <Avatar user={selectedUser} size="lg" />
          <p className="mt-3 font-semibold">{selectedUser.fullName}</p>
          <p className="text-xs text-muted">{onlineUsers.includes(selectedUser._id) ? "Active now" : "Offline"}</p>
          {selectedUser.bio && <p className="mt-3 text-sm text-muted wrap-anywhere">{selectedUser.bio}</p>}
        </div>

        <h3 className="mt-8 mb-3 text-xs font-medium tracking-wide text-muted uppercase">Shared photos ({images.length})</h3>
        {images.length ? (
          <div className="grid grid-cols-3 gap-1.5">
            {images.map((message) => (
              <button key={message._id} onClick={() => onOpenImage(message.image)} aria-label="Open image">
                <img src={message.image} alt="" className="aspect-square w-full rounded-lg object-cover" />
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">Nothing shared yet.</p>
        )}
      </div>
    </aside>
  );
}
