import { useState, useEffect } from "react";
import { useAccount, useChainId, useBlockNumber } from "wagmi";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Activity, AlertCircle, CheckCircle2 } from "lucide-react";
import { getNetworkName } from "@/lib/web3-config";

interface BlockchainStatusProps {
  network?: string;
}

export function BlockchainStatus({ network }: BlockchainStatusProps) {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { data: blockNumber, isError, isLoading } = useBlockNumber({
    watch: true,
    query: {
      refetchInterval: 12000, // Refetch every 12 seconds
    },
  });
  
  const [status, setStatus] = useState<"connected" | "connecting" | "disconnected">("disconnected");
  const networkName = network || getNetworkName(chainId);

  useEffect(() => {
    if (isConnected) {
      if (isLoading) {
        setStatus("connecting");
      } else if (isError) {
        setStatus("disconnected");
      } else {
        setStatus("connected");
      }
    } else {
      setStatus("disconnected");
    }
  }, [isConnected, isLoading, isError]);

  const getStatusIcon = () => {
    switch (status) {
      case "connected":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "connecting":
        return <Activity className="h-4 w-4 text-yellow-500 animate-pulse" />;
      case "disconnected":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "connected":
        return "bg-green-500";
      case "connecting":
        return "bg-yellow-500";
      case "disconnected":
        return "bg-red-500";
    }
  };

  return (
    <Card className="p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <div className="text-sm font-medium">
              {networkName}
            </div>
            <div className="text-xs text-muted-foreground">
              Block #{blockNumber ? Number(blockNumber).toLocaleString() : "Loading..."}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
          <Badge 
            variant={status === "connected" ? "default" : "secondary"}
            data-testid="badge-blockchain-status"
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        </div>
      </div>
    </Card>
  );
}