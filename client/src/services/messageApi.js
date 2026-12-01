import { api } from "./api.js";

export const messageApi = {
  getMessages: (conversationId, params = {}) =>
    api.get(`/messages/${conversationId}`, { params }).then((r) => r.data),
  sendMessageWithFiles: (conversationId, formData) =>
    api
      .post(`/messages/${conversationId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data),
  markAsRead: (conversationId) =>
    api.put(`/messages/${conversationId}/read`).then((r) => r.data),
};
