import { User } from "../models/User.js";

export const searchUsers = async (req, res, next) => {
  try {
    const query = (req.query.q || "").trim();
    const filter = {
      _id: { $ne: req.user._id },
    };

    if (query) {
      filter.$or = [
        { username: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ username: 1 })
      .limit(30);

    res.json({ users });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { username, statusMessage, avatarColor } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    if (username && username.trim() !== user.username) {
      const taken = await User.findOne({
        username: username.trim(),
        _id: { $ne: user._id },
      });
      if (taken) {
        res.status(409);
        throw new Error("Username is already taken");
      }
      user.username = username.trim();
    }

    if (typeof statusMessage === "string") {
      user.statusMessage = statusMessage.trim();
    }

    if (typeof avatarColor === "string" && avatarColor.trim()) {
      user.avatarColor = avatarColor.trim();
    }

    const updated = await user.save();
    res.json({
      user: {
        _id: updated._id,
        username: updated.username,
        email: updated.email,
        avatar: updated.avatar,
        avatarColor: updated.avatarColor,
        statusMessage: updated.statusMessage,
        lastSeen: updated.lastSeen,
      },
    });
  } catch (error) {
    next(error);
  }
};
