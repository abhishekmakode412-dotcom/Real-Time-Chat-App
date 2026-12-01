import { User } from "../../models/User.js";
import {
  addUserSocket,
  getOnlineUserIds,
  removeUserSocket,
} from "../userSocketMap.js";

export const registerPresenceHandlers = (io, socket) => {
  const userId = socket.user._id.toString();

  socket.join(`user:${userId}`);
  addUserSocket(userId, socket.id);

  io.emit("online_users", getOnlineUserIds());

  socket.on("typing", ({ conversationId }) => {
    if (!conversationId) return;
    socket.to(conversationId).emit("typing", {
      conversationId,
      user: {
        _id: userId,
        username: socket.user.username,
      },
    });
  });

  socket.on("stop_typing", ({ conversationId }) => {
    if (!conversationId) return;
    socket.to(conversationId).emit("stop_typing", {
      conversationId,
      userId,
    });
  });

  socket.on("disconnect", async () => {
    const isCompletelyOffline = removeUserSocket(userId, socket.id);
    if (isCompletelyOffline) {
      await User.findByIdAndUpdate(userId, { lastSeen: new Date() }).catch(
        () => {}
      );
      io.emit("online_users", getOnlineUserIds());
    }
  });
};
