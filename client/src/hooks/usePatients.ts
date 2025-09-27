import { useQuery } from "@tanstack/react-query";
import { type Patient, type Visit, type SoapNote, type DictationSession } from "@shared/schema";

export function usePatient(patientId: string) {
  return useQuery<Patient>({
    queryKey: ['/api/patients', patientId],
    enabled: !!patientId,
  });
}

export function usePatients() {
  return useQuery<Patient[]>({
    queryKey: ['/api/patients'],
  });
}

export function usePatientVisits(patientId: string) {
  return useQuery<Visit[]>({
    queryKey: ['/api/visits/patient', patientId],
    enabled: !!patientId,
  });
}

export function usePatientDictationSessions(patientId: string) {
  return useQuery<DictationSession[]>({
    queryKey: ['/api/dictation-sessions/patient', patientId],
    enabled: !!patientId,
  });
}

export function usePatientSoapNotes(patientId: string) {
  return useQuery<SoapNote[]>({
    queryKey: ['/api/soap-notes/patient', patientId],
    enabled: !!patientId,
  });
}

// Combined hook to get patient with their complete medical history
export function usePatientHistory(patientId: string) {
  const patientQuery = usePatient(patientId);
  const visitsQuery = usePatientVisits(patientId);
  const dictationSessionsQuery = usePatientDictationSessions(patientId);
  const soapNotesQuery = usePatientSoapNotes(patientId);
  
  return {
    patient: patientQuery.data,
    visits: visitsQuery.data || [],
    dictationSessions: dictationSessionsQuery.data || [],
    soapNotes: soapNotesQuery.data || [],
    isLoading: patientQuery.isLoading || visitsQuery.isLoading || dictationSessionsQuery.isLoading || soapNotesQuery.isLoading,
    error: patientQuery.error || visitsQuery.error || dictationSessionsQuery.error || soapNotesQuery.error,
  };
}