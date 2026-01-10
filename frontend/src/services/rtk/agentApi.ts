import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { Agent, AgentCreate, AgentUpdate } from '../../models/agent';

export const agentApi = createApi({
  reducerPath: 'agentApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:8000/api' }),
  tagTypes: ['Agent'],
  endpoints: (builder) => ({
    listAgents: builder.query<{ items: Agent[]; total: number }, { page?: number; pageSize?: number; sortBy?: string; sortDir?: 'asc' | 'desc'; filter?: string }>({
      query: (params) => ({ url: 'agents', params }),
      providesTags: (result) =>
        result?.items ? result.items.map((a) => ({ type: 'Agent' as const, id: a.id })) : [{ type: 'Agent' as const, id: 'LIST' }],
    }),
    getAgent: builder.query<Agent, string>({
      query: (id) => `agents/${id}`,
      providesTags: (result) => (result ? [{ type: 'Agent', id: result.id }] : []),
    }),
    createAgent: builder.mutation<Agent, AgentCreate>({
      query: (body) => ({ url: 'agents', method: 'POST', body }),
      invalidatesTags: [{ type: 'Agent', id: 'LIST' }],
    }),
    updateAgent: builder.mutation<Agent, { id: string; data: AgentUpdate }>({
      query: ({ id, data }) => ({ url: `agents/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (result) => (result ? [{ type: 'Agent', id: result.id }, { type: 'Agent', id: 'LIST' }] : [{ type: 'Agent', id: 'LIST' }]),
    }),
    deleteAgent: builder.mutation<void, string>({
      query: (id) => ({ url: `agents/${id}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Agent', id: 'LIST' }],
    }),
    activateAgent: builder.mutation<{ agentId: string; active: boolean; channels: string[]; updatedAt: string }, { id: string; channels: string[] }>({
      query: ({ id, channels }) => ({ url: `agents/${id}/activate`, method: 'POST', body: { channels } }),
      invalidatesTags: (result) => (result ? [{ type: 'Agent', id: result.agentId }] : []),
    }),
    deactivateAgent: builder.mutation<{ agentId: string; active: boolean; channels: string[]; updatedAt: string }, string>({
      query: (id) => ({ url: `agents/${id}/deactivate`, method: 'POST' }),
      invalidatesTags: (result) => (result ? [{ type: 'Agent', id: result.agentId }] : []),
    }),
  }),
});

export const {
  useListAgentsQuery,
  useGetAgentQuery,
  useCreateAgentMutation,
  useUpdateAgentMutation,
  useDeleteAgentMutation,
  useActivateAgentMutation,
  useDeactivateAgentMutation,
} = agentApi;
