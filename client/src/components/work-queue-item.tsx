import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Clock, 
  User, 
  MapPin, 
  FileText, 
  Eye,
  CheckCircle2,
  XCircle,
  AlertTriangle
} from "lucide-react";

export interface WorkQueueItemData {
  id: string;
  type: "registration" | "verification" | "conversion" | "governance";
  title: string;
  areaId?: string;
  location?: string;
  submitter: string;
  submittedAt: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "pending" | "in_review" | "requires_consensus";
  estimatedTime?: string;
  metadata?: Record<string, any>;
}

interface WorkQueueItemProps {
  item: WorkQueueItemData;
  onReview: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  showActions?: boolean;
}

export function WorkQueueItem({ 
  item, 
  onReview, 
  onApprove, 
  onReject, 
  showActions = true 
}: WorkQueueItemProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "destructive";
      case "high": return "default";
      case "medium": return "secondary";
      case "low": return "outline";
      default: return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="h-4 w-4" />;
      case "in_review": return <Eye className="h-4 w-4" />;
      case "requires_consensus": return <AlertTriangle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <Card className="hover-elevate" data-testid={`queue-item-${item.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-base">{item.title}</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {getStatusIcon(item.status)}
              <span className="capitalize">{item.status.replace('_', ' ')}</span>
              <Badge variant={getPriorityColor(item.priority)} className="text-xs">
                {item.priority.toUpperCase()}
              </Badge>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            {item.type.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          {item.areaId && (
            <div className="flex items-center gap-2">
              <MapPin className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">Area:</span>
              <span className="font-medium">{item.areaId}</span>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <User className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Submitter:</span>
            <code className="text-xs">{item.submitter.slice(0, 8)}...</code>
          </div>

          {item.location && (
            <div className="flex items-center gap-2 col-span-2">
              <MapPin className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">Location:</span>
              <span>{item.location}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground">Submitted:</span>
            <span>{new Date(item.submittedAt).toLocaleDateString()}</span>
          </div>

          {item.estimatedTime && (
            <div className="flex items-center gap-2">
              <FileText className="h-3 w-3 text-muted-foreground" />
              <span className="text-muted-foreground">Est. Time:</span>
              <span>{item.estimatedTime}</span>
            </div>
          )}
        </div>

        {showActions && (
          <div className="flex gap-2 pt-2 border-t">
            <Button 
              size="sm" 
              variant="outline" 
              className="flex-1"
              onClick={() => onReview(item.id)}
              data-testid={`button-review-${item.id}`}
            >
              <Eye className="h-3 w-3 mr-1" />
              Review
            </Button>
            
            {onApprove && (
              <Button 
                size="sm" 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => onApprove(item.id)}
                data-testid={`button-approve-${item.id}`}
              >
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Approve
              </Button>
            )}
            
            {onReject && (
              <Button 
                size="sm" 
                variant="destructive"
                onClick={() => onReject(item.id)}
                data-testid={`button-reject-${item.id}`}
              >
                <XCircle className="h-3 w-3 mr-1" />
                Reject
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}