import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PatientVisitCard from "@/components/PatientVisitCard";
import { Calendar, Clock } from "lucide-react";

export default function Schedule() {
  // Mock schedule data //todo: remove mock functionality
  const timeSlots = [
    {
      time: "09:00",
      patient: {
        patientName: "James Wilson",
        patientId: "PT-2024-005",
        visitType: "Consultation",
        appointmentTime: new Date('2024-03-15T09:00:00'),
        chiefComplaint: "Diabetes management and medication review",
        status: "completed" as const
      }
    },
    {
      time: "09:30",
      patient: null // Empty slot
    },
    {
      time: "10:00",
      patient: {
        patientName: "Sarah Johnson",
        patientId: "PT-2024-001", 
        visitType: "Annual Physical",
        appointmentTime: new Date('2024-03-15T10:00:00'),
        chiefComplaint: "Routine annual checkup and medication review",
        status: "scheduled" as const
      }
    },
    {
      time: "10:30",
      patient: {
        patientName: "Michael Chen",
        patientId: "PT-2024-002",
        visitType: "Follow-up", 
        appointmentTime: new Date('2024-03-15T10:30:00'),
        chiefComplaint: "Persistent headaches, follow-up on treatment",
        status: "in-progress" as const
      }
    },
    {
      time: "11:00",
      patient: {
        patientName: "Emily Davis",
        patientId: "PT-2024-003",
        visitType: "Consultation",
        appointmentTime: new Date('2024-03-15T11:00:00'), 
        chiefComplaint: "Back pain after lifting injury",
        status: "scheduled" as const
      }
    },
    {
      time: "11:30",
      patient: null // Empty slot
    },
    {
      time: "12:00",
      patient: {
        patientName: "Robert Kim",
        patientId: "PT-2024-004",
        visitType: "Urgent Care",
        appointmentTime: new Date('2024-03-15T12:00:00'),
        chiefComplaint: "Acute chest pain, needs immediate evaluation", 
        status: "scheduled" as const
      }
    }
  ];

  const todayStats = {
    total: timeSlots.filter(slot => slot.patient).length,
    completed: timeSlots.filter(slot => slot.patient?.status === 'completed').length,
    inProgress: timeSlots.filter(slot => slot.patient?.status === 'in-progress').length,
    remaining: timeSlots.filter(slot => slot.patient?.status === 'scheduled').length
  };

  return (
    <div className="flex-1 p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="text-schedule-title">
          <Calendar className="h-8 w-8" />
          Today's Schedule
        </h1>
        <p className="text-muted-foreground">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long',
            year: 'numeric', 
            month: 'long',
            day: 'numeric'
          })}
        </p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold" data-testid="text-total-appointments">{todayStats.total}</div>
            <p className="text-sm text-muted-foreground">Total</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-chart-1" data-testid="text-completed-appointments">{todayStats.completed}</div>
            <p className="text-sm text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-destructive" data-testid="text-inprogress-appointments">{todayStats.inProgress}</div>
            <p className="text-sm text-muted-foreground">In Progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-chart-4" data-testid="text-remaining-appointments">{todayStats.remaining}</div>
            <p className="text-sm text-muted-foreground">Remaining</p>
          </CardContent>
        </Card>
      </div>

      {/* Schedule Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Appointment Timeline
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {timeSlots.map((slot, index) => (
            <div key={index} className="flex gap-4" data-testid={`timeslot-${slot.time}`}>
              <div className="w-16 flex-shrink-0">
                <Badge variant="outline" className="w-full justify-center">
                  {slot.time}
                </Badge>
              </div>
              
              <div className="flex-1">
                {slot.patient ? (
                  <PatientVisitCard
                    {...slot.patient}
                    onStartDictation={() => console.log(`Starting dictation for ${slot.patient?.patientName}`)}
                    onViewNotes={() => console.log(`Viewing notes for ${slot.patient?.patientName}`)}
                  />
                ) : (
                  <Card className="border-dashed">
                    <CardContent className="p-4 text-center text-muted-foreground">
                      <p data-testid="text-empty-slot">Available time slot</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}