import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Search, Calendar, User, Download, Edit3, Eye, Save, X } from "lucide-react";
import { useProviderSoapNotes, useUpdateSoapNote } from "@/hooks/useSoapNotes";
import { useProviderVisits } from "@/hooks/useVisits";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { type SoapNote } from "@shared/schema";

export default function SoapNotesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedNote, setSelectedNote] = useState<SoapNote | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedNote, setEditedNote] = useState<{
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
  }>({});

  const { toast } = useToast();
  const providerId = "provider-1"; // Using test provider ID
  
  const { data: soapNotes = [], isLoading, error } = useProviderSoapNotes(providerId);
  const { data: visits = [] } = useProviderVisits(providerId);
  const updateSoapNoteMutation = useUpdateSoapNote();

  // Create lookup map for visits to get patient info
  const visitMap = visits.reduce((acc, visit) => {
    acc[visit.id] = visit;
    return acc;
  }, {} as Record<string, any>);

  // Filter and search SOAP notes
  const filteredNotes = soapNotes.filter((note) => {
    const visit = visitMap[note.visitId];
    const patientName = visit ? `${visit.patient.firstName} ${visit.patient.lastName}` : "Unknown Patient";
    const searchText = `${patientName} ${note.subjective || ""} ${note.objective || ""} ${note.assessment || ""} ${note.plan || ""}`.toLowerCase();
    const matchesSearch = searchText.includes(searchTerm.toLowerCase());
    
    if (selectedFilter === "generated") return matchesSearch && note.isGenerated;
    if (selectedFilter === "manual") return matchesSearch && !note.isGenerated;
    if (selectedFilter === "recent") {
      const noteDate = new Date(note.createdAt);
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      return matchesSearch && noteDate >= threeDaysAgo;
    }
    return matchesSearch;
  });

  const handleEditStart = (note: SoapNote) => {
    setSelectedNote(note);
    setEditedNote({
      subjective: note.subjective || "",
      objective: note.objective || "",
      assessment: note.assessment || "",
      plan: note.plan || "",
    });
    setIsEditing(true);
  };

  const handleEditSave = async () => {
    if (!selectedNote) return;

    try {
      const updatedNote = await updateSoapNoteMutation.mutateAsync({
        id: selectedNote.id,
        updates: editedNote,
      });

      // Update the selected note to reflect changes immediately
      setSelectedNote(updatedNote);

      toast({
        title: "Success",
        description: "SOAP note updated successfully",
      });

      setIsEditing(false);
      setEditedNote({});
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update SOAP note",
        variant: "destructive",
      });
    }
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setEditedNote({});
  };

  const exportNote = (note: SoapNote) => {
    const visit = visitMap[note.visitId];
    const patientName = visit ? `${visit.patient.firstName} ${visit.patient.lastName}` : "Unknown Patient";
    
    const content = `SOAP Note - ${patientName}
Date: ${format(new Date(note.createdAt), "MMMM dd, yyyy")}
Visit Type: ${visit?.visitType || "N/A"}

SUBJECTIVE:
${note.subjective || "No information documented"}

OBJECTIVE:
${note.objective || "No information documented"}

ASSESSMENT:
${note.assessment || "No information documented"}

PLAN:
${note.plan || "No information documented"}


Generated: ${note.isGenerated ? "AI Generated" : "Manual Entry"}
${note.generatedAt ? `Generated At: ${format(new Date(note.generatedAt), "MMMM dd, yyyy 'at' h:mm a")}` : ""}
Last Modified: ${format(new Date(note.lastModified), "MMMM dd, yyyy 'at' h:mm a")}`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soap-note-${patientName.replace(/\s+/g, '-')}-${format(new Date(note.createdAt), "yyyy-MM-dd")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="flex-1 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading SOAP notes...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-destructive">
              <FileText className="h-8 w-8 mx-auto mb-2" />
              <p>Failed to load SOAP notes</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground" data-testid="text-page-title">SOAP Notes</h1>
        <p className="text-muted-foreground">View and manage clinical documentation</p>
      </div>

      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search notes by patient name or content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-notes"
          />
        </div>
        <Select value={selectedFilter} onValueChange={setSelectedFilter}>
          <SelectTrigger className="w-full sm:w-48" data-testid="select-filter">
            <SelectValue placeholder="Filter notes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Notes</SelectItem>
            <SelectItem value="generated">AI Generated</SelectItem>
            <SelectItem value="manual">Manual Entry</SelectItem>
            <SelectItem value="recent">Recent (3 days)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{soapNotes.length}</div>
              <div className="text-sm text-muted-foreground">Total Notes</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{soapNotes.filter(n => n.isGenerated).length}</div>
              <div className="text-sm text-muted-foreground">AI Generated</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{soapNotes.filter(n => !n.isGenerated).length}</div>
              <div className="text-sm text-muted-foreground">Manual Entry</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {soapNotes.filter(n => {
                  const noteDate = new Date(n.createdAt);
                  const today = new Date();
                  return noteDate.toDateString() === today.toDateString();
                }).length}
              </div>
              <div className="text-sm text-muted-foreground">Today</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Notes List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Clinical Notes ({filteredNotes.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              {filteredNotes.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-8 w-8 mx-auto mb-2" />
                  <p>No SOAP notes found</p>
                  {searchTerm && <p className="text-sm">Try adjusting your search terms</p>}
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredNotes.map((note) => {
                    const visit = visitMap[note.visitId];
                    const patientName = visit ? `${visit.patient.firstName} ${visit.patient.lastName}` : "Unknown Patient";
                    
                    return (
                      <Card 
                        key={note.id} 
                        className={`cursor-pointer transition-colors hover-elevate ${
                          selectedNote?.id === note.id ? 'ring-2 ring-primary' : ''
                        }`}
                        onClick={() => setSelectedNote(note)}
                        data-testid={`card-soap-note-${note.id}`}
                      >
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <div className="font-medium text-foreground flex items-center gap-2">
                                <User className="h-4 w-4" />
                                {patientName}
                              </div>
                              <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                <Calendar className="h-3 w-3" />
                                {format(new Date(note.createdAt), "MMM dd, yyyy")}
                              </div>
                            </div>
                            <Badge variant={note.isGenerated ? "default" : "secondary"}>
                              {note.isGenerated ? "AI Generated" : "Manual"}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {visit?.visitType || "Unknown Visit Type"}
                          </div>
                          {note.subjective && (
                            <div className="text-sm mt-2 line-clamp-2">
                              <strong>S:</strong> {note.subjective.substring(0, 100)}
                              {note.subjective.length > 100 && "..."}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Note Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Note Details
              </span>
              {selectedNote && (
                <div className="flex items-center gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => exportNote(selectedNote)}
                    data-testid="button-export-note"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                  {isEditing ? (
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        onClick={handleEditSave}
                        disabled={updateSoapNoteMutation.isPending}
                        data-testid="button-save-note"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={handleEditCancel}
                        data-testid="button-cancel-edit"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleEditStart(selectedNote)}
                      data-testid="button-edit-note"
                    >
                      <Edit3 className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  )}
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {selectedNote ? (
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  {/* Patient and Visit Info */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4" />
                      <strong>Patient:</strong> 
                      {visitMap[selectedNote.visitId] ? 
                        `${visitMap[selectedNote.visitId].patient.firstName} ${visitMap[selectedNote.visitId].patient.lastName}` : 
                        "Unknown Patient"
                      }
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4" />
                      <strong>Date:</strong> {format(new Date(selectedNote.createdAt), "MMMM dd, yyyy 'at' h:mm a")}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4" />
                      <strong>Visit Type:</strong> {visitMap[selectedNote.visitId]?.visitType || "Unknown"}
                    </div>
                  </div>

                  <Separator />

                  {/* SOAP Sections */}
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-foreground mb-2">SUBJECTIVE</h4>
                      {isEditing ? (
                        <Textarea
                          value={editedNote.subjective || ""}
                          onChange={(e) => setEditedNote(prev => ({ ...prev, subjective: e.target.value }))}
                          placeholder="Patient's reported symptoms and history..."
                          className="min-h-20"
                          data-testid="textarea-subjective"
                        />
                      ) : (
                        <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                          {selectedNote.subjective || "No information documented"}
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="font-medium text-foreground mb-2">OBJECTIVE</h4>
                      {isEditing ? (
                        <Textarea
                          value={editedNote.objective || ""}
                          onChange={(e) => setEditedNote(prev => ({ ...prev, objective: e.target.value }))}
                          placeholder="Clinical findings and examination results..."
                          className="min-h-20"
                          data-testid="textarea-objective"
                        />
                      ) : (
                        <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                          {selectedNote.objective || "No information documented"}
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="font-medium text-foreground mb-2">ASSESSMENT</h4>
                      {isEditing ? (
                        <Textarea
                          value={editedNote.assessment || ""}
                          onChange={(e) => setEditedNote(prev => ({ ...prev, assessment: e.target.value }))}
                          placeholder="Medical diagnosis and clinical reasoning..."
                          className="min-h-20"
                          data-testid="textarea-assessment"
                        />
                      ) : (
                        <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                          {selectedNote.assessment || "No information documented"}
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="font-medium text-foreground mb-2">PLAN</h4>
                      {isEditing ? (
                        <Textarea
                          value={editedNote.plan || ""}
                          onChange={(e) => setEditedNote(prev => ({ ...prev, plan: e.target.value }))}
                          placeholder="Treatment plan and follow-up instructions..."
                          className="min-h-20"
                          data-testid="textarea-plan"
                        />
                      ) : (
                        <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                          {selectedNote.plan || "No information documented"}
                        </div>
                      )}
                    </div>

                  </div>

                  <Separator />

                  {/* Metadata */}
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <div>Created: {format(new Date(selectedNote.createdAt), "MMMM dd, yyyy 'at' h:mm a")}</div>
                    <div>Last Modified: {format(new Date(selectedNote.lastModified), "MMMM dd, yyyy 'at' h:mm a")}</div>
                    {selectedNote.generatedAt && (
                      <div>Generated: {format(new Date(selectedNote.generatedAt), "MMMM dd, yyyy 'at' h:mm a")}</div>
                    )}
                    <div>Type: {selectedNote.isGenerated ? "AI Generated" : "Manual Entry"}</div>
                  </div>
                </div>
              </ScrollArea>
            ) : (
              <div className="flex items-center justify-center h-96 text-muted-foreground">
                <div className="text-center">
                  <FileText className="h-8 w-8 mx-auto mb-2" />
                  <p>Select a SOAP note to view details</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}