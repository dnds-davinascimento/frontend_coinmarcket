// utils/authHeaders.ts
export const getAuthHeaders = (id: string, user_store_id: string) => ({
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    id: id || "",
    user_store_id: user_store_id || "",
  },
  withCredentials: true,
});
