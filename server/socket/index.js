import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;
const userRoom = (userId) => `user:${userId}`;
const onlineIds = () =>
  [...io.sockets.adapter.rooms.keys()]
    .filter((room) => room.startsWith("user:"))
    .map((room) => room.slice(5));

export const emitToUser = (userId, event, payload) => {
  io.to(userRoom(userId)).emit(event, payload);
};

export const initSocket = (server, origin) => {
  io = new Server(server, { cors: { origin } });

  // The user id comes from the signed token, never from the browser
  io.use((socket, next) => {
    try {
      const { userId } = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
      socket.userId = userId;
      next();
    } catch {
      next(new Error("Not authorised"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(userRoom(socket.userId));
    io.emit("getOnlineUsers", onlineIds());

    socket.on("typing", (data) => {
      if (typeof data?.to !== "string") return;
      emitToUser(data.to, "typing", { from: socket.userId, isTyping: Boolean(data.isTyping) });
    });

    socket.on("disconnect", () => io.emit("getOnlineUsers", onlineIds()));
  });
};
