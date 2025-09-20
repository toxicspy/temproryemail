import { type Email, type InsertEmail, type TempAccount, type InsertTempAccount, type ForwardingRule, type InsertForwardingRule, emails, tempAccounts, forwardingRules } from "@shared/schema";
import { db } from "./db";
import { eq, lt, gt, desc } from "drizzle-orm";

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
  
  // Forwarding rules operations
  getForwardingRules(tempAccountId: string): Promise<ForwardingRule[]>;
  createForwardingRule(rule: InsertForwardingRule): Promise<ForwardingRule>;
  updateForwardingRule(id: string, isActive: boolean): Promise<void>;
  deleteForwardingRule(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    // Clean up expired accounts periodically
    setInterval(() => {
      this.cleanupExpiredAccounts();
    }, 60000); // Check every minute
  }

  async getEmails(accountEmail: string): Promise<Email[]> {
    return await db
      .select()
      .from(emails)
      .where(eq(emails.to, accountEmail))
      .orderBy(desc(emails.receivedAt));
  }

  async createEmail(insertEmail: InsertEmail): Promise<Email> {
    const [email] = await db
      .insert(emails)
      .values({
        ...insertEmail,
        htmlContent: insertEmail.htmlContent ?? null,
      })
      .returning();
    return email;
  }

  async deleteEmail(id: string): Promise<void> {
    await db.delete(emails).where(eq(emails.id, id));
  }

  async deleteAllEmails(accountEmail: string): Promise<void> {
    await db.delete(emails).where(eq(emails.to, accountEmail));
  }

  async markEmailAsRead(id: string): Promise<void> {
    await db
      .update(emails)
      .set({ isRead: true })
      .where(eq(emails.id, id));
  }

  async getTempAccount(email: string): Promise<TempAccount | undefined> {
    const [account] = await db
      .select()
      .from(tempAccounts)
      .where(eq(tempAccounts.email, email));
    return account || undefined;
  }

  async createTempAccount(insertAccount: InsertTempAccount): Promise<TempAccount> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours
    
    const [account] = await db
      .insert(tempAccounts)
      .values({
        ...insertAccount,
        expiresAt,
      })
      .returning();
    return account;
  }

  async deleteTempAccount(email: string): Promise<void> {
    // Delete all emails for this account first
    await this.deleteAllEmails(email);
    // Then delete the account
    await db.delete(tempAccounts).where(eq(tempAccounts.email, email));
  }

  async getActiveTempAccounts(): Promise<TempAccount[]> {
    const now = new Date();
    return await db
      .select()
      .from(tempAccounts)
      .where(gt(tempAccounts.expiresAt, now));
  }

  async getForwardingRules(tempAccountId: string): Promise<ForwardingRule[]> {
    return await db
      .select()
      .from(forwardingRules)
      .where(eq(forwardingRules.tempAccountId, tempAccountId))
      .orderBy(desc(forwardingRules.createdAt));
  }

  async createForwardingRule(rule: InsertForwardingRule): Promise<ForwardingRule> {
    const [forwardingRule] = await db
      .insert(forwardingRules)
      .values(rule)
      .returning();
    return forwardingRule;
  }

  async updateForwardingRule(id: string, isActive: boolean): Promise<void> {
    await db
      .update(forwardingRules)
      .set({ isActive })
      .where(eq(forwardingRules.id, id));
  }

  async deleteForwardingRule(id: string): Promise<void> {
    await db.delete(forwardingRules).where(eq(forwardingRules.id, id));
  }

  private async cleanupExpiredAccounts(): Promise<void> {
    const now = new Date();
    const expiredAccounts = await db
      .select({ email: tempAccounts.email })
      .from(tempAccounts)
      .where(lt(tempAccounts.expiresAt, now));
    
    for (const account of expiredAccounts) {
      await this.deleteTempAccount(account.email);
    }
  }
}

export const storage = new DatabaseStorage();
