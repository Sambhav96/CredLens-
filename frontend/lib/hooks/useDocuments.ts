import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsApi } from '../api/documents';

export const useDocuments = (applicantId: string | undefined) => {
  const queryClient = useQueryClient();

  const documentsQuery = useQuery({
    queryKey: ['documents', applicantId],
    queryFn: () => documentsApi.listDocuments(applicantId!),
    enabled: !!applicantId,
    // Poll every 5 seconds if any document is processing
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data && data.some(doc => doc.status === 'processing')) {
        return 5000;
      }
      return false;
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => documentsApi.uploadDocument(applicantId!, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', applicantId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (docId: string) => documentsApi.deleteDocument(applicantId!, docId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', applicantId] });
    },
  });

  return {
    documents: documentsQuery.data || [],
    isLoading: documentsQuery.isLoading,
    uploadDocument: uploadMutation.mutateAsync,
    isUploading: uploadMutation.isPending,
    deleteDocument: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  };
};
