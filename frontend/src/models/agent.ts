export interface Agent {
  id: string;
  name: string;
  type: 'custom' | 'template';
  creatorUserId: string;
  config: Record<string, unknown>;
  configVersion: number;
  activeChannels: string[];
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface AgentCreate {
  name: string;
  type: 'custom' | 'template';
  config: Record<string, unknown>;
}

export type AgentUpdate = Partial<AgentCreate>;

export interface ErrorResponse {
  code: string;
  message: string;
  details?: unknown;
}
