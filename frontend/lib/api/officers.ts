import { apiClient } from './client';

export interface OfficerActionResponse {
  id: string;
  decision: string;
  notes?: string;
  created_at: string;
}

export const officersApi = {
  getQueue: async (): Promise<any[]> => {
    const { data } = await apiClient.get<any[]>('/officer/queue');
    return data;
  },

  recordDecision: async (applicantId: string, decision: string, notes?: string): Promise<OfficerActionResponse> => {
    const { data } = await apiClient.post<OfficerActionResponse>(`/officer/applicants/${applicantId}/decision`, {
      decision,
      notes
    });
    return data;
  },

  compareApplicants: async (applicantIds: string[]): Promise<any[]> => {
    const { data } = await apiClient.post<any[]>('/officer/compare', { applicant_ids: applicantIds });
    return data;
  }
};
