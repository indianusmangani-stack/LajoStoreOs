# Lajo Store OS — CRM & Engagement Engine
## Enterprise Architecture, Database Schema, API Specifications, & Workflows (Phase 16)

This architectural specification defines the **CRM & Engagement Engine** for Lajo Store OS. The CRM Engine serves as the authoritative relationship, conversion, retention, and loyalty orchestrator. It centralizes and governs lead capturing, automated qualification pipelines, multi-channel marketing campaigns, customer feedback analytics (CSAT/NPS), support ticketing, and incentive engines (gift cards, dynamic coupons, referral tracking).

Following Clean Architecture, Domain-Driven Design (DDD), and SOLID principles, the CRM Engine is fully multi-tenant, supports branch isolation, honors strict RBAC permission matrices, utilizes a Transactional Outbox for event distribution, and connects to external communication and AI processors via the Lajo Plugin Framework.

---

## 1. CRM Domain Architecture

The CRM Engine is built around a **Hexagonal (Ports & Adapters)** paradigm to ensure pure business logic is decoupled from database drivers, UI frameworks, or specific communication channels.

### 1.1 Core Domain Engine Modules

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                            LAJO CRM & ENGAGEMENT ENGINE                          │
├─────────────────────────┬───────────────────────────┬────────────────────────────┤
│ 🎯 Inbound Lead Capture │ ⚡ Auto-Qualification     │ 📊 Opportunity Sales Funnel│
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 📅 Follow-up Scheduler  │ 💬 Unified Timeline Agent  │ 👤 Customer 360 Aggregator │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 📨 Campaign Orchestrator│ 🔔 Broadcast Hook         │ 🏷️ Segment & Tagging Engine│
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🎫 Voucher & Gift Card  │ 🔗 Referral & Promo Tracker│ 🎫 Support Ticketing Hub   │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 📈 CSAT & NPS Analyzer  │ 🛡️ Audit & Security Guard │ 🔌 Event Outbox Distributor│
└─────────────────────────┴───────────────────────────┴────────────────────────────┘
```

1. **Inbound Lead Capture**: Ingests leads from mobile, online store, walk-ins, B2B quotes, and cold campaigns.
2. **Auto-Qualification Engine**: Analyzes buyer profiles, order histories, or B2B requests to auto-progress leads or recommend custom customer groups.
3. **Opportunity Sales Funnel**: Tracks potential high-value wholesale deals, corporate bookings, and contract commitments from Discovery to Closing.
4. **Follow-up Scheduler**: Coordinates reminders, tasks, and calendar events for sales representatives.
5. **Unified Timeline Agent**: Aggregates a chronological, single-pane record of orders, ledger activity, support cases, and communication logs.
6. **Customer 360 Aggregator**: Consolidates loyalty stats, reward funds, lifetime value (LTV), active subscriptions, and active tags.
7. **Campaign Orchestrator**: Governs targeted and broadcast messaging (SMS, WhatsApp, Email, Push) linked to dynamic promo codes.
8. **Segment & Tagging Engine**: Auto-labels customers based on behavioral triggers (e.g., "Slipping Regular", "CSAT Promoter", "Wholesale Core").
9. **Voucher & Gift Card Engine**: Handles store credit creation, balance redemptions, and expiration safety guards.
10. **Referral & Promo Tracker**: Orchestrates peer-to-peer viral growth loops, tracking referral shares, validation states, and distributing reward funds.
11. **Support Ticketing Hub**: Coordinates incoming complaints, billing questions, and delivery bugs with priority SLA escalations.
12. **CSAT & NPS Analyzer**: Collects and metrics-summarizes user ratings and reviews across stores and channels.

---

### 1.2 Separation of Concerns & Integration Boundaries

The CRM Engine acts as an active listener and orchestrator, integrating seamlessly with existing modules:

```
                  ┌───────────────────────┐
                  │    IDENTITY MODULE    │
                  └───────────▲───────────┘
                              │ Hydrate / Tag Profiles
                              │
  ┌───────────────────────┐   │   ┌───────────────────────┐
  │     LEDGER SYSTEM     ◄───┼───►   ORDER ENGINE (RMA)  │
  │ (Reconciliation & RMA)│   │   │ (Process returns sync)│
  └───────────────────────┘   │   └───────────────────────┘
                              │
                  ┌───────────┴───────────┐
                  │      CRM ENGINE       │
                  └───────────┬───────────┘
                              │
  ┌───────────────────────┐   │   ┌───────────────────────┐
  │  PLUGIN FRAMEWORK     ◄───┼───►   BROADCAST ENGINE    │
  │ (SMS, WhatsApp, AI)   │   │   │ (Dispatch multi-chan) │
  └───────────────────────┘   │   └───────────────────────┘
                              │
                  ┌───────────▼───────────┐
                  │     NOTIFICATION      │
                  └───────────────────────┘
