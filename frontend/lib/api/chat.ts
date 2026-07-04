import { apiClient } from './client';

export interface ChatSessionResponse {
  id: string;
  applicant_id: string;
  created_at: string;
}

export interface ChatMessageResponse {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

export const chatApi = {
  createSession: async (applicantId: string): Promise<ChatSessionResponse> => {
    const { data } = await apiClient.post<ChatSessionResponse>(`/chat/sessions?applicant_id=${applicantId}`);
    return data;
  },

  listSessions: async (applicantId: string): Promise<ChatSessionResponse[]> => {
    const { data } = await apiClient.get<ChatSessionResponse[]>(`/chat/sessions?applicant_id=${applicantId}`);
    return data;
  },

  getMessages: async (sessionId: string): Promise<ChatMessageResponse[]> => {
    const { data } = await apiClient.get<ChatMessageResponse[]>(`/chat/sessions/${sessionId}/messages`);
    return data;
  },

  sendMessage: async (sessionId: string, content: string): Promise<ChatMessageResponse> => {
    const { data } = await apiClient.post<ChatMessageResponse>(`/chat/sessions/${sessionId}/messages`, { content });
    return data;
  }
};
