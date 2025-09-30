import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Activity, Wifi, WifiOff, Clock } from "lucide-react";

interface ConnectionHeartbeatProps {
  participants: any[];
}

export function ConnectionHeartbeat({ participants }: ConnectionHeartbeatProps) {
  const [connectionStats, setConnectionStats] = useState<Record<string, {
    lastHeartbeat: Date;
    latency: number;
    status: 'online' | 'degraded' | 'offline' | 'recovering';
    consecutiveFailures: number;
    nextRetryAt?: Date;
  }>>({});
  
  // Use ref to access latest connectionStats without triggering effect
  const connectionStatsRef = useRef(connectionStats);
  connectionStatsRef.current = connectionStats;

  // Heartbeat mutation
  const heartbeatMutation = useMutation({
    mutationFn: async (participantId: string) => {
      const startTime = Date.now();
      const result = await apiRequest(`/api/connection/${participantId}/heartbeat`, {
        method: 'POST'
      });
      const latency = Date.now() - startTime;
      return { result, latency, participantId };
    },
    onSuccess: ({ latency, participantId }) => {
      setConnectionStats(prev => ({
        ...prev,
        [participantId]: {
          lastHeartbeat: new Date(),
          latency,
          status: latency < 150 ? 'online' : 'degraded', // Never mark successful heartbeat as offline
          consecutiveFailures: 0,
          nextRetryAt: undefined
        }
      }));
      
      // Invalidate connection queries to refresh UI
      queryClient.invalidateQueries({ queryKey: ['/api/discovery/participants'] });
    },
    onError: (error, participantId) => {
      const newFailureCount = (connectionStatsRef.current[participantId]?.consecutiveFailures || 0) + 1;
      const now = new Date();
      const nextRetryAt = newFailureCount >= 3 
        ? new Date(now.getTime() + 30000) // Retry in 30 seconds after 3 failures
        : undefined;
      
      setConnectionStats(prev => ({
        ...prev,
        [participantId]: {
          ...prev[participantId],
          lastHeartbeat: prev[participantId]?.lastHeartbeat || now,
          latency: prev[participantId]?.latency || 9999,
          status: newFailureCount >= 3 ? 'recovering' : 'offline',
          consecutiveFailures: newFailureCount,
          nextRetryAt
        }
      }));
    }
  });

  // Run heartbeat checks for all participants with connection metadata
  useEffect(() => {
    const runHeartbeats = () => {
      // Target all participants with connection metadata, not just currently online ones
      const eligibleParticipants = participants.filter((p: any) => 
        p.participantId && (p.connectionCid || p.metadata || p.isOnline)
      );
      
      const now = new Date();
      eligibleParticipants.forEach((participant: any) => {
        const stats = connectionStatsRef.current[participant.participantId];
        
        // Skip if we're waiting for retry timeout
        if (stats?.nextRetryAt && now < stats.nextRetryAt) {
          return;
        }
        
        heartbeatMutation.mutate(participant.participantId);
      });
    };

    // Initial heartbeat
    runHeartbeats();

    // Set up interval for heartbeat checks
    const interval = setInterval(() => {
      runHeartbeats();
    }, 10000); // Every 10 seconds

    return () => clearInterval(interval);
  }, [participants]); // Remove connectionStats dependency to prevent burst loops

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <Wifi className="h-4 w-4 text-green-500" />;
      case 'degraded':
        return <Activity className="h-4 w-4 text-yellow-500" />;
      case 'offline':
        return <WifiOff className="h-4 w-4 text-red-500" />;
      case 'recovering':
        return <Activity className="h-4 w-4 text-blue-500 animate-pulse" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'default';
      case 'degraded':
        return 'secondary';
      case 'offline':
        return 'destructive';
      case 'recovering':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const avgLatency = Object.values(connectionStats).length > 0 
    ? Math.round(Object.values(connectionStats).reduce((sum, stat) => sum + stat.latency, 0) / Object.values(connectionStats).length)
    : 0;

  const healthyConnections = Object.values(connectionStats).filter(stat => stat.status === 'online' || stat.status === 'degraded').length;
  const totalConnections = Object.values(connectionStats).length;
  const healthPercentage = totalConnections > 0 ? Math.round((healthyConnections / totalConnections) * 100) : 0;

  return (
    <Card data-testid="card-connection-heartbeat">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Connection Health Monitoring
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Overall Health Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold">{avgLatency}ms</div>
            <div className="text-xs text-muted-foreground">Avg Latency</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{healthyConnections}/{totalConnections}</div>
            <div className="text-xs text-muted-foreground">Healthy</div>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Network Health</span>
            <span>{healthPercentage}%</span>
          </div>
          <Progress value={healthPercentage} className="h-2" />
        </div>

        {/* Individual Connection Status */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Active Connections</h4>
          {Object.entries(connectionStats).map(([participantId, stats]) => {
            const participant = participants.find((p: any) => p.participantId === participantId);
            const timeSinceLastHeartbeat = Date.now() - stats.lastHeartbeat.getTime();
            const minutesAgo = Math.floor(timeSinceLastHeartbeat / (1000 * 60));
            
            return (
              <div
                key={participantId}
                className="flex items-center justify-between p-2 border rounded text-sm"
                data-testid={`connection-status-${participantId}`}
              >
                <div className="flex items-center gap-2">
                  {getStatusIcon(stats.status)}
                  <span className="font-mono text-xs">
                    {participant?.address?.slice(0, 8)}...
                  </span>
                  <Badge variant={getStatusColor(stats.status) as any} className="text-xs">
                    {stats.status}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{stats.latency}ms</span>
                  <span>
                    {minutesAgo === 0 ? 'now' : `${minutesAgo}m ago`}
                  </span>
                  {stats.consecutiveFailures > 0 && (
                    <Badge variant="outline" className="text-xs">
                      {stats.consecutiveFailures} fails
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
          
          {Object.keys(connectionStats).length === 0 && (
            <div className="text-center py-4 text-muted-foreground">
              <Activity className="h-8 w-8 mx-auto mb-2" />
              <p>No active connections</p>
              <p className="text-xs">Heartbeat monitoring will start when participants come online</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}