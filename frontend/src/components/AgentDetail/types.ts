import type { Agent } from '../../models/agent';

export type { Agent } from '../../models/agent';

export interface AgentConfig {
  command_prefix: string;
  integrations_enabled: Array<'rag' | 'calendar' | 'trello'>;
  rag_settings?: {
    chunk_size?: number;
    top_k?: number;
    temperature?: number;
    system_prompt?: string;
  };
  calendar_settings?: {
    google_account_id?: string;
    event_title_template?: string;
    detect_participants?: boolean;
  };
  trello_settings?: {
    board_id?: string;
    default_list_id?: string;
    label_prefix?: string;
  };
}

export interface AgentDetailProps {
  agent?: Agent;
  isLoading?: boolean;
  error?: string | null;
  onEdit?: (agent: Agent) => void;
  onDelete?: (agentId: string) => void;
  onActivate?: (agentId: string, channelId: string) => void;
  onDeactivate?: (agentId: string, channelId: string) => void;
}
