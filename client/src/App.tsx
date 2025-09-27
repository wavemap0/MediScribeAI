import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import ProviderSidebar from "@/components/ProviderSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import Dashboard from "@/pages/Dashboard";
import DictationPage from "@/pages/DictationPage";
import SoapNotesPage from "@/pages/SoapNotesPage";
import PatientHistoryPage from "@/pages/PatientHistoryPage";
import Schedule from "@/pages/Schedule";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/schedule" component={Schedule} />
      <Route path="/dictation/new" component={DictationPage} />
      <Route path="/dictation/:visitId" component={DictationPage} />
      <Route path="/dictations" component={DictationPage} />
      <Route path="/notes" component={SoapNotesPage} />
      <Route path="/notes/:visitId" component={() => <div className="p-6"><h1>Patient Notes</h1><p>Coming soon...</p></div>} />
      <Route path="/patients" component={() => <div className="p-6"><h1>Patients</h1><p>Coming soon...</p></div>} />
      <Route path="/patient/:patientId/history" component={PatientHistoryPage} />
      <Route path="/visits/recent" component={() => <div className="p-6"><h1>Recent Visits</h1><p>Coming soon...</p></div>} />
      <Route path="/settings" component={() => <div className="p-6"><h1>Settings</h1><p>Coming soon...</p></div>} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  // Custom sidebar width for healthcare application
  const style = {
    "--sidebar-width": "20rem",       // 320px for better content visibility
    "--sidebar-width-icon": "4rem",   // default icon width
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <ProviderSidebar 
              providerName="Dr. Sarah Wilson"
              providerTitle="Internal Medicine"
              activePatients={12}
              todayAppointments={8}
            />
            <div className="flex flex-col flex-1">
              <header className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="flex items-center gap-4">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <div>
                    <h2 className="text-lg font-semibold">HealthScribe</h2>
                    <p className="text-sm text-muted-foreground">Clinical Dictation Platform</p>
                  </div>
                </div>
                <ThemeToggle />
              </header>
              <main className="flex-1 overflow-auto">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}