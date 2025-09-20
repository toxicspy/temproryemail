import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Forward, Mail } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type ForwardingRule, type TempAccount } from "@shared/schema";

interface ForwardingSettingsProps {
  currentAccount: TempAccount | null;
}

export default function ForwardingSettings({ currentAccount }: ForwardingSettingsProps) {
  const [newForwardEmail, setNewForwardEmail] = useState("");
  const { toast } = useToast();

  const { data: forwardingRules = [], isLoading } = useQuery({
    queryKey: ['/api/account', currentAccount?.email, 'forwarding'],
    enabled: !!currentAccount?.email,
  });

  const createForwardingMutation = useMutation({
    mutationFn: async (forwardToEmail: string) => {
      if (!currentAccount) throw new Error('No account');
      const res = await apiRequest('POST', `/api/account/${currentAccount.email}/forwarding`, {
        forwardToEmail
      });
      return res.json() as Promise<ForwardingRule>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/account', currentAccount?.email, 'forwarding'] });
      setNewForwardEmail("");
      toast({
        title: "Forwarding rule created",
        description: "Emails will now be forwarded to the specified address",
      });
    },
    onError: () => {
      toast({
        title: "Failed to create forwarding rule",
        description: "Please check the email address and try again",
        variant: "destructive",
      });
    }
  });

  const toggleForwardingMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      await apiRequest('PATCH', `/api/forwarding/${id}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/account', currentAccount?.email, 'forwarding'] });
    }
  });

  const deleteForwardingMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/forwarding/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/account', currentAccount?.email, 'forwarding'] });
      toast({
        title: "Forwarding rule deleted",
        description: "The forwarding rule has been removed",
      });
    }
  });

  const handleCreateForwarding = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newForwardEmail)) {
      toast({
        title: "Invalid email address",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }
    createForwardingMutation.mutate(newForwardEmail);
  };

  const handleToggleActive = (rule: ForwardingRule) => {
    toggleForwardingMutation.mutate({ id: rule.id, isActive: !rule.isActive });
  };

  const handleDeleteRule = (ruleId: string) => {
    deleteForwardingMutation.mutate(ruleId);
  };

  if (!currentAccount) {
    return null;
  }

  return (
    <Card>
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <Forward className="h-5 w-5 text-primary" />
          <div>
            <h3 className="text-lg font-semibold text-foreground">Email Forwarding</h3>
            <p className="text-sm text-muted-foreground">
              Automatically forward emails to your real address
            </p>
          </div>
        </div>
      </div>

      <CardContent className="p-6 space-y-6">
        {/* Add new forwarding rule */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-foreground">Add forwarding address</h4>
          <div className="flex space-x-2">
            <Input
              type="email"
              placeholder="your-email@example.com"
              value={newForwardEmail}
              onChange={(e) => setNewForwardEmail(e.target.value)}
              className="flex-1"
              data-testid="input-forward-email"
            />
            <Button
              onClick={handleCreateForwarding}
              disabled={!newForwardEmail || createForwardingMutation.isPending}
              data-testid="button-add-forwarding"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add
            </Button>
          </div>
        </div>

        {/* Existing forwarding rules */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-foreground">Current forwarding rules</h4>
          
          {isLoading ? (
            <div className="text-center py-4">
              <p className="text-muted-foreground">Loading forwarding rules...</p>
            </div>
          ) : forwardingRules.length > 0 ? (
            <div className="space-y-3">
              {forwardingRules.map((rule: ForwardingRule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg"
                  data-testid={`forwarding-rule-${rule.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium text-foreground" data-testid={`text-forward-email-${rule.id}`}>
                        {rule.forwardToEmail}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Created {new Date(rule.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={rule.isActive ? "default" : "secondary"}
                      className={rule.isActive ? "bg-green-500/10 text-green-500" : ""}
                    >
                      {rule.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={rule.isActive}
                      onCheckedChange={() => handleToggleActive(rule)}
                      disabled={toggleForwardingMutation.isPending}
                      data-testid={`switch-active-${rule.id}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteRule(rule.id)}
                      className="text-muted-foreground hover:text-destructive"
                      data-testid={`button-delete-forwarding-${rule.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <Forward className="text-muted-foreground text-xl" />
              </div>
              <h4 className="text-lg font-medium text-foreground mb-2">No forwarding rules</h4>
              <p className="text-muted-foreground">
                Add an email address to start forwarding emails automatically
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}