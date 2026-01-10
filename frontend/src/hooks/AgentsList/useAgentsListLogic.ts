import { useListAgentsQuery } from '../../services/rtk/agentApi';
import { useUiStore } from '../../store/ui';

export const useAgentsListLogic = () => {
  const { data, isLoading, error } = useListAgentsQuery({ page: 1, pageSize: 20 });
  const setSelectedAgentId = useUiStore((s) => s.setSelectedAgentId);
  const selectedAgentId = useUiStore((s) => s.selectedAgentId);

  const agents = data?.items ?? [];

  const handleSelectAgent = (agentId: string) => {
    setSelectedAgentId(agentId);
  };

  return {
    agents,
    isLoading,
    error,
    selectedAgentId,
    handleSelectAgent,
  };
};
