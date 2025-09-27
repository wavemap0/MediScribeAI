import { useState } from "react";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Calendar, 
  User, 
  FileText, 
  Mic, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  ArrowLeft,
  Activity,
  Stethoscope,
  Download
} from "lucide-react";
import { usePatientHistory } from "@/hooks/usePatients";
import { useVisitSoapNotes } from "@/hooks/useSoapNotes";
import { format, isToday, isYesterday, isThisWeek, isThisMonth } from "date-fns";
import { type Visit, type SoapNote, type DictationSession } from "@shared/schema";

interface TimelineItem {
  id: string;
  type: 'visit' | 'soap-note' | 'dictation-session';
  date: Date;
  visit?: Visit;
  soapNote?: SoapNote;
  dictationSession?: DictationSession;
}

export default function PatientHistoryPage() {
  const { patientId } = useParams<{ patientId: string }>();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPeriod, setSelectedPeriod] = useState("all");
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);

  const { patient, visits, dictationSessions, soapNotes, isLoading, error } = usePatientHistory(patientId || "");
  
  // Get SOAP notes for the selected visit
  const { data: selectedVisitSoapNotes = [] } = useVisitSoapNotes(selectedVisit?.id || "");

  if (isLoading) {
    return (
      <div className="flex-1 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading patient history...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="flex-1 p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-destructive">
              <User className="h-8 w-8 mx-auto mb-2" />
              <p>Patient not found or failed to load</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Create timeline items from visits, dictation sessions, and SOAP notes
  const timelineItems: TimelineItem[] = [];
  
  // Add visits
  visits.forEach(visit => {
    timelineItems.push({
      id: `visit-${visit.id}`,
      type: 'visit',
      date: new Date(visit.visitDate),
      visit,
    });
  });

  // Add dictation sessions
  dictationSessions.forEach(session => {
    timelineItems.push({
      id: `dictation-${session.id}`,
      type: 'dictation-session',
      date: new Date(session.startedAt),
      dictationSession: session,
    });
  });

  // Add SOAP notes
  soapNotes.forEach(note => {
    timelineItems.push({
      id: `soap-${note.id}`,
      type: 'soap-note',
      date: new Date(note.createdAt),
      soapNote: note,
    });
  });

  // Filter timeline items based on search and period
  const filteredItems = timelineItems.filter((item) => {
    // Create searchable text based on item type
    let searchText = "";
    if (item.visit) {
      searchText = `${item.visit.visitType} ${item.visit.chiefComplaint || ""}`;
    } else if (item.dictationSession) {
      searchText = `dictation session ${item.dictationSession.rawTranscription || ""}`;
    } else if (item.soapNote) {
      searchText = `soap note ${item.soapNote.subjective || ""} ${item.soapNote.objective || ""} ${item.soapNote.assessment || ""} ${item.soapNote.plan || ""}`;
    }
    
    const matchesSearch = searchText.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    if (selectedPeriod === "today") return isToday(item.date);
    if (selectedPeriod === "week") return isThisWeek(item.date);
    if (selectedPeriod === "month") return isThisMonth(item.date);
    return true;
  });

  // Sort by date (most recent first)
  filteredItems.sort((a, b) => b.date.getTime() - a.date.getTime());

  const formatDateLabel = (date: Date) => {
    if (isToday(date)) return "Today";
    if (isYesterday(date)) return "Yesterday";
    if (isThisWeek(date)) return format(date, "EEEE");
    return format(date, "MMM dd, yyyy");
  };

  const getVisitStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in-progress': return 'secondary';
      case 'scheduled': return 'outline';
      case 'cancelled': return 'destructive';
      default: return 'outline';
    }
  };

  const exportPatientHistory = () => {
    const content = `Patient Medical History - ${patient.firstName} ${patient.lastName}
Date: ${format(new Date(), "MMMM dd, yyyy")}

PATIENT INFORMATION:
Name: ${patient.firstName} ${patient.lastName}
Date of Birth: ${format(new Date(patient.dateOfBirth), "MMMM dd, yyyy")}
${patient.phone ? `Phone: ${patient.phone}` : ""}
${patient.email ? `Email: ${patient.email}` : ""}
${patient.address ? `Address: ${patient.address}` : ""}

VISIT HISTORY:
${visits.map(visit => `
Date: ${format(new Date(visit.visitDate), "MMMM dd, yyyy")}
Type: ${visit.visitType}
Status: ${visit.status}
${visit.chiefComplaint ? `Chief Complaint: ${visit.chiefComplaint}` : ""}
`).join("\n")}

DICTATION SESSIONS:
${dictationSessions.length > 0 ? dictationSessions.map(session => `
Date: ${format(new Date(session.startedAt), "MMMM dd, yyyy 'at' h:mm a")}
Duration: ${Math.floor((session.duration || 0) / 60)}m ${(session.duration || 0) % 60}s
Status: ${session.status}
Visit: ${session.visitId}
Transcription: ${session.rawTranscription || "No transcription available"}
`).join("\n") : "No dictation sessions recorded"}

SOAP NOTES:
${soapNotes.length > 0 ? soapNotes.map(note => `
Date: ${format(new Date(note.createdAt), "MMMM dd, yyyy 'at' h:mm a")}
Type: ${note.isGenerated ? "AI Generated" : "Manual Entry"}
Visit: ${note.visitId}

SUBJECTIVE: ${note.subjective || "No information documented"}

OBJECTIVE: ${note.objective || "No information documented"}

ASSESSMENT: ${note.assessment || "No information documented"}

PLAN: ${note.plan || "No information documented"}
${note.additionalNotes ? `\nADDITIONAL NOTES: ${note.additionalNotes}` : ""}
`).join("\n") : "No SOAP notes recorded"}

SUMMARY:
Total Visits: ${visits.length}
Total Dictation Sessions: ${dictationSessions.length}
Total SOAP Notes: ${soapNotes.length}
Generated: ${format(new Date(), "MMMM dd, yyyy 'at' h:mm a")}`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `patient-history-${patient.firstName}-${patient.lastName}-${format(new Date(), "yyyy-MM-dd")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="sm" data-testid="button-back-to-dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground" data-testid="text-patient-name">
              {patient.firstName} {patient.lastName}
            </h1>
            <p className="text-muted-foreground">Patient Medical History</p>
          </div>
        </div>
        <Button 
          onClick={exportPatientHistory}
          variant="outline"
          data-testid="button-export-history"
        >
          <Download className="h-4 w-4 mr-2" />
          Export History
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patient Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Patient Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Date of Birth</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(patient.dateOfBirth), "MMMM dd, yyyy")}
                  </p>
                </div>
              </div>
              
              {patient.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Phone</p>
                    <p className="text-sm text-muted-foreground">{patient.phone}</p>
                  </div>
                </div>
              )}
              
              {patient.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{patient.email}</p>
                  </div>
                </div>
              )}
              
              {patient.address && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Address</p>
                    <p className="text-sm text-muted-foreground">{patient.address}</p>
                  </div>
                </div>
              )}
            </div>

            <Separator />

            {/* Statistics */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Total Visits</span>
                <Badge variant="secondary">{visits.length}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Dictation Sessions</span>
                <Badge variant="default">{dictationSessions.length}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">SOAP Notes</span>
                <Badge variant="outline">{soapNotes.length}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Last Activity</span>
                <span className="text-sm text-muted-foreground">
                  {timelineItems.length > 0 
                    ? format(new Date(Math.max(...timelineItems.map(item => item.date.getTime()))), "MMM dd")
                    : "None"
                  }
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Medical History Timeline */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Medical History
              </CardTitle>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Search visits..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-48"
                  data-testid="input-search-history"
                />
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger className="w-32" data-testid="select-period">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              {filteredItems.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-8 w-8 mx-auto mb-2" />
                  <p>No medical history found</p>
                  {searchTerm && <p className="text-sm">Try adjusting your search terms</p>}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredItems.map((item) => (
                    <Card 
                      key={item.id}
                      className={`cursor-pointer transition-colors hover-elevate ${
                        selectedVisit?.id === item.visit?.id ? 'ring-2 ring-primary' : ''
                      }`}
                      onClick={() => setSelectedVisit(item.visit || null)}
                      data-testid={`card-timeline-item-${item.id}`}
                    >
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                              <Stethoscope className="h-4 w-4 text-primary" />
                            </div>
                            <div>
                              <div className="font-medium text-foreground">
                                {item.visit?.visitType}
                              </div>
                              <div className="text-sm text-muted-foreground flex items-center gap-2">
                                <Calendar className="h-3 w-3" />
                                {formatDateLabel(item.date)}
                                <Clock className="h-3 w-3 ml-2" />
                                {format(item.date, "h:mm a")}
                              </div>
                            </div>
                          </div>
                          <Badge variant={getVisitStatusColor(item.visit?.status || "")}>
                            {item.visit?.status}
                          </Badge>
                        </div>
                        
                        {item.visit?.chiefComplaint && (
                          <div className="text-sm text-muted-foreground mb-2">
                            <strong>Chief Complaint:</strong> {item.visit.chiefComplaint}
                          </div>
                        )}

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Visit ID: {item.visit?.id}</span>
                          {item.visit?.status === 'completed' && (
                            <span className="flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              Documentation Available
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Visit Details Modal/Panel */}
      {selectedVisit && (
        <Card className="mt-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Visit Details - {format(new Date(selectedVisit.visitDate), "MMM dd, yyyy")}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Link href={`/dictation/${selectedVisit.id}`}>
                  <Button size="sm" variant="outline" data-testid="button-start-dictation">
                    <Mic className="h-4 w-4 mr-2" />
                    Start Dictation
                  </Button>
                </Link>
                <Link href={`/notes/${selectedVisit.id}`}>
                  <Button size="sm" variant="outline" data-testid="button-view-notes">
                    <FileText className="h-4 w-4 mr-2" />
                    View Notes
                  </Button>
                </Link>
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => setSelectedVisit(null)}
                  data-testid="button-close-details"
                >
                  ×
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Visit Information */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-2">Visit Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type:</span>
                      <span>{selectedVisit.visitType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge variant={getVisitStatusColor(selectedVisit.status)}>
                        {selectedVisit.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date:</span>
                      <span>{format(new Date(selectedVisit.visitDate), "MMM dd, yyyy 'at' h:mm a")}</span>
                    </div>
                    {selectedVisit.chiefComplaint && (
                      <div>
                        <span className="text-muted-foreground">Chief Complaint:</span>
                        <p className="mt-1">{selectedVisit.chiefComplaint}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* SOAP Notes Summary */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-foreground mb-2">Clinical Documentation</h4>
                  {selectedVisitSoapNotes.length > 0 ? (
                    <div className="space-y-2">
                      {selectedVisitSoapNotes.map((note) => (
                        <Card key={note.id} className="p-3">
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant={note.isGenerated ? "default" : "secondary"}>
                              {note.isGenerated ? "AI Generated" : "Manual"}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(note.createdAt), "MMM dd, h:mm a")}
                            </span>
                          </div>
                          {note.subjective && (
                            <div className="text-sm">
                              <strong>S:</strong> {note.subjective.substring(0, 100)}
                              {note.subjective.length > 100 && "..."}
                            </div>
                          )}
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <FileText className="h-6 w-6 mx-auto mb-2" />
                      <p className="text-sm">No clinical documentation yet</p>
                      {selectedVisit.status !== 'completed' && (
                        <p className="text-xs">Start dictation to create SOAP notes</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}