import { useCallback } from 'react';
import { useCreateAgentMutation } from '../../services/rtk/agentApi';
import type { AgentCreate } from '../../models/agent';
import { useUiStore } from '../../store/ui';
import type { AgentFormData } from './types';

/**
 * Ensure config has all required fields with defaults
 */
function normalizeConfig(config: Record<string, unknown>): Record<string, unknown> {
  return {
    command_prefix: config.command_prefix || '!',
    integrations_enabled: config.integrations_enabled || ['rag'],
    rag_settings: config.rag_settings || { temperature: 0.7 },
    calendar_settings: config.calendar_settings || null,
    trello_settings: config.trello_settings || null,
    ...config, // Allow overrides
  };
}

export const useAgentFormSubmit = () => {
  const [createAgent] = useCreateAgentMutation();
  const closeCreateModal = useUiStore((s) => s.closeCreateModal);
  const setSelectedAgentId = useUiStore((s) => s.setSelectedAgentId);

  const onSubmit = useCallback(async (data: AgentFormData) => {
    try {
      const configObj = JSON.parse(data.configText) as Record<string, unknown>;
      const normalizedConfig = normalizeConfig(configObj);
      
      const payload: AgentCreate = {
        name: data.name,
        type: data.type,
        config: normalizedConfig,
      };
      
      const created = await createAgent(payload).unwrap();
      setSelectedAgentId(created.id);
      closeCreateModal();
    } catch (err) {
      console.error('Помилка створення агента:', err);
    }
  }, [createAgent, closeCreateModal, setSelectedAgentId]);

  return { onSubmit };
};
