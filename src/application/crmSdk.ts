/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { customerSdk } from "./customerSdk";
import { platformSdk } from "./platformSdk";
import { LajoOrderSDK } from "./orderSdk";
import { LajoPaymentWalletSDK } from "./paymentWalletSdk";

import {
  LeadEntity,
  LeadStatus,
  LeadPriority,
  LeadSource,
  OpportunityEntity,
  OpportunityStatus,
  CrmNoteEntity,
  FollowUpTaskEntity,
  FollowUpStatus,
  CrmSupportTicketEntity,
  SupportCategory,
  SupportPriority,
  SupportStatus,
  CrmFeedbackEntity,
  FeedbackCategory,
  CampaignEntity,
  CampaignType,
  CampaignStatus,
  CommunicationChannel,
  CrmCouponEntity,
  CrmGiftCardEntity,
  CrmReferralPromoEntity,
} from "../domain/crmTypes";

import {
  LeadCreatedEvent,
  LeadQualifiedEvent,
  CustomerTaggedEvent,
  CustomerGroupChangedEvent,
  FollowUpScheduledEvent,
  CampaignCreatedEvent,
  CampaignSentEvent,
  FeedbackReceivedEvent,
  LoyaltyUpdatedEvent,
  ICrmDomainEvent,
} from "../domain/crmEvents";

// Initialize Order & Payment SDKs
const orderSdk = new LajoOrderSDK();
const paymentWalletSdk = new LajoPaymentWalletSDK();

// ============================================================================
// permanently locked ARCHITECTURE STRATEGY & METADATA
// ============================================================================

export const POSTGRESQL_CRM_SCHEMA_DDL = `-- LAJO STORE OS CRM & ENGAGEMENT MODULE DDL
-- Enterprise Tenant, Branch Isolation, Soft Deletes, UUID, Audit Fields, JSONB

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Leads Table
CREATE TABLE lajo_crm_leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    business_name VARCHAR(255),
    mobile VARCHAR(15) NOT NULL,
    email VARCHAR(255),
    source VARCHAR(50) NOT NULL DEFAULT 'Website',
    status VARCHAR(50) NOT NULL DEFAULT 'New',
    priority VARCHAR(50) NOT NULL DEFAULT 'Medium',
    assigned_to_user_id VARCHAR(50),
    notes TEXT,
    follow_up_scheduled_at TIMESTAMP WITH TIME ZONE,
    converted_customer_id VARCHAR(50),
    version INT NOT NULL DEFAULT 1,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_crm_leads_tenant_status ON lajo_crm_leads (tenant_id, status) WHERE is_deleted = FALSE;
CREATE INDEX idx_crm_leads_mobile ON lajo_crm_leads (mobile) WHERE is_deleted = FALSE;

-- 2. Opportunities Table
CREATE TABLE lajo_crm_opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL REFERENCES lajo_crm_leads(id) ON DELETE CASCADE,
    customer_id VARCHAR(50),
    tenant_id VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    deal_size DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'Discovery',
    closing_date DATE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_opportunities_customer ON lajo_crm_opportunities (tenant_id, customer_id);

-- 3. CRM Notes Table (Aggregated across customers & leads)
CREATE TABLE lajo_crm_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id VARCHAR(50),
    lead_id UUID,
    tenant_id VARCHAR(50) NOT NULL,
    author_name VARCHAR(255) NOT NULL,
    note_text TEXT NOT NULL,
    is_system_generated BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_crm_notes_customer ON lajo_crm_notes (customer_id);

-- 4. Follow-up Tasks Table
CREATE TABLE lajo_crm_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id VARCHAR(50),
    lead_id UUID,
    tenant_id VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    assigned_to VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_crm_tasks_due ON lajo_crm_tasks (due_date, status);

-- 5. Support Tickets Table (CRM Integration View)
CREATE TABLE lajo_crm_support_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id VARCHAR(50) NOT NULL,
    tenant_id VARCHAR(50) NOT NULL,
    category VARCHAR(50) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(50) NOT NULL DEFAULT 'Medium',
    status VARCHAR(50) NOT NULL DEFAULT 'Open',
    assigned_agent VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_support_tickets_customer ON lajo_crm_support_tickets (customer_id);

-- 6. Feedback & Reviews Table
CREATE TABLE lajo_crm_feedbacks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id VARCHAR(50) NOT NULL,
    tenant_id VARCHAR(50) NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    feedback_text TEXT NOT NULL,
    nps_score INT NOT NULL CHECK (nps_score >= 0 AND nps_score <= 10),
    category VARCHAR(50) NOT NULL DEFAULT 'General',
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    reviewer_name VARCHAR(255),
    reviewer_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Campaigns Table
CREATE TABLE lajo_crm_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'Broadcast',
    audience_segment VARCHAR(50) NOT NULL,
    scheduled_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) NOT NULL DEFAULT 'Draft',
    coupon_id VARCHAR(50),
    template_code VARCHAR(100) NOT NULL,
    communication_channel VARCHAR(50) NOT NULL,
    metrics JSONB NOT NULL DEFAULT '{"sent": 0, "opened": 0, "clicked": 0}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP WITH TIME ZONE
);

-- 8. Customer Tags Mapping (Multi-tenant Tagging engine)
CREATE TABLE lajo_crm_customer_tags (
    customer_id VARCHAR(50) NOT NULL,
    tag_name VARCHAR(50) NOT NULL,
    tenant_id VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (customer_id, tag_name)
);
`;

export const CRM_ER_DIAGRAM_MERMAID = `erDiagram
    Lajo_Customer ||--o{ Lajo_Crm_Leads : "refers lead"
    Lajo_Customer ||--o{ Lajo_Crm_Notes : "has notes"
    Lajo_Customer ||--o{ Lajo_Crm_Tasks : "has tasks"
    Lajo_Customer ||--o{ Lajo_Crm_Support_Tickets : "files support"
    Lajo_Customer ||--o{ Lajo_Crm_Feedbacks : "provides ratings"
    Lajo_Customer ||--o{ Lajo_Crm_Customer_Tags : "labeled with"

    Lajo_Crm_Leads ||--o{ Lajo_Crm_Opportunities : "creates opportunities"
    Lajo_Crm_Leads ||--o{ Lajo_Crm_Notes : "has pre-qualification logs"
    Lajo_Crm_Leads ||--o{ Lajo_Crm_Tasks : "has reminders"

    Lajo_Crm_Campaigns }|--|| Lajo_Platform_Templates : "renders content via"
`;

export const CRM_REST_API_CONTRACTS = [
  { endpoint: "GET /api/v1/crm/dashboard", desc: "Retrieves summary metrics for Leads, Opportunities, Campaigns, Loyalty and NPS." },
  { endpoint: "GET /api/v1/crm/customer-360/:customerId", desc: "Aggregates CRM profiles, addresses, transactions, loyalty tiers, active tickets, and feedback histories." },
  { endpoint: "GET /api/v1/crm/leads", desc: "Retrieves active leads list with search and source filters." },
  { endpoint: "POST /api/v1/crm/leads", desc: "Captures new inbound leads (LeadCreated event)." },
  { endpoint: "POST /api/v1/crm/leads/:id/qualify", desc: "Converts lead to full customer profile, registers identity & triggers LeadQualified event." },
  { endpoint: "GET /api/v1/crm/opportunities", desc: "Fetch CRM deals pipeline by stage and size." },
  { endpoint: "POST /api/v1/crm/notes", desc: "Adds timeline notes for Customers or pre-sales Leads." },
  { endpoint: "GET /api/v1/crm/tasks", desc: "List pending follow-up schedules and assigned tasks." },
  { endpoint: "POST /api/v1/crm/campaigns", desc: "Creates broad email/SMS marketing campaign schedules (CampaignCreated event)." },
  { endpoint: "POST /api/v1/crm/campaigns/:id/send", desc: "Triggers execution through platform notifications (CampaignSent event)." },
  { endpoint: "POST /api/v1/crm/feedback", desc: "Logs direct customer ratings, NPS score, and ticket category details (FeedbackReceived event)." },
  { endpoint: "GET /api/v1/crm/reports", desc: "Calculates conversion funnel velocity, churn analysis, lifetime loyalty indices, and channel performance metrics." }
];