```

* **Customer Identity Module**: Translates qualified leads into registered Customer Profiles and hydrates them with behavioral tagging.
* **Ledger & Reward Fund**: Automatically posts reward fund increments on successful referral events or CSV feedback reconciliation.
* **Order Engine**: Feeds purchase events, order values, and catalog preferences directly into the CRM Customer 360 timeline.
* **Broadcast Engine**: Executes marketing dispatch batches across SMS, Email, and WhatsApp templates.
* **Plugin Framework**: Calls third-party communication service providers (Twilio, Gupshup, SendGrid) and applies server-side Gemini analysis to support tickets and NPS sentiment.

---

## 2. PostgreSQL Relational Database Schema (DDL)

To support enterprise-grade SaaS scaling and multi-tenant isolation, the physical schema utilizes dedicated indices, UUID keys, soft delete guards, concurrency versioning, and branch context flags.

```sql
-- LAJO STORE OS CRM & ENGAGEMENT MODULE DDL
-- Enterprise Tenant, Branch Isolation, Soft Deletes, UUID, Audit Fields, JSONB

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Leads Table (Sales Prospecting & Inbound Funnel)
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

-- 2. Opportunities Table (B2B / Custom Deals Tracking)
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

-- 3. CRM Notes Table (Interactions & Logged Call Summaries)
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

-- 4. Follow-up Tasks Table (Sales Action Plan)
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

-- 5. Support Tickets Table (Post-purchase Operations & Resolution Engine)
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

-- 6. Feedback & Reviews Table (CSAT & Sentiment Analytics)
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

-- 7. Campaigns Table (Broadcasting & Coupon Engagement)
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

-- 8. Customer Tags Mapping (Unified Segments Engine)
CREATE TABLE lajo_crm_customer_tags (
    customer_id VARCHAR(50) NOT NULL,
    tag_name VARCHAR(50) NOT NULL,
    tenant_id VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (customer_id, tag_name)
);

