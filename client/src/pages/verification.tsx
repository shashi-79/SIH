import { VerificationWorkflow } from "@/components/verification-workflow";
import { IpfsHashVerify } from "@/components/ipfs-hash-verify";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileCheck, Hash, Clock } from "lucide-react";

export default function Verification() {
  // TODO: remove mock functionality
  const mockWorkflowSteps = [
    {
      id: "submit",
      title: "Request Submitted",
      description: "Land owner submits carbon area registration request",
      status: "completed" as const,
      assignee: "0x742d35Cc6635C0532925a3b8D44b1c8f7D3e8CF1",
      completedAt: "2024-01-15T10:30:00Z"
    },
    {
      id: "auth0",
      title: "Initial Review",
      description: "AUTH0 validates request completeness and eligibility",
      status: "completed" as const,
      assignee: "0x123456789abcdef123456789abcdef123456789a",
      completedAt: "2024-01-16T14:15:00Z"
    },
    {
      id: "auth1",
      title: "Area Registration",
      description: "AUTH1 verifies ownership and establishes baseline",
      status: "completed" as const,
      assignee: "0x987654321abcdef987654321abcdef987654321b",
      completedAt: "2024-01-18T09:45:00Z"
    },
    {
      id: "auth2",
      title: "AI Verification",
      description: "AUTH2 consensus on AI analysis and carbon quantification",
      status: "active" as const,
      assignee: "0xabcdef123456789abcdef123456789abcdef123456",
    },
    {
      id: "issue",
      title: "Credit Issuance",
      description: "Credits minted and transferred to land owner",
      status: "pending" as const
    }
  ];

  return (
    <div className="space-y-6" data-testid="page-verification">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Verification Center</h1>
        <p className="text-muted-foreground">
          Monitor verification workflows and validate data integrity
        </p>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Workflows</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              In progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Actions</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7</div>
            <p className="text-xs text-muted-foreground">
              Require attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hash Verifications</CardTitle>
            <Hash className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98%</div>
            <p className="text-xs text-muted-foreground">
              Success rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Active Workflow */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Active Workflow - Area #001</CardTitle>
                <Badge variant="outline">In Progress</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <VerificationWorkflow
                areaId="001"
                steps={mockWorkflowSteps}
                onStepAction={(stepId) => console.log('Step action:', stepId)}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Hash Verification */}
        <div className="space-y-6">
          <IpfsHashVerify
            areaId="001"
            onVerify={(result) => console.log('Verification result:', result)}
          />

          <Card>
            <CardHeader>
              <CardTitle>Recent Verifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <div className="font-medium text-sm">Area #003</div>
                  <div className="text-xs text-muted-foreground">Baseline verification</div>
                </div>
                <Badge variant="default">Valid</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <div className="font-medium text-sm">Token #CC045</div>
                  <div className="text-xs text-muted-foreground">Metadata hash</div>
                </div>
                <Badge variant="default">Valid</Badge>
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded">
                <div>
                  <div className="font-medium text-sm">Area #007</div>
                  <div className="text-xs text-muted-foreground">AI output verification</div>
                </div>
                <Badge variant="destructive">Failed</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}