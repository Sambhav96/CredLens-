import { apiClient } from './client';

export interface ScoreResultResponse {
  id: string;
  applicant_id: string;
  score: number;
  risk_tier: string;
  confidence_interval: number;
  feature_breakdown?: any;
  created_at: string;
}

export interface ScoreHistoryResponse {
  id: string;
  score: number;
  risk_tier: string;
  created_at: string;
}

export const scoringApi = {
  getLatestScore: async (applicantId: string): Promise<ScoreResultResponse> => {
    const { data } = await apiClient.get<ScoreResultResponse>(`/scores/latest?applicant_id=${applicantId}`);
    return data;
  },

  getScoreHistory: async (applicantId: string): Promise<ScoreHistoryResponse[]> => {
    const { data } = await apiClient.get<ScoreHistoryResponse[]>(`/scores/history?applicant_id=${applicantId}`);
    return data;
  },

  refreshScore: async (applicantId: string): Promise<void> => {
    await apiClient.post(`/scores/refresh?applicant_id=${applicantId}`);
  }
};
