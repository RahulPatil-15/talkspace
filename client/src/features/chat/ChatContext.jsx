import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api, errorText } from "../../lib/api";
import { useAuth } from "../auth/AuthContext";

const ChatContext = createContext(null);
export const useChat = () => useContext(ChatContext);

export function ChatProvider({ children }) {
  const { socket } = useAuth();
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [unseen, setUnseen] = useState({});
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [typing, setTyping] = useState({});

  const selectedId = selectedUser?._id;
  // Lets slow replies check which chat is open now
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await api.get("/api/messages/users");
      setUsers(data.users);
      setUnseen({ ...data.unseenMessages, [selectedRef.current]: 0 });
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const setLastMessage = useCallback((userId, lastMessage) => {
    setUsers((list) => list.map((user) => (user._id === userId ? { ...user, lastMessage } : user)));
  }, []);

  const addMessage = useCallback((message) => {
    setMessages((list) => (list.some((m) => m._id === message._id) ? list : [...list, message]));
  }, []);

  useEffect(() => {
    setMessages([]);
    if (!selectedId) return;
    let cancelled = false;
    setLoadingMessages(true);
    setUnseen((counts) => ({ ...counts, [selectedId]: 0 }));
    api
      .get(`/api/messages/${selectedId}`)
      .then(({ data }) => !cancelled && setMessages(data.messages))
      .catch((error) => !cancelled && toast.error(errorText(error)))
      .finally(() => !cancelled && setLoadingMessages(false));
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  useEffect(() => {
    if (!socket) return;
    const onMessage = (message) => {
      const from = message.senderId;
      setLastMessage(from, message);
      setTyping((state) => ({ ...state, [from]: false }));
      if (from === selectedRef.current) {
        addMessage(message);
        api.put(`/api/messages/seen/${from}`).catch(() => {});
      } else {
        setUnseen((counts) => ({ ...counts, [from]: (counts[from] || 0) + 1 }));
        loadUsers(); // picks up people who signed up after you logged in
      }
    };
    const onTyping = ({ from, isTyping }) => setTyping((state) => ({ ...state, [from]: isTyping }));
    const onSeen = ({ by }) => {
      if (by !== selectedRef.current) return;
      setMessages((list) => list.map((m) => (m.receiverId === by ? { ...m, seen: true } : m)));
    };
    // A new person coming online may not be in the list yet
    socket.on("getOnlineUsers", loadUsers);
    socket.on("newMessage", onMessage);
    socket.on("typing", onTyping);
    socket.on("messagesSeen", onSeen);
    return () => {
      socket.off("getOnlineUsers", loadUsers);
      socket.off("newMessage", onMessage);
      socket.off("typing", onTyping);
      socket.off("messagesSeen", onSeen);
    };
  }, [socket, addMessage, loadUsers, setLastMessage]);

  const sendMessage = async (content) => {
    const receiverId = selectedId;
    try {
      const { data } = await api.post(`/api/messages/send/${receiverId}`, content);
      if (selectedRef.current === receiverId) addMessage(data.newMessage);
      setLastMessage(receiverId, data.newMessage);
      return true;
    } catch (error) {
      toast.error(errorText(error));
      return false;
    }
  };

  const sendTyping = useCallback(
    (isTyping) => selectedId && socket?.emit("typing", { to: selectedId, isTyping }),
    [socket, selectedId]
  );

  const value = {
    users, loadingUsers, unseen, selectedUser, setSelectedUser,
    messages, loadingMessages, typing, sendMessage, sendTyping,
  };
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
