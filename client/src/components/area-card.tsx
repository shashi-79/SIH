import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, Users, ExternalLink } from "lucide-react";

interface AreaCardProps {
  areaId: string;
  location: string;
  size: number; // hectares
  status: "pending" | "registered" | "verified" | "issuing";
  registrar?: string;
  verifier?: string;
  registrationDate: string;
  maxSupply?: number;
  onViewDetails?: () => void;
}

export function AreaCard({
  areaId,
  location,
  size,
  status,
  registrar,
  verifier,
  registrationDate,
  maxSupply,
  onViewDetails
}: AreaCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case "pending":
        return "bg-yellow-500";
      case "registered":
        return "bg-blue-500";
      case "verified":
        return "bg-green-500";
      case "issuing":
        return "bg-purple-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusBadge = () => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="text-yellow-600">Pending Review</Badge>;
      case "registered":
        return <Badge variant="outline" className="text-blue-600">Registered</Badge>;
      case "verified":
        return <Badge variant="default">Verified</Badge>;
      case "issuing":
        return <Badge variant="outline" className="text-purple-600">Issuing Credits</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <Card className="hover-elevate" data-testid={`card-area-${areaId}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg font-semibold">
              Area #{areaId}
            </CardTitle>
            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
              <MapPin className="h-3 w-3" />
              {location}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
            {getStatusBadge()}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-muted-foreground">Size</div>
            <div className="font-medium">{size.toLocaleString()} hectares</div>
          </div>
          <div>
            <div className="text-muted-foreground">Registered</div>
            <div className="font-medium flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(registrationDate).toLocaleDateString()}
            </div>
          </div>
        </div>

        {maxSupply && (
          <div className="text-sm">
            <div className="text-muted-foreground">Max Credits</div>
            <div className="font-medium">{maxSupply.toLocaleString()} CO₂e tons</div>
          </div>
        )}

        <div className="space-y-2 text-xs">
          {registrar && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Registrar:</span>
              <code className="font-mono bg-muted px-1 rounded">
                {registrar.slice(0, 6)}...{registrar.slice(-4)}
              </code>
            </div>
          )}
          {verifier && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Verifier:</span>
              <code className="font-mono bg-muted px-1 rounded">
                {verifier.slice(0, 6)}...{verifier.slice(-4)}
              </code>
            </div>
          )}
        </div>

        <Button 
          variant="outline" 
          size="sm" 
          className="w-full gap-2"
          onClick={() => {
            console.log(`Viewing details for area ${areaId}`);
            onViewDetails?.();
          }}
          data-testid={`button-view-area-${areaId}`}
        >
          <ExternalLink className="h-3 w-3" />
          View Details
        </Button>
      </CardContent>
    </Card>
  );
}