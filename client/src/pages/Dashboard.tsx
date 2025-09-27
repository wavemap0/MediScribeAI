import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import PatientVisitCard from "@/components/PatientVisitCard";
import { CalendarDays, Mic, FileText, Users, Clock, TrendingUp } from "lucide-react";
import { useProviderVisits } from "@/hooks/useVisits";
import { useStartDictationSession } from "@/hooks/useDictation";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function Dashboard() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  
  // Use the test provider ID from our seeded data
  const providerId = "provider-1";
  const { data: visits, isLoading, error } = useProviderVisits(providerId);
  const startDictationMutation = useStartDictationSession();

  // Filter today's visits
  const today = new Date();
  const todayVisits = visits?.filter(visit => {
    const visitDate = new Date(visit.visitDate);
    return visitDate.toDateString() === today.toDateString();
  }) || [];

  // Calculate stats from real data
  const stats = [
    {
      title: "Today's Appointments",
      value: todayVisits.length.toString(),
      change: `${visits?.length || 0} total`,
      icon: CalendarDays,
      color: "text-chart-1"
    },
    {
      title: "Active Dictations", 
      value: todayVisits.filter(v => v.status === "in-progress").length.toString(),
      change: "in progress",
      icon: Mic,
      color: "text-destructive"
    },
    {
      title: "Completed Notes",
      value: todayVisits.filter(v => v.status === "completed").length.toString(),
      change: "today",
      icon: FileText,
      color: "text-chart-3"
    },
    {
      title: "Total Patients",
      value: new Set(visits?.map(v => v.patientId) || []).size.toString(),
      change: "unique patients",
      icon: Users,
      color: "text-chart-4"
    }
  ];

  const handleStartDictation = async (visitId: string) => {
    try {
      await startDictationMutation.mutateAsync({
        visitId,
        providerId
      });
      
      toast({
        title: "Dictation Started",
        description: "Redirecting to dictation interface...",
      });
      
      // Navigate to dictation page with visit ID
      navigate(`/dictation/${visitId}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start dictation session",
        variant: "destructive",
      });
    }
  };

  const handleViewNotes = (visitId: string) => {
    navigate(`/notes/${visitId}`);
  };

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
              {isLoading ? (
                <div className="text-center py-4 text-muted-foreground">
                  Loading visits...
                </div>
              ) : error ? (
                <div className="text-center py-4 text-destructive">
                  Error loading visits
                </div>
              ) : todayVisits.length === 0 ? (
                <div className="text-center py-4 text-muted-foreground">
                  No visits scheduled for today
                </div>
              ) : (
                todayVisits.map((visit) => (
                  <PatientVisitCard
                    key={visit.id}
                    patientName={`${visit.patient.firstName} ${visit.patient.lastName}`}
                    patientId={visit.patient.id}
                    visitType={visit.visitType}
                    appointmentTime={new Date(visit.visitDate)}
                    chiefComplaint={visit.chiefComplaint || undefined}
                    status={visit.status as 'scheduled' | 'in-progress' | 'completed' | 'cancelled'}
                    onStartDictation={() => handleStartDictation(visit.id)}
                    onViewNotes={() => handleViewNotes(visit.id)}
                  />
                ))
              )}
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