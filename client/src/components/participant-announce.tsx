import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Radio, Plus, Settings, Trash2, AlertCircle, CheckCircle, RefreshCw } from "lucide-react";

// Validation schema
const connectionMetadataSchema = z.object({
  peerId: z.string().min(1, "Peer ID is required").regex(/^12D3KooW/, "Peer ID must start with 12D3KooW"),
  multiaddrs: z.array(z.string().min(1, "Address cannot be empty")).min(1, "At least one multiaddress is required"),
  httpEndpoints: z.array(z.string().url("Must be a valid URL")).min(1, "At least one HTTP endpoint is required"),
  role: z.enum(["USER", "AUTH0", "AUTH1", "AUTH2", "AUTH3", "AUTH4", "MANAGER"], {
    errorMap: () => ({ message: "Please select a valid role" })
  }),
  capabilities: z.array(z.string().min(1, "Capability cannot be empty")).optional(),
  publicKey: z.string().min(1, "Public key is required").regex(/^0x/, "Public key must start with 0x")
});

type ConnectionMetadataForm = z.infer<typeof connectionMetadataSchema>;

interface ParticipantAnnounceProps {
  participantId?: string;
  onSuccess?: () => void;
}

export function ParticipantAnnounce({ participantId, onSuccess }: ParticipantAnnounceProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [announceSuccess, setAnnounceSuccess] = useState<string | null>(null);
  const { toast } = useToast();
  
  const form = useForm<ConnectionMetadataForm>({
    resolver: zodResolver(connectionMetadataSchema),
    defaultValues: {
      peerId: "",
      multiaddrs: [""],
      httpEndpoints: [""],
      role: "USER",
      capabilities: [],
      publicKey: ""
    },
    mode: "onChange" // Validate on change for better UX
  });
  
  const { watch, setValue, getValues } = form;
  const watchedMultiaddrs = watch("multiaddrs");
  const watchedEndpoints = watch("httpEndpoints");
  const watchedCapabilities = watch("capabilities");
  
  // Announce participant mutation with retry functionality
  const announceMutation = useMutation({
    mutationFn: async (data: any) => {
      setLastError(null);
      setAnnounceSuccess(null);
      
      const response = await apiRequest(
        'POST',
        `/api/participants/${participantId}/announce`,
        {
          ...data,
          timestamp: Date.now(),
          multiaddrs: data.multiaddrs.filter((addr: string) => addr.trim()),
          httpEndpoints: data.httpEndpoints.filter((endpoint: string) => endpoint.trim()),
          capabilities: data.capabilities.filter((cap: string) => cap.trim())
        }
      );
      return response.json();
    },
    retry: (failureCount, error: any) => {
      // Retry up to 2 times for network errors, but not for validation errors
      if (failureCount < 2 && !error.message?.includes('Invalid')) {
        return true;
      }
      return false;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['/api/discovery/participants'] });
      queryClient.invalidateQueries({ queryKey: ['/api/participants', participantId, 'blockchain-events'] });
      
      const successMessage = `Successfully announced to blockchain. Block #${result.blockchainEvent?.blockNumber || 'pending'}`;
      setAnnounceSuccess(successMessage);
      
      toast({
        title: "Participant Announced",
        description: successMessage,
      });
      
      // Reset form and close after success
      setTimeout(() => {
        form.reset();
        setIsOpen(false);
        setAnnounceSuccess(null);
        onSuccess?.();
      }, 2000);
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to announce participant";
      setLastError(errorMessage);
      
      toast({
        title: "Announcement Failed",
        description: errorMessage,
        variant: "destructive"
      });
    }
  });
  
  // Update connection mutation with retry functionality
  const updateConnectionMutation = useMutation({
    mutationFn: async (data: any) => {
      setLastError(null);
      setAnnounceSuccess(null);
      
      const response = await apiRequest(
        'PUT',
        `/api/participants/${participantId}/connection`,
        {
          ...data,
          multiaddrs: data.multiaddrs?.filter((addr: string) => addr.trim()),
          httpEndpoints: data.httpEndpoints?.filter((endpoint: string) => endpoint.trim()),
          capabilities: data.capabilities?.filter((cap: string) => cap.trim())
        }
      );
      return response.json();
    },
    retry: (failureCount, error: any) => {
      // Retry up to 2 times for network errors, but not for validation errors
      if (failureCount < 2 && !error.message?.includes('Invalid')) {
        return true;
      }
      return false;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['/api/discovery/participants'] });
      queryClient.invalidateQueries({ queryKey: ['/api/participants', participantId, 'blockchain-events'] });
      
      const successMessage = `Connection metadata updated. New CID: ${result.newConnectionCid?.slice(0, 12) || 'pending'}...`;
      setAnnounceSuccess(successMessage);
      
      toast({
        title: "Connection Updated",
        description: successMessage,
      });
      
      // Reset form and close after success
      setTimeout(() => {
        form.reset();
        setIsOpen(false);
        setAnnounceSuccess(null);
        onSuccess?.();
      }, 2000);
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to update connection";
      setLastError(errorMessage);
      
      toast({
        title: "Update Failed", 
        description: errorMessage,
        variant: "destructive"
      });
    }
  });

  const addArrayField = (field: 'multiaddrs' | 'httpEndpoints' | 'capabilities') => {
    const currentValues = getValues(field) || [];
    setValue(field, [...currentValues, ""]);
  };

  const updateArrayField = (field: 'multiaddrs' | 'httpEndpoints' | 'capabilities', index: number, value: string) => {
    const currentValues = getValues(field) || [];
    const newValues = currentValues.map((item, i) => i === index ? value : item);
    setValue(field, newValues, { shouldValidate: true });
  };

  const removeArrayField = (field: 'multiaddrs' | 'httpEndpoints' | 'capabilities', index: number) => {
    const currentValues = getValues(field) || [];
    if (currentValues.length > 1) {
      const newValues = currentValues.filter((_, i) => i !== index);
      setValue(field, newValues, { shouldValidate: true });
    }
  };

  if (!isOpen) {
    return (
      <div className="space-y-2">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setIsOpen(true)}
          data-testid="button-open-announce"
        >
          <Radio className="h-4 w-4 mr-2" />
          Announce Participant
        </Button>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setIsOpen(true)}
          data-testid="button-open-update"
        >
          <Settings className="h-4 w-4 mr-2" />
          Update Connection
        </Button>
      </div>
    );
  }

  return (
    <Card data-testid="card-participant-announce">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Radio className="h-5 w-5" />
          Participant Management
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <Form {...form}>
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="peerId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Peer ID</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="12D3KooW..."
                      data-testid="input-peer-id"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Unique peer identifier starting with 12D3KooW
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="multiaddrs"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Multiaddresses</FormLabel>
                  <div className="space-y-2">
                    {watchedMultiaddrs.map((addr, index) => (
                      <div key={index} className="flex gap-2">
                        <FormControl>
                          <Input
                            value={addr}
                            onChange={(e) => updateArrayField('multiaddrs', index, e.target.value)}
                            placeholder="/ip4/127.0.0.1/tcp/4001/p2p/..."
                            data-testid={`input-multiaddr-${index}`}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeArrayField('multiaddrs', index)}
                          disabled={watchedMultiaddrs.length === 1}
                          data-testid={`button-remove-multiaddr-${index}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addArrayField('multiaddrs')}
                      data-testid="button-add-multiaddr"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Address
                    </Button>
                  </div>
                  <FormDescription>
                    Network addresses where this peer can be reached
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="httpEndpoints"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>HTTP Endpoints</FormLabel>
                  <div className="space-y-2">
                    {watchedEndpoints.map((endpoint, index) => (
                      <div key={index} className="flex gap-2">
                        <FormControl>
                          <Input
                            value={endpoint}
                            onChange={(e) => updateArrayField('httpEndpoints', index, e.target.value)}
                            placeholder="http://localhost:3000/api"
                            data-testid={`input-endpoint-${index}`}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeArrayField('httpEndpoints', index)}
                          disabled={watchedEndpoints.length === 1}
                          data-testid={`button-remove-endpoint-${index}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addArrayField('httpEndpoints')}
                      data-testid="button-add-endpoint"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Endpoint
                    </Button>
                  </div>
                  <FormDescription>
                    HTTP API endpoints for this participant
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-role">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="USER">User</SelectItem>
                      <SelectItem value="AUTH0">Authority Level 0</SelectItem>
                      <SelectItem value="AUTH1">Authority Level 1</SelectItem>
                      <SelectItem value="AUTH2">Authority Level 2</SelectItem>
                      <SelectItem value="AUTH3">Authority Level 3</SelectItem>
                      <SelectItem value="AUTH4">Authority Level 4</SelectItem>
                      <SelectItem value="MANAGER">Manager</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Participant's role in the network governance
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="capabilities"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Capabilities (Optional)</FormLabel>
                  <div className="space-y-2">
                    {(watchedCapabilities || []).map((capability, index) => (
                      <div key={index} className="flex gap-2">
                        <FormControl>
                          <Input
                            value={capability}
                            onChange={(e) => updateArrayField('capabilities', index, e.target.value)}
                            placeholder="verification, staking, governance..."
                            data-testid={`input-capability-${index}`}
                          />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeArrayField('capabilities', index)}
                          data-testid={`button-remove-capability-${index}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addArrayField('capabilities')}
                      data-testid="button-add-capability"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Capability
                    </Button>
                  </div>
                  <FormDescription>
                    Special capabilities or services provided by this participant
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="publicKey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Public Key</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="0x04..."
                      className="font-mono text-sm"
                      data-testid="input-public-key"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Participant's public key for cryptographic verification
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </Form>

        {/* Status Messages */}
        {lastError && (
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Announcement Failed</AlertTitle>
            <AlertDescription>{lastError}</AlertDescription>
          </Alert>
        )}

        {announceSuccess && (
          <Alert className="mt-4 border-green-200 bg-green-50 text-green-800">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>Success!</AlertTitle>
            <AlertDescription>{announceSuccess}</AlertDescription>
          </Alert>
        )}

        <div className="flex gap-2 pt-4">
          <Button
            onClick={form.handleSubmit((data) => announceMutation.mutate(data))}
            disabled={announceMutation.isPending || !participantId}
            className="flex-1"
            data-testid="button-announce"
          >
            {announceMutation.isPending ? (
              announceMutation.failureCount > 0 ? 
                `Retrying... (${announceMutation.failureCount}/2)` : 
                "Announcing..."
            ) : "Announce to Blockchain"}
          </Button>
          <Button
            variant="outline"
            onClick={form.handleSubmit((data) => updateConnectionMutation.mutate(data))}
            disabled={updateConnectionMutation.isPending || !participantId}
            className="flex-1"
            data-testid="button-update"
          >
            {updateConnectionMutation.isPending ? (
              updateConnectionMutation.failureCount > 0 ? 
                `Retrying... (${updateConnectionMutation.failureCount}/2)` : 
                "Updating..."
            ) : "Update Connection"}
          </Button>
        </div>
        
        <Button
          variant="ghost"
          onClick={() => setIsOpen(false)}
          className="w-full"
          data-testid="button-cancel"
        >
          Cancel
        </Button>
      </CardContent>
    </Card>
  );
}