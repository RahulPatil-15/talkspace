import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ChatProvider, useChat } from "./ChatContext";
import ChatWindow from "./ChatWindow";
import ProfilePanel from "./ProfilePanel";
import Sidebar from "./Sidebar";

function Lightbox({ src, onClose }) {
  const ref = useRef(null);
  useEffect(() => ref.current.showModal(), []);

  return (
    <dialog ref={ref} onClose={onClose} onClick={onClose} className="m-auto max-h-[90dvh] max-w-[92vw] bg-transparent backdrop:bg-black/85">
      <img src={src} alt="Shared photo" className="max-h-[90dvh] rounded-xl" />
      <button aria-label="Close" className="fixed top-4 right-4 rounded-full bg-raised p-2 text-ink"><X className="size-5" /></button>
    </dialog>
  );
}

// Phone: one panel at a time. Tablet and split screen: list + chat. Wide: details fit too.
function Layout() {
  const { selectedUser } = useChat();
  const [details, setDetails] = useState(false);
  const [image, setImage] = useState(null);

  useEffect(() => setDetails(false), [selectedUser?._id]);
  const showDetails = details && selectedUser;

  return (
    <main className={`relative grid h-dvh grid-rows-[minmax(0,1fr)] grid-cols-[minmax(0,1fr)] md:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[340px_minmax(0,1fr)] ${showDetails ? "xl:grid-cols-[340px_minmax(0,1fr)_300px]" : ""}`}>
      <div className={`min-h-0 ${selectedUser ? "hidden md:block" : ""}`}>
        <Sidebar />
      </div>
      <div className={`min-h-0 min-w-0 ${selectedUser ? "" : "hidden md:block"}`}>
        <ChatWindow onShowDetails={() => setDetails(!details)} onOpenImage={setImage} />
      </div>
      {showDetails && (
        <div className="absolute inset-y-0 right-0 z-10 w-full min-h-0 sm:w-80 sm:shadow-2xl xl:static xl:w-auto xl:shadow-none">
          <ProfilePanel onClose={() => setDetails(false)} onOpenImage={setImage} />
        </div>
      )}
      {image && <Lightbox src={image} onClose={() => setImage(null)} />}
    </main>
  );
}

export default function ChatPage() {
  return (
    <ChatProvider>
      <Layout />
    </ChatProvider>
  );
}
