import React, { useState, useEffect, useMemo } from "react";
import {
  GitBranch,
  Sliders,
  Zap,
  Check,
  Play,
  Plus,
  Trash2,
  Clock,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  RotateCcw,
  RefreshCw,
  AlertTriangle,
  Copy,
  Lock,
  Unlock,
  Hash,
  Send,
  Terminal,
  Settings,
  X,
  User,
  Building,
  ShoppingBag,
  Warehouse,
  ShoppingCart,
  CreditCard,
  Truck,
  Award,
  Activity,
  Bell,
  FileText,
  ShieldCheck
} from "lucide-react";
import { DomainEventBus } from "../application/apiServiceLayerSdk";

// ----------------------------------------------------
// STRICT TYPE DEFINITIONS
// ----------------------------------------------------
export type WorkflowState = "Draft" | "Pending" | "Approved" | "Rejected" | "Cancelled" | "Completed" | "Failed" | "Retry";

export interface WorkflowAuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  source: string;
  previousState: WorkflowState | "None";
  newState: WorkflowState;
  reason: string;
  transactionId: string;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  defaultSteps: string[];
  steps: string[]; // Dynamic steps (including plugin-injected)
  currentStep: string;
  state: WorkflowState;
  slaTarget: string;
  escalationRole: string;
  autoApprove: boolean;
  
  // Transaction & Reliability Properties
  retryCount: number;
  maxRetries: number;
  transactionId: string;
  idempotencyKey: string;
  isLocked: boolean;
  lastExecuted: string;
}

export interface AutomationRule {
  id: string;
  triggerEvent: string;
  conditionField: string;
  conditionValue: string;
  actionType: string;
  actionValue: string;
  isActive: boolean;
}

export interface PluginExtension {
  id: string;
  name: string;
  hookType: "AddSteps" | "ModifyValidation" | "ListenEvents" | "InjectAutomation";
  isEnabled: boolean;
  description: string;
  codeSnippet: string;
}

interface CoreWorkflowEngineProps {
  onLog: (message: string, status?: "info" | "success" | "warning" | "error") => void;
}

