import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useAccount, useConnect, useDisconnect, useChainId } from "wagmi";
import { metaMask } from "wagmi/connectors";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Wallet, Copy, AlertCircle, Loader2, Info, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getConnectionStatus } from "@/lib/web3-config";
import { ContractInteractions } from "@/lib/contract-interactions";

interface WalletConnectProps {
  onConnect?: (address: string, role: string) => void;
  showNetworkInfo?: boolean;
}

export function WalletConnect({ onConnect, showNetworkInfo = true }: WalletConnectProps) {
  const { address, isConnected, isConnecting } = useAccount();
  const { connect, isPending, error, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { toast } = useToast();
  const [roleLoading, setRoleLoading] = useState(false);
  const hasFetchedRole = useRef(false);

  // Memoize connection status to prevent unnecessary re-calculations
  const connectionStatus = useMemo(() => {
    return isConnected ? getConnectionStatus(chainId) : null;
  }, [isConnected, chainId]);

  // Stabilize the onConnect callback to prevent effect re-runs
  const stableOnConnect = useCallback(onConnect || (() => {}), [onConnect]);

  // Connect to MetaMask
  const connectWallet = async () => {
    try {
      console.log('Available connectors:', connectors.map(c => ({ id: c.id, name: c.name, type: c.type })));
      
      // Try to find MetaMask connector with multiple fallbacks
      let metaMaskConnector = connectors.find(
        connector => connector.id === 'metaMask' || connector.name === 'MetaMask'
      );
      
      // Fallback to injected connector if MetaMask not found
      if (!metaMaskConnector) {
        metaMaskConnector = connectors.find(
          connector => connector.id === 'injected' || connector.type === 'injected'
        );
      }
      
      // Final fallback - use first available connector
      if (!metaMaskConnector && connectors.length > 0) {
        metaMaskConnector = connectors[0];
      }
      
      if (metaMaskConnector) {
        console.log('Using connector:', { id: metaMaskConnector.id, name: metaMaskConnector.name });
        connect({ connector: metaMaskConnector });
      } else {
        throw new Error('No wallet connectors available');
      }
    } catch (err) {
      console.error("Failed to connect wallet:", err);
      toast({
        title: "Connection Failed",
        description: "Failed to connect to wallet. Please make sure a Web3 wallet is installed and try again.",
        variant: "destructive",
      });
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    disconnect();
    toast({
      title: "Wallet Disconnected",
      description: "MetaMask has been disconnected",
    });
  };

  // Handle successful connection
  useEffect(() => {
    if (isConnected && address && connectionStatus && !hasFetchedRole.current) {
      hasFetchedRole.current = true;
      
      // Fetch participant role from blockchain
      const fetchRole = async () => {
        setRoleLoading(true);
        try {
          if (connectionStatus.canUseContractFeatures) {
            const participant = await ContractInteractions.getParticipant(chainId, address as `0x${string}`);
            const role = (participant as any)?.role || "USER";
            stableOnConnect(address, role);
            
            toast({
              title: "Wallet Connected",
              description: `Successfully connected to ${connectionStatus.networkName}`,
            });
          } else {
            // Development mode or contracts not deployed
            stableOnConnect(address, "USER");
            
            const description = connectionStatus.isDevelopmentMode 
              ? `Connected to ${connectionStatus.networkName} (Development Mode)`
              : `Connected to ${connectionStatus.networkName} (Contracts not deployed)`;
              
            toast({
              title: "Wallet Connected", 
              description,
              variant: connectionStatus.isDevelopmentMode ? "default" : "destructive",
            });
          }
        } catch (err) {
          console.error("Failed to fetch participant role:", err);
          // Default to USER role if fetch fails
          stableOnConnect(address, "USER");
          
          toast({
            title: "Wallet Connected",
            description: `Connected to ${connectionStatus.networkName} (Role detection failed)`,
          });
        } finally {
          setRoleLoading(false);
        }
      };

      // Use setTimeout to defer execution until after hydration
      const timeoutId = setTimeout(fetchRole, 100);
      return () => clearTimeout(timeoutId);
    }
  }, [isConnected, address, chainId, connectionStatus, stableOnConnect, toast]);

  // Reset fetch flag when disconnecting
  useEffect(() => {
    if (!isConnected) {
      hasFetchedRole.current = false;
      setRoleLoading(false);
    }
  }, [isConnected]);

  // Handle connection errors
  useEffect(() => {
    if (error) {
      console.error('Wallet connection error:', error);
      toast({
        title: "Connection Error",
        description: error.message || "An unknown connection error occurred",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  // Debug logging for connection state changes
  useEffect(() => {
    console.log('Wallet connection state:', {
      isConnected,
      isConnecting,
      isPending,
      address,
      chainId,
      connectorsCount: connectors.length
    });
  }, [isConnected, isConnecting, isPending, address, chainId, connectors.length]);

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      toast({
        title: "Address Copied",
        description: "Wallet address copied to clipboard",
      });
    }
  };

  if (isConnected && address && connectionStatus) {
    return (
      <div className="space-y-3">
        <Card className="p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">
                  {roleLoading ? "Loading..." : "Connected"}
                </span>
              </div>
              <Badge 
                variant={connectionStatus.contractsDeployed ? "default" : "secondary"} 
                data-testid="badge-network"
              >
                {connectionStatus.networkName}
              </Badge>
              {connectionStatus.isDevelopmentMode && (
                <Badge variant="outline" className="text-xs">
                  Dev Mode
                </Badge>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                {address.slice(0, 6)}...{address.slice(-4)}
              </code>
              <Button
                variant="ghost"
                size="icon"
                onClick={copyAddress}
                data-testid="button-copy-address"
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={disconnectWallet}
                data-testid="button-disconnect-wallet"
              >
                Disconnect
              </Button>
            </div>
          </div>
        </Card>

        {/* Network Status Information */}
        {showNetworkInfo && (
          <>
            {connectionStatus.isDevelopmentMode && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Development Mode:</strong> You're connected to localhost. Deploy contracts to enable full functionality or switch to a testnet.
                </AlertDescription>
              </Alert>
            )}
            
            {!connectionStatus.contractsDeployed && !connectionStatus.isDevelopmentMode && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Contracts Not Deployed:</strong> Smart contracts are not available on {connectionStatus.networkName}. Some features may not work.
                </AlertDescription>
              </Alert>
            )}
            
            {connectionStatus.contractsDeployed && (
              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Ready:</strong> Connected to {connectionStatus.networkName} with contracts deployed. All features available.
                </AlertDescription>
              </Alert>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <Button 
      onClick={connectWallet}
      disabled={isConnecting || isPending}
      className="gap-2"
      data-testid="button-connect-wallet"
    >
      {isConnecting || isPending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Connecting...
        </>
      ) : error ? (
        <>
          <AlertCircle className="h-4 w-4" />
          Retry Connection
        </>
      ) : (
        <>
          <Wallet className="h-4 w-4" />
          Connect Wallet
        </>
      )}
    </Button>
  );
}