import { VerificationWorkflow } from '../verification-workflow';

export default function VerificationWorkflowExample() {
  // TODO: remove mock functionality
  const mockSteps = [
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
    <VerificationWorkflow 
      areaId="001"
      steps={mockSteps}
      onStepAction={(stepId) => console.log('Step action:', stepId)}
    />
  );
}