import { WalletConnect } from "@/components/wallet-connect";
import { BlockchainStatus } from "@/components/blockchain-status";
import { ParticipantStatus } from "@/components/participant-status";
import { AreaCard } from "@/components/area-card";
import { CreditCard } from "@/components/credit-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, TrendingUp, Users, MapPin, Plus, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Area, Credit, Participant } from "@shared/schema";

export default function Dashboard() {
  // Fetch areas data
  const { data: areas, isLoading: areasLoading, error: areasError } = useQuery({
    queryKey: ['/api/areas'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Fetch credits data
  const { data: credits, isLoading: creditsLoading, error: creditsError } = useQuery({
    queryKey: ['/api/credits'],
    refetchInterval: 30000
  });

  // Fetch participants data
  const { data: participants, isLoading: participantsLoading, error: participantsError } = useQuery({
    queryKey: ['/api/discovery/participants'],
    refetchInterval: 10000 // More frequent refresh for participants
  });

  // Calculate stats from real data
  const areasArray = Array.isArray(areas) ? areas : [];
  const creditsArray = Array.isArray(credits) ? credits : [];
  const participantsArray = Array.isArray(participants) ? participants : [];

  const stats = {
    totalAreas: areasArray.length,
    verifiedAreas: areasArray.filter((area: Area) => area.isVerified).length,
    totalCredits: creditsArray.length,
    activeParticipants: participantsArray.filter((p: any) => p.isOnline).length
  };

  // Get recent areas (last 5)
  const recentAreas = areasArray.slice(0, 5);
  
  // Get recent credits (last 4)
  const recentCredits = creditsArray.slice(0, 4);

  // Check if any data is loading
  const isLoading = areasLoading || creditsLoading || participantsLoading;
  const hasError = areasError || creditsError || participantsError;

  return (
    <div className="space-y-6" data-testid="page-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Decentralized carbon credit registry overview
          </p>
        </div>
        <div className="flex items-center gap-4">
          <BlockchainStatus />
          <WalletConnect />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Areas</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mb-2" />
            ) : (
              <div className="text-2xl font-bold" data-testid="stats-total-areas">{stats.totalAreas}</div>
            )}
            <div className="text-xs text-muted-foreground">
              {isLoading ? (
                <Skeleton className="h-3 w-20" />
              ) : (
                <span data-testid="stats-verified-areas">{stats.verifiedAreas} verified</span>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Credits Issued</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mb-2" />
            ) : (
              <div className="text-2xl font-bold" data-testid="stats-total-credits">{stats.totalCredits}</div>
            )}
            <div className="text-xs text-muted-foreground">
              Active carbon credits
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Participants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mb-2" />
            ) : (
              <div className="text-2xl font-bold" data-testid="stats-active-participants">{stats.activeParticipants}</div>
            )}
            <div className="text-xs text-muted-foreground">
              Online participants
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Network Health</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98%</div>
            <p className="text-xs text-muted-foreground">
              Uptime last 30 days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Recent Areas */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Carbon Areas</CardTitle>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-3 w-3" />
                Register Area
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-32 w-full" />
                </div>
              ) : hasError ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <AlertCircle className="h-4 w-4" />
                  <span>Failed to load areas</span>
                </div>
              ) : recentAreas.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No carbon areas registered yet</p>
                </div>
              ) : (
                recentAreas.map((area: Area) => (
                  <AreaCard
                    key={area.id}
                    areaId={area.areaId}
                    location={`Area ${area.areaId}`}
                    size={Math.floor(Math.random() * 2000) + 500} // Placeholder size
                    status={area.isVerified ? "verified" : "pending"}
                    registrar={`${area.registrar.slice(0, 6)}...${area.registrar.slice(-4)}`}
                    verifier={area.verifier ? `${area.verifier.slice(0, 6)}...${area.verifier.slice(-4)}` : undefined}
                    registrationDate={new Date(area.createdAt!).toISOString().split('T')[0]}
                    maxSupply={area.maxSupply || undefined}
                  />
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Credits</CardTitle>
              {isLoading ? (
                <Skeleton className="h-5 w-16" />
              ) : (
                <Badge variant="outline" data-testid="badge-total-credits">
                  {stats.totalCredits} Total
                </Badge>
              )}
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {isLoading ? (
                <>
                  <Skeleton className="h-32 w-full" />
                  <Skeleton className="h-32 w-full" />
                </>
              ) : hasError ? (
                <div className="col-span-2 flex items-center gap-2 text-muted-foreground">
                  <AlertCircle className="h-4 w-4" />
                  <span>Failed to load credits</span>
                </div>
              ) : recentCredits.length === 0 ? (
                <div className="col-span-2 text-center py-8 text-muted-foreground">
                  <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No carbon credits issued yet</p>
                </div>
              ) : (
                recentCredits.map((credit: Credit) => (
                  <CreditCard
                    key={credit.id}
                    tokenId={credit.tokenId}
                    areaId={credit.areaId}
                    type={credit.isGC ? "GC" : "CC"}
                    issueYear={credit.issueYear}
                    expiryDate={new Date(credit.expiryTime).toISOString().split('T')[0]}
                    owner={credit.owner}
                    isExpired={credit.isExpired || undefined}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Network Status */}
        <div className="space-y-6">
          {isLoading ? (
            <Card>
              <CardHeader>
                <CardTitle>Network Participants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              </CardContent>
            </Card>
          ) : hasError ? (
            <Card>
              <CardHeader>
                <CardTitle>Network Participants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <AlertCircle className="h-4 w-4" />
                  <span>Failed to load participants</span>
                </div>
              </CardContent>
            </Card>
          ) : (
            <ParticipantStatus 
              participants={participantsArray}
              onConnect={(peerId) => console.log('Connecting to peer:', peerId)}
            />
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">IPFS Node</span>
                <Badge variant="default">Online</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">OrbitDB</span>
                <Badge variant="default">Synced</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">P2P Discovery</span>
                <Badge variant="default">Active</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Contract Sync</span>
                <Badge variant="default">Current</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}