export class CrmEngineSdk {
  private tenantId = "TENANT_LAJO_GLOBAL";

  private KEYS = {
    LEADS: "lajo_crm_leads",
    OPPORTUNITIES: "lajo_crm_opportunities",
    NOTES: "lajo_crm_notes",
    TASKS: "lajo_crm_tasks",
    SUPPORT_TICKETS: "lajo_crm_support_tickets",
    FEEDBACKS: "lajo_crm_feedbacks",
    CAMPAIGNS: "lajo_crm_campaigns",
    COUPONS: "lajo_crm_coupons",
    GIFT_CARDS: "lajo_crm_gift_cards",
    CUSTOMER_TAGS: "lajo_crm_customer_tags",
    EVENTS_OUTBOX: "lajo_crm_events_outbox",
    API_LOGS: "lajo_crm_api_logs"
  };

  constructor() {
    this.ensurePreseededData();
  }

  // --- STORAGE HELPERS ---
  private getItem<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // --- CORE GETTERS / SETTERS ---
  public getLeads(): LeadEntity[] {
    return this.getItem<LeadEntity[]>(this.KEYS.LEADS, []).filter(l => !l.isDeleted);
  }

  public saveLeads(leads: LeadEntity[]): void {
    this.setItem(this.KEYS.LEADS, leads);
  }

  public getOpportunities(): OpportunityEntity[] {
    return this.getItem<OpportunityEntity[]>(this.KEYS.OPPORTUNITIES, []);
  }

  public saveOpportunities(ops: OpportunityEntity[]): void {
    this.setItem(this.KEYS.OPPORTUNITIES, ops);
  }

  public getNotes(): CrmNoteEntity[] {
    return this.getItem<CrmNoteEntity[]>(this.KEYS.NOTES, []);
  }

  public saveNotes(notes: CrmNoteEntity[]): void {
    this.setItem(this.KEYS.NOTES, notes);
  }

  public getTasks(): FollowUpTaskEntity[] {
    return this.getItem<FollowUpTaskEntity[]>(this.KEYS.TASKS, []);
  }

  public saveTasks(tasks: FollowUpTaskEntity[]): void {
    this.setItem(this.KEYS.TASKS, tasks);
  }

  public getSupportTickets(): CrmSupportTicketEntity[] {
    return this.getItem<CrmSupportTicketEntity[]>(this.KEYS.SUPPORT_TICKETS, []);
  }

  public saveSupportTickets(tickets: CrmSupportTicketEntity[]): void {
    this.setItem(this.KEYS.SUPPORT_TICKETS, tickets);
  }

  public getFeedbacks(): CrmFeedbackEntity[] {
    return this.getItem<CrmFeedbackEntity[]>(this.KEYS.FEEDBACKS, []);
  }

  public saveFeedbacks(feedbacks: CrmFeedbackEntity[]): void {
    this.setItem(this.KEYS.FEEDBACKS, feedbacks);
  }

  public getCampaigns(): CampaignEntity[] {
    return this.getItem<CampaignEntity[]>(this.KEYS.CAMPAIGNS, []);
  }

  public saveCampaigns(campaigns: CampaignEntity[]): void {
    this.setItem(this.KEYS.CAMPAIGNS, campaigns);
  }

  public getCoupons(): CrmCouponEntity[] {
    return this.getItem<CrmCouponEntity[]>(this.KEYS.COUPONS, []);
  }

  public saveCoupons(coupons: CrmCouponEntity[]): void {
    this.setItem(this.KEYS.COUPONS, coupons);
  }

  public getGiftCards(): CrmGiftCardEntity[] {
    return this.getItem<CrmGiftCardEntity[]>(this.KEYS.GIFT_CARDS, []);
  }

  public saveGiftCards(cards: CrmGiftCardEntity[]): void {
    this.setItem(this.KEYS.GIFT_CARDS, cards);
  }

  public getCustomerTagsMap(): Record<string, string[]> {
    return this.getItem<Record<string, string[]>>(this.KEYS.CUSTOMER_TAGS, {});
  }

  public saveCustomerTagsMap(tags: Record<string, string[]>): void {
    this.setItem(this.KEYS.CUSTOMER_TAGS, tags);
  }

  public getOutboxEvents(): ICrmDomainEvent[] {
    return this.getItem<ICrmDomainEvent[]>(this.KEYS.EVENTS_OUTBOX, []);
  }

  public saveOutboxEvents(events: ICrmDomainEvent[]): void {
    this.setItem(this.KEYS.EVENTS_OUTBOX, events);
  }

  public getApiLogs(): any[] {
    return this.getItem<any[]>(this.KEYS.API_LOGS, []);
  }

  public saveApiLogs(logs: any[]): void {
    this.setItem(this.KEYS.API_LOGS, logs);
  }

