import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { scoringApi } from '../api/scoring';

export const useScore = (applicantId: string | undefined) => {
  const queryClient = useQueryClient();

  const latestScoreQuery = useQuery({
    queryKey: ['score', 'latest', applicantId],
    queryFn: () => scoringApi.getLatestScore(applicantId!),
    enabled: !!applicantId,
  });

  const scoreHistoryQuery = useQuery({
    queryKey: ['score', 'history', applicantId],
    queryFn: () => scoringApi.getScoreHistory(applicantId!),
    enabled: !!applicantId,
  });

  const refreshScoreMutation = useMutation({
    mutationFn: () => scoringApi.refreshScore(applicantId!),
    onSuccess: () => {
      // Invalidate both latest and history after refreshing
      queryClient.invalidateQueries({ queryKey: ['score', 'latest', applicantId] });
      queryClient.invalidateQueries({ queryKey: ['score', 'history', applicantId] });
    },
  });

  return {
    latestScore: latestScoreQuery.data,
    isLoadingLatest: latestScoreQuery.isLoading,
    scoreHistory: scoreHistoryQuery.data,
    isLoadingHistory: scoreHistoryQuery.isLoading,
    refreshScore: refreshScoreMutation.mutateAsync,
    isRefreshing: refreshScoreMutation.isPending,
  };
};
