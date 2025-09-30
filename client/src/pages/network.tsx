import { ParticipantStatus } from "@/components/participant-status";
import { IpfsHashVerify } from "@/components/ipfs-hash-verify";
import { ConnectionHeartbeat } from "@/components/connection-heartbeat";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Network as NetworkIcon, Activity, Globe, Wifi, RefreshCw } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Network() {
  // Fetch real network participant data 
  const { data: participants, isLoading, error } = useQuery({
    queryKey: ['/api/discovery/p2p'],
    refetchInterval: 3000 // Refresh every 3 seconds for network monitoring
  });
  
  // Network discovery mutation
  const networkTestMutation = useMutation({
    mutationFn: () => apiRequest('/api/discovery/p2p'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/discovery/p2p'] });
    }
  });
  
  const participantData = participants || [];
  const onlineCount = participantData.filter((p: any) => p.isOnline).length;
  const ipfsNodesCount = participantData.filter((p: any) => p.supportsIpfs).length;

  return (
    <div className="space-y-6" data-testid="page-network">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Network Status</h1>
        <p className="text-muted-foreground">
          Monitor P2P network health and participant connectivity
        </p>
      </div>

      {/* Network Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connected Peers</CardTitle>
            <NetworkIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? '...' : onlineCount}</div>
            <p className="text-xs text-muted-foreground">
              Active connections
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Network Health</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {error ? 'N/A' : isLoading ? '...' : `${Math.round((onlineCount / Math.max(participantData.length, 1)) * 100)}%`}
            </div>
            <p className="text-xs text-muted-foreground">
              Connection rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">IPFS Nodes</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? '...' : ipfsNodesCount}</div>
            <p className="text-xs text-muted-foreground">
              IPFS capable
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Sync</CardTitle>
            <Wifi className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {error ? 'Error' : isLoading ? '...' : participantData.filter((p: any) => p.metadata).length}
            </div>
            <p className="text-xs text-muted-foreground">
              With metadata
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Participants */}
        <div className="space-y-6">
          <ParticipantStatus
            participants={participantData}
            onConnect={(peerId) => console.log('Connecting to peer:', peerId)}
          />

          <Card>
            <CardHeader>
              <CardTitle>Connection Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Auto-discovery</span>
                <Badge variant="default">Enabled</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">DHT Bootstrap</span>
                <Badge variant="default">Connected</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Relay Circuits</span>
                <Badge variant="outline">Available</Badge>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => networkTestMutation.mutate()}
                disabled={networkTestMutation.isPending}
                data-testid="button-refresh-network"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${networkTestMutation.isPending ? 'animate-spin' : ''}`} />
                {networkTestMutation.isPending ? 'Testing...' : 'Refresh Network Discovery'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Network Tools */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Network Diagnostics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Local Peer ID:</span>
                  <code className="text-xs">12D3...Q1z2</code>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Listen Addresses:</span>
                  <span className="text-xs">2 active</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bandwidth:</span>
                  <span className="text-xs">2.4 MB/s</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Latency (avg):</span>
                  <span className="text-xs">142ms</span>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <Button variant="outline" size="sm" className="w-full mb-2">
                  Run Network Test
                </Button>
                <Button variant="outline" size="sm" className="w-full">
                  Export Connection Info
                </Button>
              </div>
            </CardContent>
          </Card>

          <ConnectionHeartbeat participants={participantData} />
          
          <IpfsHashVerify
            onVerify={(result) => console.log('Network verification result:', result)}
          />
        </div>
      </div>
    </div>
  );
}