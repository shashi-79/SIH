import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  FileText, 
  Download,
  Upload,
  Hash,
  MapPin,
  User
} from "lucide-react";

interface ReviewData {
  id: string;
  type: string;
  areaId?: string;
  location?: string;
  submitter: string;
  submittedAt: string;
  documents: Array<{
    name: string;
    hash: string;
    size: string;
    type: string;
  }>;
  metadata: Record<string, any>;
}

interface AuthorityReviewPanelProps {
  reviewData: ReviewData;
  onApprove: (id: string, comments: string) => void;
  onReject: (id: string, reason: string) => void;
  onRequestInfo: (id: string, request: string) => void;
}

export function AuthorityReviewPanel({ 
  reviewData, 
  onApprove, 
  onReject, 
  onRequestInfo 
}: AuthorityReviewPanelProps) {
  const [comments, setComments] = useState("");
  const [decision, setDecision] = useState<"approve" | "reject" | "info" | null>(null);

  const handleSubmit = () => {
    if (!decision || !comments.trim()) return;
    
    switch (decision) {
      case "approve":
        onApprove(reviewData.id, comments);
        break;
      case "reject":
        onReject(reviewData.id, comments);
        break;
      case "info":
        onRequestInfo(reviewData.id, comments);
        break;
    }
    
    setComments("");
    setDecision(null);
  };

  return (
    <div className="space-y-6" data-testid="authority-review-panel">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Review Details</CardTitle>
            <Badge variant="outline">{reviewData.type.toUpperCase()}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Review ID:</span>
              <code className="text-xs">{reviewData.id}</code>
            </div>

            {reviewData.areaId && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Area ID:</span>
                <span className="font-medium">{reviewData.areaId}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Submitter:</span>
              <code className="text-xs">{reviewData.submitter}</code>
            </div>

            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Submitted:</span>
              <span>{new Date(reviewData.submittedAt).toLocaleDateString()}</span>
            </div>

            {reviewData.location && (
              <div className="flex items-center gap-2 col-span-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Location:</span>
                <span>{reviewData.location}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Documents */}
      <Card>
        <CardHeader>
          <CardTitle>Submitted Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {reviewData.documents.map((doc, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded">
                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <div className="font-medium text-sm">{doc.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {doc.type} • {doc.size}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <code className="text-xs text-muted-foreground">
                    {doc.hash.slice(0, 8)}...
                  </code>
                  <Button size="sm" variant="outline">
                    <Download className="h-3 w-3 mr-1" />
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Decision Panel */}
      <Card>
        <CardHeader>
          <CardTitle>Authority Decision</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button
              variant={decision === "approve" ? "default" : "outline"}
              className={decision === "approve" ? "bg-green-600 hover:bg-green-700" : ""}
              onClick={() => setDecision("approve")}
              data-testid="button-approve-decision"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Approve
            </Button>
            
            <Button
              variant={decision === "reject" ? "destructive" : "outline"}
              onClick={() => setDecision("reject")}
              data-testid="button-reject-decision"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Reject
            </Button>
            
            <Button
              variant={decision === "info" ? "default" : "outline"}
              onClick={() => setDecision("info")}
              data-testid="button-request-info"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Request Info
            </Button>
          </div>

          {decision && (
            <div className="space-y-3">
              <Label htmlFor="comments">
                {decision === "approve" && "Approval Comments"}
                {decision === "reject" && "Rejection Reason"}
                {decision === "info" && "Information Request"}
              </Label>
              <Textarea
                id="comments"
                placeholder={
                  decision === "approve" 
                    ? "Optional comments about your approval..."
                    : decision === "reject"
                    ? "Please explain why this submission is being rejected..."
                    : "What additional information is needed?"
                }
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className="min-h-20"
                data-testid="textarea-decision-comments"
              />
              
              <div className="flex gap-2">
                <Button 
                  onClick={handleSubmit}
                  disabled={!comments.trim()}
                  data-testid="button-submit-decision"
                >
                  Submit {decision === "approve" ? "Approval" : decision === "reject" ? "Rejection" : "Request"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setDecision(null);
                    setComments("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}