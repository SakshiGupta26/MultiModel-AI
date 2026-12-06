import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/State/auth.slice.js';

export const store = configureStore({
  reducer: { auth: authReducer, conversation: conversationReducer },
  devTools: import.meta.env.DEV,
});