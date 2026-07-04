import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatApi } from '../api/chat';

export const useChat = (applicantId: string | undefined) => {
  const queryClient = useQueryClient();

  const sessionsQuery = useQuery({
    queryKey: ['chatSessions', applicantId],
    queryFn: () => chatApi.listSessions(applicantId!),
    enabled: !!applicantId,
  });

  const createSessionMutation = useMutation({
    mutationFn: () => chatApi.createSession(applicantId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatSessions', applicantId] });
    },
  });

  return {
    sessions: sessionsQuery.data || [],
    isLoadingSessions: sessionsQuery.isLoading,
    createSession: createSessionMutation.mutateAsync,
    isCreatingSession: createSessionMutation.isPending,
  };
};

export const useChatMessages = (sessionId: string | undefined) => {
  const queryClient = useQueryClient();

  const messagesQuery = useQuery({
    queryKey: ['chatMessages', sessionId],
    queryFn: () => chatApi.getMessages(sessionId!),
    enabled: !!sessionId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: (content: string) => chatApi.sendMessage(sessionId!, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages', sessionId] });
    },
  });

  return {
    messages: messagesQuery.data || [],
    isLoadingMessages: messagesQuery.isLoading,
    sendMessage: sendMessageMutation.mutateAsync,
    isSending: sendMessageMutation.isPending,
  };
};
