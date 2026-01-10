import { create } from 'zustand';

interface Agent {
  id: string;
  name: string;
  type: 'custom' | 'template';
  creator_user_id: string;
  config: Record<string, unknown>;
  config_version: number;
  active_channels: string[];
  created_at: string;
  updated_at: string;
}

interface AgentStoreState {
  agents: Agent[];
  selectedAgentId: string | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  setAgents: (agents: Agent[]) => void;
  setSelectedAgentId: (id: string | null) => void;
  setIsLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchAgents: () => Promise<void>;
  createAgent: (agent: Partial<Agent>) => Promise<Agent | null>;
  updateAgent: (id: string, updates: Partial<Agent>) => Promise<Agent | null>;
  deleteAgent: (id: string) => Promise<boolean>;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const useAgentStore = create<AgentStoreState>((set) => ({
  agents: [],
  selectedAgentId: null,
  isLoading: false,
  error: null,

  setAgents: (agents) => set({ agents }),
  setSelectedAgentId: (id) => set({ selectedAgentId: id }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  fetchAgents: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/agents`);
      if (!response.ok) throw new Error('Failed to fetch agents');
      const data = await response.json();
      set({ agents: data.items || [] });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      set({ error: errorMsg });
    } finally {
      set({ isLoading: false });
    }
  },

  createAgent: async (agentData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/agents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(agentData),
      });
      if (!response.ok) throw new Error('Failed to create agent');
      const agent = await response.json();
      set((state) => ({
        agents: [...state.agents, agent],
      }));
      return agent;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      set({ error: errorMsg });
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  updateAgent: async (id, updates) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/agents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error('Failed to update agent');
      const updated = await response.json();
      set((state) => ({
        agents: state.agents.map((a) => (a.id === id ? updated : a)),
      }));
      return updated;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      set({ error: errorMsg });
      return null;
    } finally {
      set({ isLoading: false });
    }
  },

  deleteAgent: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_BASE_URL}/agents/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete agent');
      set((state) => ({
        agents: state.agents.filter((a) => a.id !== id),
      }));
      return true;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      set({ error: errorMsg });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },
}));
