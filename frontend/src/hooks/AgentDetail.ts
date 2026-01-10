import { useUiStore } from '../store/ui';
import { useGetAgentQuery } from '../services/rtk/agentApi';

export const useAgentDetailLogic = () => {
  const selectedAgentId = useUiStore((state) => state.selectedAgentId);
  
  const { data: agent, isLoading, error } = useGetAgentQuery(
    selectedAgentId ?? '',
    { skip: !selectedAgentId }
  );

  return {
    selectedAgentId,
    agent,
    isLoading,
    error: error ? 'Failed to load agent' : null,
  };
};
