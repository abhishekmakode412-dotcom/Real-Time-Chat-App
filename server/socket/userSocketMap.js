const userSocketMap = new Map();

export const addUserSocket = (userId, socketId) => {
  const key = userId.toString();
  if (!userSocketMap.has(key)) {
    userSocketMap.set(key, new Set());
  }
  userSocketMap.get(key).add(socketId);
};

export const removeUserSocket = (userId, socketId) => {
  const key = userId.toString();
  const sockets = userSocketMap.get(key);
  if (!sockets) return false;

  sockets.delete(socketId);
  if (sockets.size === 0) {
    userSocketMap.delete(key);
    return true;
  }
  return false;
};

export const getOnlineUserIds = () => Array.from(userSocketMap.keys());
