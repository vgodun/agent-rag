import axios from 'axios';
import type { AxiosInstance, AxiosError } from 'axios';
import type { Agent, AgentCreate, AgentUpdate, ErrorResponse } from '../models/agent';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT || '30000', 10);

interface ApiClientConfig {
  baseURL: string;
  timeout: number;
}

class APIClient {
  private client: AxiosInstance;

  constructor(config: ApiClientConfig) {
    this.client = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('API Error:', error);
        return Promise.reject(error);
      }
    );
  }

  async listAgents(skip = 0, limit = 10): Promise<{ items: Agent[]; total: number }> {
    try {
      const response = await this.client.get('/agents', {
        params: { skip, limit },
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async createAgent(data: AgentCreate): Promise<Agent> {
    try {
      const response = await this.client.post('/agents', data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getAgent(id: string): Promise<Agent> {
    try {
      const response = await this.client.get(`/agents/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateAgent(id: string, data: AgentUpdate): Promise<Agent> {
    try {
      const response = await this.client.patch(`/agents/${id}`, data);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deleteAgent(id: string): Promise<boolean> {
    try {
      await this.client.delete(`/agents/${id}`);
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async listTemplates(): Promise<{ items: unknown[]; total: number }> {
    try {
      const response = await this.client.get('/agents/templates');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getTemplate(id: string): Promise<unknown> {
    try {
      const response = await this.client.get(`/agents/templates/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async activateAgent(agentId: string, channelId: string): Promise<{ agentId: string; active: boolean; channels: string[]; updatedAt: string }> {
    try {
      const response = await this.client.post(`/agents/${agentId}/activate`, {
        channel_id: channelId,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async deactivateAgent(agentId: string, channelId: string): Promise<{ agentId: string; active: boolean; channels: string[]; updatedAt: string }> {
    try {
      const response = await this.client.post(`/agents/${agentId}/deactivate`, {
        channel_id: channelId,
      });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: AxiosError | unknown): Error {
    if (typeof error === 'object' && error !== null && 'isAxiosError' in (error as AxiosError)) {
      const axiosError = error as AxiosError<ErrorResponse>;
      const status = axiosError.response?.status;
      const data = axiosError.response?.data;
      const message = data?.message || (data as unknown as { detail?: string })?.detail || `Error ${status ?? ''}`.trim();
      return new Error(message || 'Unknown API error');
    }
    return new Error((error as { message?: string })?.message ?? 'Unknown error');
  }
}

export const apiClient = new APIClient({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
});

export default apiClient;
