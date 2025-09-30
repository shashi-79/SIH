import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { web3Config } from "./lib/web3-config";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AuthoritySidebar } from "@/components/authority-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { RoleSwitcher } from "@/components/role-switcher";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Settings as SettingsIcon } from "lucide-react";

// Import user pages
import Dashboard from "@/pages/dashboard";
import Areas from "@/pages/areas";
import Credits from "@/pages/credits";
import Verification from "@/pages/verification";
import Network from "@/pages/network";
import Participants from "@/pages/participants";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

// Import authority pages
import AuthorityDashboard from "@/pages/authority/dashboard";
import AuthorityQueue from "@/pages/authority/queue";
import AuthorityReviews from "@/pages/authority/reviews";

type UserRole = "USER" | "AUTH0" | "AUTH1" | "AUTH2" | "AUTH3" | "AUTH4" | "MANAGER";
type InterfaceMode = "user" | "authority";

function UserRouter() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/areas" component={Areas} />
      <Route path="/credits" component={Credits} />
      <Route path="/verification" component={Verification} />
      <Route path="/network" component={Network} />
      <Route path="/participants" component={Participants} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthorityRouter() {
  return (
    <Switch>
      <Route path="/authority" component={AuthorityDashboard} />
      <Route path="/authority/queue" component={AuthorityQueue} />
      <Route path="/authority/reviews" component={AuthorityReviews} />
      <Route path="/authority/initial-review" component={AuthorityQueue} />
      <Route path="/authority/registration" component={AuthorityQueue} />
      <Route path="/authority/ownership" component={AuthorityQueue} />
      <Route path="/authority/ai-verify" component={AuthorityQueue} />
      <Route path="/authority/consensus" component={AuthorityQueue} />
      <Route path="/authority/conversion" component={AuthorityQueue} />
      <Route path="/authority/governance" component={AuthorityQueue} />
      <Route path="/authority/roles" component={AuthorityQueue} />
      <Route path="/authority/network" component={Network} />
      <Route path="/authority/participants" component={Participants} />
      <Route component={NotFound} />
    </Switch>
  );
}

function RouteGuard({ 
  currentRole, 
  currentMode, 
  setShowRoleSwitcher 
}: { 
  currentRole: UserRole, 
  currentMode: InterfaceMode, 
  setShowRoleSwitcher: (show: boolean) => void 
}) {
  const [location, navigate] = useLocation();
  const authorityRoles: UserRole[] = ["AUTH0", "AUTH1", "AUTH2", "AUTH3", "AUTH4", "MANAGER"];
  const isAuthority = authorityRoles.includes(currentRole);
  const effectiveMode = isAuthority && currentMode === "authority" ? "authority" : "user";

  useEffect(() => {
    const isAuthorityPath = location.startsWith('/authority');
    
    if (isAuthorityPath && effectiveMode !== "authority") {
      // Redirect to role switcher if trying to access authority pages without authority role/mode
      setShowRoleSwitcher(true);
      return;
    }
    
    if (!isAuthorityPath && effectiveMode === "authority") {
      // Redirect to authority dashboard when in authority mode but on user path
      navigate("/authority");
      return;
    }
  }, [location, effectiveMode, navigate, setShowRoleSwitcher]);

  return null;
}

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>("AUTH1");
  const [currentMode, setCurrentMode] = useState<InterfaceMode>("user");
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  const [location] = useLocation();

  const authorityRoles: UserRole[] = ["AUTH0", "AUTH1", "AUTH2", "AUTH3", "AUTH4", "MANAGER"];
  const isAuthority = authorityRoles.includes(currentRole);
  const effectiveMode = isAuthority && currentMode === "authority" ? "authority" : "user";

  // Determine sidebar width based on mode
  const style = {
    "--sidebar-width": effectiveMode === "authority" ? "22rem" : "20rem",
    "--sidebar-width-icon": "4rem",
  };

  if (showRoleSwitcher) {
    return (
      <WagmiProvider config={web3Config}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <div className="min-h-screen bg-background flex items-center justify-center p-6">
              <div className="w-full max-w-md space-y-4">
                <div className="text-center space-y-2">
                  <h1 className="text-2xl font-bold">Carbon Credit System</h1>
                  <p className="text-muted-foreground">
                    Configure your role and interface mode
                  </p>
                </div>

                <RoleSwitcher
                  currentRole={currentRole}
                  onRoleChange={setCurrentRole}
                  onModeSwitch={setCurrentMode}
                  currentMode={currentMode}
                />

                <Button 
                  className="w-full" 
                  onClick={() => setShowRoleSwitcher(false)}
                  data-testid="button-enter-system"
                >
                  Enter System
                </Button>
              </div>
            </div>
          </TooltipProvider>
        </QueryClientProvider>
      </WagmiProvider>
    );
  }

  return (
    <WagmiProvider config={web3Config}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <SidebarProvider style={style as React.CSSProperties}>
            <div className="flex h-screen w-full">
              {/* Route Guard */}
              <RouteGuard 
                currentRole={currentRole} 
                currentMode={currentMode} 
                setShowRoleSwitcher={setShowRoleSwitcher} 
              />

              {/* Sidebar - Authority or User */}
              {effectiveMode === "authority" ? (
                <AuthoritySidebar userRole={currentRole} />
              ) : (
                <AppSidebar />
              )}

              <div className="flex flex-col flex-1">
                <header className="flex items-center justify-between p-4 border-b">
                  <div className="flex items-center gap-4">
                    <SidebarTrigger data-testid="button-sidebar-toggle" />
                    {effectiveMode === "authority" && (
                      <div className="text-sm text-muted-foreground">
                        Authority Interface • {currentRole}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {currentRole} • {effectiveMode === "authority" ? "Authority" : "User"} View
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowRoleSwitcher(true)}
                      data-testid="button-show-role-switcher"
                    >
                      <SettingsIcon className="h-3 w-3" />
                    </Button>
                    <ThemeToggle />
                  </div>
                </header>

                <main className="flex-1 overflow-auto p-6">
                  {effectiveMode === "authority" ? <AuthorityRouter /> : <UserRouter />}
                </main>
              </div>
            </div>
          </SidebarProvider>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}