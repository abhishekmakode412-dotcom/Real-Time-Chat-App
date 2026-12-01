import { User } from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";

const AVATAR_PALETTE = [
  "#6366f1",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#8b5cf6",
  "#f97316",
];

const sanitizeUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  avatarColor: user.avatarColor,
  statusMessage: user.statusMessage,
  lastSeen: user.lastSeen,
  createdAt: user.createdAt,
});

export const registerUser = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      res.status(400);
      throw new Error("Username, email, and password are required");
    }

    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      res.status(409);
      throw new Error("An account with this email already exists");
    }

    const existingUsername = await User.findOne({ username: username.trim() });
    if (existingUsername) {
      res.status(409);
      throw new Error("Username is already taken");
    }

    const avatarColor =
      AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)];

    const user = await User.create({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password,
      avatarColor,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      user: sanitizeUser(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("Email and password are required");
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
      "+password"
    );

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    user.lastSeen = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      user: sanitizeUser(user),
      token,
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};
