import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertEmailSchema, insertTempAccountSchema, insertForwardingRuleSchema } from "@shared/schema";
import { z } from "zod";

const clients = new Map<string, WebSocket[]>();

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Setup WebSocket server
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws, req) => {
    const url = new URL(req.url!, `http://${req.headers.host}`);
    const email = url.searchParams.get('email');
    
    if (email) {
      if (!clients.has(email)) {
        clients.set(email, []);
      }
      clients.get(email)!.push(ws);
      
      ws.on('close', () => {
        const emailClients = clients.get(email);
        if (emailClients) {
          const index = emailClients.indexOf(ws);
          if (index > -1) {
            emailClients.splice(index, 1);
          }
          if (emailClients.length === 0) {
            clients.delete(email);
          }
        }
      });
    }
  });

  // Broadcast to WebSocket clients
  function broadcastToEmail(email: string, data: any) {
    const emailClients = clients.get(email);
    if (emailClients) {
      emailClients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(data));
        }
      });
    }
  }

  // Generate random email address
  app.post('/api/generate-email', async (req, res) => {
    try {
      const { domain } = req.body;
      
      const domains = [
        'tempmail.plus',
        '10mail.org', 
        'temp-inbox.com',
        'guerrillamail.info',
        'mailinator.net'
      ];
      
      const selectedDomain = domains.includes(domain) ? domain : domains[0];
      const username = generateRandomUsername();
      const email = `${username}@${selectedDomain}`;
      
      const account = await storage.createTempAccount({ email, domain: selectedDomain });
      
      res.json(account);
    } catch (error) {
      res.status(500).json({ message: 'Failed to generate email address' });
    }
  });

  // Get emails for account
  app.get('/api/emails/:email', async (req, res) => {
    try {
      const { email } = req.params;
      const emails = await storage.getEmails(email);
      res.json(emails);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch emails' });
    }
  });

  // Simulate receiving an email (for testing)
  app.post('/api/emails', async (req, res) => {
    try {
      const emailData = insertEmailSchema.parse(req.body);
      const email = await storage.createEmail(emailData);
      
      // Check for forwarding rules and forward email
      await handleEmailForwarding(email);
      
      // Broadcast to connected clients
      broadcastToEmail(email.to, {
        type: 'new_email',
        email
      });
      
      res.json(email);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: 'Invalid email data', errors: error.errors });
      } else {
        res.status(500).json({ message: 'Failed to create email' });
      }
    }
  });

  // Delete email
  app.delete('/api/emails/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteEmail(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete email' });
    }
  });

  // Delete all emails for account
  app.delete('/api/emails/account/:email', async (req, res) => {
    try {
      const { email } = req.params;
      await storage.deleteAllEmails(email);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete emails' });
    }
  });

  // Mark email as read
  app.patch('/api/emails/:id/read', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.markEmailAsRead(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: 'Failed to mark email as read' });
    }
  });

  // Get temp account
  app.get('/api/account/:email', async (req, res) => {
    try {
      const { email } = req.params;
      const account = await storage.getTempAccount(email);
      if (!account) {
        res.status(404).json({ message: 'Account not found' });
        return;
      }
      res.json(account);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch account' });
    }
  });

  // Forwarding rules endpoints
  app.get('/api/account/:email/forwarding', async (req, res) => {
    try {
      const { email } = req.params;
      const account = await storage.getTempAccount(email);
      if (!account) {
        res.status(404).json({ message: 'Account not found' });
        return;
      }
      const rules = await storage.getForwardingRules(account.id);
      res.json(rules);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch forwarding rules' });
    }
  });

  app.post('/api/account/:email/forwarding', async (req, res) => {
    try {
      const { email } = req.params;
      const account = await storage.getTempAccount(email);
      if (!account) {
        res.status(404).json({ message: 'Account not found' });
        return;
      }
      
      const ruleData = insertForwardingRuleSchema.parse({
        tempAccountId: account.id,
        forwardToEmail: req.body.forwardToEmail,
        isActive: req.body.isActive ?? true
      });
      
      const rule = await storage.createForwardingRule(ruleData);
      res.json(rule);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: 'Invalid forwarding rule data', errors: error.errors });
      } else {
        res.status(500).json({ message: 'Failed to create forwarding rule' });
      }
    }
  });

  app.patch('/api/forwarding/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const { isActive } = req.body;
      await storage.updateForwardingRule(id, isActive);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: 'Failed to update forwarding rule' });
    }
  });

  app.delete('/api/forwarding/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteForwardingRule(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete forwarding rule' });
    }
  });

  return httpServer;
}

async function handleEmailForwarding(email: any) {
  try {
    // Get the temp account for this email
    const account = await storage.getTempAccount(email.to);
    if (!account) return;
    
    // Get active forwarding rules for this account
    const forwardingRules = await storage.getForwardingRules(account.id);
    const activeRules = forwardingRules.filter(rule => rule.isActive);
    
    if (activeRules.length > 0) {
      console.log(`📧 Forwarding email "${email.subject}" from ${email.from} to:`, 
        activeRules.map(rule => rule.forwardToEmail).join(', '));
      
      // In a real implementation, this would send actual emails via SMTP/API
      // For now, we'll log the forwarding action and create notification records
      for (const rule of activeRules) {
        // Here you would integrate with email service (SendGrid, AWS SES, etc.)
        // await sendEmailViaService({
        //   to: rule.forwardToEmail,
        //   from: 'noreply@tempmail.plus',
        //   subject: `[Forwarded] ${email.subject}`,
        //   html: `
        //     <p>This email was forwarded from your temporary address: <strong>${email.to}</strong></p>
        //     <hr>
        //     <p><strong>From:</strong> ${email.from}</p>
        //     <p><strong>Subject:</strong> ${email.subject}</p>
        //     <div>${email.htmlContent || email.textContent}</div>
        //   `
        // });
        
        console.log(`✅ Would forward to: ${rule.forwardToEmail}`);
      }
    }
  } catch (error) {
    console.error('Error handling email forwarding:', error);
  }
}

function generateRandomUsername(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}
