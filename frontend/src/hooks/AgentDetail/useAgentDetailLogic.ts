import { useGetAgentQuery } from '../../services/rtk/agentApi';
import { useUiStore } from '../../store/ui';

export const useAgentDetailLogic = () => {
  const selectedAgentId = useUiStore((s) => s.selectedAgentId);
  const { data, isLoading, error } = useGetAgentQuery(selectedAgentId as string, {
    skip: !selectedAgentId,
  });

  return {
    selectedAgentId,
    agent: data,
    isLoading,
    error,
  };
};
