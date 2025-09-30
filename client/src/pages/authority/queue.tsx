import { useState, useMemo } from "react";
import { WorkQueueItem, WorkQueueItemData } from "@/components/work-queue-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Filter, Clock, AlertTriangle, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Request } from "@shared/schema";

export default function AuthorityQueue() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPriority, setSelectedPriority] = useState<string>("all");

  // Fetch requests data from API
  const { data: requests, isLoading, error } = useQuery<Request[]>({
    queryKey: ['/api/requests'],
    refetchInterval: 15000 // Refresh every 15 seconds for work queue
  });

  // Safely handle requests data
  const requestsArray = Array.isArray(requests) ? requests : [];

  // Convert requests to WorkQueueItemData format and calculate derived data
  const { workQueue, filteredQueue, queueByStatus, priorityCounts } = useMemo(() => {
    // Only show pending requests in the work queue
    const pendingRequests = requestsArray.filter(request => request.status === "pending");
    
    // Convert requests to WorkQueueItemData format
    const queue: WorkQueueItemData[] = pendingRequests.map(request => {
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
        status: "pending" as const, // All items in queue are pending
        estimatedTime: priority === "urgent" ? "30m" : 
                       priority === "high" ? "1h" : 
                       priority === "medium" ? "1.5h" : "2h"
      };
    });

    // Filter queue based on search and priority
    const filtered = queue.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (item.areaId && item.areaId.includes(searchTerm)) ||
                           item.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = selectedPriority === "all" || item.priority === selectedPriority;
      return matchesSearch && matchesPriority;
    });

    // For now, all items are pending since we only show pending requests
    // This structure allows for future expansion when we have real workflow states
    const byStatus = {
      pending: filtered, // All filtered items are pending
      in_review: [] as WorkQueueItemData[], // Empty for now - would need workflow state tracking
      requires_consensus: [] as WorkQueueItemData[], // Empty for now - would need consensus system
    };

    // Calculate priority counts
    const counts = {
      all: queue.length,
      urgent: queue.filter(item => item.priority === "urgent").length,
      high: queue.filter(item => item.priority === "high").length,
      medium: queue.filter(item => item.priority === "medium").length,
      low: queue.filter(item => item.priority === "low").length,
    };

    return { 
      workQueue: queue, 
      filteredQueue: filtered, 
      queueByStatus: byStatus, 
      priorityCounts: counts 
    };
  }, [requestsArray, searchTerm, selectedPriority]);

  return (
    <div className="space-y-6" data-testid="authority-queue">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Work Queue</h1>
          <p className="text-muted-foreground">
            Manage verification tasks and review submissions
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isLoading ? (
            <div className="flex gap-2">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-6 w-20" />
            </div>
          ) : (
            <>
              <Badge variant="outline" className="gap-1">
                <Clock className="h-3 w-3" />
                {workQueue.length} tasks
              </Badge>
              <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3 w-3" />
                {priorityCounts.urgent + priorityCounts.high} urgent
              </Badge>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Queue Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title, area ID, or task ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-queue"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(priorityCounts).map(([priority, count]) => (
              <Badge
                key={priority}
                variant={selectedPriority === priority ? "default" : "outline"}
                className="cursor-pointer hover-elevate"
                onClick={() => setSelectedPriority(priority)}
                data-testid={`filter-priority-${priority}`}
              >
                {priority === "all" ? "All" : priority.charAt(0).toUpperCase() + priority.slice(1)} ({count})
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Queue Tabs */}
      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending" className="gap-2">
            Pending
            {queueByStatus.pending.length > 0 && (
              <Badge variant="secondary">{queueByStatus.pending.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="in_review" className="gap-2">
            In Review
            {queueByStatus.in_review.length > 0 && (
              <Badge variant="secondary">{queueByStatus.in_review.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="requires_consensus" className="gap-2">
            Consensus Required
            {queueByStatus.requires_consensus.length > 0 && (
              <Badge variant="secondary">{queueByStatus.requires_consensus.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : error ? (
            <Card>
              <CardContent className="text-center py-8">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-muted-foreground">Failed to load pending tasks</p>
              </CardContent>
            </Card>
          ) : queueByStatus.pending.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-muted-foreground">No pending tasks</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {queueByStatus.pending.map((item) => (
                <WorkQueueItem
                  key={item.id}
                  item={item}
                  onReview={(id) => console.log('Review task:', id)}
                  onApprove={(id) => console.log('Quick approve:', id)}
                  onReject={(id) => console.log('Quick reject:', id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="in_review" className="space-y-4">
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : error ? (
            <Card>
              <CardContent className="text-center py-8">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-muted-foreground">Failed to load in-review tasks</p>
              </CardContent>
            </Card>
          ) : queueByStatus.in_review.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-muted-foreground">No tasks in review</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Tasks will appear here when review workflow is implemented
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {queueByStatus.in_review.map((item) => (
                <WorkQueueItem
                  key={item.id}
                  item={item}
                  onReview={(id) => console.log('Continue review:', id)}
                  showActions={false}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="requires_consensus" className="space-y-4">
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : error ? (
            <Card>
              <CardContent className="text-center py-8">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-muted-foreground">Failed to load consensus tasks</p>
              </CardContent>
            </Card>
          ) : queueByStatus.requires_consensus.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-muted-foreground">No consensus required</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Tasks will appear here when consensus system is implemented
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {queueByStatus.requires_consensus.map((item) => (
                <WorkQueueItem
                  key={item.id}
                  item={item}
                  onReview={(id) => console.log('View consensus:', id)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}