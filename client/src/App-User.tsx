import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";

// Import user pages
import Dashboard from "@/pages/dashboard";
import Areas from "@/pages/areas";
import Credits from "@/pages/credits";
import Verification from "@/pages/verification";
import Network from "@/pages/network";
import Participants from "@/pages/participants";
import NotFound from "@/pages/not-found";

function UserRouter() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/areas" component={Areas} />
      <Route path="/credits" component={Credits} />
      <Route path="/verification" component={Verification} />
      <Route path="/network" component={Network} />
      <Route path="/participants" component={Participants} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function UserApp() {
  // Custom sidebar width for the carbon credit application
  const style = {
    "--sidebar-width": "20rem",       // 320px for better navigation
    "--sidebar-width-icon": "4rem",   // default icon width
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full">
            <AppSidebar />
            <div className="flex flex-col flex-1">
              <header className="flex items-center justify-between p-4 border-b">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                <ThemeToggle />
              </header>
              <main className="flex-1 overflow-auto p-6">
                <UserRouter />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}