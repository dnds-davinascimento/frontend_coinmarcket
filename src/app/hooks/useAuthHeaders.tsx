import { useMemo } from "react";

export const useAuthHeaders = () => {
  const id = typeof localStorage !== 'undefined' ? localStorage.getItem('id') : null;
  const user_store_id = typeof localStorage !== 'undefined' ? localStorage.getItem('user_store_id') : null;
  const UserName = typeof localStorage !== 'undefined' ? localStorage.getItem('name') : null;

  const headers = useMemo(() => ({
    headers: {
      "Content-Type": "application/json",
      id: id || '',
      user_store_id: user_store_id || '',
      UserName: UserName || ''
    },
    withCredentials: true,
  }), [id, user_store_id]);

  return headers;
};
