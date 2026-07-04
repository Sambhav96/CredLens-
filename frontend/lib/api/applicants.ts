import { apiClient } from './client';

export interface ApplicantProfileResponse {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  phone?: string;
  address?: string;
  employment_type?: string;
  monthly_income?: number;
  occupation?: string;
  kyc_status: string;
}

export const applicantsApi = {
  getProfile: async (): Promise<ApplicantProfileResponse> => {
    const { data } = await apiClient.get<ApplicantProfileResponse>('/applicants/profile');
    return data;
  },

  updateProfile: async (profileData: any): Promise<ApplicantProfileResponse> => {
    const { data } = await apiClient.patch<ApplicantProfileResponse>('/applicants/profile', profileData);
    return data;
  }
};
