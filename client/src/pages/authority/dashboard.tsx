import { AuthorityDashboardStats } from "@/components/authority-dashboard-stats";
import { WorkQueueItem, WorkQueueItemData } from "@/components/work-queue-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Activity, 
  TrendingUp, 
  Clock, 
  Users,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Request } from "@shared/schema";

export default function AuthorityDashboard() {
  // TODO: This should come from user context or API
  const userRole = "AUTH1";
  
  // Fetch requests data from API
  const { data: requests, isLoading, error } = useQuery<Request[]>({
    queryKey: ['/api/requests'],
    refetchInterval: 15000 // Refresh every 15 seconds for work queue
  });

  // Safely handle requests data
  const requestsArray = Array.isArray(requests) ? requests : [];

  // Convert requests to WorkQueueItemData format and filter for urgent tasks
  const urgentTasks: WorkQueueItemData[] = requestsArray
    .filter(request => request.status === "pending") // Only show pending requests
    .slice(0, 3) // Show max 3 urgent tasks
    .map(request => {
      // Safely handle createdAt
      const createdAt = request.createdAt ? new Date(request.createdAt).toISOString() : new Date().toISOString();
      
      // Derive priority from request age
      const daysSinceSubmission = request.createdAt 
        ? Math.floor((Date.now() - new Date(request.createdAt).getTime()) / (1000 * 60 * 60 * 24))
        : 0;
      
      let priority: WorkQueueItemData['priority'] = "medium";
      if (daysSinceSubmission >= 3) priority = "urgent";
      else if (daysSinceSubmission >= 2) priority = "high";
      else if (daysSinceSubmission <= 0) priority = "low";

      return {
        id: request.requestId,
        type: "registration" as const,
        title: `Registration Request ${request.requestId}`,
        areaId: undefined, // Requests don't have areaId yet
        location: "Location TBD", // This would need to come from IPFS metadata
        submitter: request.requester,
        submittedAt: createdAt,
        priority,
        status: "pending" as const,
        estimatedTime: priority === "urgent" ? "30m" : 
                       priority === "high" ? "1h" : 
                       priority === "medium" ? "1.5h" : "2h"
      };
    });

  // Generate recent activity from processed requests only
  const recentActivity = requestsArray
    .filter(request => request.status === "approved" || request.status === "rejected")
    .slice(0, 3)
    .map((request, index) => ({
      id: `activity-${index}`,
      action: request.status === "approved" ? "Approved registration request" : "Rejected registration request",
      areaId: request.requestId,
      timestamp: request.createdAt ? new Date(request.createdAt).toLocaleDateString() : "Unknown",
      status: request.status === "approved" ? "success" : "rejected"
    }));

  return (
    <div className="space-y-6" data-testid="authority-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Authority Dashboard</h1>
          <p className="text-muted-foreground">
            {userRole} verification workspace and task management
          </p>
        </div>
        <Badge variant="outline" className="text-sm">
          Role: {userRole}
        </Badge>
      </div>

      {/* Stats */}
      <AuthorityDashboardStats role={userRole} />

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Urgent Tasks */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-500" />
                Urgent Tasks
              </CardTitle>
              <Button variant="outline" size="sm" data-testid="button-view-all-tasks">
                View All
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-24 w-full" />
                </div>
              ) : error ? (
                <div className="text-center py-8 text-muted-foreground">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Failed to load urgent tasks</p>
                </div>
              ) : urgentTasks.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No urgent tasks at the moment</p>
                </div>
              ) : (
                urgentTasks.map((task) => (
                  <WorkQueueItem
                    key={task.id}
                    item={task}
                    onReview={(id) => console.log('Review task:', id)}
                    onApprove={(id) => console.log('Approve task:', id)}
                    onReject={(id) => console.log('Reject task:', id)}
                  />
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">98%</div>
                  <div className="text-xs text-muted-foreground">Approval Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">23m</div>
                  <div className="text-xs text-muted-foreground">Avg Response</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">47</div>
                  <div className="text-xs text-muted-foreground">Tasks This Week</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">91%</div>
                  <div className="text-xs text-muted-foreground">Quality Score</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Activity & Network */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : error ? (
                <div className="text-center py-8 text-muted-foreground">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Failed to load recent activity</p>
                </div>
              ) : recentActivity.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No recent activity</p>
                </div>
              ) : (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between p-3 border rounded">
                    <div className="space-y-1">
                      <div className="text-sm font-medium">{activity.action}</div>
                      <div className="text-xs text-muted-foreground">
                        Request {activity.areaId} • {activity.timestamp}
                      </div>
                    </div>
                    <Badge 
                      variant={activity.status === "success" ? "default" : "secondary"}
                      className={activity.status === "success" ? "bg-green-600" : ""}
                    >
                      {activity.status === "success" ? (
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                      ) : (
                        <Clock className="h-3 w-3 mr-1" />
                      )}
                      {activity.status}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Network Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Connected Peers:</span>
                  <span className="font-medium">12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Active Authorities:</span>
                  <span className="font-medium">8</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Consensus Health:</span>
                  <span className="font-medium text-green-600">Excellent</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">IPFS Sync:</span>
                  <span className="font-medium text-green-600">100%</span>
                </div>
              </div>

              <Button variant="outline" size="sm" className="w-full">
                View Network Details
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}