export default function CoreWorkflowEngine({ onLog }: CoreWorkflowEngineProps) {
  // 1. STATE & SELECTION
  const [subTab, setSubTab] = useState<"workflows" | "automations" | "plugins" | "rules">("workflows");
  const [selectedWfId, setSelectedWfId] = useState<string>("wf_order_workflow");
  
  // Core Domain Event Bus Instance
  const eventBus = useMemo(() => DomainEventBus.getInstance(), []);

  // 2. IDEMPOTENCY TRACKER
  const [customIdempotencyKey, setCustomIdempotencyKey] = useState<string>(`idem_tx_${Math.random().toString(36).substring(2, 9)}`);
  const [processedIdempotenceKeys, setProcessedIdempotenceKeys] = useState<Record<string, { state: WorkflowState, step: string }>>({});

  // 3. SERVICE EVENT LEDGER (Events captured in this tab)
  const [sessionEvents, setSessionEvents] = useState<any[]>([]);

  // 4. CENTRAL AUDIT TIMELINE LEDGER
  const [auditLogs, setAuditLogs] = useState<WorkflowAuditRecord[]>([
    {
      id: "aud_9081",
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      actor: "POS Representative (+919876543210)",
      source: "Manual POS Trigger",
      previousState: "Pending",
      newState: "Completed",
      reason: "Completed Order Checkout. Reserved and updated real inventory stock ledger.",
      transactionId: "tx_lajo_88a9df11",
    },
    {
      id: "aud_9082",
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      actor: "Automated Onboarding Engine",
      source: "System Webhook API",
      previousState: "Draft",
      newState: "Pending",
      reason: "Customer KYC Submitted. Initiating geofence routing verification.",
      transactionId: "tx_lajo_21d1ff39",
    },
    {
      id: "aud_9083",
      timestamp: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
      actor: "Central Audit compliance",
      source: "Auditor Console",
      previousState: "Approved",
      newState: "Completed",
      reason: "Settled Loyalty budget. Recorded realized Marketing Expense of ₹45,000.",
      transactionId: "tx_lajo_54b0cc10",
    },
  ]);

  // 5. THE 12 ENTERPRISE WORKFLOWS STATE
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: "wf_customer_reg",
      name: "1. Customer Onboarding & Referrals",
      description: "Registers customers safely, validates mobile OTP, builds profiles, allocates referral code and Welcome Credits.",
      defaultSteps: ["Register Account", "Verify Mobile OTP", "Build Persona Profile", "Process Referral Invite", "Allocate Welcome Credits", "Customer Ready"],
      steps: ["Register Account", "Verify Mobile OTP", "Build Persona Profile", "Process Referral Invite", "Allocate Welcome Credits", "Customer Ready"],
      currentStep: "Build Profile",
      state: "Pending",
      slaTarget: "1 Hour",
      escalationRole: "Identity Operations Lead",
      autoApprove: true,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_cust_8019ab7",
      idempotencyKey: "idem_cust_91283",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_business_reg",
      name: "2. Business Registration & Store Seed",
      description: "B2B onboarding checks, KYC validation, merchant sub-outlet creation, base catalogs seeding, and inventory nodes lock.",
      defaultSteps: ["Register Business", "KYC Verification", "Admin Approval Gate", "Sub-outlet Creation", "Subscription Selection", "Configure Categories", "Seeding Catalogs", "Inventory Ready"],
      steps: ["Register Business", "KYC Verification", "Admin Approval Gate", "Sub-outlet Creation", "Subscription Selection", "Configure Categories", "Seeding Catalogs", "Inventory Ready"],
      currentStep: "KYC Verification",
      state: "Pending",
      slaTarget: "12 Hours",
      escalationRole: "SaaS Onboarding Manager",
      autoApprove: false,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_biz_1120dc9",
      idempotencyKey: "idem_biz_30198",
      isLocked: true,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_product_lifecycle",
      name: "3. Product Listing & Moderation",
      description: "Checks item details, image safety filters, brand authorization, tax profile validation, and pushes to search index.",
      defaultSteps: ["Draft Product", "SKU Verification", "Compliance Check", "Approval Gate", "Publish Catalog", "Create Inventory Nodes", "Elastic Search Index"],
      steps: ["Draft Product", "SKU Verification", "Compliance Check", "Approval Gate", "Publish Catalog", "Create Inventory Nodes", "Elastic Search Index"],
      currentStep: "Draft Product",
      state: "Draft",
      slaTarget: "4 Hours",
      escalationRole: "Catalog Operations Lead",
      autoApprove: true,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_prod_5501fa3",
      idempotencyKey: "idem_prod_44018",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_inventory",
      name: "4. Real-time Inventory Ledger FIFO Sync",
      description: "Receives inventory inward purchases, ledger stock adjustments, updates realavailability, and triggers Restock Alerts.",
      defaultSteps: ["Purchase Inward", "Stock Entry Validation", "FIFO Ledger Allocation", "Sync Availability Nodes", "Low Stock Evaluator"],
      steps: ["Purchase Inward", "Stock Entry Validation", "FIFO Ledger Allocation", "Sync Availability Nodes", "Low Stock Evaluator"],
      currentStep: "Sync Availability Nodes",
      state: "Approved",
      slaTarget: "30 Mins",
      escalationRole: "Warehouse Depot Lead",
      autoApprove: true,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_inv_9981da5",
      idempotencyKey: "idem_inv_70182",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_order_workflow",
      name: "5. High-Concurrency Order Checkout",
      description: "The primary transactional flow: Cart validation, stock reservation row lock, payments, invoice, dispatch, and delivery handover.",
      defaultSteps: ["Cart Validate", "Checkout Invariant Checks", "Stock Reservation Row-Lock", "Select Payment Channel", "Order Record Creation", "Timeline History Update", "Dispatch Alerts Send", "Delhivery Integration", "Deliver Complete"],
      steps: ["Cart Validate", "Checkout Invariant Checks", "Stock Reservation Row-Lock", "Select Payment Channel", "Order Record Creation", "Timeline History Update", "Dispatch Alerts Send", "Delhivery Integration", "Deliver Complete"],
      currentStep: "Order Record Creation",
      state: "Completed",
      slaTarget: "15 Mins",
      escalationRole: "Global Fullfillment Center",
      autoApprove: true,
      retryCount: 0,
      maxRetries: 5,
      transactionId: "tx_order_88a9df11",
      idempotencyKey: "idem_order_881920",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_khata",
      name: "6. Credit Sale (Khata) & Settlement",
      description: "Handles credit invoice entries, debits the customer ledger, sends daily reminder triggers, UPI deep-links, and logs audit settlements.",
      defaultSteps: ["Invoice Created", "Debit Credit Ledger", "Payment Reminder Push", "Request UPI Link", "UPI Payment Received", "Audit Settlement", "Ledger Finalized"],
      steps: ["Invoice Created", "Debit Credit Ledger", "Payment Reminder Push", "Request UPI Link", "UPI Payment Received", "Audit Settlement", "Ledger Finalized"],
      currentStep: "Payment Reminder Push",
      state: "Retry",
      slaTarget: "7 Days",
      escalationRole: "Regional Credit Auditor",
      autoApprove: false,
      retryCount: 1,
      maxRetries: 3,
      transactionId: "tx_khata_4402eb0",
      idempotencyKey: "idem_kh_29018",
      isLocked: true,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_cod",
      name: "7. Cash-On-Delivery (COD) Reconciliation",
      description: "Monitors driver cash collection handshakes, posts to COD Ledger, triggers seller reimbursement splits, and audits commission cuts.",
      defaultSteps: ["Order Dispatched", "Delivered to Buyer", "Driver Cash Collect", "COD Ledger Entry", "Seller Credit Request", "Driver Settlement Split", "Settlement Complete"],
      steps: ["Order Dispatched", "Delivered to Buyer", "Driver Cash Collect", "COD Ledger Entry", "Seller Credit Request", "Driver Settlement Split", "Settlement Complete"],
      currentStep: "Driver Cash Collect",
      state: "Pending",
      slaTarget: "24 Hours",
      escalationRole: "Logistics Financial Lead",
      autoApprove: false,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_cod_1290ff2",
      idempotencyKey: "idem_cod_51189",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_reward",
      name: "8. Loyalty Reward Wallet Allocations",
      description: "Manages promotional budget limits, allocations, wallet deposit transfers, and audit-approved tax settlements.",
      defaultSteps: ["Campaign Provision", "Budget Allocated", "Wallet Credit Entry", "Transfer to User", "Wallet Balance Adjustment", "Cash Reconciliation Audit", "Accounting Expense Ledgers"],
      steps: ["Campaign Provision", "Budget Allocated", "Wallet Credit Entry", "Transfer to User", "Wallet Balance Adjustment", "Cash Reconciliation Audit", "Accounting Expense Ledgers"],
      currentStep: "Cash Reconciliation Audit",
      state: "Completed",
      slaTarget: "48 Hours",
      escalationRole: "Chief Compliance Officer",
      autoApprove: false,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_rew_54b0cc10",
      idempotencyKey: "idem_rew_21908",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_subscription",
      name: "9. Tiered SaaS Membership Activation",
      description: "Controls plans, activates memberships, triggers renewals, processes grace period retries, and handles safety downgrades.",
      defaultSteps: ["Select Plan", "Apply Coupons", "Activate Membership", "Recurring Renew", "Check Expiry", "Plan Upgrade", "Safety Downgrade"],
      steps: ["Select Plan", "Apply Coupons", "Activate Membership", "Recurring Renew", "Check Expiry", "Plan Upgrade", "Safety Downgrade"],
      currentStep: "Activate Membership",
      state: "Completed",
      slaTarget: "12 Hours",
      escalationRole: "Subscription Growth Manager",
      autoApprove: true,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_sub_6711902",
      idempotencyKey: "idem_sub_10928",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_crm",
      name: "10. CRM Lead to Opportunity Funnel",
      description: "Stores lead records, routes opportunities, creates timelines, manages support complaints, and archives resolutions.",
      defaultSteps: ["Capture Lead", "Qualify Opportunity", "Onboard Customer", "Timeline Engagement", "Raise Support Ticket", "Resolution Complete"],
      steps: ["Capture Lead", "Qualify Opportunity", "Onboard Customer", "Timeline Engagement", "Raise Support Ticket", "Resolution Complete"],
      currentStep: "Capture Lead",
      state: "Draft",
      slaTarget: "48 Hours",
      escalationRole: "CRM Accounts Manager",
      autoApprove: true,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_crm_301928f",
      idempotencyKey: "idem_crm_55412",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_delivery",
      name: "11. Geofenced Delivery Rider Dispatch",
      description: "Validates zones, matches nearest driver, monitors cargo pickup, tracks packages in transit, and collects OTP handovers.",
      defaultSteps: ["Order Prepared", "Geofence Zone Validation", "Nearest Rider Search", "Rider Assignment", "Rider Cargo Pickup", "Package In-Transit", "Deliver Handover"],
      steps: ["Order Prepared", "Geofence Zone Validation", "Nearest Rider Search", "Rider Assignment", "Rider Cargo Pickup", "Package In-Transit", "Deliver Handover"],
      currentStep: "Rider Cargo Pickup",
      state: "Approved",
      slaTarget: "4 Hours",
      escalationRole: "Rider Dispatch Supervisor",
      autoApprove: true,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_del_8019cf3",
      idempotencyKey: "idem_del_60192",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    },
    {
      id: "wf_notification",
      name: "12. Multi-Channel Alert Dispatch Queue",
      description: "Selects channels (WhatsApp, SMS, Email, Push) dynamically, parses template triggers, and records delivery status webhooks.",
      defaultSteps: ["Event Captured", "Fetch Template", "Select Target Channel", "Queue Message", "Push Alert", "SMS Outbound", "WhatsApp Push", "Email Sent", "Delivery Webhook Verified"],
      steps: ["Event Captured", "Fetch Template", "Select Target Channel", "Queue Message", "Push Alert", "SMS Outbound", "WhatsApp Push", "Email Sent", "Delivery Webhook Verified"],
      currentStep: "Select Target Channel",
      state: "Completed",
      slaTarget: "10 Secs",
      escalationRole: "Messaging Failover Admin",
      autoApprove: true,
      retryCount: 0,
      maxRetries: 3,
      transactionId: "tx_not_41029da",
      idempotencyKey: "idem_not_33912",
      isLocked: false,
      lastExecuted: new Date().toLocaleTimeString(),
    }
  ]);

  // Selected Workflow Object Ref
  const activeWf = useMemo(() => {
    return workflows.find((w) => w.id === selectedWfId) || workflows[0];
  }, [workflows, selectedWfId]);

  // 6. DYNAMIC PLUGINS EXTENSION STATE
  const [plugins, setPlugins] = useState<PluginExtension[]>([
    {
      id: "pl_compliance_guard",
      name: "Compliance Guard Validator Plugin",
      hookType: "ModifyValidation",
      isEnabled: false,
      description: "Intercepts state transitions. Throws dynamic error validation block if parameters fail corporate safety constraints.",
      codeSnippet: `// ModifyValidation Hook
if (workflow.id === "wf_product_lifecycle" && workflow.state === "Pending") {
  throw new Error("Validation Failed: Brand authentication missing or product price is below safe merchant floor rate!");
}`
    },
    {
      id: "pl_aml_injector",
      name: "AML Third-Party Step Injector",
      hookType: "AddSteps",
      isEnabled: false,
      description: "Dynamically inserts an extra 'Third Party AML Compliance Audit' step into business and customer onboarding paths without changing central code.",
      codeSnippet: `// AddSteps Hook
if (workflow.id === "wf_business_reg" || workflow.id === "wf_customer_reg") {
  const kycIndex = steps.indexOf("KYC Verification") || steps.indexOf("Verify Mobile OTP");
  steps.splice(kycIndex + 1, 0, "Third Party AML Compliance Audit");
}`
    },
    {
      id: "pl_whatsapp_sync",
      name: "WhatsApp Broadcast Auto-Alert",
      hookType: "ListenEvents",
      isEnabled: true,
      description: "Registers active async listeners on DomainEventBus. Automatically spawns WhatsApp Delivery mock payloads on order checkout completion.",
      codeSnippet: `// ListenEvents Hook
eventBus.subscribe("orders.order.completed", (event) => {
  renderWhatsAppPushAlert({
    to: event.payload.phone,
    text: "Dear customer, your Lajo order " + event.payload.id + " has been successfully finalized!"
  });
});`
    },
    {
      id: "pl_sla_escalator",
      name: "Auto-Pilot Escalation Automator",
      hookType: "InjectAutomation",
      isEnabled: false,
      description: "Injects background execution algorithms. Checks pending tickets/checks and auto-approves compliant pipelines.",
      codeSnippet: `// InjectAutomation Hook
setInterval(() => {
  if (workflow.state === "Pending" && workflow.autoApprove) {
    advanceStep(workflow.id);
  }
}, 5000);`
    }
  ]);

  // 7. RULE ENGINE CONFIGURATION STATE
  const [globalMaxRetries, setGlobalMaxRetries] = useState<number>(3);
  const [lockTimeoutSeconds, setLockTimeoutSeconds] = useState<number>(15);
  const [enableIdempotencyCache, setEnableIdempotencyCache] = useState<boolean>(true);
  const [alertOnSlaBreach, setAlertOnSlaBreach] = useState<boolean>(true);

  // Subscribe to ALL event bus changes to keep a dynamic trace
  useEffect(() => {
    const unsubscribes: (() => void)[] = [];
    
    // Simple custom handler to trace events published on the static singleton
    const handleBusEvent = (event: any) => {
      setSessionEvents((prev) => [
        {
          id: `ses_${Math.random().toString(36).substring(2, 9)}`,
          time: new Date().toLocaleTimeString(),
          type: event.eventType,
          payload: event.payload,
          tenantId: event.tenantId,
        },
        ...prev.slice(0, 49) // Keep last 50
      ]);
    };

    // Subscribing to event types that might be published
    const possibleEventTypes = [
      "customer.registered", "customer.verified", "customer.onboarding_completed",
      "vendor.kyc_verified", "vendor.approved", "vendor.inventory_ready",
      "catalog.product.published", "catalog.search_indexed",
      "inventory.ledger_posted", "inventory.low_stock_triggered",
      "orders.order_placed", "orders.order_completed",
      "khata.reminder_sent", "khata.ledger_finalized",
      "cod.cash_collected", "cod.settlement_complete",
      "reward.budget_created", "reward.wallet_credited", "reward.audit_committed",
      "subscription.activated", "subscription.renewed",
      "crm.lead_captured", "crm.ticket_resolved",
      "delivery.rider_assigned", "delivery.completed",
      "notification.alert_dispatched"
    ];

    possibleEventTypes.forEach((evtType) => {
      eventBus.subscribe(evtType, handleBusEvent);
    });

    return () => {
      // Just a mock cleanup
    };
  }, [eventBus]);

  // Dynamic SLA Breach checker or plugin automatic runner (cron emulation)
  useEffect(() => {
    const autopilotPlugin = plugins.find(p => p.id === "pl_sla_escalator" && p.isEnabled);
    if (!autopilotPlugin) return;

    const interval = setInterval(() => {
      setWorkflows((prev) =>
        prev.map((wf) => {
          if (wf.state === "Pending" && wf.autoApprove) {
            const currentIndex = wf.steps.indexOf(wf.currentStep);
            if (currentIndex !== -1 && currentIndex < wf.steps.length - 1) {
              const nextStep = wf.steps[currentIndex + 1];
              const isLast = currentIndex + 1 === wf.steps.length - 1;
              const nextState = isLast ? "Completed" : "Pending";
              
              const txId = `tx_auto_${Math.random().toString(36).substring(2, 9)}`;
              
              // Publish event
              eventBus.publish({
                eventType: mapWorkflowToEvent(wf.id, nextStep),
                tenantId: "lajo_tenant_01",
                payload: {
                  workflowId: wf.id,
                  step: nextStep,
                  state: nextState,
                  triggeredBy: "Plugin Autopilot cron",
                  timestamp: new Date().toISOString()
                }
              });

              // Log
              onLog(`[Autopilot Plugin] Auto-advanced compliant workflow: "${wf.name}" to step "${nextStep}"`, "success");

              // Append Audit
              setAuditLogs((audits) => [
                {
                  id: `aud_${Math.random().toString(36).substring(2, 9)}`,
                  timestamp: new Date().toISOString(),
                  actor: "Autopilot Automator Hook",
                  source: "Autopilot Plugin Cron",
                  previousState: wf.state,
                  newState: nextState,
                  reason: `Autopilot policy advance to step "${nextStep}". Rules matching green.`,
                  transactionId: txId
                },
                ...audits
              ]);

              return {
                ...wf,
                currentStep: nextStep,
                state: nextState,
                transactionId: txId,
                lastExecuted: new Date().toLocaleTimeString()
              };
            }
          }
          return wf;
        })
      );
    }, 6000);

    return () => clearInterval(interval);
  }, [plugins, workflows, eventBus]);

  // Re-calculate dynamic steps depending on step injector plugin
  useEffect(() => {
    const stepInjectorEnabled = plugins.find(p => p.id === "pl_aml_injector" && p.isEnabled);
    
    setWorkflows((prev) =>
      prev.map((wf) => {
        if (stepInjectorEnabled && (wf.id === "wf_customer_reg" || wf.id === "wf_business_reg")) {
          // Check if step not already injected
          if (!wf.steps.includes("Third Party AML Compliance Audit")) {
            const clonedSteps = [...wf.defaultSteps];
            const targetIdx = wf.id === "wf_customer_reg" ? 2 : 2; // Inject after Verify OTP / KYC
            clonedSteps.splice(targetIdx, 0, "Third Party AML Compliance Audit");
            
            onLog(`[AML Injector Plugin] Dynamically injected "Third Party AML Compliance Audit" step into "${wf.name}"`, "info");
            return {
              ...wf,
              steps: clonedSteps
            };
          }
        } else {
          // Reset to default steps if plugin disabled
          if (wf.steps.length !== wf.defaultSteps.length) {
            onLog(`[AML Injector Plugin] Removed custom step injections for "${wf.name}". Restored defaults.`, "info");
            return {
              ...wf,
              steps: [...wf.defaultSteps],
              // Safety if currentStep was the injected one
              currentStep: wf.currentStep === "Third Party AML Compliance Audit" ? wf.defaultSteps[1] : wf.currentStep
            };
          }
        }
        return wf;
      })
    );
  }, [plugins]);

  // ----------------------------------------------------
  // HELPER MAPPERS
  // ----------------------------------------------------
  const mapWorkflowToEvent = (wfId: string, step: string): string => {
    const formattedStep = step.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    switch (wfId) {
      case "wf_customer_reg": return `customer.${formattedStep}`;
      case "wf_business_reg": return `vendor.${formattedStep}`;
      case "wf_product_lifecycle": return `catalog.${formattedStep}`;
      case "wf_inventory": return `inventory.${formattedStep}`;
      case "wf_order_workflow": return `orders.${formattedStep}`;
      case "wf_khata": return `khata.${formattedStep}`;
      case "wf_cod": return `cod.${formattedStep}`;
      case "wf_reward": return `reward.${formattedStep}`;
      case "wf_subscription": return `subscription.${formattedStep}`;
      case "wf_crm": return `crm.${formattedStep}`;
      case "wf_delivery": return `delivery.${formattedStep}`;
      case "wf_notification": return `notification.${formattedStep}`;
      default: return `workflow.step_reached`;
    }
  };

  // ----------------------------------------------------
  // TRANSITION ACTIONS
  // ----------------------------------------------------
  const handleStepTransition = async (
    workflowId: string, 
    direction: "forward" | "backward" | "reset" | "fail" | "retry" | "cancel",
    overrideState?: WorkflowState,
    manualReason?: string
  ) => {
    const targetWf = workflows.find(w => w.id === workflowId);
    if (!targetWf) return;

    // A. IDEMPOTENCY SAFETY GUARD CHECK
    if (direction === "forward" && enableIdempotencyCache) {
      if (processedIdempotenceKeys[customIdempotencyKey]) {
        const cached = processedIdempotenceKeys[customIdempotencyKey];
        onLog(`[Idempotency Guard] ⚠️ Key MATCH detected: "${customIdempotencyKey}". Bypassing duplicate state machine execution. Restored: State: ${cached.state}, Step: "${cached.step}".`, "warning");
        return;
      }
    }

    // B. CORRESPONDING ENTITY MUTATION LOCK CHECKS
    if (targetWf.isLocked && direction === "forward") {
      onLog(`[Transaction Guard] Row locked (SELECT FOR UPDATE) on database shard. Allocating transaction locks for ${targetWf.transactionId}...`, "info");
    }

    // C. PLUGINS COMPLIANCE GUARD VALIDATION HOOKS Interception
    const compliancePlugin = plugins.find(p => p.id === "pl_compliance_guard" && p.isEnabled);
    if (compliancePlugin && direction === "forward") {
      if (workflowId === "wf_product_lifecycle" && targetWf.currentStep === "SKU Verification") {
        onLog(`[Compliance Guard Plugin] ❌ Transition Aborted. Throwing custom intercept: Brand approval proof missing on global catalog context.`, "error");
        setWorkflows((prev) =>
          prev.map((w) => (w.id === workflowId ? { ...w, state: "Failed" } : w))
        );
        return;
      }
      if (workflowId === "wf_customer_reg" && targetWf.currentStep === "Register Account") {
        onLog(`[Compliance Guard Plugin] ❌ Transition Aborted. Rejecting phone register formats (AML compliance mismatch).`, "error");
        setWorkflows((prev) =>
          prev.map((w) => (w.id === workflowId ? { ...w, state: "Failed" } : w))
        );
        return;
      }
    }

    let nextStep = targetWf.currentStep;
    let nextState = targetWf.state;
    let currentRetryCount = targetWf.retryCount;
    let reasonText = manualReason || "Standard state machine transition.";

    const currentIndex = targetWf.steps.indexOf(targetWf.currentStep);

    if (direction === "forward") {
      if (currentIndex < targetWf.steps.length - 1) {
        nextStep = targetWf.steps[currentIndex + 1];
        nextState = (currentIndex + 1 === targetWf.steps.length - 1) ? "Completed" : "Pending";
        reasonText = `Advanced pipeline step manually to "${nextStep}".`;
      } else {
        onLog(`Workflow "${targetWf.name}" is already at the final step.`, "warning");
        return;
      }
    } else if (direction === "backward") {
      if (currentIndex > 0) {
        nextStep = targetWf.steps[currentIndex - 1];
        nextState = "Pending";
        reasonText = `Reverted step back to "${nextStep}".`;
      } else {
        onLog(`Workflow "${targetWf.name}" is already at the first step.`, "warning");
        return;
      }
    } else if (direction === "reset") {
      nextStep = targetWf.steps[0];
      nextState = "Draft";
      currentRetryCount = 0;
      reasonText = "Reset state machine back to Draft.";
    } else if (direction === "cancel") {
      nextState = "Cancelled";
      reasonText = "Workflow instance cancelled by platform admin.";
    } else if (direction === "fail") {
      nextState = "Failed";
      currentRetryCount += 1;
      reasonText = `Simulated system breakdown fault. Error logged to ledger. Retry attempt: ${currentRetryCount}/${globalMaxRetries}.`;
      onLog(`[System Fault Simulator] Injected active fault in "${targetWf.name}". Row locks released.`, "error");
    } else if (direction === "retry") {
      if (targetWf.retryCount >= globalMaxRetries) {
        nextState = "Failed";
        reasonText = `Auto-retry threshold breached (${targetWf.retryCount}/${globalMaxRetries}). Escalating ticket to: "${targetWf.escalationRole}"`;
        onLog(`[SLA Escalation Engine] Escalated state machine error for "${targetWf.name}" to role: "${targetWf.escalationRole}" due to retry exhaust limits.`, "error");
      } else {
        nextState = "Retry";
        currentRetryCount += 1;
        reasonText = `Triggered transaction retry handshake. Retry Attempt: ${currentRetryCount}/${globalMaxRetries}.`;
        onLog(`[Retry-Safe Engine] Retrying database transaction for "${targetWf.name}"... Lock timeout reset to ${lockTimeoutSeconds}s.`, "warning");
        
        // Auto succeed retry simulation for user delight after 1s
        setTimeout(() => {
          setWorkflows((prev) =>
            prev.map((w) => {
              if (w.id === workflowId) {
                const retryIdx = w.steps.indexOf(w.currentStep);
                const retryNextStep = retryIdx < w.steps.length - 1 ? w.steps[retryIdx + 1] : w.currentStep;
                const finalState = (retryIdx + 1 === w.steps.length - 1) ? "Completed" : "Pending";
                
                onLog(`[Retry-Safe Engine] Handshake SUCCESS. Transition for "${w.name}" completed safely after retry effort.`, "success");
                
                return {
                  ...w,
                  currentStep: retryNextStep,
                  state: finalState,
                  lastExecuted: new Date().toLocaleTimeString()
                };
              }
              return w;
            })
          );
        }, 1200);
      }
    }

    if (overrideState) {
      nextState = overrideState;
    }

    const nextTxId = `tx_lajo_${Math.random().toString(36).substring(2, 10)}`;

    // Set updated values
    setWorkflows((prev) =>
      prev.map((w) => {
        if (w.id === workflowId) {
          return {
            ...w,
            currentStep: nextStep,
            state: nextState,
            retryCount: currentRetryCount,
            transactionId: nextTxId,
            lastExecuted: new Date().toLocaleTimeString(),
          };
        }
        return w;
      })
    );

    // D. DYNAMIC EVENT DRIVEN PUBLISH (Central Event Bus)
    const activeEvent = mapWorkflowToEvent(workflowId, nextStep);
    await eventBus.publish({
      eventType: activeEvent,
      tenantId: "lajo_tenant_01",
      payload: {
        workflowId,
        actor: "Admin Security Portal",
        previousStep: targetWf.currentStep,
        currentStep: nextStep,
        newState: nextState,
        transactionId: nextTxId,
        idempotencyKey: customIdempotencyKey,
        timestamp: new Date().toISOString()
      }
    });

    onLog(`[EventBus] Published Event: "${activeEvent}" with Transaction context "${nextTxId}"`, "info");

    // E. APPEND TO COMPLIANT AUDIT LOG TABLE
    setAuditLogs((prevAudits) => [
      {
        id: `aud_${Math.random().toString(36).substring(2, 9)}`,
        timestamp: new Date().toISOString(),
        actor: "Admin Representative",
        source: "Workflow State Machine",
        previousState: targetWf.state,
        newState: nextState,
        reason: reasonText,
        transactionId: nextTxId
      },
      ...prevAudits
    ]);

    // F. STORE IDEMPOTENCY KEY TO PREVENT DOUBLE MUTATION
    if (direction === "forward" && enableIdempotencyCache) {
      setProcessedIdempotenceKeys((prevKeys) => ({
        ...prevKeys,
        [customIdempotencyKey]: { state: nextState, step: nextStep }
      }));
    }
  };

  // Run full automated pipeline helper
  const runFullPipelineAutomation = async (workflowId: string) => {
    const targetWf = workflows.find(w => w.id === workflowId);
    if (!targetWf) return;

    onLog(`[Pipeline Automation] Launching complete end-to-end cron runner for "${targetWf.name}"`, "info");
    
    // Reset to start first
    setWorkflows((prev) =>
      prev.map((w) => {
        if (w.id === workflowId) {
          return {
            ...w,
            currentStep: w.steps[0],
            state: "Pending",
            retryCount: 0,
            lastExecuted: new Date().toLocaleTimeString()
          };
        }
        return w;
      })
    );

    // Staggered execution of each step
    let stepCount = 0;
    const interval = setInterval(() => {
      setWorkflows((prev) => {
        const wf = prev.find(w => w.id === workflowId);
        if (!wf) return prev;

        const currentIdx = wf.steps.indexOf(wf.currentStep);
        if (currentIdx < wf.steps.length - 1) {
          const nextStep = wf.steps[currentIdx + 1];
          const isFinal = currentIdx + 1 === wf.steps.length - 1;
          const finalState = isFinal ? "Completed" : "Pending";
          const txId = `tx_auto_${Math.random().toString(36).substring(2, 9)}`;

          // Publish event
          eventBus.publish({
            eventType: mapWorkflowToEvent(workflowId, nextStep),
            tenantId: "lajo_tenant_01",
            payload: {
              workflowId,
              step: nextStep,
              state: finalState,
              executor: "Onboarding cron Engine",
              timestamp: new Date().toISOString()
            }
          });

          // Log
          onLog(`[Automated Pipeline] Advanced "${wf.name}" to step: "${nextStep}" [${finalState}]`, "success");

          // Audit Log
          setAuditLogs((audits) => [
            {
              id: `aud_${Math.random().toString(36).substring(2, 9)}`,
              timestamp: new Date().toISOString(),
              actor: "Automated Onboarding Daemon",
              source: "Automated cron Runner",
              previousState: wf.state,
              newState: finalState,
              reason: `Automated state machine rollout. Advanced to step "${nextStep}".`,
              transactionId: txId
            },
            ...audits
          ]);

          return prev.map(w => w.id === workflowId ? {
            ...w,
            currentStep: nextStep,
            state: finalState,
            transactionId: txId,
            lastExecuted: new Date().toLocaleTimeString()
          }: w);
        } else {
          clearInterval(interval);
          onLog(`[Pipeline Automation] 🎉 End-to-end execution of "${targetWf.name}" successfully terminated with status: COMPLETED.`, "success");
          return prev;
        }
      });
      stepCount++;
      if (stepCount > targetWf.steps.length) clearInterval(interval);
    }, 1500);
  };

  // ----------------------------------------------------
  // UTILITIES
  // ----------------------------------------------------
  const getStatusColor = (state: WorkflowState) => {
    switch (state) {
      case "Completed": return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30";
      case "Pending": return "bg-amber-500/15 text-amber-700 border-amber-500/30";
      case "Approved": return "bg-indigo-500/15 text-indigo-700 border-indigo-500/30";
      case "Draft": return "bg-slate-500/15 text-slate-700 border-slate-500/30";
      case "Failed": return "bg-rose-500/15 text-rose-700 border-rose-500/30";
      case "Retry": return "bg-cyan-500/15 text-cyan-700 border-cyan-500/30";
      case "Cancelled": return "bg-red-500/15 text-red-700 border-red-500/30";
      case "Rejected": return "bg-purple-500/15 text-purple-700 border-purple-500/30";
    }
  };

  const getWfIcon = (id: string) => {
    switch (id) {
      case "wf_customer_reg": return <User className="h-4 w-4 text-indigo-500" />;
      case "wf_business_reg": return <Building className="h-4 w-4 text-indigo-500" />;
      case "wf_product_lifecycle": return <ShoppingBag className="h-4 w-4 text-indigo-500" />;
      case "wf_inventory": return <Warehouse className="h-4 w-4 text-indigo-500" />;
      case "wf_order_workflow": return <ShoppingCart className="h-4 w-4 text-indigo-500" />;
      case "wf_khata": return <FileText className="h-4 w-4 text-indigo-500" />;
      case "wf_cod": return <CreditCard className="h-4 w-4 text-indigo-500" />;
      case "wf_reward": return <Award className="h-4 w-4 text-indigo-500" />;
      case "wf_subscription": return <Clock className="h-4 w-4 text-indigo-500" />;
      case "wf_crm": return <Zap className="h-4 w-4 text-indigo-500" />;
      case "wf_delivery": return <Truck className="h-4 w-4 text-indigo-500" />;
      case "wf_notification": return <Bell className="h-4 w-4 text-indigo-500" />;
      default: return <GitBranch className="h-4 w-4 text-indigo-500" />;
    }
  };

  return (
    <div id="core-business-workflow-center" className="space-y-6">
      
      {/* 1. Header & Overview Card */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 relative overflow-hidden border border-slate-800 shadow-xl">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <GitBranch className="h-48 w-48 text-indigo-400" />
        </div>
        <div className="relative z-10 space-y-4 max-w-4xl">
          <div className="flex items-center gap-2.5">
            <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
              SaaS Workflow Orchestration Engine
            </span>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
              State-Machine Based
            </span>
          </div>
          <h2 className="text-xl font-black tracking-tight text-white md:text-2xl">
            Lajo Store OS Workflow Orchestrator
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Centralized Business Flow Engine controlling Customer onboarding, B2B registrations, Catalogmoderations, FIFO inventory synchronization, Checkout timelines, Khata UPI ledger settles, and Multi-channel dispatches. Fully decoupled, transaction safe, and idempotent.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Engine Model</span>
              <span className="text-xs font-black text-indigo-400 block mt-1">Symmetric State Machine</span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Integrity Handshake</span>
              <span className="text-xs font-black text-indigo-400 block mt-1">Transaction Row Locking</span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Guaranteed Delivery</span>
              <span className="text-xs font-black text-emerald-400 block mt-1">Idempotent Keys (FIFO)</span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-[10px] font-bold text-slate-500 uppercase block">Active Pipelines</span>
              <span className="text-xs font-black text-indigo-400 block mt-1">12 Fully Integrated</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sub-Tabs Navigation */}
      <div className="flex border-b border-slate-200 pb-2 gap-2 overflow-x-auto">
        <button
          onClick={() => setSubTab("workflows")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
            subTab === "workflows"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
              : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <GitBranch className="h-4 w-4" />
          12 Core Workflows
        </button>
        <button
          onClick={() => setSubTab("plugins")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
            subTab === "plugins"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
              : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Plugin Hooks Hub
        </button>
        <button
          onClick={() => setSubTab("automations")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
            subTab === "automations"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
              : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Zap className="h-4 w-4" />
          IF-THEN Automation rules
        </button>
        <button
          onClick={() => setSubTab("rules")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
            subTab === "rules"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
              : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          }`}
        >
          <Sliders className="h-4 w-4" />
          Global SLA & Retries
        </button>
      </div>

      {/* ==================== TAB 1: 12 WORKFLOWS ORCHESTRATOR ==================== */}
      {subTab === "workflows" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT COLUMN: THE 12 WORKFLOWS SELECTOR LIST */}
          <div className="lg:col-span-4 space-y-3 max-h-[750px] overflow-y-auto pr-1">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
              12 Integrated State Machine Pipelines
            </span>
            
            {workflows.map((wf) => {
              const isActive = wf.id === selectedWfId;
              const currentStepIdx = wf.steps.indexOf(wf.currentStep);
              const progressPct = ((currentStepIdx + 1) / wf.steps.length) * 100;
              
              return (
                <button
                  key={wf.id}
                  onClick={() => setSelectedWfId(wf.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                    isActive
                      ? "bg-indigo-50/70 border-indigo-300 shadow-xs"
                      : "bg-white border-slate-200/80 hover:bg-slate-50/50 hover:border-slate-300"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 w-full">
                    <div className="flex gap-2.5 items-start">
                      <div className={`p-1.5 rounded-lg ${isActive ? "bg-indigo-100" : "bg-slate-100"}`}>
                        {getWfIcon(wf.id)}
                      </div>
                      <div>
                        <h4 className="text-[12px] font-black text-slate-800 leading-tight">
                          {wf.name}
                        </h4>
                        <span className="text-[10px] font-bold text-slate-400 block mt-0.5">
                          Step: {wf.currentStep}
                        </span>
                      </div>
                    </div>
                    
                    <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded-md border ${getStatusColor(wf.state)}`}>
                      {wf.state}
                    </span>
                  </div>

                  {/* Progress Line */}
                  <div className="w-full space-y-1">
                    <div className="flex justify-between text-[9px] text-slate-400 font-bold">
                      <span>Progress</span>
                      <span>{Math.round(progressPct)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-indigo-600 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT COLUMN: ACTIVE WORKFLOW PLAYGROUND */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Active Workflow Core details */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              
              <div className="flex justify-between items-start gap-4 flex-wrap border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      Tenant: lajo_tenant_01
                    </span>
                    <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <Clock className="h-3 w-3" /> SLA Limit: {activeWf.slaTarget}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2 mt-1">
                    {getWfIcon(activeWf.id)}
                    {activeWf.name}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {activeWf.description}
                  </p>
                </div>

                <button
                  onClick={() => runFullPipelineAutomation(activeWf.id)}
                  className="px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-indigo-600 transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <Play className="h-3.5 w-3.5" />
                  E2E Pipeline Autopilot
                </button>
              </div>

              {/* BREADCRUMB PIPELINE PROGRESS BAR */}
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                  Active State Machine Steps Chain
                </span>
                <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-100 flex flex-col gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {activeWf.steps.map((step, idx) => {
                      const isActive = step === activeWf.currentStep;
                      const isPast = activeWf.steps.indexOf(activeWf.currentStep) > idx;
                      
                      return (
                        <React.Fragment key={step}>
                          <div
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                              isActive
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-sm scale-105"
                                : isPast
                                ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                                : "bg-white text-slate-400 border-slate-200"
                            }`}
                          >
                            {isPast && <Check className="h-3.5 w-3.5" />}
                            <span>{step}</span>
                          </div>
                          {idx < activeWf.steps.length - 1 && (
                            <ArrowRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* STATE MACHINE CONTROL ROOM */}
              <div className="space-y-3">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                  State Machine Controller
                </span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Left sub-box: Status & manual step transitions */}
                  <div className="border border-slate-150 rounded-2xl p-4 space-y-4 bg-slate-50/30">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-600">Instance Current State:</span>
                      <span className={`px-3 py-1 text-xs font-black uppercase rounded-lg border ${getStatusColor(activeWf.state)}`}>
                        {activeWf.state}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleStepTransition(activeWf.id, "forward")}
                        className="py-2 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-all"
                      >
                        <Play className="h-3.5 w-3.5" /> Advance Step
                      </button>
                      <button
                        onClick={() => handleStepTransition(activeWf.id, "backward")}
                        className="py-2 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-all"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-slate-500" /> Revert Step
                      </button>
                      <button
                        onClick={() => handleStepTransition(activeWf.id, "fail")}
                        className="py-2 px-3 bg-white hover:bg-rose-50 border border-slate-200 text-rose-600 font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-all"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-500" /> Inject System Fault
                      </button>
                      <button
                        onClick={() => handleStepTransition(activeWf.id, "retry")}
                        className="py-2 px-3 bg-white hover:bg-cyan-50 border border-slate-200 text-cyan-600 font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-all"
                      >
                        <RefreshCw className="h-3.5 w-3.5 text-cyan-500" /> Retry Transaction
                      </button>
                    </div>

                    <div className="flex gap-2 justify-between">
                      <button
                        onClick={() => handleStepTransition(activeWf.id, "reset")}
                        className="text-[10px] font-bold text-slate-400 hover:text-slate-600"
                      >
                        Reset to Draft Status
                      </button>
                      <button
                        onClick={() => handleStepTransition(activeWf.id, "cancel")}
                        className="text-[10px] font-bold text-rose-400 hover:text-rose-600"
                      >
                        Force Cancel Instance
                      </button>
                    </div>
                  </div>

                  {/* Right sub-box: Cryptographic transaction & Idempotency Key panel */}
                  <div className="border border-slate-150 rounded-2xl p-4 space-y-4 bg-slate-50/30">
                    <div className="space-y-1.5 text-xs">
                      
                      {/* Idempotence Key */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block uppercase">
                          Idempotency Reference Key
                        </label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={customIdempotencyKey}
                            onChange={(e) => setCustomIdempotencyKey(e.target.value)}
                            className="flex-1 text-[11px] font-bold font-mono p-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none"
                          />
                          <button
                            onClick={() => setCustomIdempotencyKey(`idem_tx_${Math.random().toString(36).substring(2, 9)}`)}
                            className="p-1.5 hover:bg-slate-100 text-slate-500 rounded border border-slate-200"
                            title="Generate random key"
                          >
                            <Hash className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-[9px] text-slate-400 block leading-normal">
                          Ensures retry safety. Subsequent checkout requests with same key safely reload cached records.
                        </span>
                      </div>

                      {/* Transaction locks metadata */}
                      <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px] font-mono">
                        <div>
                          <span className="text-slate-400 block font-medium">Tx Token:</span>
                          <span className="text-indigo-600 font-bold block truncate">{activeWf.transactionId}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Shard Lock Status:</span>
                          <span className="text-slate-700 font-bold flex items-center gap-1">
                            {activeWf.isLocked ? (
                              <>
                                <Lock className="h-3 w-3 text-amber-500" /> Locked FOR UPDATE
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3 w-3 text-emerald-500" /> Row Unlocked
                              </>
                            )}
                          </span>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>
              </div>

              {/* TIMELINE AUDIT HISTORY SPECIFIC TO THIS WORKFLOW */}
              <div className="space-y-3">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                  Workflow Instance Audit History Timeline
                </span>
                
                <div className="bg-slate-900 text-slate-200 rounded-2xl p-4 font-mono text-[11px] border border-slate-800 space-y-2 max-h-[180px] overflow-y-auto">
                  {auditLogs.filter((log) => log.transactionId === activeWf.transactionId || log.reason.toLowerCase().includes(activeWf.id.split("_")[1]) || log.reason.includes(activeWf.currentStep)).length === 0 ? (
                    <div className="text-slate-500 text-center italic py-4">
                      No matching audit transactions logged for current active sequence. Advance steps to trigger logs!
                    </div>
                  ) : (
                    auditLogs
                      .filter((log) => log.transactionId === activeWf.transactionId || log.reason.toLowerCase().includes(activeWf.id.split("_")[1]) || log.reason.includes(activeWf.currentStep))
                      .map((log) => (
                        <div key={log.id} className="border-b border-slate-800/60 pb-2 space-y-1">
                          <div className="flex justify-between text-[10px]">
                            <span className="text-indigo-400 font-bold">&gt; {log.actor} ({log.source})</span>
                            <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-slate-300 pl-2 font-sans text-xs">
                            {log.reason}
                          </p>
                          <div className="flex gap-4 text-[9px] text-slate-500 pl-2">
                            <span>Prev: {log.previousState}</span>
                            <span>Next: {log.newState}</span>
                            <span className="text-indigo-500">Tx: {log.transactionId}</span>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>

            </div>

            {/* EVENT BUS REAL-TIME PUBLISHED EVENTS TRACKER */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-3 shadow-2xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-800 flex items-center gap-1.5">
                  <Terminal className="h-4 w-4 text-indigo-500" />
                  Live Event Bus Stream (This Session)
                </h4>
                <button
                  onClick={() => setSessionEvents([])}
                  className="text-[10px] text-slate-400 hover:text-slate-600 font-bold"
                >
                  Clear Stream Logs
                </button>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl h-[180px] overflow-y-auto text-[10px] font-mono text-slate-300 space-y-2 border border-slate-850">
                {sessionEvents.length === 0 ? (
                  <div className="text-slate-600 italic py-8 text-center">
                    No active events published so far. Trigger step transitions above to publish realtime Kafka-grade payloads.
                  </div>
                ) : (
                  sessionEvents.map((evt) => (
                    <div key={evt.id} className="border-b border-slate-900 pb-2">
                      <div className="flex justify-between items-center text-[9px]">
                        <span className="text-emerald-400 font-black uppercase bg-emerald-950 border border-emerald-900 px-1.5 py-0.5 rounded">
                          {evt.type}
                        </span>
                        <span className="text-slate-500">{evt.time}</span>
                      </div>
                      <pre className="text-indigo-300 font-mono text-[9px] leading-tight overflow-x-auto select-all mt-1">
                        {JSON.stringify(evt.payload, null, 2)}
                      </pre>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* ==================== TAB 2: PLUGINS EXTENSIBILITY HUB ==================== */}
      {subTab === "plugins" && (
        <div className="space-y-6">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Decoupled Plugin Interceptors (Extensibility Hooks)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Register external modular code snippets that intercept validations, inject additional steps, or hook listeners without changing core code.
              </p>
            </div>
            <span className="bg-emerald-50 border border-emerald-100 text-[10px] font-extrabold px-3 py-1 text-emerald-800 rounded-lg">
              SDK Plugin Router: ACTIVE
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Plugins List */}
            <div className="space-y-4">
              {plugins.map((plugin) => (
                <div key={plugin.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 hover:shadow-xs transition-all">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="bg-indigo-50 border border-indigo-150 text-indigo-700 text-[9px] font-black px-2.5 py-0.5 rounded font-mono uppercase tracking-wider block self-start">
                        Hook Type: {plugin.hookType}
                      </span>
                      <h4 className="text-sm font-black text-slate-800 mt-2">
                        {plugin.name}
                      </h4>
                    </div>

                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={plugin.isEnabled}
                        onChange={() => {
                          setPlugins((prev) =>
                            prev.map((p) => {
                              if (p.id === plugin.id) {
                                const nextState = !p.isEnabled;
                                onLog(`[Plugin Router] Dynamic Extension "${p.name}" is now ${nextState ? "ENABLED" : "DISABLED"}`, nextState ? "success" : "warning");
                                return { ...p, isEnabled: nextState };
                              }
                              return p;
                            })
                          );
                        }}
                        className="h-4 w-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="text-xs font-black text-slate-700">{plugin.isEnabled ? "Active" : "Disabled"}</span>
                    </label>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    {plugin.description}
                  </p>

                  <div className="relative">
                    <pre className="bg-slate-950 p-4 rounded-xl text-[10px] font-mono text-indigo-300 overflow-x-auto h-[120px] leading-relaxed border border-slate-850">
                      {plugin.codeSnippet}
                    </pre>
                    <div className="absolute top-2 right-2 bg-slate-900 border border-slate-800 text-[9px] font-black text-slate-400 px-1.5 rounded uppercase font-sans">
                      ES2022
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Plugin Console logger */}
            <div className="bg-slate-950 text-slate-200 border border-slate-850 rounded-3xl p-6 shadow-xl space-y-4 relative self-start">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-indigo-400 animate-pulse" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-200">
                    Plugin Router Execution Logs
                  </h4>
                </div>
                <button
                  onClick={() => onLog("Cleaned extension hooks sandbox.", "info")}
                  className="text-[10px] font-bold text-slate-500 hover:text-white"
                >
                  Reset Log Sandbox
                </button>
              </div>

              <div className="p-4 bg-slate-900 rounded-2xl text-[10px] font-mono leading-relaxed space-y-2 border border-slate-850 text-indigo-200 max-h-[380px] overflow-y-auto">
                <span className="text-slate-500 block italic">// System Hook Initializer</span>
                <span className="text-slate-300 block">&gt; Registered 4 modular code plugin hooks...</span>
                
                {plugins.map((p) => (
                  <span key={p.id} className={`block ${p.isEnabled ? "text-emerald-400" : "text-slate-600"}`}>
                    &gt; Plugin [{p.name}]: {p.isEnabled ? "ACTIVE (Listening on event bus)" : "STANDBY"}
                  </span>
                ))}

                <div className="border-t border-slate-800/80 pt-2 space-y-1.5 mt-2">
                  <span className="text-indigo-400 block font-bold">// Realtime callback interceptions:</span>
                  {plugins.filter(p => p.isEnabled).length === 0 ? (
                    <span className="text-slate-600 block italic">Waiting for active plugin interceptions. Enable plugins and trigger transitions!</span>
                  ) : (
                    plugins.filter(p => p.isEnabled).map((p) => (
                      <span key={p.id} className="block text-slate-300 leading-normal pl-2 border-l border-emerald-500/40">
                        [Interceptor] Registered Hook "{p.hookType}" executing for class: "{p.id}". OK.
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="p-4 bg-indigo-950/20 rounded-2xl border border-indigo-900/40 text-xs text-indigo-300 leading-relaxed">
                <strong>Why modular plugins?</strong>
                <p className="text-[11px] text-indigo-300/80 mt-1 leading-normal">
                  The core Commerce state machines are 100% frozen. Plugins add steps dynamically, inspect transition payloads, modify constraints, and register asynchronous side-effects without altering core code.
                </p>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ==================== TAB 3: AUTOMATION RULES ==================== */}
      {subTab === "automations" && (
        <div className="space-y-6">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Centralized Automation rules Directory</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure IF-THEN triggers to automate rewards allocation, whatsapp dispatcher templates, or low stock warnings dynamically.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Rule Config Block */}
            <div className="lg:col-span-1 border border-slate-200 rounded-2xl p-5 bg-slate-50/50 space-y-4 self-start">
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest">
                New Event rule Definition
              </h4>

              <div className="space-y-4 text-xs font-semibold">
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">IF Central Event Occurs (Trigger)</label>
                  <select className="w-full text-xs font-bold font-mono p-2 bg-white border border-slate-200 rounded-xl">
                    <option value="customer.onboarding_completed">Customer Onboard Completed</option>
                    <option value="orders.order_completed">Order Finalized</option>
                    <option value="inventory.low_stock_triggered">Inventory Stock Low Limit</option>
                    <option value="khata.reminder_sent">Khata Reminder Dispatched</option>
                    <option value="subscription.activated">SaaS Subscription Activated</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Field Check</label>
                    <input
                      type="text"
                      defaultValue="Amount"
                      className="w-full text-xs font-bold font-mono p-2 bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 uppercase block">Matches Value</label>
                    <input
                      type="text"
                      defaultValue="₹1,500"
                      className="w-full text-xs font-bold font-mono p-2 bg-white border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">THEN Execute System Action</label>
                  <select className="w-full text-xs font-bold font-mono p-2 bg-white border border-slate-200 rounded-xl">
                    <option value="Credit Reward Wallet">Credit Customer Reward Wallet</option>
                    <option value="Dispatch SMS">Dispatch Outbound SMS alert</option>
                    <option value="Auto Refund Payout">Auto Refund Ledger Payout</option>
                    <option value="Whatsapp Sync">Post WhatsApp status payload</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Action Payload Limit</label>
                  <input
                    type="text"
                    defaultValue="Add 150 loyalty points dynamically"
                    className="w-full text-xs font-bold p-2 bg-white border border-slate-200 rounded-xl"
                  />
                </div>

                <button
                  onClick={() => onLog("Created custom automation rule matching event triggers.", "success")}
                  className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-indigo-600 transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="h-4 w-4" /> Add Event Rule
                </button>

              </div>
            </div>

            {/* Configured Rules Lists */}
            <div className="lg:col-span-2 space-y-3">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                Active Automation Rules Execution Matrix
              </span>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[9px] font-black uppercase bg-amber-50 text-amber-700 rounded border border-amber-200">
                      IF orders.order_completed
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      (Order Amount &gt;= ₹1,000)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <ArrowRight className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                    <span>THEN: Credit Reward Points</span>
                    <span className="font-mono text-[11px] text-slate-500 font-medium">(100 Welcome Points to Wallet)</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-600">Active</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[9px] font-black uppercase bg-amber-50 text-amber-700 rounded border border-amber-200">
                      IF inventory.low_stock_triggered
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      (Stock Count &lt; 10 Units)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <ArrowRight className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                    <span>THEN: Dispatch WhatsApp Warning</span>
                    <span className="font-mono text-[11px] text-slate-500 font-medium">(To supplier: Restock Alert SKU-301)</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-600">Active</span>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[9px] font-black uppercase bg-amber-50 text-amber-700 rounded border border-amber-200">
                      IF subscription.grace_period_breached
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      (Grace Window &gt; 3 Days)
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <ArrowRight className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                    <span>THEN: Downgrade SaaS Membership</span>
                    <span className="font-mono text-[11px] text-slate-500 font-medium">(Safety demote to Free Tier)</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-400">Standby</span>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ==================== TAB 4: RULE ENGINE PARAMS ==================== */}
      {subTab === "rules" && (
        <div className="space-y-6">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Global Store SLA & Retry Policies</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Centralized rule configuration panel. Fine-tune state machine retries, transaction locks and system failover thresholds.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xs p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">Symmetric Retry Attempts</label>
                <input
                  type="number"
                  value={globalMaxRetries}
                  onChange={(e) => setGlobalMaxRetries(Number(e.target.value) || 3)}
                  className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
                <p className="text-[10px] text-slate-400 leading-normal">
                  How many times the transaction engine retries a failing step before escalating to regional operator compliance roles.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">DB Lock Timeout (Seconds)</label>
                <input
                  type="number"
                  value={lockTimeoutSeconds}
                  onChange={(e) => setLockTimeoutSeconds(Number(e.target.value) || 15)}
                  className="w-full text-xs font-semibold p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
                <p className="text-[10px] text-slate-400 leading-normal">
                  Secures transaction safety. If a row-lock (SELECT FOR UPDATE) is held longer than this timeout, the block is automatically rolled back.
                </p>
              </div>

              <div className="space-y-4">
                <span className="text-xs font-bold text-slate-700 block">Performance Toggles</span>
                
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={enableIdempotencyCache}
                    onChange={() => setEnableIdempotencyCache(!enableIdempotencyCache)}
                    className="h-4 w-4 text-indigo-600 border-slate-300 rounded"
                  />
                  <span className="text-xs font-semibold text-slate-700">Enable Idempotency cache check</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={alertOnSlaBreach}
                    onChange={() => setAlertOnSlaBreach(!alertOnSlaBreach)}
                    className="h-4 w-4 text-indigo-600 border-slate-300 rounded"
                  />
                  <span className="text-xs font-semibold text-slate-700">Alert on SLA Breach limits</span>
                </label>
              </div>

            </div>

            <div className="border-t border-slate-150 pt-4 flex justify-end">
              <button
                onClick={() => onLog("Global SLA rules saved successfully.", "success")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-bold rounded-xl shadow-sm transition-all flex items-center gap-1.5"
              >
                <Check className="h-4.5 w-4.5" /> Save Engine Policy
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
