import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp,
  FileCheck,
  Users,
  Activity,
  Timer
} from "lucide-react";

interface AuthorityStatsProps {
  role: string;
}

export function AuthorityDashboardStats({ role }: AuthorityStatsProps) {
  // TODO: remove mock functionality - should come from API based on role
  const getStatsForRole = (userRole: string) => {
    const baseStats = {
      pendingTasks: Math.floor(Math.random() * 15) + 1,
      completedToday: Math.floor(Math.random() * 8) + 2,
      averageTime: Math.floor(Math.random() * 30) + 15,
      successRate: 95 + Math.floor(Math.random() * 5),
    };

    const roleSpecificStats: Record<string, any> = {
      AUTH0: {
        ...baseStats,
        title: "Initial Review Stats",
        specialMetric: { label: "Eligibility Rate", value: "89%" },
      },
      AUTH1: {
        ...baseStats,
        title: "Registration Stats", 
        specialMetric: { label: "Ownership Verified", value: "94%" },
      },
      AUTH2: {
        ...baseStats,
        title: "AI Verification Stats",
        specialMetric: { label: "Consensus Rate", value: "91%" },
      },
      AUTH3: {
        ...baseStats,
        title: "Conversion Stats",
        specialMetric: { label: "Credits Converted", value: "1,247" },
      },
      AUTH4: {
        ...baseStats,
        title: "Governance Stats",
        specialMetric: { label: "Proposals Active", value: "3" },
      },
    };

    return roleSpecificStats[userRole] || roleSpecificStats.AUTH1;
  };

  const stats = getStatsForRole(role);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.pendingTasks}</div>
          <p className="text-xs text-muted-foreground">
            Awaiting your review
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.completedToday}</div>
          <p className="text-xs text-muted-foreground">
            Tasks finished
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
          <Timer className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.averageTime}m</div>
          <p className="text-xs text-muted-foreground">
            Per task review
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{stats.specialMetric.label}</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.specialMetric.value}</div>
          <p className="text-xs text-muted-foreground">
            This month
          </p>
        </CardContent>
      </Card>
    </div>
  );
}