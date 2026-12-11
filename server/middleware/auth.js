import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protectRoute = async (req, res, next) => {
  try {
    const { userId } = jwt.verify(req.headers.token, process.env.JWT_SECRET);
    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(401).json({ success: false, message: "Please log in again" });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Please log in again" });
  }
};
