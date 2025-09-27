import { useState } from "react";
import { useParams } from "wouter";
import DictationInterface from "@/components/DictationInterface";
import SOAPNoteFormatter from "@/components/SOAPNoteFormatter";
import PatientVisitCard from "@/components/PatientVisitCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText } from "lucide-react";
import { useVisit } from "@/hooks/useVisits";
import { useCompleteDictationSession } from "@/hooks/useDictation";
import { useToast } from "@/hooks/use-toast";

export default function DictationPage() {
  const { visitId } = useParams<{ visitId: string }>();
  const [currentTranscription, setCurrentTranscription] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);

  const { toast } = useToast();
  const { data: visit, isLoading, error } = useVisit(visitId || "");
  const completeDictationMutation = useCompleteDictationSession();

  // Use either visit data from params or fallback to test data
  const currentPatient = visit ? {
    patientName: `${visit.patient.firstName} ${visit.patient.lastName}`,
    patientId: visit.patient.id,
    visitType: visit.visitType,
    appointmentTime: new Date(visit.visitDate),
    chiefComplaint: visit.chiefComplaint || undefined,
    status: visit.status as 'scheduled' | 'in-progress' | 'completed' | 'cancelled'
  } : {
    patientName: "Sarah Johnson",
    patientId: "patient-1", 
    visitType: "Annual Physical",
    appointmentTime: new Date(),
    chiefComplaint: "Routine annual checkup and medication review",
    status: "in-progress" as const
  };

  const handleTranscriptionUpdate = (text: string) => {
    setCurrentTranscription(text);
  };

  const handleRecordingStateChange = (recording: boolean) => {
    setIsRecording(recording);
    
    // Track session start time
    if (recording && !sessionStartTime) {
      setSessionStartTime(new Date());
    }
  };

  const handleCompleteDictation = async () => {
    if (!currentTranscription.trim() || !visitId || !visit) {
      toast({
        title: "Error",
        description: "No transcription available or visit not found",
        variant: "destructive",
      });
      return;
    }

    try {
      const duration = sessionStartTime ? 
        Math.floor((Date.now() - sessionStartTime.getTime()) / 1000) : 0;

      await completeDictationMutation.mutateAsync({
        visitId,
        providerId: "provider-1", // Using test provider ID
        transcription: currentTranscription,
        duration,
        startedAt: sessionStartTime?.toISOString() || new Date().toISOString(),
      });

      toast({
        title: "Success",
        description: "Dictation completed and SOAP note generated",
      });

      // Clear the transcription
      setCurrentTranscription("");
      setSessionStartTime(null);

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete dictation session",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex-1 p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="text-dictation-title">
          <FileText className="h-8 w-8" />
          Clinical Dictation
        </h1>
        <p className="text-muted-foreground">
          Record patient visit and generate structured SOAP notes
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column - Current Patient & Dictation */}
        <div className="xl:col-span-1 space-y-6">
          {/* Current Patient */}
          <Card>
            <CardHeader>
              <CardTitle>Current Patient</CardTitle>
            </CardHeader>
            <CardContent>
              <PatientVisitCard
                {...currentPatient}
                onStartDictation={() => console.log('Continue dictation')}
              />
            </CardContent>
          </Card>

          {/* Dictation Interface */}
          <DictationInterface
            onTranscriptionUpdate={handleTranscriptionUpdate}
            onRecordingStateChange={handleRecordingStateChange}
          />

          {/* Recording Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Session Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Status:</span>
                <span className={isRecording ? "text-destructive font-medium" : "text-muted-foreground"} data-testid="text-session-status">
                  {isRecording ? "Recording" : "Idle"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Visit Type:</span>
                <span data-testid="text-session-visit-type">{currentPatient.visitType}</span>
              </div>
              <div className="flex justify-between">
                <span>Started:</span>
                <span data-testid="text-session-start">
                  {currentPatient.appointmentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - SOAP Note */}
        <div className="xl:col-span-2">
          <SOAPNoteFormatter
            rawTranscription={currentTranscription}
            patientName={currentPatient.patientName}
            visitDate={currentPatient.appointmentTime}
          />
        </div>
      </div>

      {/* Raw Transcription History */}
      {currentTranscription && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Raw Transcription</CardTitle>
            <Separator />
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-32">
              <p className="text-sm leading-relaxed" data-testid="text-raw-transcription">
                {currentTranscription || "No transcription available yet. Start recording to see live transcription."}
              </p>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}