import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Clock, Users, FileCheck, Award } from "lucide-react";

interface WorkflowStep {
  id: string;
  title: string;
  description: string;
  status: "completed" | "active" | "pending";
  assignee?: string;
  completedAt?: string;
}

interface VerificationWorkflowProps {
  areaId: string;
  steps: WorkflowStep[];
  onStepAction?: (stepId: string) => void;
}

export function VerificationWorkflow({ areaId, steps, onStepAction }: VerificationWorkflowProps) {
  const completedSteps = steps.filter(step => step.status === "completed").length;
  const progress = (completedSteps / steps.length) * 100;

  const getStepIcon = (step: WorkflowStep) => {
    switch (step.status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "active":
        return <Clock className="h-4 w-4 text-blue-500 animate-pulse" />;
      case "pending":
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case "completed":
        return "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950";
      case "active":
        return "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950";
      case "pending":
        return "border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950";
      default:
        return "";
    }
  };

  return (
    <Card data-testid={`workflow-${areaId}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5" />
            Verification Workflow
          </CardTitle>
          <Badge variant="outline" data-testid="badge-workflow-progress">
            {completedSteps}/{steps.length} Complete
          </Badge>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {steps.map((step, index) => (
          <div 
            key={step.id}
            className={`p-4 border rounded-lg ${getStepColor(step.status)}`}
            data-testid={`step-${step.id}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                {getStepIcon(step)}
                <div className="flex-1">
                  <div className="font-medium">{step.title}</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {step.description}
                  </div>
                  
                  {step.assignee && (
                    <div className="flex items-center gap-2 mt-2 text-xs">
                      <Users className="h-3 w-3" />
                      <code className="font-mono bg-muted px-1 rounded">
                        {step.assignee.slice(0, 6)}...{step.assignee.slice(-4)}
                      </code>
                    </div>
                  )}
                  
                  {step.completedAt && (
                    <div className="text-xs text-muted-foreground mt-1">
                      Completed: {new Date(step.completedAt).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>
              
              {step.status === "active" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    console.log(`Action for step ${step.id}`);
                    onStepAction?.(step.id);
                  }}
                  data-testid={`button-step-action-${step.id}`}
                >
                  Take Action
                </Button>
              )}
            </div>
            
            {index < steps.length - 1 && (
              <div className="flex justify-center mt-4">
                <div className="w-px h-4 bg-border"></div>
              </div>
            )}
          </div>
        ))}
        
        {progress === 100 && (
          <div className="flex items-center justify-center gap-2 p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
            <Award className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              Verification Complete - Credits Ready for Issuance
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}