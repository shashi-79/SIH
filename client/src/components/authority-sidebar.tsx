import { 
  FileCheck, 
  List, 
  Vote, 
  Shield, 
  Activity, 
  Users, 
  Settings, 
  BarChart3,
  Clock,
  CheckCircle2
} from "lucide-react";
import { Link, useLocation } from "wouter";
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
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";

// Authority navigation items based on role
const getAuthorityNavItems = (role: string) => {
  const baseItems = [
    {
      title: "Dashboard",
      url: "/authority",
      icon: BarChart3,
      badge: null,
    },
    {
      title: "Work Queue",
      url: "/authority/queue",
      icon: List,
      badge: "12", // Mock pending items
    },
    {
      title: "Active Reviews",
      url: "/authority/reviews",
      icon: FileCheck,
      badge: "3",
    },
  ];

  // Role-specific items
  const roleItems: Record<string, any[]> = {
    AUTH0: [
      {
        title: "Initial Review",
        url: "/authority/initial-review",
        icon: Clock,
        badge: "7",
      },
    ],
    AUTH1: [
      {
        title: "Registration",
        url: "/authority/registration",
        icon: Shield,
        badge: "4",
      },
      {
        title: "Ownership Verify",
        url: "/authority/ownership",
        icon: CheckCircle2,
        badge: "2",
      },
    ],
    AUTH2: [
      {
        title: "AI Verification",
        url: "/authority/ai-verify",
        icon: Activity,
        badge: "5",
      },
      {
        title: "Consensus",
        url: "/authority/consensus",
        icon: Vote,
        badge: "1",
      },
    ],
    AUTH3: [
      {
        title: "Credit Conversion",
        url: "/authority/conversion",
        icon: Activity,
        badge: "6",
      },
    ],
    AUTH4: [
      {
        title: "Governance",
        url: "/authority/governance",
        icon: Settings,
        badge: "2",
      },
      {
        title: "Role Management",
        url: "/authority/roles",
        icon: Users,
        badge: null,
      },
    ],
  };

  return [...baseItems, ...(roleItems[role] || [])];
};

interface AuthoritySidebarProps {
  userRole?: string;
}

export function AuthoritySidebar({ userRole = "AUTH1" }: AuthoritySidebarProps) {
  const [location] = useLocation();
  const navItems = getAuthorityNavItems(userRole);

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          <div>
            <div className="font-semibold">Authority Panel</div>
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <Badge variant="outline" className="text-xs">
                {userRole}
              </Badge>
              Carbon Verifier
            </div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Verification Workflow</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location === item.url}
                    data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="ml-auto">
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
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/authority/network">
                    <Activity className="h-4 w-4" />
                    <span>Network Status</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/authority/participants">
                    <Users className="h-4 w-4" />
                    <span>Participants</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}