import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/header";
import EmailGenerator from "@/components/email-generator";
import EmailInbox from "@/components/email-inbox";
import EmailViewer from "@/components/email-viewer";
import ForwardingSettings from "@/components/forwarding-settings";
import Stats from "@/components/stats";
import { useWebSocket } from "@/hooks/use-websocket";
import { type Email, type TempAccount } from "@shared/schema";

export default function Home() {
  const [currentAccount, setCurrentAccount] = useState<TempAccount | null>(null);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30);

  // Generate initial email on load
  useEffect(() => {
    generateEmailMutation.mutate({ domain: 'tempmail.plus' });
  }, []);

  const generateEmailMutation = useMutation({
    mutationFn: async (data: { domain: string }) => {
      const res = await apiRequest('POST', '/api/generate-email', data);
      return res.json() as Promise<TempAccount>;
    },
    onSuccess: (account) => {
      setCurrentAccount(account);
      setSelectedEmail(null);
      queryClient.invalidateQueries({ queryKey: ['/api/emails', account.email] });
    },
  });

  const { data: emails = [], isLoading: emailsLoading } = useQuery({
    queryKey: ['/api/emails', currentAccount?.email],
    enabled: !!currentAccount?.email,
    refetchInterval: autoRefresh ? refreshInterval * 1000 : false,
  });

  // WebSocket connection for real-time updates
  useWebSocket(currentAccount?.email, (data: any) => {
    if (data.type === 'new_email') {
      queryClient.invalidateQueries({ queryKey: ['/api/emails', currentAccount?.email] });
    }
  });

  const deleteEmailMutation = useMutation({
    mutationFn: async (emailId: string) => {
      await apiRequest('DELETE', `/api/emails/${emailId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/emails', currentAccount?.email] });
      if (selectedEmail) {
        setSelectedEmail(null);
      }
    },
  });

  const deleteAllEmailsMutation = useMutation({
    mutationFn: async () => {
      if (!currentAccount) return;
      await apiRequest('DELETE', `/api/emails/account/${currentAccount.email}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/emails', currentAccount?.email] });
      setSelectedEmail(null);
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (emailId: string) => {
      await apiRequest('PATCH', `/api/emails/${emailId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/emails', currentAccount?.email] });
    },
  });

  const handleSelectEmail = (email: Email) => {
    setSelectedEmail(email);
    if (!email.isRead) {
      markAsReadMutation.mutate(email.id);
    }
  };

  const handleGenerateNew = (domain: string) => {
    generateEmailMutation.mutate({ domain });
  };

  const handleDeleteEmail = (emailId: string) => {
    deleteEmailMutation.mutate(emailId);
  };

  const handleDeleteAll = () => {
    deleteAllEmailsMutation.mutate();
  };

  const handleRefreshInbox = () => {
    if (currentAccount?.email) {
      queryClient.invalidateQueries({ queryKey: ['/api/emails', currentAccount.email] });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <EmailGenerator
          currentAccount={currentAccount}
          onGenerateNew={handleGenerateNew}
          autoRefresh={autoRefresh}
          onAutoRefreshChange={setAutoRefresh}
          refreshInterval={refreshInterval}
          onRefreshIntervalChange={setRefreshInterval}
          isGenerating={generateEmailMutation.isPending}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <EmailInbox
              emails={emails}
              isLoading={emailsLoading}
              selectedEmail={selectedEmail}
              onSelectEmail={handleSelectEmail}
              onDeleteEmail={handleDeleteEmail}
              onDeleteAll={handleDeleteAll}
              onRefresh={handleRefreshInbox}
            />
            
            <ForwardingSettings currentAccount={currentAccount} />
          </div>
          
          <div className="lg:col-span-1">
            <EmailViewer
              selectedEmail={selectedEmail}
            />
          </div>
        </div>

        <Stats emails={emails} currentAccount={currentAccount} />
      </main>
    </div>
  );
}
