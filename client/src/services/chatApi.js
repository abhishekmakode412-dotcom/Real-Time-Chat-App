import { api } from "./api.js";

export const chatApi = {
  getConversations: () => api.get("/chats").then((r) => r.data),
  accessDirectChat: (userId) =>
    api.post("/chats/direct", { userId }).then((r) => r.data),
  createGroupChat: (payload) =>
    api.post("/chats/group", payload).then((r) => r.data),
};
