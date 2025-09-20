import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Trash2, Inbox } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { type Email } from "@shared/schema";

interface EmailInboxProps {
  emails: Email[];
  isLoading: boolean;
  selectedEmail: Email | null;
  onSelectEmail: (email: Email) => void;
  onDeleteEmail: (emailId: string) => void;
  onDeleteAll: () => void;
  onRefresh: () => void;
}

export default function EmailInbox({
  emails,
  isLoading,
  selectedEmail,
  onSelectEmail,
  onDeleteEmail,
  onDeleteAll,
  onRefresh
}: EmailInboxProps) {
  const handleDeleteEmail = (e: React.MouseEvent, emailId: string) => {
    e.stopPropagation();
    onDeleteEmail(emailId);
  };

  return (
    <Card>
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Inbox</h3>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground" data-testid="text-email-count">
              {emails.length} emails
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={onRefresh}
              disabled={isLoading}
              data-testid="button-refresh-inbox"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDeleteAll}
              className="text-muted-foreground hover:text-destructive"
              data-testid="button-delete-all"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <CardContent className="p-0">
        {emails.length > 0 ? (
          <div className="divide-y divide-border">
            {emails.map((email) => (
              <div
                key={email.id}
                className={`p-4 hover:bg-secondary/50 cursor-pointer transition-colors ${
                  selectedEmail?.id === email.id ? 'bg-secondary/30' : ''
                }`}
                onClick={() => onSelectEmail(email)}
                data-testid={`email-item-${email.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-foreground truncate" data-testid={`text-email-from-${email.id}`}>
                        {email.from}
                      </span>
                      {!email.isRead && (
                        <Badge variant="default" className="bg-primary/10 text-primary">
                          New
                        </Badge>
                      )}
                    </div>
                    <h4 className="text-sm font-medium text-foreground mb-1 truncate" data-testid={`text-email-subject-${email.id}`}>
                      {email.subject}
                    </h4>
                    <p className="text-sm text-muted-foreground truncate" data-testid={`text-email-preview-${email.id}`}>
                      {email.textContent.substring(0, 100)}...
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-muted-foreground" data-testid={`text-email-time-${email.id}`}>
                        {formatDistanceToNow(new Date(email.receivedAt), { addSuffix: true })}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => handleDeleteEmail(e, email.id)}
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                        data-testid={`button-delete-email-${email.id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
              <Inbox className="text-muted-foreground text-xl" />
            </div>
            <h4 className="text-lg font-medium text-foreground mb-2">No emails yet</h4>
            <p className="text-muted-foreground">Emails sent to your temporary address will appear here</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
