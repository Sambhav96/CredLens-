import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/admin';

export const useAdminAnalytics = () => {
  const overviewQuery = useQuery({
    queryKey: ['adminOverview'],
    queryFn: () => adminApi.getOverview(),
  });

  const riskDistributionQuery = useQuery({
    queryKey: ['adminRiskDist'],
    queryFn: () => adminApi.getRiskDistribution(),
  });

  const approvalRatesQuery = useQuery({
    queryKey: ['adminApprovalRates'],
    queryFn: () => adminApi.getApprovalRates(),
  });

  return {
    overview: overviewQuery.data,
    riskDistribution: riskDistributionQuery.data,
    approvalRates: approvalRatesQuery.data,
    isLoading: overviewQuery.isLoading || riskDistributionQuery.isLoading || approvalRatesQuery.isLoading,
  };
};
