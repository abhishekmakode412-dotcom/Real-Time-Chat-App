import { Conversation } from "../../models/Conversation.js";
import { Message } from "../../models/Message.js";

export const registerChatHandlers = (io, socket) => {
  const userId = socket.user._id.toString();

  socket.on("join_chat", async (conversationId) => {
    if (!conversationId) return;
    try {
      const conv = await Conversation.findOne({
        _id: conversationId,
        participants: userId,
      }).select("_id");
      if (conv) {
        socket.join(conversationId);
      }
    } catch (error) {
      console.error("join_chat error:", error.message);
    }
  });

  socket.on("leave_chat", (conversationId) => {
    if (conversationId) {
      socket.leave(conversationId);
    }
  });

  socket.on("send_message", async ({ conversationId, text }, ack) => {
    try {
      const trimmed = (text || "").trim();
      if (!conversationId || !trimmed) {
        if (ack) ack({ ok: false, error: "Message text is required" });
        return;
      }

      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: userId,
      });

      if (!conversation) {
        if (ack) ack({ ok: false, error: "Conversation not found" });
        return;
      }

      const created = await Message.create({
        conversation: conversationId,
        sender: userId,
        text: trimmed,
        readBy: [userId],
      });

      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: created._id,
        updatedAt: new Date(),
      });

      const populated = await Message.findById(created._id).populate(
        "sender",
        "username email avatar avatarColor"
      );

      io.to(conversationId).emit("new_message", populated);
      conversation.participants.forEach((participantId) => {
        io.to(`user:${participantId.toString()}`).emit("conversation_updated", {
          conversationId,
          lastMessage: populated,
        });
      });

      if (ack) ack({ ok: true, message: populated });
    } catch (error) {
      console.error("send_message error:", error.message);
      if (ack) ack({ ok: false, error: error.message });
    }
  });

  socket.on("message_read", async ({ conversationId }) => {
    if (!conversationId) return;
    try {
      await Message.updateMany(
        {
          conversation: conversationId,
          sender: { $ne: userId },
          readBy: { $ne: userId },
        },
        { $addToSet: { readBy: userId } }
      );

      io.to(conversationId).emit("messages_read", {
        conversationId,
        userId,
      });
    } catch (error) {
      console.error("message_read error:", error.message);
    }
  });
};
