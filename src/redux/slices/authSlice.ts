import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';
import { ACCESS_TOKEN } from '../../constants/cookies';

export interface User {
  id: string;
  phone?: string;
  email?: string;
  fullName?: string;
  isVerified: boolean;
  isActive: boolean;
  roles: string[];
  vehicleModelId?: string;
  vehicleModelName?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}

const initialToken = Cookies.get(ACCESS_TOKEN) || null;

const initialState: AuthState = {
  user: null,
  accessToken: initialToken,
  isAuthenticated: !!initialToken,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; accessToken: string }>
    ) => {
      const { user, accessToken } = action.payload;
      state.user = user;
      state.accessToken = accessToken;
      state.isAuthenticated = true;
      Cookies.set(ACCESS_TOKEN, accessToken, { expires: 7 });
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    logOut: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      Cookies.remove(ACCESS_TOKEN);
    },
  },
});

export const { setCredentials, updateUser, logOut } = authSlice.actions;

export default authSlice.reducer;
