import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { agentApi } from '../services/rtk/agentApi';
import { integrationApi } from '../services/rtk/integrationApi';
import { chatApi } from '../services/rtk/chatApi';

export const store = configureStore({
  reducer: {
    [agentApi.reducerPath]: agentApi.reducer,
    [integrationApi.reducerPath]: integrationApi.reducer,
    [chatApi.reducerPath]: chatApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(agentApi.middleware, integrationApi.middleware, chatApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

setupListeners(store.dispatch);
