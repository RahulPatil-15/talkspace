import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { uploadImage } from "../config/cloudinary.js";

const createToken = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
const fail = (res, message, status = 400) => res.status(status).json({ success: false, message });
const withoutPassword = (user) => {
  const { password, ...safe } = user.toObject();
  return safe;
};
const isText = (value) => typeof value === "string" && value.trim() !== "";

export const signup = async (req, res) => {
  const { fullName, email, password, bio = "" } = req.body ?? {};
  if (!isText(fullName) || !isText(email) || !isText(password)) return fail(res, "Please fill in every field");
  if (password.length < 6) return fail(res, "Password needs at least 6 characters");

  try {
    const cleanEmail = email.trim();
    if (await User.findOne({ email: cleanEmail })) return fail(res, "Account already exists", 409);

    const user = await User.create({
      fullName: fullName.trim(),
      email: cleanEmail,
      password: await bcrypt.hash(password, 10),
      bio: String(bio).slice(0, 150),
    });
    res.json({ success: true, userData: withoutPassword(user), token: createToken(user._id), message: "Account created" });
  } catch (error) {
    console.error(error);
    fail(res, "Could not create the account", 500);
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!isText(email) || !isText(password)) return fail(res, "Enter your email and password");

  try {
    const user = await User.findOne({ email: email.trim() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return fail(res, "Wrong email or password", 401);
    }
    res.json({ success: true, userData: withoutPassword(user), token: createToken(user._id), message: "Welcome back" });
  } catch (error) {
    console.error(error);
    fail(res, "Could not log in", 500);
  }
};

export const checkAuth = (req, res) => res.json({ success: true, user: req.user });

export const updateProfile = async (req, res) => {
  const { profilePic, fullName, bio = "" } = req.body ?? {};
  if (!isText(fullName)) return fail(res, "Name is required");

  try {
    const changes = { fullName: fullName.trim(), bio: String(bio).slice(0, 150) };
    if (profilePic) changes.profilePic = await uploadImage(profilePic);

    const user = await User.findByIdAndUpdate(req.user._id, changes, { new: true }).select("-password");
    res.json({ success: true, user });
  } catch (error) {
    console.error(error);
    fail(res, error.message, 500);
  }
};
