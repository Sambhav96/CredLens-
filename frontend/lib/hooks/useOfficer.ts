import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { officersApi } from '../api/officers';

export const useOfficerQueue = () => {
  const queueQuery = useQuery({
    queryKey: ['officerQueue'],
    queryFn: () => officersApi.getQueue(),
  });

  return {
    queue: queueQuery.data || [],
    isLoading: queueQuery.isLoading,
  };
};

export const useRecordDecision = () => {
  const queryClient = useQueryClient();

  const decisionMutation = useMutation({
    mutationFn: ({ applicantId, decision, notes }: { applicantId: string, decision: string, notes?: string }) => 
      officersApi.recordDecision(applicantId, decision, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['officerQueue'] });
    },
  });

  return {
    recordDecision: decisionMutation.mutateAsync,
    isRecording: decisionMutation.isPending,
  };
};
