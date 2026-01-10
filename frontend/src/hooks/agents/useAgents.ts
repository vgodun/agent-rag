import {
  useListAgentsQuery,
  useGetAgentQuery,
  useCreateAgentMutation,
  useUpdateAgentMutation,
  useDeleteAgentMutation,
  useActivateAgentMutation,
  useDeactivateAgentMutation,
} from '../../services/rtk/agentApi';
import type { AgentCreate, AgentUpdate } from '../../models/agent';

/**
 * Custom hook wrapping RTKQ agent operations for cleaner component usage.
 */
export function useAgents(params?: { page?: number; pageSize?: number; sortBy?: string; sortDir?: 'asc' | 'desc'; filter?: string }) {
  const { data, isLoading, error, refetch } = useListAgentsQuery(params ?? { page: 1, pageSize: 20 });
  return { agents: data?.items ?? [], total: data?.total ?? 0, isLoading, error, refetch };
}

export function useAgent(id?: string) {
  const { data, isLoading, error } = useGetAgentQuery(id!, { skip: !id });
  return { agent: data, isLoading, error };
}

export function useAgentMutations() {
  const [createAgent, createResult] = useCreateAgentMutation();
  const [updateAgent, updateResult] = useUpdateAgentMutation();
  const [deleteAgent, deleteResult] = useDeleteAgentMutation();
  const [activateAgent, activateResult] = useActivateAgentMutation();
  const [deactivateAgent, deactivateResult] = useDeactivateAgentMutation();

  return {
    createAgent: (payload: AgentCreate) => createAgent(payload).unwrap(),
    updateAgent: (id: string, data: AgentUpdate) => updateAgent({ id, data }).unwrap(),
    deleteAgent: (id: string) => deleteAgent(id).unwrap(),
    activateAgent: (id: string, channels: string[]) => activateAgent({ id, channels }).unwrap(),
    deactivateAgent: (id: string) => deactivateAgent(id).unwrap(),
    createResult,
    updateResult,
    deleteResult,
    activateResult,
    deactivateResult,
  };
}
