export interface Agent {
  id: string;
  name: string;
  type: 'custom' | 'template';
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AgentsListProps {
  // Component receives nothing - all data from hook
}
