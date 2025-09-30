import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Hash, Download, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface HashVerifyResult {
  isValid: boolean;
  onChainHash: string;
  computedHash: string;
  ipfsCid: string;
}

interface IpfsHashVerifyProps {
  areaId?: string;
  tokenId?: string;
  onVerify?: (result: HashVerifyResult) => void;
}

export function IpfsHashVerify({ areaId, tokenId, onVerify }: IpfsHashVerifyProps) {
  const [cid, setCid] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<HashVerifyResult | null>(null);
  const { toast } = useToast();

  const handleVerify = async () => {
    if (!cid.trim()) {
      toast({
        title: "Error",
        description: "Please enter an IPFS CID to verify",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    console.log(`Verifying IPFS CID: ${cid}`);

    // TODO: remove mock functionality
    // Simulate verification process
    setTimeout(() => {
      const mockResult: HashVerifyResult = {
        isValid: Math.random() > 0.3, // 70% success rate for demo
        onChainHash: "0xa1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456",
        computedHash: "0xa1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456",
        ipfsCid: cid
      };

      setResult(mockResult);
      setIsVerifying(false);
      onVerify?.(mockResult);

      toast({
        title: mockResult.isValid ? "Verification Successful" : "Verification Failed",
        description: mockResult.isValid 
          ? "Hash matches on-chain anchor" 
          : "Hash mismatch detected",
        variant: mockResult.isValid ? "default" : "destructive",
      });
    }, 2000);
  };

  const downloadPayload = () => {
    console.log(`Downloading payload for CID: ${cid}`);
    toast({
      title: "Download Started",
      description: "Fetching payload from IPFS network",
    });
  };

  const openInGateway = () => {
    const gatewayUrl = `https://ipfs.io/ipfs/${cid}`;
    window.open(gatewayUrl, '_blank');
  };

  return (
    <Card data-testid="card-hash-verify">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Hash className="h-5 w-5" />
          IPFS Hash Verification
        </CardTitle>
        {(areaId || tokenId) && (
          <div className="text-sm text-muted-foreground">
            {areaId && `Area #${areaId}`}
            {tokenId && `Token #${tokenId}`}
          </div>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Enter IPFS CID (e.g., QmXxxxx...)"
            value={cid}
            onChange={(e) => setCid(e.target.value)}
            disabled={isVerifying}
            data-testid="input-ipfs-cid"
          />
          <Button
            onClick={handleVerify}
            disabled={isVerifying || !cid.trim()}
            data-testid="button-verify"
          >
            {isVerifying ? "Verifying..." : "Verify"}
          </Button>
        </div>

        {result && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {result.isValid ? (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
              <Badge 
                variant={result.isValid ? "default" : "destructive"}
                data-testid="badge-verification-result"
              >
                {result.isValid ? "Valid" : "Invalid"}
              </Badge>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <div className="text-muted-foreground">On-chain Hash:</div>
                <code className="text-xs font-mono bg-muted p-2 rounded block break-all">
                  {result.onChainHash}
                </code>
              </div>
              
              <div>
                <div className="text-muted-foreground">Computed Hash:</div>
                <code className="text-xs font-mono bg-muted p-2 rounded block break-all">
                  {result.computedHash}
                </code>
              </div>
              
              <div>
                <div className="text-muted-foreground">IPFS CID:</div>
                <code className="text-xs font-mono bg-muted p-2 rounded block break-all">
                  {result.ipfsCid}
                </code>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={downloadPayload}
                className="flex-1 gap-1"
                data-testid="button-download"
              >
                <Download className="h-3 w-3" />
                Download
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={openInGateway}
                className="flex-1 gap-1"
                data-testid="button-gateway"
              >
                <ExternalLink className="h-3 w-3" />
                IPFS Gateway
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}