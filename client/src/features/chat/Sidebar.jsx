import { useState } from "react";
import { Link } from "react-router-dom";
import { LogOut, Search } from "lucide-react";
import Avatar from "../../components/Avatar";
import Logo from "../../components/Logo";
import { formatDay, formatTime } from "../../lib/utils";
import { useAuth } from "../auth/AuthContext";
import { useChat } from "./ChatContext";

const lastTime = (message) => {
  const day = formatDay(message.createdAt);
  return day === "Today" ? formatTime(message.createdAt) : day === "Yesterday" ? day : new Date(message.createdAt).toLocaleDateString([], { day: "numeric", month: "short" });
};

export default function Sidebar() {
  const { authUser, onlineUsers, logout } = useAuth();
  const { users, loadingUsers, unseen, selectedUser, setSelectedUser, typing } = useChat();
  const [query, setQuery] = useState("");

  const visible = users
    .filter((user) => user.fullName.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (b.lastMessage?.createdAt || "").localeCompare(a.lastMessage?.createdAt || ""));

  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-line bg-panel">
      <div className="space-y-3 p-4">
        <Logo />
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search people" aria-label="Search people" className="field pl-9" />
        </div>
      </div>

      <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2">
        {loadingUsers &&
          [1, 2, 3, 4, 5].map((i) => (
            <li key={i} className="flex animate-pulse items-center gap-3 p-3">
              <span className="size-12 rounded-full bg-raised" />
              <span className="h-3 w-32 rounded bg-raised" />
            </li>
          ))}

        {!loadingUsers && visible.length === 0 && (
          <li className="p-6 text-center text-sm text-muted">
            {query ? "No one matches that name." : "No one else is here yet. Invite a friend to sign up."}
          </li>
        )}

        {visible.map((user) => {
          const last = user.lastMessage;
          const preview = typing[user._id]
            ? "typing…"
            : last
              ? `${last.senderId === authUser._id ? "You: " : ""}${last.text || "Photo"}`
              : user.bio || "Say hello";
          const count = unseen[user._id] || 0;

          return (
            <li key={user._id}>
              <button
                onClick={() => setSelectedUser(user)}
                aria-current={selectedUser?._id === user._id}
                className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors ${selectedUser?._id === user._id ? "bg-accent/15" : "hover:bg-raised"}`}
              >
                <Avatar user={user} online={onlineUsers.includes(user._id)} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-medium">{user.fullName}</span>
                    {last && <span className="shrink-0 text-xs text-muted">{lastTime(last)}</span>}
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className={`truncate text-sm ${typing[user._id] ? "text-online" : "text-muted"}`}>{preview}</span>
                    {count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-medium text-white">{count}</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-2 border-t border-line p-3">
        <Link to="/profile" className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1.5 hover:bg-raised">
          <Avatar user={authUser} size="sm" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{authUser.fullName}</span>
            <span className="block text-xs text-muted">Edit profile</span>
          </span>
        </Link>
        <button onClick={logout} className="icon-btn" aria-label="Log out" title="Log out">
          <LogOut className="size-5" />
        </button>
      </div>
    </aside>
  );
}
