import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { type SoapNote, type InsertSoapNote } from "@shared/schema";

export function useProviderSoapNotes(providerId: string) {
  return useQuery<SoapNote[]>({
    queryKey: ['/api/soap-notes/provider', providerId],
    enabled: !!providerId,
  });
}

export function useVisitSoapNotes(visitId: string) {
  return useQuery<SoapNote[]>({
    queryKey: ['/api/soap-notes/visit', visitId],
    enabled: !!visitId,
  });
}

export function useSoapNote(id: string) {
  return useQuery<SoapNote>({
    queryKey: ['/api/soap-notes', id],
    enabled: !!id,
  });
}

export function useCreateSoapNote() {
  return useMutation({
    mutationFn: async (data: InsertSoapNote) => {
      const response = await apiRequest('POST', '/api/soap-notes', data);
      return response.json();
    },
    onSuccess: (newNote) => {
      // Invalidate all SOAP note queries
      queryClient.invalidateQueries({ queryKey: ['/api/soap-notes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/soap-notes/provider'] });
      queryClient.invalidateQueries({ queryKey: ['/api/soap-notes/visit', newNote.visitId] });
      // Invalidate visits to refresh visit status
      queryClient.invalidateQueries({ queryKey: ['/api/visits'] });
      queryClient.invalidateQueries({ queryKey: ['/api/visits/provider'] });
    },
  });
}

export function useUpdateSoapNote() {
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<InsertSoapNote> }) => {
      const response = await apiRequest('PATCH', `/api/soap-notes/${id}`, updates);
      return response.json();
    },
    onSuccess: (updatedNote) => {
      // Invalidate all SOAP note queries
      queryClient.invalidateQueries({ queryKey: ['/api/soap-notes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/soap-notes/provider'] });
      queryClient.invalidateQueries({ queryKey: ['/api/soap-notes/visit', updatedNote.visitId] });
      queryClient.invalidateQueries({ queryKey: ['/api/soap-notes', updatedNote.id] });
      // Invalidate visits to refresh visit status
      queryClient.invalidateQueries({ queryKey: ['/api/visits'] });
      queryClient.invalidateQueries({ queryKey: ['/api/visits/provider'] });
    },
  });
}