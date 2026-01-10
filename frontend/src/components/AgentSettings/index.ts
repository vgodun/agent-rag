/**
 * AgentSettings components module
 * Exports all components, types, and schemas for agent configuration
 */

// Components
export { default as AgentConfigEditForm } from './AgentConfigEditForm';
export { default as ChatHistory } from './ChatHistory';
export { default as ChatInput } from './ChatInput';
export { default as IntegrationSelector } from './IntegrationSelector';
export { default as SidePanel } from './SidePanel';
export { default as TypingIndicator } from './TypingIndicator';

// Types
export type {
  AgentConfig,
  AgentConfigEditFormProps,
  ChatMessage,
  ChatHistoryProps,
  ChatInputProps,
  TypingIndicatorProps,
  IntegrationKey,
  IntegrationSelectorProps,
  SidePanelProps,
} from './types';

// Schemas
export {
  agentConfigEditFormSchema,
  chatInputSchema,
  integrationSelectorSchema,
} from './schema';

