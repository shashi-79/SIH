import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Globe, Activity, Settings } from "lucide-react";

interface ParticipantData {
  address: string;
  role: string;
  peerId?: string;
  isOnline: boolean;
  lastSeen: string;
  capabilities: string[];
}

interface ParticipantStatusProps {
  participants: ParticipantData[];
  onConnect?: (peerId: string) => void;
}

export function ParticipantStatus({ participants, onConnect }: ParticipantStatusProps) {
  const getRoleColor = (role: string) => {
    switch (role) {
      case "USER":
        return "bg-blue-500";
      case "AUTH0":
        return "bg-green-500";
      case "AUTH1":
        return "bg-yellow-500";
      case "AUTH2":
        return "bg-orange-500";
      case "AUTH3":
        return "bg-purple-500";
      case "AUTH4":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <Card data-testid="card-participant-status">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Network Participants
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {participants.map((participant, index) => (
          <div 
            key={participant.address} 
            className="flex items-center justify-between p-3 border rounded-lg hover-elevate"
            data-testid={`participant-${index}`}
          >
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${participant.isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                <Badge 
                  variant="outline" 
                  className={`text-white ${getRoleColor(participant.role)}`}
                >
                  {participant.role}
                </Badge>
              </div>
              
              <div>
                <div className="text-sm font-medium">
                  <code className="font-mono">
                    {participant.address.slice(0, 6)}...{participant.address.slice(-4)}
                  </code>
                </div>
                <div className="text-xs text-muted-foreground">
                  {participant.isOnline ? 'Online' : `Last seen ${participant.lastSeen}`}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="text-xs text-muted-foreground">
                {participant.capabilities.join(', ')}
              </div>
              
              {participant.isOnline && participant.peerId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    console.log(`Connecting to peer ${participant.peerId}`);
                    if (participant.peerId) {
                      onConnect?.(participant.peerId);
                    }
                  }}
                  data-testid={`button-connect-${index}`}
                >
                  <Globe className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        ))}
        
        {participants.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="h-8 w-8 mx-auto mb-2" />
            <p>No participants discovered</p>
            <p className="text-xs">Waiting for network announcements...</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}