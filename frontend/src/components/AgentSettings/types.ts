import type { Agent } from '../../models/agent';

/**
 * Configuration for agent
 */
export interface AgentConfig {
  command_prefix?: string;
  integrations_enabled?: string[];
  rag_settings?: { temperature: number };
  calendar_settings?: unknown;
  trello_settings?: unknown;
}

/**
 * Agent configuration edit form props
 */
export interface AgentConfigEditFormProps {
  agent: Agent;
  onClose?: () => void;
  onSaved?: (agent: Agent) => void;
}

/**
 * Chat message structure
 */
export interface ChatMessage {
  id: string;
  author: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

/**
 * Chat history props
 */
export interface ChatHistoryProps {
  messages: ChatMessage[];
  isTyping?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
}

/**
 * Chat input props
 */
export interface ChatInputProps {
  onSend: (message: string) => void | Promise<void>;
  disabled?: boolean;
  agentId?: string;
}

/**
 * Typing indicator props
 */
export interface TypingIndicatorProps {
  isTyping?: boolean;
}

/**
 * Integration key type
 */
export type IntegrationKey = 'rag' | 'calendar' | 'trello';

/**
 * Integration selector props
 */
export interface IntegrationSelectorProps {
  selected: IntegrationKey[];
  onChange: (selected: IntegrationKey[]) => void;
  disabled?: boolean;
}

/**
 * Side panel props
 */
export interface SidePanelProps {
  isOpen?: boolean;
  onClose?: () => void;
  title?: string;
  children?: React.ReactNode;
}
