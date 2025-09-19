import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type UserState = {
  id: string;
  name: string;
  email: string;
  thumbnail_url: string;
  statusCustomer?: string;
  type: string;
  user_store_id: string | null;
  isAdmin: boolean;
  isCustomer: boolean;
  typeCustomer?: string;
  isUser: boolean;
  isLoggedIn: boolean;
  cargoUser?: string;
};

const initialState: UserState = {
  id: "",
  name: "",
  email: "",
  thumbnail_url: "",
  type: "",
  statusCustomer: "",
  user_store_id: null,
  isAdmin: false,
  isCustomer: false,
  typeCustomer: undefined,
  isUser: false,
  isLoggedIn: false,
  cargoUser: "",
};

export const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<UserState>) {
      return { ...action.payload, isLoggedIn: true };
    },
    clearUser(state) {
      return { ...initialState };
    },
  },
});

export const { setUser, clearUser } = userSlice.actions;

export default userSlice.reducer;
