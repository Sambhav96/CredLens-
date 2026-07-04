import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { applicantsApi, ApplicantProfileResponse } from '../api/applicants';

export const useApplicantProfile = () => {
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ['applicantProfile'],
    queryFn: () => applicantsApi.getProfile(),
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: Partial<ApplicantProfileResponse>) => applicantsApi.updateProfile(data),
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(['applicantProfile'], updatedProfile);
    },
  });

  return {
    profile: profileQuery.data,
    isLoading: profileQuery.isLoading,
    error: profileQuery.error,
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdating: updateProfileMutation.isPending,
  };
};
