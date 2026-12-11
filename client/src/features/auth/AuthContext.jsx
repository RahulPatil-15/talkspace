import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { toast } from "sonner";
import { api, BACKEND_URL, errorText } from "../../lib/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(localStorage.getItem("token")));
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    api
      .get("/api/auth/check")
      .then(({ data }) => setAuthUser(data.user))
      .catch((error) => {
        if (error.response?.status === 401) localStorage.removeItem("token");
        else toast.error("Cannot reach the server");
      })
      .finally(() => setChecking(false));
  }, []);

  // One socket while logged in; it closes on logout
  const userId = authUser?._id;
  useEffect(() => {
    if (!userId) return;
    const connection = io(BACKEND_URL, { auth: { token: localStorage.getItem("token") } });
    connection.on("getOnlineUsers", setOnlineUsers);
    setSocket(connection);
    return () => {
      connection.disconnect();
      setSocket(null);
      setOnlineUsers([]);
    };
  }, [userId]);

  const authenticate = async (mode, values) => {
    try {
      const { data } = await api.post(`/api/auth/${mode}`, values);
      localStorage.setItem("token", data.token);
      setAuthUser(data.userData);
      toast.success(data.message);
    } catch (error) {
      toast.error(errorText(error));
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setAuthUser(null);
  };

  const updateProfile = async (changes) => {
    try {
      const { data } = await api.put("/api/auth/update-profile", changes);
      setAuthUser(data.user);
      toast.success("Profile saved");
      return true;
    } catch (error) {
      toast.error(errorText(error));
      return false;
    }
  };

  const value = { authUser, checking, socket, onlineUsers, authenticate, logout, updateProfile };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
