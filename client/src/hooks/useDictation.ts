import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface StartDictationSessionData {
  visitId: string;
  providerId: string;
}

interface CompleteDictationSessionData {
  visitId: string;
  providerId: string;
  transcription: string;
  duration: number;
  startedAt: string;
}

export function useStartDictationSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: StartDictationSessionData) => {
      const response = await apiRequest('POST', '/api/dictation/start-session', data);
      return response.json();
    },
    onSuccess: () => {
      // Invalidate visits data to refresh status
      queryClient.invalidateQueries({ queryKey: ['/api/visits'] });
      queryClient.invalidateQueries({ queryKey: ['/api/visits/provider'] });
    },
  });
}

export function useCompleteDictationSession() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: CompleteDictationSessionData) => {
      const response = await apiRequest('POST', '/api/dictation/complete-session', data);
      return response.json();
    },
    onSuccess: () => {
      // Invalidate visits and SOAP notes data to refresh
      queryClient.invalidateQueries({ queryKey: ['/api/visits'] });
      queryClient.invalidateQueries({ queryKey: ['/api/visits/provider'] });
      queryClient.invalidateQueries({ queryKey: ['/api/soap-notes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/soap-notes/provider'] });
    },
  });
}