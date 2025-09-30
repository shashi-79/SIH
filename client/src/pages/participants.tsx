import { ParticipantStatus } from "@/components/participant-status";
import { BlockchainEvents } from "@/components/blockchain-events";
import { ParticipantAnnounce } from "@/components/participant-announce";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Shield, UserCheck, Settings, RefreshCw } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";

export default function Participants() {
  const [selectedParticipant, setSelectedParticipant] = useState<any>(null);
  
  // Fetch real participant data from backend
  const { data: participants, isLoading, error } = useQuery({
    queryKey: ['/api/discovery/participants'],
    refetchInterval: 5000 // Refresh every 5 seconds
  });
  
  // Create sample participants mutation
  const createSampleMutation = useMutation({
    mutationFn: () => apiRequest('/api/init/sample-participants', { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/discovery/participants'] });
    }
  });
  
  // Simulate P2P discovery
  const refreshDiscoveryMutation = useMutation({
    mutationFn: () => apiRequest('/api/discovery/p2p'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/discovery/participants'] });
    }
  });

  const participantData = participants || [];
  
  const roleCounts = {
    USER: participantData.filter((p: any) => p.role === "USER").length,
    AUTH0: participantData.filter((p: any) => p.role === "AUTH0").length,
    AUTH1: participantData.filter((p: any) => p.role === "AUTH1").length,
    AUTH2: participantData.filter((p: any) => p.role === "AUTH2").length,
    AUTH3: participantData.filter((p: any) => p.role === "AUTH3").length,
    AUTH4: participantData.filter((p: any) => p.role === "AUTH4").length,
    MANAGER: participantData.filter((p: any) => p.role === "MANAGER").length,
  };

  const onlineCount = participantData.filter((p: any) => p.isOnline).length;

  return (
    <div className="space-y-6" data-testid="page-participants">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Participants</h1>
        <p className="text-muted-foreground">
          Manage network participants and role assignments
        </p>
      </div>

      {/* Role Distribution */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Users</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? '...' : roleCounts.USER}</div>
            <p className="text-xs text-muted-foreground">Land owners</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AUTH0</CardTitle>
            <Shield className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? '...' : roleCounts.AUTH0}</div>
            <p className="text-xs text-muted-foreground">Reviewers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AUTH1</CardTitle>
            <Shield className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? '...' : roleCounts.AUTH1}</div>
            <p className="text-xs text-muted-foreground">Registrars</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AUTH2</CardTitle>
            <Shield className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? '...' : roleCounts.AUTH2}</div>
            <p className="text-xs text-muted-foreground">Verifiers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AUTH3</CardTitle>
            <Shield className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? '...' : roleCounts.AUTH3}</div>
            <p className="text-xs text-muted-foreground">Converters</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AUTH4</CardTitle>
            <Shield className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? '...' : roleCounts.AUTH4}</div>
            <p className="text-xs text-muted-foreground">Managers</p>
          </CardContent>
        </Card>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Online Now</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoading ? '...' : onlineCount}</div>
            <p className="text-xs text-muted-foreground">
              of {participantData.length} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Network Health</CardTitle>
            <Badge variant={error ? "destructive" : "default"}>
              {error ? "Error" : isLoading ? "Loading" : "Active"}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {error ? "N/A" : isLoading ? "..." : `${Math.round((onlineCount / Math.max(participantData.length, 1)) * 100)}%`}
            </div>
            <p className="text-xs text-muted-foreground">
              Connection rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Peer Discovery</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? "..." : participantData.filter((p: any) => p.metadata).length}
            </div>
            <p className="text-xs text-muted-foreground">
              With metadata
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Participants List */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ParticipantStatus
          participants={participantData}
          onConnect={(peerId) => {
            console.log('Connecting to peer:', peerId);
            const participant = participantData.find((p: any) => p.metadata?.peerId === peerId);
            if (participant) {
              setSelectedParticipant(participant);
            }
          }}
        />

        <div className="space-y-6">
          {selectedParticipant && (
            <BlockchainEvents 
              participantAddress={selectedParticipant.address}
            />
          )}
          
          <ParticipantAnnounce 
            participantId={selectedParticipant?.participantId}
            onSuccess={() => {
              setSelectedParticipant(null);
            }}
          />
          
          <Card>
            <CardHeader>
              <CardTitle>Network Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => createSampleMutation.mutate()}
                disabled={createSampleMutation.isPending}
                data-testid="button-create-sample"
              >
                {createSampleMutation.isPending ? 'Creating...' : 'Create Sample Participants'}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full"
                onClick={() => refreshDiscoveryMutation.mutate()}
                disabled={refreshDiscoveryMutation.isPending}
                data-testid="button-refresh-discovery"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshDiscoveryMutation.isPending ? 'animate-spin' : ''}`} />
                {refreshDiscoveryMutation.isPending ? 'Discovering...' : 'Refresh P2P Discovery'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}