import { api } from "./api.js";

export const userApi = {
  searchUsers: (query = "") =>
    api.get("/users", { params: { q: query } }).then((r) => r.data),
  updateProfile: (payload) =>
    api.put("/users/profile", payload).then((r) => r.data),
};
