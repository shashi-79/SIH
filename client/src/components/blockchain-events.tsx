import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Clock, ExternalLink, Hash, Filter, RefreshCw, AlertCircle, CheckCircle, User } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface BlockchainEvent {
  event: string;
  participantId: string;
  address: string;
  role: string;
  publicKey: string;
  connectionCid: string;
  timestamp: string;
  blockNumber?: number;
  transactionHash?: string;
}

interface BlockchainEventsProps {
  participantAddress: string;
}

export function BlockchainEvents({ participantAddress }: BlockchainEventsProps) {
  const [eventFilter, setEventFilter] = useState<string>('all');
  const { toast } = useToast();
  
  const { data: events, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['/api/participants', participantAddress, 'blockchain-events'],
    refetchInterval: 5000 // Refresh every 5 seconds for real-time updates
  });

  const eventList: BlockchainEvent[] = events || [];
  
  // Filter events based on selected filter
  const filteredEvents = eventFilter === 'all' 
    ? eventList 
    : eventList.filter(event => event.event === eventFilter);
    
  // Sort events by timestamp (newest first)
  const sortedEvents = [...filteredEvents].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const getEventIcon = (event: string) => {
    switch (event) {
      case "ParticipantAnnounced":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "ConnectionUpdated":
        return <RefreshCw className="h-4 w-4 text-blue-500" />;
      case "RoleChanged":
        return <User className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };
  
  const getEventColor = (event: string) => {
    switch (event) {
      case "ParticipantAnnounced":
        return "text-green-500";
      case "ConnectionUpdated":
        return "text-blue-500";
      case "RoleChanged":
        return "text-yellow-500";
      default:
        return "text-gray-500";
    }
  };
  
  const handleRefresh = async () => {
    try {
      await refetch();
      toast({
        title: "Events Refreshed",
        description: "Successfully updated blockchain events",
      });
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Failed to refresh blockchain events",
        variant: "destructive"
      });
    }
  };
  
  const getEventDescription = (event: BlockchainEvent) => {
    switch (event.event) {
      case "ParticipantAnnounced":
        return `${event.role} participant joined the network`;
      case "ConnectionUpdated":
        return `Connection metadata updated for ${event.role}`;
      case "RoleChanged":
        return `Role changed to ${event.role}`;
      default:
        return `${event.event} occurred`;
    }
  };

  return (
    <Card data-testid="card-blockchain-events">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            Blockchain Events
            <Badge variant="outline" className="ml-2">
              {filteredEvents.length}
            </Badge>
          </CardTitle>
          
          <div className="flex items-center gap-2">
            <Select onValueChange={setEventFilter} defaultValue="all">
              <SelectTrigger className="w-40" data-testid="select-event-filter">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                <SelectItem value="ParticipantAnnounced">Announced</SelectItem>
                <SelectItem value="ConnectionUpdated">Updated</SelectItem>
                <SelectItem value="RoleChanged">Role Changes</SelectItem>
              </SelectContent>
            </Select>
            
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleRefresh}
              disabled={isFetching}
              data-testid="button-refresh-events"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {isLoading && (
          <div className="text-center py-4 text-muted-foreground">
            <div className="animate-pulse">Loading blockchain events...</div>
          </div>
        )}
        
        {error && (
          <div className="text-center py-4 text-destructive">
            <p>Failed to load blockchain events</p>
          </div>
        )}
        
        {filteredEvents.length === 0 && !isLoading && !error && (
          <div className="text-center py-8 text-muted-foreground">
            <Hash className="h-8 w-8 mx-auto mb-2" />
            <p>No {eventFilter === 'all' ? 'blockchain' : eventFilter.toLowerCase()} events found</p>
            <p className="text-xs">
              {eventFilter === 'all' 
                ? 'Events will appear after participant announcements'
                : `No ${eventFilter === 'ParticipantAnnounced' ? 'announcement' : eventFilter === 'ConnectionUpdated' ? 'connection update' : 'role change'} events found`
              }
            </p>
          </div>
        )}
        
        {sortedEvents.map((event, index) => (
          <div 
            key={`${event.blockNumber}-${event.timestamp}-${index}`}
            className="flex flex-col gap-3 p-4 border rounded-lg hover-elevate transition-colors"
            data-testid={`blockchain-event-${index}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  {getEventIcon(event.event)}
                  <Badge variant="outline" className={getEventColor(event.event)}>
                    {event.event}
                  </Badge>
                </div>
                
                <div className="text-sm font-medium">
                  Block #{event.blockNumber?.toLocaleString()}
                </div>
              </div>
              
              <div className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {new Date(event.timestamp).toLocaleString()}
              </div>
            </div>
            
            <div className="text-sm text-muted-foreground">
              {getEventDescription(event)}
            </div>
            
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-4">
                <div className="text-muted-foreground">
                  Address: {event.address.slice(0, 8)}...{event.address.slice(-6)}
                </div>
                <div className="text-muted-foreground">
                  CID: {event.connectionCid.slice(0, 12)}...
                </div>
              </div>
              
              {event.transactionHash && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(event.transactionHash!);
                      toast({
                        title: "Copied!",
                        description: "Transaction hash copied to clipboard",
                      });
                    } catch (error) {
                      toast({
                        title: "Copy Failed",
                        description: "Unable to copy transaction hash",
                        variant: "destructive"
                      });
                    }
                  }}
                  data-testid={`button-view-tx-${index}`}
                  className="h-auto p-1"
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}