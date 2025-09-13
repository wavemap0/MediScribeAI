import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Calendar, Clock, User, FileText, Phone } from "lucide-react";

interface PatientVisitCardProps {
  patientName: string;
  patientId: string;
  visitType: string;
  appointmentTime: Date;
  chiefComplaint?: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  onStartDictation?: () => void;
  onViewNotes?: () => void;
}

export default function PatientVisitCard({
  patientName,
  patientId,
  visitType,
  appointmentTime,
  chiefComplaint,
  status,
  onStartDictation,
  onViewNotes
}: PatientVisitCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'scheduled': return 'secondary';
      case 'in-progress': return 'destructive';
      case 'completed': return 'default';
      case 'cancelled': return 'outline';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Card className="hover-elevate cursor-pointer" data-testid={`card-patient-${patientId}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getInitials(patientName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold" data-testid="text-patient-name">{patientName}</h3>
              <p className="text-sm text-muted-foreground" data-testid="text-patient-id">
                ID: {patientId}
              </p>
            </div>
          </div>
          <Badge variant={getStatusColor()} data-testid="status-visit">
            {status.replace('-', ' ')}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Visit Details */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <span data-testid="text-visit-type">{visitType}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span data-testid="text-appointment-date">
              {appointmentTime.toLocaleDateString()}
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span data-testid="text-appointment-time">
              {appointmentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        {/* Chief Complaint */}
        {chiefComplaint && (
          <div className="p-3 bg-muted rounded-md">
            <p className="text-xs text-muted-foreground mb-1">Chief Complaint:</p>
            <p className="text-sm" data-testid="text-chief-complaint">{chiefComplaint}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {status === 'scheduled' || status === 'in-progress' ? (
            <Button 
              size="sm" 
              onClick={() => {
                console.log(`Starting dictation for patient ${patientName}`);
                onStartDictation?.();
              }}
              className="flex-1"
              data-testid="button-start-dictation"
            >
              <FileText className="h-4 w-4 mr-2" />
              {status === 'in-progress' ? 'Continue' : 'Start'} Dictation
            </Button>
          ) : null}
          
          {status === 'completed' && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => {
                console.log(`Viewing notes for patient ${patientName}`);
                onViewNotes?.();
              }}
              className="flex-1"
              data-testid="button-view-notes"
            >
              <FileText className="h-4 w-4 mr-2" />
              View Notes
            </Button>
          )}
          
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => console.log(`Contacting patient ${patientName}`)}
            data-testid="button-contact"
          >
            <Phone className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}