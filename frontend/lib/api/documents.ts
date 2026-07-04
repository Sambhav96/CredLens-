import { apiClient } from './client';

export interface FinancialRecordResponse {
  id: string;
  applicant_id: string;
  filename: string;
  file_type: string;
  storage_path: string;
  file_size: number;
  status: string;
  error_message?: string;
  extracted_data?: any;
  created_at: string;
}

export const documentsApi = {
  uploadDocument: async (applicantId: string, file: File): Promise<FinancialRecordResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    
    // Note: The backend route is actually /applicants/{applicant_id}/records/upload
    // but the parameters in the router function also takes applicant_id.
    const { data } = await apiClient.post<FinancialRecordResponse>(`/applicants/${applicantId}/records/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },

  listDocuments: async (applicantId: string): Promise<FinancialRecordResponse[]> => {
    const { data } = await apiClient.get<FinancialRecordResponse[]>(`/applicants/${applicantId}/records`);
    return data;
  },

  getDocument: async (applicantId: string, docId: string): Promise<FinancialRecordResponse> => {
    const { data } = await apiClient.get<FinancialRecordResponse>(`/applicants/${applicantId}/records/${docId}`);
    return data;
  },

  deleteDocument: async (applicantId: string, docId: string): Promise<void> => {
    await apiClient.delete(`/applicants/${applicantId}/records/${docId}`);
  }
};
