import { useState } from "react";
import { AreaCard } from "@/components/area-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, Filter } from "lucide-react";

export default function Areas() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  // TODO: remove mock functionality
  const mockAreas = [
    {
      areaId: "001",
      location: "Amazon Rainforest, Brazil",
      size: 1250,
      status: "verified" as const,
      registrar: "0x123...abc",
      verifier: "0x456...def",
      registrationDate: "2024-01-15",
      maxSupply: 25000
    },
    {
      areaId: "002",
      location: "Pacific Northwest, USA",
      size: 850,
      status: "pending" as const,
      registrar: "0x789...ghi",
      registrationDate: "2024-02-20"
    },
    {
      areaId: "003",
      location: "Boreal Forest, Canada",
      size: 2100,
      status: "registered" as const,
      registrar: "0xabc...123",
      registrationDate: "2024-01-10"
    },
    {
      areaId: "004",
      location: "Congo Basin, DRC",
      size: 1800,
      status: "issuing" as const,
      registrar: "0xdef...456",
      verifier: "0x789...abc",
      registrationDate: "2023-12-05",
      maxSupply: 45000
    }
  ];

  const filteredAreas = mockAreas.filter(area => {
    const matchesSearch = area.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         area.areaId.includes(searchTerm);
    const matchesStatus = selectedStatus === "all" || area.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: mockAreas.length,
    pending: mockAreas.filter(a => a.status === "pending").length,
    registered: mockAreas.filter(a => a.status === "registered").length,
    verified: mockAreas.filter(a => a.status === "verified").length,
    issuing: mockAreas.filter(a => a.status === "issuing").length,
  };

  return (
    <div className="space-y-6" data-testid="page-areas">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Carbon Areas</h1>
          <p className="text-muted-foreground">
            Manage and monitor registered carbon sequestration areas
          </p>
        </div>
        <Button className="gap-2" data-testid="button-register-area">
          <Plus className="h-4 w-4" />
          Register New Area
        </Button>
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
                  placeholder="Search by location or area ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-areas"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(statusCounts).map(([status, count]) => (
              <Badge
                key={status}
                variant={selectedStatus === status ? "default" : "outline"}
                className="cursor-pointer hover-elevate"
                onClick={() => setSelectedStatus(status)}
                data-testid={`filter-${status}`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)} ({count})
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Areas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredAreas.map((area) => (
          <AreaCard
            key={area.areaId}
            {...area}
            onViewDetails={() => console.log(`View details for area ${area.areaId}`)}
          />
        ))}
      </div>

      {filteredAreas.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <div className="text-muted-foreground">
              <div className="text-lg font-medium mb-2">No areas found</div>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}