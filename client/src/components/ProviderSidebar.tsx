import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  FileText, 
  Mic, 
  Users, 
  Settings, 
  Stethoscope,
  Clock,
  BarChart3
} from "lucide-react";
import { Link, useLocation } from "wouter";

interface ProviderSidebarProps {
  providerName?: string;
  providerTitle?: string;
  activePatients?: number;
  todayAppointments?: number;
}

export default function ProviderSidebar({ 
  providerName = "Dr. Sarah Wilson",
  providerTitle = "Internal Medicine",
  activePatients = 12,
  todayAppointments = 8
}: ProviderSidebarProps) {
  const [location] = useLocation();

  const navigationItems = [
    {
      title: "Dashboard",
      url: "/",
      icon: BarChart3,
    },
    {
      title: "Today's Schedule",
      url: "/schedule",
      icon: Calendar,
      badge: todayAppointments,
    },
    {
      title: "Active Dictations",
      url: "/dictations",
      icon: Mic,
      badge: activePatients > 0 ? activePatients : undefined,
    },
    {
      title: "Patient Notes",
      url: "/notes",
      icon: FileText,
    },
    {
      title: "Patients",
      url: "/patients",
      icon: Users,
    },
  ];

  const quickActions = [
    {
      title: "New Dictation",
      url: "/dictation/new",
      icon: Mic,
    },
    {
      title: "Recent Visits",
      url: "/visits/recent",
      icon: Clock,
    },
  ];

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {getInitials(providerName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold truncate" data-testid="text-provider-name">
              {providerName}
            </h2>
            <p className="text-sm text-muted-foreground truncate" data-testid="text-provider-title">
              {providerTitle}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-3">
          <div className="flex items-center gap-1">
            <Stethoscope className="h-3 w-3 text-chart-1" />
            <span className="text-xs text-muted-foreground">Online</span>
          </div>
          <Badge variant="secondary" className="text-xs" data-testid="badge-active-patients">
            {activePatients} active
          </Badge>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-nav-${item.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="ml-auto text-xs">
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Quick Actions</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {quickActions.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    data-testid={`link-quick-${item.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild data-testid="link-settings">
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}