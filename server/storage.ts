import { type Email, type InsertEmail, type TempAccount, type InsertTempAccount } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Email operations
  getEmails(accountEmail: string): Promise<Email[]>;
  createEmail(email: InsertEmail): Promise<Email>;
  deleteEmail(id: string): Promise<void>;
  deleteAllEmails(accountEmail: string): Promise<void>;
  markEmailAsRead(id: string): Promise<void>;
  
  // Temp account operations
  getTempAccount(email: string): Promise<TempAccount | undefined>;
  createTempAccount(account: InsertTempAccount): Promise<TempAccount>;
  deleteTempAccount(email: string): Promise<void>;
  getActiveTempAccounts(): Promise<TempAccount[]>;
}

export class MemStorage implements IStorage {
  private emails: Map<string, Email>;
  private tempAccounts: Map<string, TempAccount>;

  constructor() {
    this.emails = new Map();
    this.tempAccounts = new Map();
    
    // Clean up expired accounts periodically
    setInterval(() => {
      this.cleanupExpiredAccounts();
    }, 60000); // Check every minute
  }

  async getEmails(accountEmail: string): Promise<Email[]> {
    return Array.from(this.emails.values())
      .filter(email => email.to === accountEmail)
      .sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());
  }

  async createEmail(insertEmail: InsertEmail): Promise<Email> {
    const id = randomUUID();
    const email: Email = {
      ...insertEmail,
      id,
      receivedAt: new Date(),
      isRead: false,
      htmlContent: insertEmail.htmlContent ?? null,
    };
    this.emails.set(id, email);
    return email;
  }

  async deleteEmail(id: string): Promise<void> {
    this.emails.delete(id);
  }

  async deleteAllEmails(accountEmail: string): Promise<void> {
    const emailsToDelete = Array.from(this.emails.entries())
      .filter(([_, email]) => email.to === accountEmail)
      .map(([id, _]) => id);
    
    emailsToDelete.forEach(id => this.emails.delete(id));
  }

  async markEmailAsRead(id: string): Promise<void> {
    const email = this.emails.get(id);
    if (email) {
      email.isRead = true;
      this.emails.set(id, email);
    }
  }

  async getTempAccount(email: string): Promise<TempAccount | undefined> {
    return this.tempAccounts.get(email);
  }

  async createTempAccount(insertAccount: InsertTempAccount): Promise<TempAccount> {
    const id = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours
    
    const account: TempAccount = {
      ...insertAccount,
      id,
      createdAt: now,
      expiresAt,
    };
    
    this.tempAccounts.set(insertAccount.email, account);
    return account;
  }

  async deleteTempAccount(email: string): Promise<void> {
    this.tempAccounts.delete(email);
    // Also delete all emails for this account
    await this.deleteAllEmails(email);
  }

  async getActiveTempAccounts(): Promise<TempAccount[]> {
    const now = new Date();
    return Array.from(this.tempAccounts.values())
      .filter(account => new Date(account.expiresAt) > now);
  }

  private async cleanupExpiredAccounts(): Promise<void> {
    const now = new Date();
    const expiredAccounts = Array.from(this.tempAccounts.entries())
      .filter(([_, account]) => new Date(account.expiresAt) <= now)
      .map(([email, _]) => email);
    
    for (const email of expiredAccounts) {
      await this.deleteTempAccount(email);
    }
  }
}

export const storage = new MemStorage();