-- 9. Transactional Outbox (Guarantees Event-Driven Consistency)
CREATE TABLE lajo_crm_outbox (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    is_processed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_crm_outbox_unprocessed ON lajo_crm_outbox (created_at) WHERE is_processed = FALSE;
```

---

## 3. Unified Entity Relationship (ER) Diagram

```mermaid
erDiagram
    Lajo_Customer ||--o{ Lajo_Crm_Leads : "refers lead"
    Lajo_Customer ||--o{ Lajo_Crm_Notes : "has notes"
    Lajo_Customer ||--o{ Lajo_Crm_Tasks : "has tasks"
    Lajo_Customer ||--o{ Lajo_Crm_Support_Tickets : "files support"
    Lajo_Customer ||--o{ Lajo_Crm_Feedbacks : "provides ratings"
    Lajo_Customer ||--o{ Lajo_Crm_Customer_Tags : "labeled with"
    
    Lajo_Crm_Leads ||--o{ Lajo_Crm_Opportunities : "grows into"
    Lajo_Crm_Leads ||--o{ Lajo_Crm_Notes : "has notes"
    Lajo_Crm_Leads ||--o{ Lajo_Crm_Tasks : "has tasks"
    
    Lajo_Crm_Campaigns }|--o| Lajo_Crm_Coupons : "attaches voucher"
```

---

## 4. API Specifications & Domain Events

The CRM Engine implements an **API First** design. All operations are backed by a structured REST/gRPC API. Inter-module communication is asynchronous and driven by Domain Events.

### 4.1 REST API Routes

| HTTP Method | Route | Description | Input Payload / Parameters | Success Code |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/crm/leads` | Capture a new inbound prospect | `{ name, mobile, source, notes, branchId }` | `201 Created` |
| `POST` | `/api/v1/crm/leads/{id}/qualify` | Convert lead to customer profile | `{ customerGroup }` | `200 OK` |
| `POST` | `/api/v1/crm/tasks` | Schedule follow-up or sales reminder | `{ customerId, title, dueDate, assignedTo }` | `201 Created` |
| `POST` | `/api/v1/crm/tickets` | Log a custom support case | `{ customerId, category, subject, description, priority }` | `201 Created` |
| `POST` | `/api/v1/crm/feedbacks` | Review NPS/CSAT feedback | `{ customerId, rating, feedbackText, npsScore }` | `201 Created` |
| `POST` | `/api/v1/crm/campaigns` | Create marketing communication batch | `{ name, type, audienceSegment, templateCode, channel }` | `201 Created` |
| `POST` | `/api/v1/crm/campaigns/{id}/send` | Dispatch the campaign via plugins | `None` | `200 OK` |

### 4.2 System Domain Events

The CRM Engine emits events on the message bus (Kafka/Redis Stream/Event Outbox) to maintain strict consistency across Accounting, Payments, Inventory, and Loyalty modules.

```typescript
export interface ICrmDomainEvent {
  eventId: string;
  eventType: string;
  timestamp: string;
  tenantId: string;
}

export interface LeadCreatedEvent extends ICrmDomainEvent {
  eventType: "crm.lead.created";
  payload: {
    leadId: string;
    mobile: string;
    branchId: string;
    source: string;
  };
}

export interface LeadQualifiedEvent extends ICrmDomainEvent {
  eventType: "crm.lead.qualified";
  payload: {
    leadId: string;
    identityId: string;
    mobile: string;
    assignedGroup: string;
  };
}

export interface CampaignSentEvent extends ICrmDomainEvent {
  eventType: "crm.campaign.sent";
  payload: {
    campaignId: string;
    audienceCount: number;
    channel: string;
    couponCodeLinked?: string;
  };
}

export interface FeedbackReceivedEvent extends ICrmDomainEvent {
  eventType: "crm.feedback.received";
  payload: {
    feedbackId: string;
    customerId: string;
    rating: number;
    npsScore: number;
    isDetractor: boolean;
  };
}
```

---

## 5. Automated Operational Workflows

### 5.1 Lead Capture to Customer Conversion Pipeline

```
┌──────────────┐      ┌─────────────────┐      ┌───────────────┐      ┌─────────────────┐
│ Inbound Lead │ ───► │ Lead Registered │ ───► │ Lead Audited  │ ───► │ Lead Qualified  │
│ Ingestion    │      │ & Deduplicated  │      │ & Assigned    │      │ & Synced        │
└──────────────┘      └─────────────────┘      └───────────────┘      └─────────────────┘
       │                       │                       │                       │
       ▼                       ▼                       ▼                       ▼
  Form/API/Store         UUID generated.         Executive takes       Customer Account
  ingests contact.       Duplicates checked.     ownership or auto-    created. Tags assigned.
                         LeadCreated emitted.    notified via SMS.     Lajo Wallet linked.
```

1. **Ingest & Cleanse**: Incoming API payloads or manual submissions validate required `name` and `mobile` fields. Duplication rules run checks on `mobile` or `email` across existing leads and active customers.
2. **Assign & Notify**: The lead is auto-assigned to the appropriate Branch Representative based on geographic route configs. An SMS notification alerts the executive.
3. **Qualify & Sync**: Upon qualification approval, the CRM engine calls the **Identity/Profile API**, instantiating a clean Customer Profile. The system transitions the lead status to `"Qualified"`, captures metadata in the timeline, auto-spawns a welcome campaign, and emits a `LeadQualifiedEvent`.

### 5.2 Support Escalation & Ticket Lifecycle

1. **Intake**: Customer raises a ticket on PWA or walk-in. Ticket is logged under `"Open"` status, and categorizations (e.g., Billing, Delivery discrepancy) are assigned.
2. **AI-Driven Urgency Check**: Gemini API processes ticket description to detect sentiment (e.g., severe anger or billing refund requests). Urgency rating elevates automatically to `"High"` if negative sentiment exceeds thresholds.
3. **SLA Breach Monitoring**: Background schedulers flag tickets that have been in `"Open"` state for more than 4 hours without responses, triggering alerts for the Store Administrator.

---

## 6. Lajo Plugin Framework Hookpoints

The CRM Engine implements structural plugin hooks, allowing stores to extend logic without altering the core engine codebase.

```json
{
  "pluginHookPoints": [
    {
      "hook": "crm.lead.before_create",
      "purpose": "Enrich leads with external registry lookups or spam audits."
    },
    {
      "hook": "crm.campaign.on_send",
      "purpose": "Intercept marketing dispatch to route through custom local cellular gateways or premium SMS routes."
    },
    {
      "hook": "crm.feedback.on_received",
      "purpose": "Auto-evaluate review text via Gemini AI for mood detection and trigger real-time slack alerts for detractor scores."
    },
    {
      "hook": "crm.referral.on_validated",
      "purpose": "Inject custom logic before reward disbursement (e.g., fraud blocklists or double-payout preventions)."
    }
  ]
}
```

---

## 7. Implementation Roadmap & Development Phases

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                DEVELOPMENT PATH                                 │
├────────────────────────────────┬────────────────────────────────────────────────┤
│ 🛡️ Phase 1: Engine Foundation   │ Core models, schemas, repositories, and local  │
│                                │ SQLite/Postgres interfaces.                    │
├────────────────────────────────┼────────────────────────────────────────────────┤
│ 🔗 Phase 2: Core SDK Connect   │ Synchronizing leads, customers, and CRM notes   │
│                                │ with order logs and refund pipelines.           │
├────────────────────────────────┼────────────────────────────────────────────────┤
│ 📡 Phase 3: Campaign & Coup    │ Template builders, broadcast queues, dynamic    │
│                                │ percentage vouchers, and analytics counters.   │
├────────────────────────────────┼────────────────────────────────────────────────┤
│ 🤖 Phase 4: Support & Feedback │ Gemini NLP ticket priorities, CSAT NPS boards, │
│                                │ SLA warning mechanisms.                         │
├────────────────────────────────┼────────────────────────────────────────────────┤
│ 🔌 Phase 5: Plugin & Outbox    │ Eventual consistency pub/sub, webhook registers│
│                                │ and live testing logs.                         │
└────────────────────────────────┴────────────────────────────────────────────────┘
```

1. **Phase 1: Database DDL & Domain Model Implementation (Milestone 1)**: Bootstrap pure entity schemas, repository interfaces, and test seed data.
2. **Phase 2: Customer 360 & Qualifications Service (Milestone 2)**: Create unified chronological timelines, integrate lead qualification pipelines with Customer Profile registration, and coordinate transactional state logs.
3. **Phase 3: Marketing Broadcasts & Promo Engine (Milestone 3)**: Secure coupon validations, referral validation cycles, dynamic discount templates, and segment tag mappings.
4. **Phase 4: Customer SLA Ticketing & AI NPS Analyzers (Milestone 4)**: Configure Gemini feedback reviews, real-time ticket escalation alerts, and SLA warnings.
5. **Phase 5: Event Distribution Outbox & Plugin Verification (Milestone 5)**: Secure message outbox workers, bind plugin gateways, and run end-to-end user testing.
