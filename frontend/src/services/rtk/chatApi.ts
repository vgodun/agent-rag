import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface ChatRequest {
  user_message: string;
}

export interface ChatResponse {
  user_message: string;
  assistant_response: string;
  timestamp: string;
}

export interface ChatMessageResponse {
  id: string;
  agent_id: string;
  author: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface ChatHistoryResponse {
  messages: ChatMessageResponse[];
  total: number;
}

export const chatApi = createApi({
  reducerPath: 'chatApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:8000/api',
  }),
  tagTypes: ['ChatMessages'],
  endpoints: (builder) => ({
    sendMessage: builder.mutation<ChatResponse, { agentId: string; message: string }>({
      query: ({ agentId, message }) => ({
        url: `/agents/${agentId}/chat`,
        method: 'POST',
        body: { user_message: message } as ChatRequest,
      }),
      invalidatesTags: (_result, _error, { agentId }) => [{ type: 'ChatMessages', id: agentId }],
    }),
    getMessages: builder.query<ChatHistoryResponse, { agentId: string; limit?: number; offset?: number }>({
      query: ({ agentId, limit = 50, offset = 0 }) => ({
        url: `/agents/${agentId}/messages`,
        params: { limit, offset },
      }),
      providesTags: (_result, _error, { agentId }) => [{ type: 'ChatMessages', id: agentId }],
    }),
  }),
});

export const { useSendMessageMutation, useGetMessagesQuery } = chatApi;