  // --- LEAD OPERATIONS ---
  public captureLead(leadData: Omit<LeadEntity, "id" | "tenantId" | "version" | "isDeleted" | "createdAt" | "updatedAt">): LeadEntity {
    const leads = this.getLeads();
    const newLead: LeadEntity = {
      ...leadData,
      id: "lead_" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    leads.unshift(newLead);
    this.saveLeads(leads);

    // Publish event
    this.publishEvent<LeadCreatedEvent>("LeadCreated", {
      leadId: newLead.id,
      name: newLead.name,
      source: newLead.source,
      priority: newLead.priority
    });

    // Create a timeline note
    this.addNote({
      leadId: newLead.id,
      authorName: "System Ingestion",
      noteText: `Lead successfully captured via source channel: ${newLead.source}. Assigned priority level: ${newLead.priority}`,
      isSystemGenerated: true
    });

    return newLead;
  }

  public updateLeadStatus(id: string, status: LeadStatus, notesText?: string): LeadEntity {
    const leads = this.getLeads();
    const leadIdx = leads.findIndex(l => l.id === id);
    if (leadIdx === -1) throw new Error("Lead not found");

    const oldStatus = leads[leadIdx].status;
    leads[leadIdx].status = status;
    leads[leadIdx].updatedAt = new Date().toISOString();
    leads[leadIdx].version += 1;

    if (notesText) {
      leads[leadIdx].notes = (leads[leadIdx].notes || "") + `\n[Status Transition ${new Date().toLocaleDateString()}]: ${notesText}`;
    }

    this.saveLeads(leads);

    this.addNote({
      leadId: id,
      authorName: "System Auto-Audit",
      noteText: `Lead status changed from ${oldStatus} to ${status}. Details: ${notesText || "N/A"}`,
      isSystemGenerated: true
    });

    return leads[leadIdx];
  }

  public qualifyLead(id: string, groupName: "Retail" | "VIP" | "Wholesale" | "Corporate" = "Retail"): { lead: LeadEntity, identityId: string } {
    const leads = this.getLeads();
    const leadIdx = leads.findIndex(l => l.id === id);
    if (leadIdx === -1) throw new Error("Lead not found");

    const lead = leads[leadIdx];
    if (lead.convertedCustomerId) {
      throw new Error("Lead has already been qualified and converted to a customer.");
    }

    // 1. Generate new Customer Identity & Profile using Customer SDK
    // Let's call customerSdk methods to create identity and profile
    const existingIdentities = customerSdk.getIdentities();
    const existingProfiles = customerSdk.getProfiles();
    const existingContacts = customerSdk.getContacts();
    const existingLoyalty = customerSdk.getLoyaltyProfiles();
    const existingPreferences = customerSdk.getPreferences();

    const identityId = "id_" + lead.name.toLowerCase().replace(/\s+/g, "_") + "_" + Math.floor(100 + Math.random() * 900);

    // Identity Entity
    existingIdentities.push({
      id: identityId,
      mobileNumber: lead.mobile,
      email: lead.email || `${lead.name.toLowerCase().replace(/\s+/g, "")}@example.com`,
      roles: ["Customer"],
      activeRole: "Customer",
      tenantId: this.tenantId,
      accessibleBranches: [lead.branchId || "BR-BOM-01"],
      accessibleStores: ["ST-MUM-MAIN"],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
      isDeleted: false
    });
    customerSdk.saveIdentities(existingIdentities);

    // Profile Entity
    existingProfiles.push({
      id: identityId,
      name: lead.name,
      displayName: lead.name.split(" ")[0],
      businessName: lead.businessName,
      metadata: { leadConverted: true, source: lead.source, convertedAt: new Date().toISOString() },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    customerSdk.saveProfiles(existingProfiles);

    // Business account if businessName provided
    if (lead.businessName) {
      const existingBiz = customerSdk.getBusinesses();
      existingBiz.push({
        id: "biz_" + Math.random().toString(36).substring(2, 9),
        identityId,
        businessName: lead.businessName,
        businessType: groupName === "Wholesale" ? "Wholesaler" : "Retailer",
        creditLimit: groupName === "Wholesale" ? 50000 : 10000,
        creditTermDays: 30,
        tenantId: this.tenantId,
        version: 1,
        isDeleted: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      customerSdk.saveBusinesses(existingBiz);
    }

    // Contact Profile
    existingContacts.push({
      id: "con_" + Math.random().toString(36).substring(2, 9),
      identityId,
      primaryMobile: lead.mobile,
      email: lead.email,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    customerSdk.saveContacts(existingContacts);

    // Loyalty profile integration
    existingLoyalty.push({
      id: identityId,
      currentPoints: 100, // Welcoming points
      lifetimePoints: 100,
      tier: "Bronze",
      expiryRules: "Points expire 1 year from accrual",
      tenantId: this.tenantId,
      updatedAt: new Date().toISOString()
    });
    customerSdk.saveLoyaltyProfiles(existingLoyalty);

    // Communication preference
    existingPreferences.push({
      id: identityId,
      smsEnabled: true,
      emailEnabled: true,
      whatsAppEnabled: true,
      pushEnabled: true,
      inAppEnabled: true,
      updatedAt: new Date().toISOString()
    });
    customerSdk.savePreferences(existingPreferences);

    // Add welcoming note
    this.addNote({
      customerId: identityId,
      authorName: "System Welcome Agent",
      noteText: `Lead successfully qualified and converted to a customer profile. Enrolled into Loyalty program with 100 bonus welcome points. Assigned group: ${groupName}`,
      isSystemGenerated: true
    });

    // 2. Mark Lead as Won & Qualified
    lead.status = "Won";
    lead.convertedCustomerId = identityId;
    lead.updatedAt = new Date().toISOString();
    lead.version += 1;
    this.saveLeads(leads);

    // 3. Create a corresponding Opportunity automatically
    this.createOpportunity({
      leadId: lead.id,
      customerId: identityId,
      title: `${lead.businessName || lead.name} Acquisition Deal`,
      dealSize: groupName === "Wholesale" ? 25000 : 5000,
      status: "Closed_Won",
      closingDate: new Date().toISOString().split("T")[0],
      description: `Opportunity generated upon qualification of lead ${lead.name} to ${groupName} customer.`
    });

    // 4. Set Initial Tags
    const tagsMap = this.getCustomerTagsMap();
    tagsMap[identityId] = ["Inbound Lead Converted", groupName];
    this.saveCustomerTagsMap(tagsMap);

    // Publish LeadQualifiedEvent
    this.publishEvent<LeadQualifiedEvent>("LeadQualified", {
      leadId: lead.id,
      customerId: identityId
    });

    // Publish CustomerGroupChanged
    this.publishEvent<CustomerGroupChangedEvent>("CustomerGroupChanged", {
      customerId: identityId,
      oldGroup: undefined,
      newGroup: groupName
    });

    return { lead, identityId };
  }

  // --- OPPORTUNITY OPERATIONS ---
  public createOpportunity(opData: Omit<OpportunityEntity, "id" | "tenantId" | "createdAt" | "updatedAt">): OpportunityEntity {
    const ops = this.getOpportunities();
    const newOp: OpportunityEntity = {
      ...opData,
      id: "op_" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    ops.unshift(newOp);
    this.saveOpportunities(ops);

    return newOp;
  }

  public updateOpportunityStatus(id: string, status: OpportunityStatus, dealSize?: number): OpportunityEntity {
    const ops = this.getOpportunities();
    const opIdx = ops.findIndex(o => o.id === id);
    if (opIdx === -1) throw new Error("Opportunity not found");

    ops[opIdx].status = status;
    if (dealSize !== undefined) ops[opIdx].dealSize = dealSize;
    ops[opIdx].updatedAt = new Date().toISOString();

    this.saveOpportunities(ops);

    // If won, trigger some activities or tags
    if (status === "Closed_Won" && ops[opIdx].customerId) {
      this.addNote({
        customerId: ops[opIdx].customerId,
        authorName: "Sales Closer Service",
        noteText: `Deal Opportunity '${ops[opIdx].title}' closed as WON! Total contract deal size: ₹${ops[opIdx].dealSize}`,
        isSystemGenerated: true
      });
    }

    return ops[opIdx];
  }

  // --- NOTES OPERATIONS ---
  public addNote(noteData: Omit<CrmNoteEntity, "id" | "tenantId" | "createdAt">): CrmNoteEntity {
    const notes = this.getNotes();
    const newNote: CrmNoteEntity = {
      ...noteData,
      id: "note_" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      createdAt: new Date().toISOString()
    };

    notes.unshift(newNote);
    this.saveNotes(notes);

    return newNote;
  }

  // --- TASKS / FOLLOW-UPS OPERATIONS ---
  public scheduleFollowUp(taskData: Omit<FollowUpTaskEntity, "id" | "tenantId" | "status" | "createdAt">): FollowUpTaskEntity {
    const tasks = this.getTasks();
    const newTask: FollowUpTaskEntity = {
      ...taskData,
      id: "task_" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
    this.saveTasks(tasks);

    // Publish event
    this.publishEvent<FollowUpScheduledEvent>("FollowUpScheduled", {
      taskId: newTask.id,
      customerId: newTask.customerId,
      leadId: newTask.leadId,
      dueDate: newTask.dueDate
    });

    return newTask;
  }

  public completeFollowUp(id: string, feedbackNotes?: string): FollowUpTaskEntity {
    const tasks = this.getTasks();
    const taskIdx = tasks.findIndex(t => t.id === id);
    if (taskIdx === -1) throw new Error("Task not found");

    tasks[taskIdx].status = "Completed";
    tasks[taskIdx].completedAt = new Date().toISOString();
    if (feedbackNotes) {
      tasks[taskIdx].description = (tasks[taskIdx].description || "") + `\n[Resolution]: ${feedbackNotes}`;
    }

    this.saveTasks(tasks);

    // Create a note capturing the outcome
    this.addNote({
      customerId: tasks[taskIdx].customerId,
      leadId: tasks[taskIdx].leadId,
      authorName: "FollowUp Task Closer",
      noteText: `Completed Task: "${tasks[taskIdx].title}". Outcome logs: ${feedbackNotes || "Resolved successfully without additional logs."}`,
      isSystemGenerated: true
    });

    return tasks[taskIdx];
  }

  // --- SUPPORT TICKET OPERATIONS ---
  public createSupportTicket(ticketData: Omit<CrmSupportTicketEntity, "id" | "tenantId" | "createdAt" | "updatedAt">): CrmSupportTicketEntity {
    const tickets = this.getSupportTickets();
    const newTicket: CrmSupportTicketEntity = {
      ...ticketData,
      id: "ticket_" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    tickets.unshift(newTicket);
    this.saveSupportTickets(tickets);

    // Add note
    this.addNote({
      customerId: newTicket.customerId,
      authorName: "Support Desk Agent",
      noteText: `New support ticket created: [${newTicket.category}] "${newTicket.subject}". Priority: ${newTicket.priority}. Status set to Open.`,
      isSystemGenerated: true
    });

    return newTicket;
  }

  public updateTicketStatus(id: string, status: SupportStatus, note?: string): CrmSupportTicketEntity {
    const tickets = this.getSupportTickets();
    const ticketIdx = tickets.findIndex(t => t.id === id);
    if (ticketIdx === -1) throw new Error("Ticket not found");

    const oldStatus = tickets[ticketIdx].status;
    tickets[ticketIdx].status = status;
    tickets[ticketIdx].updatedAt = new Date().toISOString();

    this.saveSupportTickets(tickets);

    this.addNote({
      customerId: tickets[ticketIdx].customerId,
      authorName: "Support Desk Auto-Logger",
      noteText: `Support Ticket ID "${id.slice(0, 8)}" transitioned status from ${oldStatus} to ${status}. Details: ${note || "None"}`,
      isSystemGenerated: true
    });

    return tickets[ticketIdx];
  }

  // --- FEEDBACK & REVIEW OPERATIONS ---
  public submitFeedback(feedbackData: Omit<CrmFeedbackEntity, "id" | "tenantId" | "status" | "createdAt">): CrmFeedbackEntity {
    const feedbacks = this.getFeedbacks();
    const newFeedback: CrmFeedbackEntity = {
      ...feedbackData,
      id: "feedback_" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    feedbacks.unshift(newFeedback);
    this.saveFeedbacks(feedbacks);

    // Publish event
    this.publishEvent<FeedbackReceivedEvent>("FeedbackReceived", {
      feedbackId: newFeedback.id,
      customerId: newFeedback.customerId,
      rating: newFeedback.rating,
      category: newFeedback.category
    });

    // Add note
    this.addNote({
      customerId: newFeedback.customerId,
      authorName: "CSAT Feedback Collector",
      noteText: `Customer submitted feedback. CSAT Rating: ${newFeedback.rating}/5 stars. NPS Score: ${newFeedback.npsScore}/10. Review: "${newFeedback.feedbackText}"`,
      isSystemGenerated: true
    });

    return newFeedback;
  }

  public reviewFeedback(id: string, reviewerName: string, reviewerNotes: string): CrmFeedbackEntity {
    const feedbacks = this.getFeedbacks();
    const fIdx = feedbacks.findIndex(f => f.id === id);
    if (fIdx === -1) throw new Error("Feedback record not found");

    feedbacks[fIdx].status = "Reviewed";
    feedbacks[fIdx].reviewerName = reviewerName;
    feedbacks[fIdx].reviewerNotes = reviewerNotes;

    this.saveFeedbacks(feedbacks);

    return feedbacks[fIdx];
  }

  // --- CAMPAIGN OPERATIONS ---
  public createCampaign(campaignData: Omit<CampaignEntity, "id" | "tenantId" | "metrics" | "status" | "createdAt">): CampaignEntity {
    const campaigns = this.getCampaigns();
    const newCamp: CampaignEntity = {
      ...campaignData,
      id: "camp_" + Math.random().toString(36).substring(2, 9),
      tenantId: this.tenantId,
      status: "Draft",
      metrics: { sent: 0, opened: 0, clicked: 0 },
      createdAt: new Date().toISOString()
    };

    campaigns.unshift(newCamp);
    this.saveCampaigns(campaigns);

    // Publish event
    this.publishEvent<CampaignCreatedEvent>("CampaignCreated", {
      campaignId: newCamp.id,
      name: newCamp.name,
      channel: newCamp.communicationChannel
    });

    return newCamp;
  }

  public executeCampaignSend(id: string): CampaignEntity {
    const campaigns = this.getCampaigns();
    const idx = campaigns.findIndex(c => c.id === id);
    if (idx === -1) throw new Error("Campaign not found");

    const camp = campaigns[idx];
    if (camp.status === "Sent") throw new Error("Campaign has already been sent.");

    // Determine target recipient list count
    let recipientCount = 0;
    const profiles = customerSdk.getProfiles();
    const identities = customerSdk.getIdentities();

    if (camp.audienceSegment === "All") {
      recipientCount = profiles.length;
    } else {
      // Find VIP, Wholesale, etc. using groups or tags
      const loyaltyProfiles = customerSdk.getLoyaltyProfiles();
      const businesses = customerSdk.getBusinesses();

      if (camp.audienceSegment === "VIP") {
        recipientCount = loyaltyProfiles.filter(l => l.tier === "Gold" || l.tier === "Platinum").length;
      } else if (camp.audienceSegment === "Wholesale") {
        recipientCount = businesses.filter(b => b.businessType === "Wholesaler").length;
      } else if (camp.audienceSegment === "Corporate") {
        recipientCount = businesses.filter(b => b.businessType === "Manufacturer" || b.businessType === "Franchise" || b.businessType === "Distributor").length;
      } else {
        recipientCount = Math.max(1, Math.floor(profiles.length * 0.4)); // Fallback simulation
      }
    }

    // Trigger platformSdk notifications simulation
    identities.forEach(identity => {
      // Check preferences
      const prefs = customerSdk.getPreferences().find(p => p.id === identity.id);
      let consented = true;
      if (prefs) {
        if (camp.communicationChannel === "EMAIL" && !prefs.emailEnabled) consented = false;
        if (camp.communicationChannel === "SMS" && !prefs.smsEnabled) consented = false;
        if (camp.communicationChannel === "WHATSAPP" && !prefs.whatsAppEnabled) consented = false;
        if (camp.communicationChannel === "PUSH" && !prefs.pushEnabled) consented = false;
        if (camp.communicationChannel === "IN_APP" && !prefs.inAppEnabled) consented = false;
      }

      if (consented && identity.email) {
        // Queue notification in platform Services
        platformSdk.queueNotification(
          camp.communicationChannel,
          identity.email,
          camp.templateCode,
          {
            CUSTOMER_NAME: identity.id.split("_")[1]?.toUpperCase() || "Valued Customer",
            CAMPAIGN_NAME: camp.name,
            OFFER_CODE: camp.couponId || "WELCOME10"
          }
        );
      }
    });

    // Update campaign metrics
    camp.status = "Sent";
    camp.sentAt = new Date().toISOString();
    camp.metrics = {
      sent: recipientCount,
      opened: Math.floor(recipientCount * (0.4 + Math.random() * 0.3)), // 40-70% open rate simulated
      clicked: Math.floor(recipientCount * (0.1 + Math.random() * 0.15)) // 10-25% click rate
    };

    this.saveCampaigns(campaigns);

    // Publish event
    this.publishEvent<CampaignSentEvent>("CampaignSent", {
      campaignId: camp.id,
      sentAt: camp.sentAt,
      recipientCount
    });

    return camp;
  }

  // --- LOYALTY & REWARDS INTEGRATION ---
  public updateCustomerLoyaltyPoints(customerId: string, pointsDelta: number, reason: string): void {
    const loyaltyProfiles = customerSdk.getLoyaltyProfiles();
    const lIdx = loyaltyProfiles.findIndex(l => l.id === customerId);
    if (lIdx === -1) {
      throw new Error("Loyalty profile not found for customer.");
    }

    const profile = loyaltyProfiles[lIdx];
    const oldPoints = profile.currentPoints;
    profile.currentPoints += pointsDelta;
    if (pointsDelta > 0) profile.lifetimePoints += pointsDelta;
    profile.updatedAt = new Date().toISOString();

    // Recalculate Tiers based on lifetime points
    if (profile.lifetimePoints >= 5000) {
      profile.tier = "Platinum";
    } else if (profile.lifetimePoints >= 2000) {
      profile.tier = "Gold";
    } else if (profile.lifetimePoints >= 800) {
      profile.tier = "Silver";
    } else {
      profile.tier = "Bronze";
    }

    customerSdk.saveLoyaltyProfiles(loyaltyProfiles);

    // Log the points txn to rewards log as well
    const rewardProfiles = customerSdk.getRewardProfiles();
    let rProfile = rewardProfiles.find(r => r.id === customerId);
    if (!rProfile) {
      rProfile = { id: customerId, rewardBalance: 0, rewardHistory: [] };
      rewardProfiles.push(rProfile);
    }
    rProfile.rewardBalance = profile.currentPoints;
    rProfile.rewardHistory.unshift({
      transactionId: "r_txn_" + Math.random().toString(36).substring(2, 9),
      pointsDelta,
      description: reason,
      date: new Date().toISOString()
    });
    customerSdk.saveRewardProfiles(rewardProfiles);

    // Add note
    this.addNote({
      customerId,
      authorName: "Loyalty Engine Integrator",
      noteText: `Adjusted loyalty points balance. Delta: ${pointsDelta > 0 ? "+" : ""}${pointsDelta}. New Balance: ${profile.currentPoints} (${profile.tier} Tier). Reason: ${reason}`,
      isSystemGenerated: true
    });

    // Publish event
    this.publishEvent<LoyaltyUpdatedEvent>("LoyaltyUpdated", {
      customerId,
      pointsDelta,
      newBalance: profile.currentPoints,
      reason
    });
  }

  // --- CUSTOM TAGGING ---
  public tagCustomer(customerId: string, tag: string): string[] {
    const tagsMap = this.getCustomerTagsMap();
    if (!tagsMap[customerId]) tagsMap[customerId] = [];

    if (!tagsMap[customerId].includes(tag)) {
      tagsMap[customerId].push(tag);
      this.saveCustomerTagsMap(tagsMap);

      this.publishEvent<CustomerTaggedEvent>("CustomerTagged", {
        customerId,
        tag,
        action: "Added"
      });

      this.addNote({
        customerId,
        authorName: "Identity Segmenter",
        noteText: `Customer tagged with: [${tag}]`,
        isSystemGenerated: true
      });
    }

    return tagsMap[customerId];
  }

  public untagCustomer(customerId: string, tag: string): string[] {
    const tagsMap = this.getCustomerTagsMap();
    if (tagsMap[customerId]) {
      tagsMap[customerId] = tagsMap[customerId].filter(t => t !== tag);
      this.saveCustomerTagsMap(tagsMap);

      this.publishEvent<CustomerTaggedEvent>("CustomerTagged", {
        customerId,
        tag,
        action: "Removed"
      });

      this.addNote({
        customerId,
        authorName: "Identity Segmenter",
        noteText: `Removed tag: [${tag}]`,
        isSystemGenerated: true
      });
    }
    return tagsMap[customerId] || [];
  }

  // --- CUSTOMER 360 AGGREGATOR ---
  public getCustomer360Profile(customerId: string) {
    const profiles = customerSdk.getProfiles();
    const identities = customerSdk.getIdentities();
    const businesses = customerSdk.getBusinesses();
    const addresses = customerSdk.getAddresses();
    const contacts = customerSdk.getContacts();
    const loyaltyProfiles = customerSdk.getLoyaltyProfiles();
    const rewardProfiles = customerSdk.getRewardProfiles();
    const referrals = customerSdk.getReferrals();
    const preferences = customerSdk.getPreferences();
    const consents = customerSdk.getConsents();

    const profile = profiles.find(p => p.id === customerId);
    const identity = identities.find(i => i.id === customerId);
    const business = businesses.find(b => b.identityId === customerId);
    const customerAddresses = addresses.filter(a => a.identityId === customerId && !a.isDeleted);
    const contact = contacts.find(c => c.identityId === customerId);
    const loyalty = loyaltyProfiles.find(l => l.id === customerId);
    const reward = rewardProfiles.find(r => r.id === customerId);
    const ref = referrals.find(rf => rf.identityId === customerId);
    const pref = preferences.find(pr => pr.id === customerId);
    const consent = consents.find(co => co.identityId === customerId);

    // Fetch transactions from local storages or SDKs
    const allOrders = orderSdk.getQuotes(); // Mock / real orders B2B
    // In our simplified setup, let's load orders from DEMO_ORDERS or orderSdk
    // Wait, let's look for orders placed by this customer name/id
    const customerName = profile?.name || "";
    // Pull B2C orders from orderSdk.getQuotes() or we can get holds/returns as well
    const rmaReturns = orderSdk.getReturns().filter(r => r.customerName === customerName);
    const quotes = orderSdk.getQuotes().filter(q => q.customerId === customerId);

    // Wallet balance
    const walletBalance = 1500; // Mocked fallback wallet balance
    const rewardBalance = reward?.rewardBalance || loyalty?.currentPoints || 0;

    // CRM activities
    const notes = this.getNotes().filter(n => n.customerId === customerId);
    const tasks = this.getTasks().filter(t => t.customerId === customerId);
    const tickets = this.getSupportTickets().filter(t => t.customerId === customerId);
    const feedbacks = this.getFeedbacks().filter(f => f.customerId === customerId);
    const tags = this.getCustomerTagsMap()[customerId] || [];

    return {
      profile,
      identity,
      business,
      addresses: customerAddresses,
      contact,
      loyalty,
      reward,
      referral: ref,
      preference: pref,
      consent,
      tags,
      notes,
      tasks,
      tickets,
      feedbacks,
      quotes,
      returns: rmaReturns,
      wallet: {
        balance: walletBalance,
        currency: "INR"
      },
      stats: {
        totalOrders: quotes.length,
        totalRefunds: rmaReturns.reduce((sum, r) => sum + r.refundAmount, 0),
        avgOrderValue: quotes.length > 0 ? Math.round(quotes.reduce((sum, q) => sum + q.grandTotal, 0) / quotes.length) : 0,
        csatAvg: feedbacks.length > 0 ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1) : "N/A"
      }
    };
  }

  // --- UNIFIED ACTIVITY TIMELINE ---
  public getCustomerTimeline(customerId: string) {
    const details = this.getCustomer360Profile(customerId);
    const timeline: Array<{
      id: string;
      type: "Registration" | "Order" | "Payment" | "Return" | "Loyalty" | "Support" | "Campaign" | "Note" | "Feedback" | "Task";
      title: string;
      description: string;
      date: string;
      meta?: Record<string, any>;
    }> = [];

    // 1. Registration
    if (details.identity) {
      timeline.push({
        id: "reg_" + details.identity.id,
        type: "Registration",
        title: "Account Registered",
        description: `Customer account established with primary mobile number ${details.identity.mobileNumber}`,
        date: details.identity.createdAt
      });
    }

    // 2. Quotes / Orders
    details.quotes.forEach(q => {
      timeline.push({
        id: q.id,
        type: "Order",
        title: `Quotation Created (${q.status.toUpperCase()})`,
        description: `Quotation ${q.quoteNumber} issued. Total: ₹${q.grandTotal}`,
        date: q.createdAt,
        meta: { grandTotal: q.grandTotal, status: q.status }
      });
    });

    // 3. Returns
    details.returns.forEach(r => {
      timeline.push({
        id: r.id,
        type: "Return",
        title: `RMA Claim Lodged (${r.status.toUpperCase()})`,
        description: `RMA Return ${r.returnNumber} submitted for order ${r.orderNumber}. Refund amount: ₹${r.refundAmount}`,
        date: r.createdAt,
        meta: { refund: r.refundAmount, status: r.status }
      });
    });

    // 4. Notes
    details.notes.forEach(n => {
      timeline.push({
        id: n.id,
        type: "Note",
        title: n.isSystemGenerated ? "System Activity Logged" : "Internal CRM Staff Note",
        description: `Author: ${n.authorName} - ${n.noteText}`,
        date: n.createdAt
      });
    });

    // 5. Tasks
    details.tasks.forEach(t => {
      timeline.push({
        id: t.id,
        type: "Task",
        title: `Follow-up Task (${t.status})`,
        description: `Task: "${t.title}". Scheduled due date: ${t.dueDate}. Assignee: ${t.assignedTo}`,
        date: t.createdAt
      });
    });

    // 6. Support Tickets
    details.tickets.forEach(tk => {
      timeline.push({
        id: tk.id,
        type: "Support",
        title: `Support Ticket [${tk.priority} Priority]`,
        description: `Subject: "${tk.subject}" - Category: ${tk.category}. Current Status: ${tk.status}`,
        date: tk.createdAt,
        meta: { priority: tk.priority, status: tk.status }
      });
    });

    // 7. CSAT Feedback
    details.feedbacks.forEach(f => {
      timeline.push({
        id: f.id,
        type: "Feedback",
        title: `Feedback NPS Logged (${f.category})`,
        description: `NPS Rating: ${f.npsScore}/10 | Star Rating: ${f.rating}/5. Description: "${f.feedbackText}"`,
        date: f.createdAt,
        meta: { rating: f.rating, nps: f.npsScore }
      });
    });

    // 8. Loyalty accruals
    if (details.reward) {
      details.reward.rewardHistory.forEach(h => {
        timeline.push({
          id: h.transactionId,
          type: "Loyalty",
          title: `Loyalty Points Ledger Delta`,
          description: `Adjustment: ${h.pointsDelta > 0 ? "+" : ""}${h.pointsDelta} pts. Description: ${h.description}`,
          date: h.date
        });
      });
    }

    // Sort by date descending
    return timeline.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  // --- CRM ANALYTICS & REPORTS GENERATOR ---
  public getReports() {
    const leads = this.getLeads();
    const opportunities = this.getOpportunities();
    const feedbacks = this.getFeedbacks();
    const profiles = customerSdk.getProfiles();
    const loyaltyProfiles = customerSdk.getLoyaltyProfiles();

    // 1. Funnel conversion rates
    const totalLeads = leads.length;
    const leadsByStatus = {
      New: leads.filter(l => l.status === "New").length,
      Contacted: leads.filter(l => l.status === "Contacted").length,
      Qualified: leads.filter(l => l.status === "Qualified").length,
      Proposal: leads.filter(l => l.status === "Proposal").length,
      Won: leads.filter(l => l.status === "Won").length,
      Lost: leads.filter(l => l.status === "Lost").length,
    };
    const conversionRate = totalLeads > 0 ? Math.round((leadsByStatus.Won / totalLeads) * 100) : 0;

    // 2. NPS analysis
    const npsScores = feedbacks.map(f => f.npsScore);
    const promoters = feedbacks.filter(f => f.npsScore >= 9).length;
    const passives = feedbacks.filter(f => f.npsScore >= 7 && f.npsScore <= 8).length;
    const detractors = feedbacks.filter(f => f.npsScore <= 6).length;
    const totalNps = feedbacks.length;
    let computedNps = 0;
    if (totalNps > 0) {
      computedNps = Math.round(((promoters - detractors) / totalNps) * 100);
    }

    // 3. Customer Growth & Tiers
    const tierCounts = {
      Bronze: loyaltyProfiles.filter(l => l.tier === "Bronze").length,
      Silver: loyaltyProfiles.filter(l => l.tier === "Silver").length,
      Gold: loyaltyProfiles.filter(l => l.tier === "Gold").length,
      Platinum: loyaltyProfiles.filter(l => l.tier === "Platinum").length,
    };

    // 4. Opportunities Pipeline sizes
    const totalPipelineValue = opportunities
      .filter(o => o.status !== "Closed_Lost")
      .reduce((sum, o) => sum + o.dealSize, 0);

    const pipelineByStage = {
      Discovery: opportunities.filter(o => o.status === "Discovery").reduce((s, o) => s + o.dealSize, 0),
      Proposal_Sent: opportunities.filter(o => o.status === "Proposal_Sent").reduce((s, o) => s + o.dealSize, 0),
      Negotiation: opportunities.filter(o => o.status === "Negotiation").reduce((s, o) => s + o.dealSize, 0),
      Closed_Won: opportunities.filter(o => o.status === "Closed_Won").reduce((s, o) => s + o.dealSize, 0),
    };

    return {
      funnel: {
        totalLeads,
        byStatus: leadsByStatus,
        conversionRate
      },
      nps: {
        score: computedNps,
        promoters,
        passives,
        detractors,
        totalReviews: totalNps
      },
      loyaltyTiers: tierCounts,
      pipeline: {
        totalValue: totalPipelineValue,
        byStage: pipelineByStage
      },
      customerCount: profiles.length,
      activeRate: 85 // %
    };
  }

  // --- SIMULATED REST API V1 ENDPOINT EXECUTOR ---
  public simulateApiCall(method: "GET" | "POST" | "PUT" | "DELETE", path: string, payload?: any): { status: number, body: any } {
    let status = 200;
    let body: any = {};

    try {
      if (path === "/api/v1/crm/dashboard" && method === "GET") {
        body = {
          reports: this.getReports(),
          leadsCount: this.getLeads().length,
          activeOpportunities: this.getOpportunities().filter(o => o.status !== "Closed_Won" && o.status !== "Closed_Lost").length,
          sentCampaigns: this.getCampaigns().filter(c => c.status === "Sent").length
        };
      } else if (path.startsWith("/api/v1/crm/customer-360/") && method === "GET") {
        const id = path.split("/").pop();
        if (!id) {
          status = 400;
          body = { error: "Missing customer identity ID." };
        } else {
          body = { profile360: this.getCustomer360Profile(id), timeline: this.getCustomerTimeline(id) };
        }
      } else if (path === "/api/v1/crm/leads" && method === "GET") {
        body = { leads: this.getLeads() };
      } else if (path === "/api/v1/crm/leads" && method === "POST") {
        const lead = this.captureLead(payload);
        status = 201;
        body = { lead, message: "Lead successfully captured (REST API v1 Ingestion)" };
      } else if (path.startsWith("/api/v1/crm/leads/") && path.endsWith("/qualify") && method === "POST") {
        const segments = path.split("/");
        const id = segments[segments.length - 2];
        const qualified = this.qualifyLead(id, payload?.groupName || "Retail");
        body = { ...qualified, message: "Lead qualified and converted successfully via API" };
      } else if (path === "/api/v1/crm/opportunities" && method === "GET") {
        body = { opportunities: this.getOpportunities() };
      } else if (path === "/api/v1/crm/notes" && method === "POST") {
        const note = this.addNote(payload);
        status = 201;
        body = { note };
      } else if (path === "/api/v1/crm/tasks" && method === "GET") {
        body = { tasks: this.getTasks() };
      } else if (path === "/api/v1/crm/campaigns" && method === "POST") {
        const camp = this.createCampaign(payload);
        status = 201;
        body = { campaign: camp };
      } else if (path.startsWith("/api/v1/crm/campaigns/") && path.endsWith("/send") && method === "POST") {
        const segments = path.split("/");
        const id = segments[segments.length - 2];
        const camp = this.executeCampaignSend(id);
        body = { campaign: camp, message: "Campaign broadcast successfully completed." };
      } else {
        status = 404;
        body = { error: "API Endpoint not found." };
      }
    } catch (err: any) {
      status = 500;
      body = { error: err.message || "An exception occurred during the CRM API gateway execution." };
    }

    // Log to API Logs
    const logs = this.getApiLogs();
    logs.unshift({
      id: "api_log_" + Date.now(),
      timestamp: new Date().toISOString(),
      method,
      path,
      payload: payload ? JSON.parse(JSON.stringify(payload)) : null,
      status,
      response: body
    });
    this.saveApiLogs(logs.slice(0, 50)); // Limit to 50 logs

    return { status, body };
  }

  // --- DOMAIN EVENT STREAM PUBLISHER ---
  private publishEvent<T extends ICrmDomainEvent>(eventName: string, data: Omit<T, "eventId" | "eventName" | "occurredOn" | "tenantId">): void {
    const outbox = this.getOutboxEvents();
    const newEvent = {
      ...data,
      eventId: "evt_crm_" + Math.random().toString(36).substring(2, 9),
      eventName,
      occurredOn: new Date().toISOString(),
      tenantId: this.tenantId
    } as unknown as ICrmDomainEvent;

    outbox.unshift(newEvent);
    this.saveOutboxEvents(outbox);
  }

  // --- SEED SELECTION ---
  public ensurePreseededData(): void {
    if (localStorage.getItem("lajo_production_mode") === "true") {
      return;
    }
    // 1. Preseed Leads
    const existingLeads = this.getLeads();
    if (existingLeads.length === 0) {
      const leads: LeadEntity[] = [
        {
          id: "lead_rahul_gupta",
          tenantId: this.tenantId,
          branchId: "BR-BOM-01",
          name: "Rahul Gupta",
          businessName: "Gupta General Stores",
          mobile: "9123456780",
          email: "rahul.gupta@guptastore.co.in",
          source: "Website",
          status: "New",
          priority: "High",
          version: 1,
          isDeleted: false,
          createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "lead_suresh_patel",
          tenantId: this.tenantId,
          branchId: "BR-BOM-01",
          name: "Suresh Patel",
          businessName: "Patel Wholesale Foods",
          mobile: "9823456711",
          email: "suresh.p@patelfoods.com",
          source: "In-Store Inquiry",
          status: "Contacted",
          priority: "Medium",
          notes: "Spoke on call regarding B2B pricing catalogs. Sent PDF wholesale guidelines.",
          version: 1,
          isDeleted: false,
          createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "lead_rajesh_kirana",
          tenantId: this.tenantId,
          branchId: "BR-BLR-01",
          name: "Rajesh Kirana & Sons",
          businessName: "Rajesh Mart",
          mobile: "8899001122",
          email: "rajesh.mart@gmail.com",
          source: "Referral",
          status: "Proposal",
          priority: "Critical",
          notes: "Referred by Vijay Kirana. Highly interested in net-30 wholesale purchase limits.",
          version: 1,
          isDeleted: false,
          createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "lead_neha_singhal",
          tenantId: this.tenantId,
          branchId: "BR-DEL-01",
          name: "Neha Singhal",
          mobile: "9988776655",
          email: "neha@outlook.com",
          source: "Campaign",
          status: "Lost",
          priority: "Low",
          notes: "No longer interested, decided to source locally from regional distributors.",
          version: 1,
          isDeleted: false,
          createdAt: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 11 * 24 * 3600 * 1000).toISOString()
        }
      ];
      this.saveLeads(leads);
    }

    // 2. Preseed Opportunities
    const existingOps = this.getOpportunities();
    if (existingOps.length === 0) {
      const ops: OpportunityEntity[] = [
        {
          id: "op_rajesh_mart",
          leadId: "lead_rajesh_kirana",
          tenantId: this.tenantId,
          title: "Rajesh Mart Bulk Groceries Order",
          dealSize: 75000,
          status: "Negotiation",
          closingDate: "2026-07-25",
          description: "Quotation is pending approval from their procurement head.",
          createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "op_ananya_expansion",
          leadId: "lead_suresh_patel",
          customerId: "id_ananya_dist",
          tenantId: this.tenantId,
          title: "Ananya Patel Logistics Warehouse Stocking",
          dealSize: 220000,
          status: "Closed_Won",
          closingDate: "2026-07-10",
          description: "Major distribution agreement contract completed successfully.",
          createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString()
        }
      ];
      this.saveOpportunities(ops);
    }

    // 3. Preseed Notes
    const existingNotes = this.getNotes();
    if (existingNotes.length === 0) {
      const notes: CrmNoteEntity[] = [
        {
          id: "note_1",
          customerId: "id_aarav_sharma",
          tenantId: this.tenantId,
          authorName: "Staff Agent Roy",
          noteText: "Customer reported issue with SMS delivery on credit card authorizations. Checked preference settings - SMS consent is active.",
          isSystemGenerated: false,
          createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "note_2",
          customerId: "id_vijay_kirana",
          tenantId: this.tenantId,
          authorName: "Support System",
          noteText: "Created new RMA ticket for order #ORD-10928 batch. Resolution preference: Refund to original source.",
          isSystemGenerated: true,
          createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
        }
      ];
      this.saveNotes(notes);
    }

    // 4. Preseed Support Tickets
    const existingTickets = this.getSupportTickets();
    if (existingTickets.length === 0) {
      const tickets: CrmSupportTicketEntity[] = [
        {
          id: "ticket_aarav_billing",
          customerId: "id_aarav_sharma",
          tenantId: this.tenantId,
          category: "Billing",
          subject: "Double charge on checkout transaction",
          description: "Charged twice ₹4,200 on Bandra outlet checkout counter terminal. Bank ledger reports both payments cleared.",
          priority: "High",
          status: "In Progress",
          assignedAgent: "Agent Sophia",
          createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
        },
        {
          id: "ticket_vijay_delay",
          customerId: "id_vijay_kirana",
          tenantId: this.tenantId,
          category: "Delivery",
          subject: "Fulfillment delays on bulk grain flour",
          description: "Order SO-2026-142 has been stuck in 'ready_to_ship' stage for three days. Wholesale customers waiting.",
          priority: "High",
          status: "Open",
          createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "ticket_meera_custom",
          customerId: "id_meera_vip",
          tenantId: this.tenantId,
          category: "General",
          subject: "Request custom luxury packaging for upcoming gala event",
          description: "Wants premium embossed gold-leaf boxes for custom bulk gift sets. Checked with product team, design confirmed.",
          priority: "Medium",
          status: "Resolved",
          assignedAgent: "Admin Roy",
          createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
        }
      ];
      this.saveSupportTickets(tickets);
    }

    // 5. Preseed Feedbacks
    const existingFeedbacks = this.getFeedbacks();
    if (existingFeedbacks.length === 0) {
      const feedbacks: CrmFeedbackEntity[] = [
        {
          id: "fb_aarav",
          customerId: "id_aarav_sharma",
          tenantId: this.tenantId,
          rating: 5,
          feedbackText: "Lajo global has been fantastic. Bandra outlet staff are friendly, digital checkout is lightning fast, and delivery options are super convenient.",
          npsScore: 10,
          category: "General",
          status: "Reviewed",
          reviewerName: "Staff Roy",
          reviewerNotes: "Marked as high value customer testimonial candidate.",
          createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "fb_vijay",
          customerId: "id_vijay_kirana",
          tenantId: this.tenantId,
          rating: 4,
          feedbackText: "B2B catalog discounts are great. But net-30 approvals require too many manual documentations in the platform. Automated digital checks would be better.",
          npsScore: 8,
          category: "Suggestion",
          status: "Pending",
          createdAt: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "fb_meera",
          customerId: "id_meera_vip",
          tenantId: this.tenantId,
          rating: 5,
          feedbackText: "Absolutely love the Gold tier VIP benefits! Concierge packaging is phenomenal.",
          npsScore: 9,
          category: "General",
          status: "Reviewed",
          reviewerName: "Staff Roy",
          createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
        }
      ];
      this.saveFeedbacks(feedbacks);
    }

    // 6. Preseed Campaigns
    const existingCampaigns = this.getCampaigns();
    if (existingCampaigns.length === 0) {
      const campaigns: CampaignEntity[] = [
        {
          id: "camp_diwali_bonanza",
          tenantId: this.tenantId,
          name: "Diwali Wholesale Bonanza Launch",
          type: "Targeted",
          audienceSegment: "Wholesale",
          status: "Sent",
          couponId: "DIWALI500",
          templateCode: "TMP_B2B_GENERIC",
          communicationChannel: "EMAIL",
          metrics: { sent: 120, opened: 82, clicked: 35 },
          createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
          sentAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "camp_vip_booster",
          tenantId: this.tenantId,
          name: "VIP Gold Tier Concierge Invite",
          type: "Targeted",
          audienceSegment: "VIP",
          status: "Draft",
          couponId: "CONCIERGE",
          templateCode: "TMP_VIP_WELCOME",
          communicationChannel: "WHATSAPP",
          metrics: { sent: 0, opened: 0, clicked: 0 },
          createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "camp_general_broadcast",
          tenantId: this.tenantId,
          name: "Independence Day Holiday Hours Broadcast",
          type: "Broadcast",
          audienceSegment: "All",
          status: "Sent",
          templateCode: "TMP_SMS_STORE_HOURS",
          communicationChannel: "SMS",
          metrics: { sent: 850, opened: 540, clicked: 128 },
          createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
          sentAt: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString()
        }
      ];
      this.saveCampaigns(campaigns);
    }

    // 7. Preseed Coupons & Gift cards
    const existingCoupons = this.getCoupons();
    if (existingCoupons.length === 0) {
      const coupons: CrmCouponEntity[] = [
        { id: "DIWALI500", code: "DIWALI500", description: "Flat ₹500 off on bulk wholesale order values > ₹15,000", discountValue: 500, discountType: "Fixed", expiryDate: "2026-11-30", isActive: true },
        { id: "WELCOME10", code: "WELCOME10", description: "Get 10% discount on B2C online retail cart values", discountValue: 10, discountType: "Percentage", expiryDate: "2026-12-31", isActive: true },
        { id: "CONCIERGE", code: "CONCIERGE", description: "Exclusive Gold tier luxury wrapping waived fees", discountValue: 100, discountType: "Percentage", expiryDate: "2026-10-31", isActive: true }
      ];
      this.saveCoupons(coupons);
    }

    const existingGiftCards = this.getGiftCards();
    if (existingGiftCards.length === 0) {
      const giftCards: CrmGiftCardEntity[] = [
        { id: "gc_1", code: "AARAVGC500", balance: 500, initialValue: 500, customerId: "id_aarav_sharma", expiryDate: "2027-01-01", isActive: true },
        { id: "gc_2", code: "MEERAGC2500", balance: 2500, initialValue: 2500, customerId: "id_meera_vip", expiryDate: "2027-06-30", isActive: true }
      ];
      this.saveGiftCards(giftCards);
    }

    // 8. Preseed Customer Tags
    const tagsMap = this.getCustomerTagsMap();
    if (Object.keys(tagsMap).length === 0) {
      const initialTags: Record<string, string[]> = {
        "id_aarav_sharma": ["Bandra Regular", "CSAT Promoter"],
        "id_vijay_kirana": ["Wholesale Core", "Credit Approved", "RMA Claimant"],
        "id_ananya_dist": ["High Deal Value", "Platinum Partner"],
        "id_meera_vip": ["VIP Gold", "Luxury Preferred"]
      };
      this.saveCustomerTagsMap(initialTags);
    }

    // 9. Preseed Follow-up tasks
    const existingTasks = this.getTasks();
    if (existingTasks.length === 0) {
      const tasks: FollowUpTaskEntity[] = [
        {
          id: "task_1",
          customerId: "id_aarav_sharma",
          tenantId: this.tenantId,
          title: "Follow up regarding billing dispute resolution",
          description: " Sophia needs to verify Bandra counter logs for double swipe refund validation.",
          dueDate: new Date(Date.now() + 1 * 24 * 3600 * 1000).toISOString().split("T")[0],
          status: "Pending",
          assignedTo: " Sophia",
          createdAt: new Date().toISOString()
        },
        {
          id: "task_2",
          leadId: "lead_rajesh_kirana",
          tenantId: this.tenantId,
          title: "Send wholesale B2B quote proposal draft",
          description: "Ensure credit terms reflect Net-30 limit of ₹75,000.",
          dueDate: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString().split("T")[0],
          status: "Pending",
          assignedTo: "Roy Client Executive",
          createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
        },
        {
          id: "task_3",
          customerId: "id_vijay_kirana",
          tenantId: this.tenantId,
          title: "Verify RMA return grain bags receipt at warehouse",
          description: "Mumbai west central manager must audit damaged bags condition code before final ledger refund issue.",
          dueDate: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString().split("T")[0],
          status: "Completed",
          assignedTo: "Warehouse Manager",
          createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
          completedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
        }
      ];
      this.saveTasks(tasks);
    }
  }
}

// Global Singleton Instance Export
export const crmSdk = new CrmEngineSdk();
export default crmSdk;
