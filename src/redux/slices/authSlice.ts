import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import Cookies from 'js-cookie';
import { ACCESS_TOKEN } from '../../constants/cookies';

export interface User {
  id: string;
  phone?: string;
  email?: string;
  fullName?: string;
  avatarUrl?: string | null;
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
const getInitialUser = (): User | null => {
  try {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  } catch (error) {
    console.error('Failed to parse saved user', error);
    return null;
  }
};

const initialState: AuthState = {
  user: getInitialUser(),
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
      localStorage.setItem('user', JSON.stringify(user));
    },
    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      } else {
        state.user = action.payload as User;
      }
      localStorage.setItem('user', JSON.stringify(state.user));
    },
    logOut: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      Cookies.remove(ACCESS_TOKEN);
      localStorage.removeItem('user');
    },
  },
});

export const { setCredentials, updateUser, logOut } = authSlice.actions;

export default authSlice.reducer;
