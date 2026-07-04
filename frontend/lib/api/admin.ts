import { apiClient } from './client';

export interface AnalyticsSnapshotResponse {
  total_applicants: number;
  approval_rates: Record<string, number>;
  risk_distribution: Record<string, number>;
  trends: any;
}

export const adminApi = {
  getOverview: async (): Promise<AnalyticsSnapshotResponse> => {
    const { data } = await apiClient.get<AnalyticsSnapshotResponse>('/admin/analytics/overview');
    return data;
  },

  getRiskDistribution: async (): Promise<Record<string, number>> => {
    const { data } = await apiClient.get<Record<string, number>>('/admin/analytics/risk-distribution');
    return data;
  },

  getApprovalRates: async (): Promise<Record<string, number>> => {
    const { data } = await apiClient.get<Record<string, number>>('/admin/analytics/approval-rates');
    return data;
  }
};
