import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, SendHorizontal, Smile, X } from "lucide-react";
import { toast } from "sonner";
import { readImage } from "../../lib/utils";
import { useChat } from "./ChatContext";

const emojis = ["😀", "😂", "😊", "😍", "😎", "🤔", "😅", "😭", "👍", "🙏", "👏", "🔥", "🎉", "❤️", "👀", "✅"];

export default function Composer() {
  const { sendMessage, sendTyping } = useChat();
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [sending, setSending] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const inputRef = useRef(null);
  const timer = useRef(null);

  const stopTyping = () => {
    clearTimeout(timer.current);
    timer.current = null;
    sendTyping(false);
  };

  // Tell the other person we stopped if this chat closes
  useEffect(() => () => {
    if (timer.current) stopTyping();
  }, []);

  const change = (value) => {
    setText(value);
    if (!timer.current) sendTyping(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(stopTyping, 1500);
  };

  const pickImage = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      setImage(await readImage(file));
    } catch (error) {
      toast.error(error.message);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (sending || (!text.trim() && !image)) return;
    setSending(true);
    stopTyping();
    setShowEmojis(false);
    if (await sendMessage({ text: text.trim(), image })) {
      setText("");
      setImage(null);
    }
    setSending(false);
    inputRef.current?.focus();
  };

  const keyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
  };

  return (
    <form onSubmit={submit} className="relative border-t border-line bg-panel p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      {image && (
        <div className="relative mb-3 inline-block">
          <img src={image} alt="Selected" className="h-24 rounded-xl border border-line" />
          <button type="button" onClick={() => setImage(null)} aria-label="Remove image" className="absolute -top-2 -right-2 rounded-full border border-line bg-raised p-1">
            <X className="size-3.5" />
          </button>
        </div>
      )}

      {showEmojis && (
        <div className="absolute bottom-full left-3 mb-2 grid grid-cols-8 gap-1 rounded-2xl border border-line bg-raised p-2 shadow-xl">
          {emojis.map((emoji) => (
            <button key={emoji} type="button" onClick={() => change(text + emoji)} className="size-8 rounded-lg text-lg hover:bg-line">
              {emoji}
            </button>
          ))}
        </div>
      )}

      <div className="mx-auto flex max-w-3xl items-end gap-1.5">
        <button type="button" onClick={() => setShowEmojis(!showEmojis)} aria-label="Emoji" aria-expanded={showEmojis} className="icon-btn">
          <Smile className="size-5" />
        </button>
        <label className="icon-btn cursor-pointer focus-within:outline-2 focus-within:outline-accent" title="Send a photo">
          <ImagePlus className="size-5" />
          <input type="file" accept="image/*" onChange={pickImage} className="sr-only" aria-label="Send a photo" />
        </label>
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => change(e.target.value)}
          onKeyDown={keyDown}
          rows={1}
          maxLength={4000}
          placeholder="Write a message"
          aria-label="Message"
          className="field field-sizing-content max-h-36 min-w-0 flex-1 resize-none"
        />
        <button disabled={sending || (!text.trim() && !image)} aria-label="Send" className="btn size-11 shrink-0 p-0">
          {sending ? <Loader2 className="size-5 animate-spin" /> : <SendHorizontal className="size-5" />}
        </button>
      </div>
    </form>
  );
}
