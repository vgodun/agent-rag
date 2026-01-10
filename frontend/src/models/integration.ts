export type IntegrationKey = 'rag' | 'calendar' | 'trello';

export interface IntegrationInfo {
  key: IntegrationKey;
  name: string;
  description: string;
  requiresAuth: boolean;
  enabledByDefault: boolean;
}

export interface IntegrationListResponse {
  items: IntegrationInfo[];
  total: number;
}
