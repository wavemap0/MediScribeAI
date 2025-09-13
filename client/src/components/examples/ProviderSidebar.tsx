import { SidebarProvider } from "@/components/ui/sidebar";
import ProviderSidebar from '../ProviderSidebar';

export default function ProviderSidebarExample() {
  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <ProviderSidebar 
          providerName="Dr. Sarah Wilson"
          providerTitle="Internal Medicine" 
          activePatients={12}
          todayAppointments={8}
        />
        <div className="flex-1 p-4">
          <div className="text-center text-muted-foreground">
            <p>Main content area would be here</p>
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
}