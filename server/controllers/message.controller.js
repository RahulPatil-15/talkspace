import mongoose from "mongoose";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { uploadImage } from "../config/cloudinary.js";
import { emitToUser } from "../socket/index.js";

const fail = (res, message, status = 400) => res.status(status).json({ success: false, message });
const between = (a, b) => ({ $or: [{ senderId: a, receiverId: b }, { senderId: b, receiverId: a }] });

// Everyone except me, with the last message and unread count for each
export const getUsersForSidebar = async (req, res) => {
  try {
    const myId = req.user._id;
    const users = await User.find({ _id: { $ne: myId } }).select("-password -email").lean();

    const unseenMessages = {};
    await Promise.all(
      users.map(async (user) => {
        const [last, unread] = await Promise.all([
          Message.findOne(between(myId, user._id)).sort({ createdAt: -1 }).lean(),
          Message.countDocuments({ senderId: user._id, receiverId: myId, seen: false }),
        ]);
        user.lastMessage = last;
        if (unread) unseenMessages[user._id] = unread;
      })
    );
    res.json({ success: true, users, unseenMessages });
  } catch (error) {
    console.error(error);
    fail(res, "Could not load people", 500);
  }
};

const markConversationSeen = async (fromId, myId) => {
  const result = await Message.updateMany({ senderId: fromId, receiverId: myId, seen: false }, { seen: true });
  if (result.modifiedCount) emitToUser(fromId, "messagesSeen", { by: String(myId) });
};

export const getMessages = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return fail(res, "Unknown user", 404);

  try {
    await markConversationSeen(id, req.user._id);
    const messages = await Message.find(between(req.user._id, id)).sort({ createdAt: 1 });
    res.json({ success: true, messages });
  } catch (error) {
    console.error(error);
    fail(res, "Could not load messages", 500);
  }
};

export const markSeen = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return fail(res, "Unknown user", 404);

  try {
    await markConversationSeen(id, req.user._id);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    fail(res, "Could not update messages", 500);
  }
};

export const sendMessage = async (req, res) => {
  const { text, image } = req.body ?? {};
  const receiverId = req.params.id;
  const cleanText = typeof text === "string" ? text.trim().slice(0, 4000) : "";

  if (!mongoose.isValidObjectId(receiverId)) return fail(res, "Unknown user", 404);
  if (!cleanText && !image) return fail(res, "Message is empty");
  if (image && !String(image).startsWith("data:image/")) return fail(res, "Only images can be sent");

  try {
    if (!(await User.exists({ _id: receiverId }))) return fail(res, "Unknown user", 404);

    const newMessage = await Message.create({
      senderId: req.user._id,
      receiverId,
      text: cleanText,
      image: image ? await uploadImage(image) : undefined,
    });
    emitToUser(receiverId, "newMessage", newMessage);
    res.json({ success: true, newMessage });
  } catch (error) {
    console.error(error);
    fail(res, error.message, 500);
  }
};
