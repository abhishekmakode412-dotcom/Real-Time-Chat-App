import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";

export const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const before = req.query.before;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      res.status(404);
      throw new Error("Conversation not found");
    }

    const isParticipant = conversation.participants.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      res.status(403);
      throw new Error("Not authorized to access this conversation");
    }

    const filter = { conversation: conversationId };
    if (before) {
      filter.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(filter)
      .populate("sender", "username email avatar avatarColor")
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({ messages: messages.reverse() });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const text = (req.body.text || "").trim();
    const files = req.files || [];

    if (!text && files.length === 0) {
      res.status(400);
      throw new Error("Message text or an attachment is required");
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      res.status(404);
      throw new Error("Conversation not found");
    }

    const isParticipant = conversation.participants.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      res.status(403);
      throw new Error("Not authorized to send messages in this conversation");
    }

    const attachments = files.map((file) => ({
      url: `/uploads/${file.filename}`,
      name: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    }));

    const created = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      text,
      attachments,
      readBy: [req.user._id],
    });

    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: created._id,
      updatedAt: new Date(),
    });

    const populated = await Message.findById(created._id).populate(
      "sender",
      "username email avatar avatarColor"
    );

    const io = req.app.get("io");
    if (io) {
      io.to(conversationId).emit("new_message", populated);
      conversation.participants.forEach((participantId) => {
        io.to(`user:${participantId.toString()}`).emit("conversation_updated", {
          conversationId,
          lastMessage: populated,
        });
      });
    }

    res.status(201).json({ message: populated });
  } catch (error) {
    next(error);
  }
};

export const markMessagesAsRead = async (req, res, next) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      res.status(404);
      throw new Error("Conversation not found");
    }

    const isParticipant = conversation.participants.some(
      (id) => id.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      res.status(403);
      throw new Error("Not authorized");
    }

    await Message.updateMany(
      {
        conversation: conversationId,
        sender: { $ne: req.user._id },
        readBy: { $ne: req.user._id },
      },
      {
        $addToSet: { readBy: req.user._id },
      }
    );

    const io = req.app.get("io");
    if (io) {
      io.to(conversationId).emit("messages_read", {
        conversationId,
        userId: req.user._id.toString(),
      });
    }

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};
