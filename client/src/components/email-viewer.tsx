import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MailOpen } from "lucide-react";
import { format } from "date-fns";
import { type Email } from "@shared/schema";

interface EmailViewerProps {
  selectedEmail: Email | null;
}

export default function EmailViewer({ selectedEmail }: EmailViewerProps) {
  const [viewMode, setViewMode] = useState<'html' | 'text'>('html');

  if (!selectedEmail) {
    return (
      <Card className="sticky top-4">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <MailOpen className="text-muted-foreground text-xl" />
          </div>
          <h4 className="text-lg font-medium text-foreground mb-2">Select an email</h4>
          <p className="text-muted-foreground">Choose an email from the inbox to view its content</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="sticky top-4">
      <div className="p-6 border-b border-border">
        <h3 className="text-lg font-semibold text-foreground">Email Content</h3>
      </div>
      
      <div className="p-6 border-b border-border">
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">From</label>
            <p className="text-sm text-foreground" data-testid="text-selected-email-from">{selectedEmail.from}</p>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">To</label>
            <p className="text-sm text-foreground" data-testid="text-selected-email-to">{selectedEmail.to}</p>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Subject</label>
            <p className="text-sm font-medium text-foreground" data-testid="text-selected-email-subject">{selectedEmail.subject}</p>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Date</label>
            <p className="text-sm text-foreground" data-testid="text-selected-email-date">
              {format(new Date(selectedEmail.receivedAt), 'MMM dd, yyyy \'at\' h:mm a')}
            </p>
          </div>
        </div>
      </div>

      <CardContent className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Button
            variant={viewMode === 'html' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('html')}
            disabled={!selectedEmail.htmlContent}
            data-testid="button-view-html"
          >
            HTML
          </Button>
          <Button
            variant={viewMode === 'text' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('text')}
            data-testid="button-view-text"
          >
            Text
          </Button>
        </div>
        
        <div className="min-h-[200px]" data-testid="email-content-viewer">
          {viewMode === 'html' && selectedEmail.htmlContent ? (
            <div 
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: selectedEmail.htmlContent }}
            />
          ) : (
            <div className="whitespace-pre-wrap text-sm text-foreground">
              {selectedEmail.textContent}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
