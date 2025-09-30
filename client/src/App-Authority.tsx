import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AuthoritySidebar } from "@/components/authority-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";

// Import authority pages
import AuthorityDashboard from "@/pages/authority/dashboard";
import AuthorityQueue from "@/pages/authority/queue";
import AuthorityReviews from "@/pages/authority/reviews";
import Network from "@/pages/network";
import Participants from "@/pages/participants";
import NotFound from "@/pages/not-found";

interface AuthorityAppProps {
  userRole: string;
}

function AuthorityRouter() {
  return (
    <Switch>
      <Route path="/authority" component={AuthorityDashboard} />
      <Route path="/authority/queue" component={AuthorityQueue} />
      <Route path="/authority/reviews" component={AuthorityReviews} />
      <Route path="/authority/network" component={Network} />
      <Route path="/authority/participants" component={Participants} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function AuthorityApp({ userRole }: AuthorityAppProps) {
  // Custom sidebar width for the authority interface
  const style = {
    "--sidebar-width": "22rem",       // Slightly wider for authority features
    "--sidebar-width-icon": "4rem",   // default icon width
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AuthoritySidebar userRole={userRole} />
            <div className="flex flex-col flex-1">
              <header className="flex items-center justify-between p-4 border-b bg-muted/30">
                <div className="flex items-center gap-4">
                  <SidebarTrigger data-testid="button-sidebar-toggle" />
                  <div className="text-sm text-muted-foreground">
                    Authority Interface • {userRole}
                  </div>
                </div>
                <ThemeToggle />
              </header>
              <main className="flex-1 overflow-auto p-6">
                <AuthorityRouter />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}