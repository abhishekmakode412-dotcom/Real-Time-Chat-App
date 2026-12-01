import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";

const populateConversation = (query) =>
  query
    .populate("participants", "username email avatar avatarColor statusMessage lastSeen")
    .populate("groupAdmin", "username email avatar avatarColor")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "username email avatar avatarColor",
      },
    });

export const getConversations = async (req, res, next) => {
  try {
    const conversations = await populateConversation(
      Conversation.find({ participants: req.user._id }).sort({ updatedAt: -1 })
    );

    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          sender: { $ne: req.user._id },
          readBy: { $ne: req.user._id },
        });
        return {
          ...conv.toObject(),
          unreadCount,
        };
      })
    );

    res.json({ conversations: conversationsWithUnread });
  } catch (error) {
    next(error);
  }
};

export const accessDirectChat = async (req, res, next) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      res.status(400);
      throw new Error("Target userId is required");
    }

    if (userId === req.user._id.toString()) {
      res.status(400);
      throw new Error("Cannot start a direct chat with yourself");
    }

    let conversation = await populateConversation(
      Conversation.findOne({
        isGroup: false,
        participants: { $all: [req.user._id, userId], $size: 2 },
      })
    );

    if (conversation) {
      return res.json({ conversation });
    }

    const created = await Conversation.create({
      isGroup: false,
      participants: [req.user._id, userId],
    });

    conversation = await populateConversation(Conversation.findById(created._id));
    res.status(201).json({ conversation });
  } catch (error) {
    next(error);
  }
};

export const createGroupChat = async (req, res, next) => {
  try {
    const { groupName, participantIds } = req.body;

    if (!groupName || !groupName.trim()) {
      res.status(400);
      throw new Error("Group name is required");
    }

    if (!Array.isArray(participantIds) || participantIds.length < 2) {
      res.status(400);
      throw new Error("Please select at least 2 other members for a group chat");
    }

    const uniqueParticipants = Array.from(
      new Set([req.user._id.toString(), ...participantIds.map(String)])
    );

    const created = await Conversation.create({
      isGroup: true,
      groupName: groupName.trim(),
      participants: uniqueParticipants,
      groupAdmin: req.user._id,
    });

    const conversation = await populateConversation(
      Conversation.findById(created._id)
    );

    const io = req.app.get("io");
    if (io) {
      uniqueParticipants.forEach((participantId) => {
        io.to(`user:${participantId}`).emit("conversation_created", conversation);
      });
    }

    res.status(201).json({ conversation });
  } catch (error) {
    next(error);
  }
};
