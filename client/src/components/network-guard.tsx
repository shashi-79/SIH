import { useEffect } from "react";
import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { areContractsDeployed, getNetworkName, chains } from "@/lib/web3-config";

interface NetworkGuardProps {
  children: React.ReactNode;
  onNetworkReady?: (chainId: number) => void;
}

export function NetworkGuard({ children, onNetworkReady }: NetworkGuardProps) {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const { toast } = useToast();

  const contractsDeployed = areContractsDeployed(chainId);
  const networkName = getNetworkName(chainId);
  const isSupported = chains.some(chain => chain.id === chainId);

  useEffect(() => {
    if (isConnected && contractsDeployed) {
      onNetworkReady?.(chainId);
    }
  }, [isConnected, contractsDeployed, chainId, onNetworkReady]);

  // Show guard if not connected
  if (!isConnected) {
    return (
      <Card className="p-6 text-center space-y-4">
        <div className="text-muted-foreground">
          <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
          <p>Please connect your wallet to continue</p>
        </div>
      </Card>
    );
  }

  // Show guard if network not supported
  if (!isSupported) {
    return (
      <Card className="p-6 text-center space-y-4">
        <div className="text-destructive">
          <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
          <h3 className="font-semibold">Unsupported Network</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Current network: {networkName}
          </p>
          <p className="text-sm">
            Please switch to one of the supported networks:
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-2">
            {chains.map((chain) => (
              <Badge key={chain.id} variant="outline">
                {chain.name}
              </Badge>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  // Show guard if contracts not deployed
  if (!contractsDeployed) {
    const handleSwitchToSupported = () => {
      // Try to switch to localhost first, then sepolia
      const targetChain = chains.find(chain => areContractsDeployed(chain.id));
      if (targetChain) {
        switchChain({ chainId: targetChain.id });
      } else {
        toast({
          title: "No Deployed Contracts",
          description: "Contracts are not deployed on any supported network.",
          variant: "destructive",
        });
      }
    };

    return (
      <Card className="p-6 text-center space-y-4">
        <div className="text-warning">
          <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
          <h3 className="font-semibold">Contracts Not Available</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Smart contracts are not deployed on {networkName}
          </p>
          <div className="flex flex-col gap-2">
            <Button
              onClick={handleSwitchToSupported}
              disabled={isSwitching}
              className="gap-2"
              data-testid="button-switch-network"
            >
              {isSwitching ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Switch to Supported Network
            </Button>
            <p className="text-xs text-muted-foreground">
              Available networks: {chains.filter(chain => areContractsDeployed(chain.id)).map(chain => chain.name).join(", ") || "None"}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  // All good - render children
  return <>{children}</>;
}