import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Leaf, ArrowRight, ExternalLink } from "lucide-react";

interface CreditCardProps {
  tokenId: string;
  areaId: string;
  type: "GC" | "CC"; // Green Credit or Carbon Credit
  issueYear: number;
  expiryDate: string;
  owner: string;
  isExpired?: boolean;
  onTransfer?: () => void;
  onView?: () => void;
}

export function CreditCard({
  tokenId,
  areaId,
  type,
  issueYear,
  expiryDate,
  owner,
  isExpired = false,
  onTransfer,
  onView
}: CreditCardProps) {
  const isGreenCredit = type === "GC";

  return (
    <Card 
      className={`hover-elevate ${isExpired ? 'opacity-60' : ''}`}
      data-testid={`card-credit-${tokenId}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Leaf className={`h-4 w-4 ${isGreenCredit ? 'text-green-500' : 'text-blue-500'}`} />
              Credit #{tokenId}
            </CardTitle>
            <div className="text-sm text-muted-foreground mt-1">
              Area #{areaId} • {issueYear}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge 
              variant={isGreenCredit ? "default" : "secondary"}
              className={isGreenCredit ? "bg-green-600" : "bg-blue-600"}
            >
              {type}
            </Badge>
            {isExpired && (
              <Badge variant="destructive" className="text-xs">
                Expired
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 text-sm">
          <div>
            <div className="text-muted-foreground">Owner</div>
            <code className="font-mono text-xs bg-muted px-2 py-1 rounded">
              {owner.slice(0, 6)}...{owner.slice(-4)}
            </code>
          </div>
          
          <div>
            <div className="text-muted-foreground">Expires</div>
            <div className="font-medium flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {new Date(expiryDate).toLocaleDateString()}
            </div>
          </div>
        </div>

        <div className="text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Token Standard:</span>
            <span>ERC-721</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">CO₂e Equivalent:</span>
            <span>1 ton</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1 gap-1"
            onClick={() => {
              console.log(`Viewing credit ${tokenId}`);
              onView?.();
            }}
            data-testid={`button-view-credit-${tokenId}`}
          >
            <ExternalLink className="h-3 w-3" />
            View
          </Button>
          
          {!isExpired && (
            <Button 
              variant="default" 
              size="sm" 
              className="flex-1 gap-1"
              onClick={() => {
                console.log(`Transferring credit ${tokenId}`);
                onTransfer?.();
              }}
              data-testid={`button-transfer-credit-${tokenId}`}
            >
              <ArrowRight className="h-3 w-3" />
              Transfer
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}