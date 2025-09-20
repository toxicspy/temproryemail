import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Copy, RefreshCw, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { copyToClipboard } from "@/lib/email-utils";
import { type TempAccount } from "@shared/schema";

interface EmailGeneratorProps {
  currentAccount: TempAccount | null;
  onGenerateNew: (domain: string) => void;
  autoRefresh: boolean;
  onAutoRefreshChange: (enabled: boolean) => void;
  refreshInterval: number;
  onRefreshIntervalChange: (interval: number) => void;
  isGenerating: boolean;
}

const DOMAINS = [
  'tempmail.plus',
  '10mail.org',
  'temp-inbox.com',
  'guerrillamail.info',
  'mailinator.net'
];

export default function EmailGenerator({
  currentAccount,
  onGenerateNew,
  autoRefresh,
  onAutoRefreshChange,
  refreshInterval,
  onRefreshIntervalChange,
  isGenerating
}: EmailGeneratorProps) {
  const [selectedDomain, setSelectedDomain] = useState('tempmail.plus');
  const { toast } = useToast();

  const handleCopyEmail = async () => {
    if (!currentAccount?.email) return;
    
    const success = await copyToClipboard(currentAccount.email);
    if (success) {
      toast({
        title: "Email address copied!",
        description: "Ready to use in your forms",
      });
    } else {
      toast({
        title: "Failed to copy",
        description: "Please copy the email manually",
        variant: "destructive",
      });
    }
  };

  const handleGenerateNew = () => {
    onGenerateNew(selectedDomain);
  };

  return (
    <Card className="mb-8">
      <CardContent className="pt-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-foreground mb-2">Temporary Email Address</h2>
          <p className="text-muted-foreground">Generate a temporary email address for testing and privacy</p>
        </div>

        <div className="bg-secondary rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              <Mail className="h-5 w-5 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted-foreground mb-1">Your temporary email:</p>
                <p className="text-lg font-mono font-medium text-foreground break-all" data-testid="text-current-email">
                  {currentAccount?.email || 'Generating...'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={handleCopyEmail}
                disabled={!currentAccount?.email}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-copy-email"
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy
              </Button>
              <Button
                variant="secondary"
                onClick={handleGenerateNew}
                disabled={isGenerating}
                data-testid="button-generate-new"
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`} />
                New
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Domain</label>
            <Select value={selectedDomain} onValueChange={setSelectedDomain} data-testid="select-domain">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DOMAINS.map(domain => (
                  <SelectItem key={domain} value={domain}>{domain}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Auto-refresh</label>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="auto-refresh"
                  checked={autoRefresh}
                  onCheckedChange={onAutoRefreshChange}
                  data-testid="checkbox-auto-refresh"
                />
                <label htmlFor="auto-refresh" className="text-sm text-foreground">Enable</label>
              </div>
              <Select 
                value={refreshInterval.toString()} 
                onValueChange={(value) => onRefreshIntervalChange(parseInt(value))}
                data-testid="select-refresh-interval"
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10s</SelectItem>
                  <SelectItem value="30">30s</SelectItem>
                  <SelectItem value="60">1m</SelectItem>
                  <SelectItem value="300">5m</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
