import { useState, useMemo } from "react";
import { CreditCard } from "@/components/credit-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, Download, Coins, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Credit } from "@shared/schema";

export default function Credits() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");

  // Fetch credits data from API
  const { data: credits, isLoading, error } = useQuery<Credit[]>({
    queryKey: ['/api/credits'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Safely handle credits data
  const creditsArray = Array.isArray(credits) ? credits : [];

  // Memoized filtering and calculations for performance
  const { filteredCredits, typeCounts } = useMemo(() => {
    const filtered = creditsArray.filter(credit => {
      const matchesSearch = credit.tokenId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           credit.areaId.includes(searchTerm);
      
      let matchesType = selectedType === "all";
      if (!matchesType) {
        switch (selectedType) {
          case "CC":
            matchesType = !credit.isGC;
            break;
          case "GC":
            matchesType = credit.isGC;
            break;
          case "expired":
            matchesType = credit.isExpired || new Date(credit.expiryTime) < new Date();
            break;
        }
      }
      
      return matchesSearch && matchesType;
    });

    const counts = {
      all: creditsArray.length,
      CC: creditsArray.filter(c => !c.isGC).length,
      GC: creditsArray.filter(c => c.isGC).length,
      expired: creditsArray.filter(c => c.isExpired || new Date(c.expiryTime) < new Date()).length,
    };

    return { filteredCredits: filtered, typeCounts: counts };
  }, [creditsArray, searchTerm, selectedType]);

  return (
    <div className="space-y-6" data-testid="page-credits">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Carbon Credits</h1>
          <p className="text-muted-foreground">
            View and manage your carbon credit portfolio
          </p>
        </div>
        <Button variant="outline" className="gap-2" data-testid="button-export-credits">
          <Download className="h-4 w-4" />
          Export Portfolio
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mb-2" />
            ) : (
              <div className="text-2xl font-bold" data-testid="stats-total-credits">{typeCounts.all}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Active portfolio
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Carbon Credits</CardTitle>
            <Badge variant="secondary">CC</Badge>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mb-2" />
            ) : (
              <div className="text-2xl font-bold" data-testid="stats-cc-credits">{typeCounts.CC}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Regular credits
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Green Credits</CardTitle>
            <Badge variant="default" className="bg-green-600">GC</Badge>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mb-2" />
            ) : (
              <div className="text-2xl font-bold" data-testid="stats-gc-credits">{typeCounts.GC}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Premium credits
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <Badge variant="destructive">!</Badge>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-8 w-16 mb-2" />
            ) : (
              <div className="text-2xl font-bold" data-testid="stats-expired-credits">{typeCounts.expired}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Need renewal
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by token ID or area ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-credits"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(typeCounts).map(([type, count]) => (
              <Badge
                key={type}
                variant={selectedType === type ? "default" : "outline"}
                className="cursor-pointer hover-elevate"
                onClick={() => setSelectedType(type)}
                data-testid={`filter-${type}`}
              >
                {type.toUpperCase()} ({count})
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Credits Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-muted-foreground">
              <AlertCircle className="h-8 w-8 mx-auto mb-4 opacity-50" />
              <div className="text-lg font-medium mb-2">Failed to load credits</div>
              <p>Please try again later</p>
            </div>
          </CardContent>
        </Card>
      ) : filteredCredits.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-muted-foreground">
              <Coins className="h-8 w-8 mx-auto mb-4 opacity-50" />
              <div className="text-lg font-medium mb-2">
                {typeCounts.all === 0 ? "No credits available" : "No credits found"}
              </div>
              <p>
                {typeCounts.all === 0 
                  ? "Credits will appear here once they are issued" 
                  : "Try adjusting your search or filter criteria"}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCredits.map((credit) => (
            <CreditCard
              key={credit.id}
              tokenId={credit.tokenId}
              areaId={credit.areaId}
              type={credit.isGC ? "GC" : "CC"}
              issueYear={credit.issueYear}
              expiryDate={new Date(credit.expiryTime).toISOString().split('T')[0]}
              owner={credit.owner}
              isExpired={credit.isExpired || new Date(credit.expiryTime) < new Date()}
              onTransfer={() => console.log(`Transfer credit ${credit.tokenId}`)}
              onView={() => console.log(`View credit ${credit.tokenId}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}