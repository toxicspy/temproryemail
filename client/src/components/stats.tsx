import { Card, CardContent } from "@/components/ui/card";
import { Mail, Clock, Shield } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { type Email, type TempAccount } from "@shared/schema";

interface StatsProps {
  emails: Email[];
  currentAccount: TempAccount | null;
}

export default function Stats({ emails, currentAccount }: StatsProps) {
  const activeTime = currentAccount 
    ? formatDistanceToNow(new Date(currentAccount.createdAt), { addSuffix: false })
    : '0m';

  return (
    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Mail className="text-primary h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground" data-testid="stat-total-emails">{emails.length}</p>
              <p className="text-sm text-muted-foreground">Emails received</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center">
              <Clock className="text-accent h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground" data-testid="stat-active-time">{activeTime}</p>
              <p className="text-sm text-muted-foreground">Active time</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Shield className="text-green-500 h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">100%</p>
              <p className="text-sm text-muted-foreground">Privacy protected</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
