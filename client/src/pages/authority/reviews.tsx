import { useState } from "react";
import { AuthorityReviewPanel } from "@/components/authority-review-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  FileCheck, 
  Clock, 
  CheckCircle2, 
  AlertTriangle 
} from "lucide-react";

export default function AuthorityReviews() {
  const [selectedReview, setSelectedReview] = useState<string | null>(null);

  // TODO: remove mock functionality - should come from API based on role
  const mockReviews = [
    {
      id: "REG-001",
      type: "registration",
      areaId: "AMZ-001",
      location: "Amazon Rainforest, Brazil",
      submitter: "0x742d35Cc6635C0532925a3b8D44b1c8f7D3e8CF1",
      submittedAt: "2024-01-18T10:30:00Z",
      status: "pending",
      priority: "urgent",
      documents: [
        {
          name: "Land Ownership Certificate",
          hash: "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
          size: "2.3 MB",
          type: "PDF"
        },
        {
          name: "Environmental Assessment",
          hash: "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
          size: "5.1 MB", 
          type: "PDF"
        },
        {
          name: "Satellite Imagery Analysis",
          hash: "QmZTR5bcpQD7cFgTorqxZDYaew1wqgffHdvE2C2B6S6E11",
          size: "12.8 MB",
          type: "ZIP"
        }
      ],
      metadata: {
        size: 1250,
        estimatedCarbon: 25000,
        coordinates: "3°S 60°W"
      }
    },
    {
      id: "VER-003",
      type: "verification",
      areaId: "PAC-007",
      location: "Pacific Northwest, USA",
      submitter: "0x123456789abcdef123456789abcdef123456789a",
      submittedAt: "2024-01-17T14:15:00Z",
      status: "in_review",
      priority: "high",
      documents: [
        {
          name: "AI Carbon Analysis Results",
          hash: "QmYxKvRxVoRFVCpVp5k1RVVoq2vF9r2K9L5Y9oN1w7V9V",
          size: "1.8 MB",
          type: "JSON"
        },
        {
          name: "Field Verification Report",
          hash: "QmZoYvVxQoGFOCqOr5k1GOGoq2vF9r2K9L5Y9oN1w7O9O",
          size: "4.2 MB",
          type: "PDF"
        }
      ],
      metadata: {
        previousReview: "REG-001-V1",
        aiConfidence: 94.2,
        baseline: "established"
      }
    }
  ];

  const activeReviews = mockReviews.filter(r => r.status === "pending" || r.status === "in_review");
  const selectedReviewData = selectedReview ? mockReviews.find(r => r.id === selectedReview) : null;

  if (selectedReviewData) {
    return (
      <div className="space-y-6" data-testid="review-detail">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setSelectedReview(null)}
            data-testid="button-back-to-reviews"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Reviews
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Review: {selectedReviewData.id}</h1>
            <p className="text-muted-foreground">
              {selectedReviewData.type.charAt(0).toUpperCase() + selectedReviewData.type.slice(1)} review for {selectedReviewData.location}
            </p>
          </div>
        </div>

        {/* Review Panel */}
        <AuthorityReviewPanel
          reviewData={selectedReviewData}
          onApprove={(id, comments) => {
            console.log('Approved:', id, comments);
            setSelectedReview(null);
          }}
          onReject={(id, reason) => {
            console.log('Rejected:', id, reason);
            setSelectedReview(null);
          }}
          onRequestInfo={(id, request) => {
            console.log('Info requested:', id, request);
            setSelectedReview(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="authority-reviews">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Active Reviews</h1>
          <p className="text-muted-foreground">
            Detailed review workspace for verification tasks
          </p>
        </div>
        <Badge variant="outline" className="gap-1">
          <FileCheck className="h-3 w-3" />
          {activeReviews.length} active
        </Badge>
      </div>

      {/* Reviews List */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Reviews</TabsTrigger>
          <TabsTrigger value="urgent">Urgent</TabsTrigger>
          <TabsTrigger value="in_progress">In Progress</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {activeReviews.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <FileCheck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Active Reviews</h3>
                <p className="text-muted-foreground">
                  All review tasks have been completed. Check your work queue for new submissions.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {activeReviews.map((review) => (
                <Card key={review.id} className="hover-elevate">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{review.id}</CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={review.priority === "urgent" ? "destructive" : 
                                  review.priority === "high" ? "default" : "secondary"}
                        >
                          {review.priority}
                        </Badge>
                        <Badge variant="outline">
                          {review.type.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {review.areaId && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">Area:</span> {review.areaId}
                        </div>
                      )}
                      <div className="text-sm">
                        <span className="text-muted-foreground">Location:</span> {review.location}
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Submitted:</span>{" "}
                        {new Date(review.submittedAt).toLocaleDateString()}
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Status:</span>{" "}
                        <span className="flex items-center gap-1">
                          {review.status === "pending" ? (
                            <Clock className="h-3 w-3" />
                          ) : review.status === "in_review" ? (
                            <AlertTriangle className="h-3 w-3" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {review.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t">
                      <div className="text-sm text-muted-foreground mb-2">
                        Documents: {review.documents.length}
                      </div>
                      <Button 
                        className="w-full"
                        onClick={() => setSelectedReview(review.id)}
                        data-testid={`button-review-${review.id}`}
                      >
                        <FileCheck className="h-4 w-4 mr-2" />
                        Start Review
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="urgent" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeReviews
              .filter(r => r.priority === "urgent" || r.priority === "high")
              .map((review) => (
                <Card key={review.id} className="hover-elevate border-red-200">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{review.id}</CardTitle>
                      <Badge variant="destructive">
                        {review.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full bg-red-600 hover:bg-red-700"
                      onClick={() => setSelectedReview(review.id)}
                    >
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Urgent Review Required
                    </Button>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="in_progress" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeReviews
              .filter(r => r.status === "in_review")
              .map((review) => (
                <Card key={review.id} className="hover-elevate border-yellow-200">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{review.id}</CardTitle>
                      <Badge variant="outline">In Progress</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full"
                      onClick={() => setSelectedReview(review.id)}
                    >
                      <Clock className="h-4 w-4 mr-2" />
                      Continue Review
                    </Button>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}