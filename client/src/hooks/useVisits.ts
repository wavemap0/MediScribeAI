import { useQuery } from '@tanstack/react-query';
import type { Visit, Patient } from '@shared/schema';

interface VisitWithPatient extends Visit {
  patient: Patient;
}

export function useProviderVisits(providerId: string) {
  return useQuery<VisitWithPatient[]>({
    queryKey: ['/api/visits/provider', providerId],
    enabled: !!providerId,
  });
}

export function useVisit(visitId: string) {
  return useQuery<VisitWithPatient>({
    queryKey: ['/api/visits', visitId],
    enabled: !!visitId,
  });
}