import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PatientVisitCard from "@/components/PatientVisitCard";
import { CalendarDays, Mic, FileText, Users, Clock, TrendingUp } from "lucide-react";

export default function Dashboard() {
  // Mock data for dashboard //todo: remove mock functionality
  const stats = [
    {
      title: "Today's Appointments",
      value: "8",
      change: "+2 from yesterday",
      icon: CalendarDays,
      color: "text-chart-1"
    },
    {
      title: "Active Dictations", 
      value: "3",
      change: "2 pending review",
      icon: Mic,
      color: "text-destructive"
    },
    {
      title: "Completed Notes",
      value: "12",
      change: "+5 today",
      icon: FileText,
      color: "text-chart-3"
    },
    {
      title: "Total Patients",
      value: "147",
      change: "+3 this week",
      icon: Users,
      color: "text-chart-4"
    }
  ];

  const todayPatients = [
    {
      patientName: "Sarah Johnson",
      patientId: "PT-2024-001",
      visitType: "Annual Physical",
      appointmentTime: new Date('2024-03-15T10:30:00'),
      chiefComplaint: "Routine annual checkup and medication review",
      status: "scheduled" as const
    },
    {
      patientName: "Michael Chen", 
      patientId: "PT-2024-002",
      visitType: "Follow-up",
      appointmentTime: new Date('2024-03-15T11:00:00'),
      chiefComplaint: "Persistent headaches, follow-up on treatment",
      status: "in-progress" as const
    },
    {
      patientName: "Emily Davis",
      patientId: "PT-2024-003", 
      visitType: "Consultation",
      appointmentTime: new Date('2024-03-15T11:30:00'),
      chiefComplaint: "Back pain after lifting injury",
      status: "scheduled" as const
    },
    {
      patientName: "Robert Kim",
      patientId: "PT-2024-004",
      visitType: "Urgent Care",
      appointmentTime: new Date('2024-03-15T12:00:00'),
      chiefComplaint: "Acute chest pain, needs immediate evaluation",
      status: "scheduled" as const
    }
  ];

  const recentActivity = [
    {
      action: "SOAP note completed",
      patient: "Jennifer Smith",
      time: "2 minutes ago",
      type: "success"
    },
    {
      action: "Dictation started",
      patient: "Michael Chen", 
      time: "15 minutes ago",
      type: "active"
    },
    {
      action: "Appointment scheduled",
      patient: "David Wilson",
      time: "1 hour ago", 
      type: "info"
    }
  ];

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome back, Dr. Wilson. Here's your clinical overview for today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} data-testid={`card-stat-${index}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid={`text-stat-value-${index}`}>
                {stat.value}
              </div>
              <p className="text-xs text-muted-foreground" data-testid={`text-stat-change-${index}`}>
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Today's Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {todayPatients.map((patient) => (
                <PatientVisitCard
                  key={patient.patientId}
                  {...patient}
                  onStartDictation={() => console.log(`Starting dictation for ${patient.patientName}`)}
                  onViewNotes={() => console.log(`Viewing notes for ${patient.patientName}`)}
                />
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-4">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-3" data-testid={`activity-${index}`}>
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'success' ? 'bg-chart-1' :
                    activity.type === 'active' ? 'bg-destructive' : 'bg-chart-4'
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-sm text-muted-foreground truncate">{activity.patient}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Avg. Visit Duration</span>
                <Badge variant="secondary" data-testid="text-avg-duration">18 min</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Notes Completed</span>
                <Badge variant="secondary" data-testid="text-notes-completed">94%</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">This Week</span>
                <Badge variant="secondary" data-testid="text-week-visits">23 visits</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}