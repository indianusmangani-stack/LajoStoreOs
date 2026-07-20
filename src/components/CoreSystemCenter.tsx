import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Boxes,
  Globe,
  Bell,
  Network,
  Play,
  Sliders,
  Check,
  Activity,
  Wifi,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Cpu,
  Layers,
  MessageSquare,
  Key,
  RefreshCw,
  ArrowRight,
  Eye,
  EyeOff,
  Terminal,
  GitBranch,
  FolderOpen,
  ShieldCheck,
  Database,
  FileCode,
  Search,
  Copy,
  BookOpen,
} from "lucide-react";

import CoreWorkflowEngine from "./CoreWorkflowEngine";
import CoreUtilityEngines from "./CoreUtilityEngines";
import CoreAuditEngine from "./CoreAuditEngine";

import {
  DATABASE_NAMING_STANDARDS,
  DATABASE_INDEX_STRATEGY,
  ENTERPRISE_DATABASE_DDL,
  ENTERPRISE_DATABASE_ROLLBACK_SQL,
  ENTERPRISE_DATABASE_MERMAID,
  DATABASE_DICTIONARY,
  DbTableDefinition
} from "../application/databaseFoundationSdk";

import {
  DomainEventBus,
  IdentityService,
  CatalogService,
  InventoryService,
  OrderService,
  RewardService,
  AccountingService,
  ENTERPRISE_OPENAPI_SPEC,
  SERVICE_DEPENDENCY_GRAPH,
  REWARD_FUND_SEQUENCE_FLOW
} from "../application/apiServiceLayerSdk";

interface CoreSystemCenterProps {
  isSeeded: boolean;
  onLog: (message: string, status?: "info" | "success" | "warning" | "error") => void;
  isSuperAdminDevMode?: boolean;
}

// ----------------------------------------------------
// CORE APP ENGINE (PLUGIN LIFECYCLE) TYPES & DATA
// ----------------------------------------------------
interface CoreApp {
  id: string;
  name: string;
  description: string;
  version: string;
  developer: string;
  status: "active" | "inactive";
  lastChecked: string;
  isUpgradable: boolean;
  updatesAvailable?: string;
  health: "Healthy" | "Degraded" | "Checking";
}

// ----------------------------------------------------
// INTEGRATION CONFIG TYPES & DATA
// ----------------------------------------------------
interface IntegrationProvider {
  id: string;
  name: string;
  category: "Payments" | "SMS & Messaging" | "Logistics & Maps" | "Cloud & AI";
  status: "active" | "inactive";
  mode: "Sandbox" | "Live";
  priority: number;
  apiKey: string;
  secret: string;
  lastTested?: string;
  testStatus?: "idle" | "testing" | "success" | "error";
  failoverProvider?: string;
}

// ----------------------------------------------------
// NOTIFICATION EVENT TYPES & DATA
// ----------------------------------------------------
interface NotificationEvent {
  id: string;
  name: string;
  category: "Orders" | "Payments" | "Customers & Partners" | "Security & System";
  description: string;
  channels: {
    inApp: boolean;
    sms: boolean;
    email: boolean;
    whatsapp: boolean;
    push: boolean;
  };
  template: string;
  language: string;
  delay: string; // e.g. "Instant", "10 minutes", "1 hour"
  priority: "High" | "Medium" | "Low";
}

export default function CoreSystemCenter({ isSeeded, onLog, isSuperAdminDevMode }: CoreSystemCenterProps) {
  const [systemTab, setSystemTab] = useState<"database" | "api" | "apps" | "integrations" | "notifications" | "simulator" | "workflows" | "utilities" | "audit">("database");

  useEffect(() => {
    if (isSuperAdminDevMode === false) {
      const allowed = ["database", "integrations", "notifications", "audit"];
      if (!allowed.includes(systemTab)) {
        setSystemTab("database");
      }
    }
  }, [isSuperAdminDevMode, systemTab]);

  // State 1: Plugin Engine Apps list
  const [coreApps, setCoreApps] = useState<CoreApp[]>([
    {
      id: "app_pos",
      name: "Smart POS & Billing",
      description: "Handles counter sales, offline receipts, barcode printing, and retail customer registration.",
      version: "v2.4.0",
      developer: "Lajo Labs",
      status: "active",
      lastChecked: "Just now",
      isUpgradable: true,
      updatesAvailable: "v2.5.0 (Critical Performance & GST Update)",
      health: "Healthy",
    },
    {
      id: "app_delivery",
      name: "Logistics & Delivery Dispatch",
      description: "Auto-assigns orders to delivery partners, estimates courier routes, and calculates cash-on-delivery logs.",
      version: "v1.8.2",
      developer: "Lajo Labs",
      status: "active",
      lastChecked: "Just now",
      isUpgradable: false,
      health: "Healthy",
    },
    {
      id: "app_wallet",
      name: "Customer Wallet & Ledger",
      description: "Enables virtual currency deposits, cashback bonuses, store credit accounts, and supplier credit books.",
      version: "v1.2.0",
      developer: "Enterprise Core",
      status: "active",
      lastChecked: "Just now",
      isUpgradable: false,
      health: "Healthy",
    },
    {
      id: "app_marketing",
      name: "WhatsApp Campaigns & Coupons",
      description: "Broadcasting tools to send discounts, smart review prompts, and holiday offers directly via WhatsApp.",
      version: "v3.0.1",
      developer: "Marketing Suite",
      status: "inactive",
      lastChecked: "2 hours ago",
      isUpgradable: true,
      updatesAvailable: "v3.1.0 (Advanced Visual Templates)",
      health: "Healthy",
    },
  ]);

  // State 2: Integration Providers list
  const [providers, setProviders] = useState<IntegrationProvider[]>(() => {
    const saved = localStorage.getItem("lajo_integration_providers");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback to default list below
      }
    }
    return [
      {
        id: "razorpay",
        name: "Razorpay",
        category: "Payments",
        status: "active",
        mode: "Sandbox",
        priority: 1,
        apiKey: "rzp_test_98yhd837fhD",
        secret: "sec_test_H8S9D09Jkd8S",
        failoverProvider: "phonepe",
      },
      {
        id: "phonepe",
        name: "PhonePe Business",
        category: "Payments",
        status: "inactive",
        mode: "Sandbox",
        priority: 2,
        apiKey: "ppe_test_65fd76d8s9A",
        secret: "sec_test_K29S9D8Skjd",
        failoverProvider: "stripe",
      },
      {
        id: "stripe",
        name: "Stripe Global",
        category: "Payments",
        status: "inactive",
        mode: "Sandbox",
        priority: 3,
        apiKey: "sk_test_51Mz08d9as7S",
        secret: "sec_test_W9D7fS9dh3kd",
      },
      {
        id: "msg91",
        name: "MSG91 Smart Hub",
        category: "SMS & Messaging",
        status: "active",
        mode: "Live",
        priority: 1,
        apiKey: "msg_91_87yfds87ghA",
        secret: "sec_91_K9sD8fSjd",
        failoverProvider: "twilio",
      },
      {
        id: "twilio",
        name: "Twilio Messaging",
        category: "SMS & Messaging",
        status: "inactive",
        mode: "Sandbox",
        priority: 2,
        apiKey: "twi_acc_87hds98y2G",
        secret: "sec_twi_L8sD9hskj3",
      },
      {
        id: "shiprocket",
        name: "Shiprocket Logistics",
        category: "Logistics & Maps",
        status: "active",
        mode: "Sandbox",
        priority: 1,
        apiKey: "sr_987asdf890hjK",
        secret: "sec_sr_J29s8Dfhsj",
      },
      {
        id: "google_maps",
        name: "Google Maps Platform",
        category: "Logistics & Maps",
        status: "active",
        mode: "Live",
        priority: 1,
        apiKey: "gmap_ai987hdF8s9Dh",
        secret: "sec_gmap_Kls8Dhsk",
      },
      {
        id: "gemini",
        name: "Google Gemini AI Suite",
        category: "Cloud & AI",
        status: "active",
        mode: "Live",
        priority: 1,
        apiKey: "gemini_key_987dfasdf89",
        secret: "sec_gemini_P9sD8fhsk",
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem("lajo_integration_providers", JSON.stringify(providers));
  }, [providers]);

  // State 3: Notification Events list
  const [notificationEvents, setNotificationEvents] = useState<NotificationEvent[]>([
    {
      id: "evt_new_order",
      name: "New Order Confirmed",
      category: "Orders",
      description: "Sent automatically to the customer when they successfully place a retail order.",
      channels: { inApp: true, sms: true, email: true, whatsapp: true, push: false },
      template: "Dear {customer_name}, thank you for shopping! Your order #{order_id} of ₹{amount} has been successfully verified. We are packing it with care.",
      language: "English",
      delay: "Instant",
      priority: "High",
    },
    {
      id: "evt_order_shipped",
      name: "Order Packed & Shipped",
      category: "Orders",
      description: "Dispatched with real-time delivery tracking link when shipping carrier picks up stock.",
      channels: { inApp: true, sms: true, email: false, whatsapp: true, push: true },
      template: "Hello {customer_name}! Great news - your order #{order_id} has been handed over to {shipping_partner}. Track live: {tracking_url}",
      language: "English",
      delay: "Instant",
      priority: "High",
    },
    {
      id: "evt_payment_failed",
      name: "Payment Incomplete / Failed",
      category: "Payments",
      description: "Alerts customers about interrupted checkouts and provides a safe retry paylink.",
      channels: { inApp: true, sms: false, email: true, whatsapp: false, push: true },
      template: "Hi {customer_name}, we noticed your checkout of ₹{amount} was incomplete. Don't worry! Save your cart and pay safely here: {payment_retry_link}",
      language: "English",
      delay: "Instant",
      priority: "Medium",
    },
    {
      id: "evt_customer_otp",
      name: "OTP Verification",
      category: "Security & System",
      description: "Sends automated high-speed OTP codes for login, secure wallet payout, and delivery validation.",
      channels: { inApp: false, sms: true, email: false, whatsapp: true, push: false },
      template: "{otp_code} is your secure OTP for Lajo Store access. Valid for 5 minutes. Do not share this with anyone.",
      language: "English",
      delay: "Instant",
      priority: "High",
    },
    {
      id: "evt_wallet_bonus",
      name: "Wallet Credit & Reward Earned",
      category: "Customers & Partners",
      description: "Alerts customers of referral bonuses, loyalty points, or cashback deposits.",
      channels: { inApp: true, sms: false, email: false, whatsapp: true, push: true },
      template: "Congratulations {customer_name}! ₹{bonus_amount} has been credited to your Lajo Wallet for your purchase on #{order_id}. Enjoy shopping!",
      language: "English",
      delay: "Instant",
      priority: "Low",
    },
  ]);

  // Local temporary states
  const [editingProvider, setEditingProvider] = useState<IntegrationProvider | null>(null);
  const [editingNotification, setEditingNotification] = useState<NotificationEvent | null>(null);
  const [showKeys, setShowKeys] = useState<{ [key: string]: boolean }>({});

  // Simulator State
  const [simulatedEventId, setSimulatedEventId] = useState<string>("evt_new_order");
  const [simStep, setSimStep] = useState<number>(0);
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [simActive, setSimActive] = useState<boolean>(false);

  // Database Foundation state variables
  const [dbSearch, setDbSearch] = useState("");
  const [dbSubTab, setDbSubTab] = useState<"dictionary" | "ddl" | "rollback" | "mermaid" | "standards">("dictionary");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // --- ENTERPRISE API & SERVICE LAYER ACTIVE INSTANCES ---
  const eventBusInstance = useMemo(() => DomainEventBus.getInstance(), []);
  const identityServiceInstance = useMemo(() => new IdentityService(eventBusInstance), [eventBusInstance]);
  const catalogServiceInstance = useMemo(() => new CatalogService(eventBusInstance), [eventBusInstance]);
  const inventoryServiceInstance = useMemo(() => new InventoryService(eventBusInstance), [eventBusInstance]);
  const rewardServiceInstance = useMemo(() => new RewardService(eventBusInstance), [eventBusInstance]);
  const orderServiceInstance = useMemo(() => new OrderService(eventBusInstance, inventoryServiceInstance, rewardServiceInstance), [eventBusInstance, inventoryServiceInstance, rewardServiceInstance]);
  const accountingServiceInstance = useMemo(() => new AccountingService(eventBusInstance, rewardServiceInstance), [eventBusInstance, rewardServiceInstance]);

  // UI state for API Tab
  const [apiSubTab, setApiSubTab] = useState<"explorer" | "openapi" | "topology" | "events">("explorer");
  const [apiToken, setApiToken] = useState<string>("");
  const [apiUser, setApiUser] = useState<any>(null);
  const [apiLogs, setApiLogs] = useState<string[]>([]);
  const [apiResponseJson, setApiResponseJson] = useState<string>("{}");

  // Form Fields for interactive Service simulation
  const [authPhone, setAuthPhone] = useState("+919876543210");
  const [authTenant, setAuthTenant] = useState("lajo_tenant_01");

  const [prodName, setProdName] = useState("Kashmiri Saffron Grade A");
  const [prodCategory, setProdCategory] = useState("cat_herbs_01");
  const [prodPrice, setProdPrice] = useState(350);
  const [prodSku, setProdSku] = useState("SKU-KAS-SAF-001");

  const [rewardAmount, setRewardAmount] = useState(150000);
  const [rewardCampaign, setRewardCampaign] = useState("Monsoon Retail Boost 2026");
  const [distWallet, setDistWallet] = useState("wal_cust_99");
  const [distBudget, setDistBudget] = useState("");
  const [distAmount, setDistAmount] = useState(150);

  const [settleBudget, setSettleBudget] = useState("");
  const [settleAmount, setSettleAmount] = useState(45000);
  const [settleAuditor, setSettleAuditor] = useState("auditor_govt_04");
  const [settleNotes, setSettleNotes] = useState("Verified real digital conversion. Passed audit.");

  useEffect(() => {
    const eventsToWatch = [
      "identity.user.logged_in",
      "catalog.product.created",
      "inventory.stock.adjusted",
      "orders.order.placed",
      "reward.budget.created",
      "reward.funds.allocated",
      "reward.budget.settled"
    ];

    eventsToWatch.forEach(evType => {
      eventBusInstance.subscribe(evType, (event) => {
        setApiLogs(prev => [
          `[EventBus] ${new Date().toLocaleTimeString()} - Event "${event.eventType}" published under tenant "${event.tenantId}". Payload: ${JSON.stringify(event.payload)}`,
          ...prev
        ]);
      });
    });
  }, [eventBusInstance]);

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
    onLog(`Copied ${label} to clipboard.`, "success");
  };

  // Toggle App Store Status
  const toggleAppStatus = (appId: string) => {
    setCoreApps((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          const nextStatus = app.status === "active" ? "inactive" : "active";
          onLog(`Core Plugin Engine: "${app.name}" is now ${nextStatus.toUpperCase()}`, nextStatus === "active" ? "success" : "warning");
          return { ...app, status: nextStatus };
        }
        return app;
      })
    );
  };

  // Run App Store Update
  const handleAppUpdate = async (appId: string) => {
    onLog(`Core Plugin Engine: Verifying compatibility for App "${appId}"...`, "info");
    setCoreApps((prev) =>
      prev.map((app) => {
        if (app.id === appId) {
          return { ...app, health: "Checking" };
        }
        return app;
      })
    );

    setTimeout(() => {
      setCoreApps((prev) =>
        prev.map((app) => {
          if (app.id === appId) {
            onLog(`Core Plugin Engine: "${app.name}" successfully upgraded with schema migration & asset sync.`, "success");
            return {
              ...app,
              version: app.updatesAvailable ? app.updatesAvailable.split(" ")[0] : app.version,
              isUpgradable: false,
              updatesAvailable: undefined,
              health: "Healthy",
              lastChecked: "Just upgraded",
            };
          }
          return app;
        })
      );
    }, 1200);
  };

  // Trigger Connection Test
  const testProviderConnection = (provId: string) => {
    setProviders((prev) =>
      prev.map((p) => {
        if (p.id === provId) {
          return { ...p, testStatus: "testing" };
        }
        return p;
      })
    );

    onLog(`Core Integration Engine: Testing secure endpoint for API Provider "${provId}"...`, "info");

    setTimeout(() => {
      const isSuccess = Math.random() > 0.1; // 90% success rate
      setProviders((prev) =>
        prev.map((p) => {
          if (p.id === provId) {
            onLog(
              isSuccess
                ? `Core Integration Engine: "${p.name}" connection SUCCESSFUL. Latency 142ms. [Sandbox/Live Mode: ${p.mode}]`
                : `Core Integration Engine: "${p.name}" connection FAILED. Please verify credentials.`,
              isSuccess ? "success" : "error"
            );
            return {
              ...p,
              testStatus: isSuccess ? "success" : "error",
              lastTested: new Date().toLocaleTimeString(),
            };
          }
          return p;
        })
      );
    }, 1500);
  };

  // Toggle API Sandbox/Live
  const toggleProviderMode = (provId: string) => {
    setProviders((prev) =>
      prev.map((p) => {
        if (p.id === provId) {
          const nextMode = p.mode === "Sandbox" ? "Live" : "Sandbox";
          onLog(`Core Integration Engine: Changed "${p.name}" operation mode to ${nextMode.toUpperCase()}`, "info");
          return { ...p, mode: nextMode };
        }
        return p;
      })
    );
  };

  // Toggle API Active Status
  const toggleProviderStatus = (provId: string) => {
    setProviders((prev) =>
      prev.map((p) => {
        if (p.id === provId) {
          const nextStatus = p.status === "active" ? "inactive" : "active";
          onLog(`Core Integration Engine: "${p.name}" gateway ${nextStatus.toUpperCase()}`, nextStatus === "active" ? "success" : "warning");
          return { ...p, status: nextStatus };
        }
        return p;
      })
    );
  };

  // Save Configured Provider Credentials
  const saveProviderCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProvider) return;

    setProviders((prev) =>
      prev.map((p) => {
        if (p.id === editingProvider.id) {
          onLog(`Core Integration Engine: Configured and saved updated credentials for "${p.name}".`, "success");
          return editingProvider;
        }
        return p;
      })
    );
    setEditingProvider(null);
  };

  // Save Notification Custom Template
  const saveNotificationTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNotification) return;

    setNotificationEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === editingNotification.id) {
          onLog(`Core Notification Engine: Custom message template for "${evt.name}" saved successfully.`, "success");
          return editingNotification;
        }
        return evt;
      })
    );
    setEditingNotification(null);
  };

  // Toggle Notification Channel
  const toggleEventChannel = (eventId: string, channel: keyof NotificationEvent["channels"]) => {
    setNotificationEvents((prev) =>
      prev.map((evt) => {
        if (evt.id === eventId) {
          const nextVal = !evt.channels[channel];
          return {
            ...evt,
            channels: {
              ...evt.channels,
              [channel]: nextVal,
            },
          };
        }
        return evt;
      })
    );
  };

  // EVENT FLOW SIMULATOR STEP-BY-STEP SIMULATION
  const runEventSimulation = async () => {
    if (simActive) return;
    setSimActive(true);
    setSimStep(1);
    setSimLogs([]);

    const selectedEvt = notificationEvents.find((e) => e.id === simulatedEventId);
    if (!selectedEvt) {
      setSimActive(false);
      return;
    }

    const logEvent = (msg: string) => {
      setSimLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
    };

    // Step 1: Business App Trigger
    logEvent(`⚡ App Event Registered: "${selectedEvt.name}" triggered dynamically in retail flow.`);
    await new Promise((r) => setTimeout(r, 1200));

    // Step 2: Core Event Bus Dispatch
    setSimStep(2);
    logEvent("📦 Dispatching event payload to Core Event Bus...");
    logEvent(`📥 Core Event Bus captured "${selectedEvt.id}" with status: LISTENING.`);
    await new Promise((r) => setTimeout(r, 1200));

    // Step 3: Notification Engine Resolve
    setSimStep(3);
    logEvent("⚙️ Routing event payload to Notification Engine...");
    const activeChannels = Object.entries(selectedEvt.channels)
      .filter(([_, active]) => active)
      .map(([channel]) => channel.toUpperCase());

    if (activeChannels.length === 0) {
      logEvent("⚠️ Alert: No communication channels are enabled for this notification!");
    } else {
      logEvent(`🔔 Notification Engine matched template. Active Channels: ${activeChannels.join(", ")}`);
      logEvent(`📝 Message template resolved: "${selectedEvt.template.slice(0, 50)}..."`);
    }
    await new Promise((r) => setTimeout(r, 1400));

    // Step 4: Integration Engine Lookup
    setSimStep(4);
    logEvent("🔑 Notification Engine calling Integration Engine to resolve API credentials...");

    // Find a match based on category or specific channels
    let matchingProvider: IntegrationProvider | undefined;
    if (selectedEvt.channels.sms || selectedEvt.channels.whatsapp) {
      matchingProvider = providers.find((p) => p.category === "SMS & Messaging" && p.status === "active");
    } else if (selectedEvt.channels.email) {
      matchingProvider = providers.find((p) => p.category === "Cloud & AI" && p.status === "active");
    } else {
      matchingProvider = providers.find((p) => p.status === "active");
    }

    if (!matchingProvider) {
      logEvent("❌ Integration Error: No ACTIVE messaging or SMS provider found in your System Settings! Please activate Twist or MSG91.");
      setSimStep(5);
      logEvent("🏁 Dispatch ended with Degraded status. Delivery logged as FAILED.");
      setSimActive(false);
      return;
    }

    logEvent(`🔗 Integration Engine matched gateway: [${matchingProvider.name}] (Priority: ${matchingProvider.priority})`);
    logEvent(`🛡️ Credentials Verified: Verified API key mask ${matchingProvider.apiKey.slice(0, 8)}••••`);
    await new Promise((r) => setTimeout(r, 1400));

    // Step 5: Provider Delivery Success
    setSimStep(5);
    logEvent(`🌐 Dispatching secure API payload to external gateway: ${matchingProvider.name}...`);
    logEvent(`✅ External Gateway [${matchingProvider.name}] returned HTTP 200 OK.`);
    logEvent(`🎉 Delivery SUCCESS: Message dispatch validated successfully. Delivery cost logged.`);
    onLog(`Core Event Bus Simulation completed successfully for event: ${selectedEvt.name}`, "success");
    setSimActive(false);
  };

  return (
    <div id="core-system-workspace" className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-fadeIn">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 text-white p-6 border-b border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 bg-indigo-600 rounded-lg text-white">
              <Cpu className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-black tracking-tight">Core System Center</h2>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-800 text-indigo-300 border border-slate-700 rounded-full">
              Permanently Locked Services
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Manage the Core engines: Plugin Engine, Integration Hub, Notification Dispatcher, and Central Event Bus.
          </p>
        </div>

        {/* System Health Indicators */}
        <div className="flex gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300">
            <Layers className="h-3.5 w-3.5 text-indigo-400" />
            <span>Plugin Engine: <strong className="text-emerald-400">ACTIVE</strong></span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300">
            <Activity className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
            <span>Event Bus: <strong className="text-emerald-400">ONLINE</strong></span>
          </div>
        </div>
      </div>

      {/* 2. Top Tabs Sub Navigation */}
      <div className="flex border-b border-slate-200 bg-slate-50/50 p-2 gap-1 overflow-x-auto">
        <button
          onClick={() => setSystemTab("database")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            systemTab === "database"
              ? "bg-white text-indigo-700 shadow-xs border border-slate-200"
              : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
          }`}
        >
          <Database className="h-4 w-4 text-indigo-500" />
          Enterprise Database Foundation
        </button>
        {isSuperAdminDevMode !== false && (
          <button
            onClick={() => setSystemTab("api")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              systemTab === "api"
                ? "bg-white text-indigo-700 shadow-xs border border-slate-200"
                : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
            }`}
          >
            <Layers className="h-4 w-4 text-indigo-500" />
            Enterprise API & Service Layer
          </button>
        )}
        <button
          onClick={() => setSystemTab("integrations")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            systemTab === "integrations"
              ? "bg-white text-indigo-700 shadow-xs border border-slate-200"
              : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
          }`}
        >
          <Globe className="h-4 w-4" />
          Admin Integration Center
        </button>
        <button
          onClick={() => setSystemTab("notifications")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            systemTab === "notifications"
              ? "bg-white text-indigo-700 shadow-xs border border-slate-200"
              : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
          }`}
        >
          <Bell className="h-4 w-4" />
          Notification Center
        </button>
        {isSuperAdminDevMode !== false && (
          <button
            onClick={() => setSystemTab("workflows")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              systemTab === "workflows"
                ? "bg-white text-indigo-700 shadow-xs border border-slate-200"
                : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
            }`}
          >
            <GitBranch className="h-4 w-4" />
            Workflows & Automations
          </button>
        )}
        {isSuperAdminDevMode !== false && (
          <button
            onClick={() => setSystemTab("utilities")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              systemTab === "utilities"
                ? "bg-white text-indigo-700 shadow-xs border border-slate-200"
                : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            Platform Utilities
          </button>
        )}
        <button
          onClick={() => setSystemTab("audit")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            systemTab === "audit"
              ? "bg-white text-indigo-700 shadow-xs border border-slate-200"
              : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          System Audit Logs
        </button>
        {isSuperAdminDevMode !== false && (
          <button
            onClick={() => setSystemTab("simulator")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              systemTab === "simulator"
                ? "bg-white text-indigo-700 shadow-xs border border-slate-200"
                : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
            }`}
          >
            <Network className="h-4 w-4" />
            Event Flow Simulator
          </button>
        )}
        {isSuperAdminDevMode !== false && (
          <button
            onClick={() => setSystemTab("apps")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              systemTab === "apps"
                ? "bg-white text-indigo-700 shadow-xs border border-slate-200"
                : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
            }`}
          >
            <Boxes className="h-4 w-4" />
            Core App Engine
          </button>
        )}
      </div>

      {/* 3. Tab Contents */}
      <div className="p-6">
        {/* ==================== TAB: ENTERPRISE API & SERVICE LAYER ==================== */}
        {systemTab === "api" && (
          <div className="space-y-6">
            {/* Top overview card */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 relative overflow-hidden border border-slate-800 shadow-xl">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Layers className="h-48 w-48 text-indigo-400" />
              </div>
              <div className="relative z-10 space-y-4 max-w-4xl">
                <div className="flex items-center gap-2.5">
                  <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                    Clean Architecture Layer
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                    Symmetric Event Broker
                  </span>
                </div>
                <h2 className="text-xl font-black tracking-tight text-white md:text-2xl">
                  Lajo Store OS API & Service Layer
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Decoupled Domain Service Models & Versioned API Gateway. Implement transactional invariants, security token scopes,
                  strict tenant boundary isolation, and a custom Event Bus broker supporting real-time Kafka-emulated asynchronous outboxes.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                  <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Layering Hierarchy</span>
                    <span className="text-xs font-black text-indigo-400 block mt-1">Presentation → Domain → Repository</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">State Sync Protocol</span>
                    <span className="text-xs font-black text-indigo-400 block mt-1">Symmetric Domain Events</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Isolation Protocol</span>
                    <span className="text-xs font-black text-indigo-400 block mt-1">Tenant ID Assertion</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Reward Rule Compliance</span>
                    <span className="text-xs font-black text-emerald-400 block mt-1">Allocation ≠ Taxable Expense</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Inner Subtabs Navigation */}
            <div className="flex border-b border-slate-200 gap-2 pb-2 overflow-x-auto">
              <button
                onClick={() => setApiSubTab("explorer")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  apiSubTab === "explorer"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Play className="h-4 w-4" />
                API & Service Sandbox
              </button>
              <button
                onClick={() => setApiSubTab("openapi")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  apiSubTab === "openapi"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <FileCode className="h-4 w-4" />
                OpenAPI Spec V3.0
              </button>
              <button
                onClick={() => setApiSubTab("topology")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  apiSubTab === "topology"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Network className="h-4 w-4" />
                Service Topology & Sequences
              </button>
              <button
                onClick={() => setApiSubTab("events")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  apiSubTab === "events"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Activity className="h-4 w-4" />
                Distributed Event Bus logs
                {eventBusInstance.getHistory().length > 0 && (
                  <span className="bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full ml-1">
                    {eventBusInstance.getHistory().length}
                  </span>
                )}
              </button>
            </div>

            {/* Subtab Panels */}
            {apiSubTab === "explorer" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Forms Section */}
                <div className="lg:col-span-7 space-y-6">
                  {/* API Endpoints Catalog */}

                  {/* 1. AUTH SERVICE */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded font-mono uppercase">POST</span>
                        <code className="text-xs font-black text-slate-800 font-mono">/api/v1/auth/login</code>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold font-mono">IdentityService</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Simulate a POS Terminal user session hand-shake. Authentication yields a temporary cryptograph token that authorizes catalog mutations.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Representative Phone</label>
                        <input
                          type="text"
                          value={authPhone}
                          onChange={(e) => setAuthPhone(e.target.value)}
                          className="w-full text-xs font-bold font-mono p-2 bg-slate-50 border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Tenant Scope Isolation</label>
                        <input
                          type="text"
                          value={authTenant}
                          onChange={(e) => setAuthTenant(e.target.value)}
                          className="w-full text-xs font-bold font-mono p-2 bg-slate-50 border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        try {
                          const res = await identityServiceInstance.authenticate(authPhone, authTenant);
                          setApiToken(res.token);
                          setApiUser(res.user);
                          setApiResponseJson(JSON.stringify({
                            status: 200,
                            ok: true,
                            message: "Token allocated successfully.",
                            data: res
                          }, null, 2));
                          onLog(`Successfully authenticated representative for tenant ${authTenant}`, "success");
                        } catch (err: any) {
                          setApiResponseJson(JSON.stringify({
                            status: 401,
                            ok: false,
                            error: err.message
                          }, null, 2));
                          onLog(err.message, "error");
                        }
                      }}
                      className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-indigo-600 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Authenticate Session
                    </button>
                  </div>

                  {/* 2. CATALOG PRODUCT SERVICE */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-2 py-0.5 rounded font-mono uppercase">POST</span>
                        <code className="text-xs font-black text-slate-800 font-mono">/api/v1/catalog/products</code>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold font-mono">CatalogService</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Declare a new physical item. This requires an active bearer session token to prove the user has write authority.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Product SKU Label</label>
                        <input
                          type="text"
                          value={prodSku}
                          onChange={(e) => setProdSku(e.target.value)}
                          className="w-full text-xs font-bold font-mono p-2 bg-slate-50 border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Base Retail Price (INR)</label>
                        <input
                          type="number"
                          value={prodPrice}
                          onChange={(e) => setProdPrice(Number(e.target.value))}
                          className="w-full text-xs font-bold font-mono p-2 bg-slate-50 border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div className="space-y-1 col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Official Product Name</label>
                        <input
                          type="text"
                          value={prodName}
                          onChange={(e) => setProdName(e.target.value)}
                          className="w-full text-xs font-bold p-2 bg-slate-50 border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>
                    <div className="p-3 bg-indigo-50 rounded-2xl flex items-center justify-between">
                      <div className="text-[10px] text-indigo-900 font-medium">
                        Session Header Check: {apiToken ? (
                          <span className="text-emerald-700 font-bold">Bearer Token Present (Authorized)</span>
                        ) : (
                          <span className="text-rose-600 font-bold">Token Missing (Will throw 403)</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        try {
                          if (!apiToken) {
                            throw new Error("HTTP 403 FORBIDDEN: Bearer token is empty or invalid. Authenticate first.");
                          }
                          const res = await catalogServiceInstance.createProduct({
                            tenantId: authTenant,
                            categoryId: prodCategory,
                            name: prodName,
                            slug: prodName.toLowerCase().replace(/\s+/g, "-"),
                            sku: prodSku,
                            basePrice: prodPrice,
                            weightGrams: 250
                          }, apiUser?.email || "system");

                          setApiResponseJson(JSON.stringify({
                            status: 201,
                            ok: true,
                            message: "Product catalog sku published.",
                            data: res
                          }, null, 2));
                          onLog(`Successfully created product: ${prodName}`, "success");
                        } catch (err: any) {
                          setApiResponseJson(JSON.stringify({
                            status: 403,
                            ok: false,
                            error: err.message
                          }, null, 2));
                          onLog(err.message, "error");
                        }
                      }}
                      className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-indigo-600 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Create Brand Product
                    </button>
                  </div>

                  {/* 3. REWARD ALLOCATIONS & EXPENSE RULES INTEGRATION */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 shadow-2xs border-l-4 border-l-emerald-500">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded font-mono uppercase">FINANCIALS</span>
                        <code className="text-xs font-black text-slate-800 font-mono">Reward Service Lifecycle</code>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold font-mono">RewardService</span>
                    </div>
                    <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 text-[11px] text-emerald-950 font-medium leading-relaxed">
                      <strong>Loyalty Compliance Audit Invariant:</strong>
                      <ul className="list-disc pl-4 mt-1 space-y-0.5 text-[10px]">
                        <li>Allocating promotional budgets to branches is strictly <strong>internal credit</strong> (NOT expense).</li>
                        <li>Transfers to user wallets are <strong>promotional limits</strong> (NOT taxable expense).</li>
                        <li>ONLY cash settlement approved by compliance auditor is recognized as <strong>Realized Marketing Expense</strong>.</li>
                      </ul>
                    </div>

                    {/* Step A: Allocate Budget */}
                    <div className="border border-slate-150 rounded-2xl p-4 space-y-3">
                      <span className="text-[9px] font-black tracking-wider uppercase text-slate-400 block">
                        Step A: Provision Promotional Budget Limit
                      </span>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400">Campaign Name</label>
                          <input
                            type="text"
                            value={rewardCampaign}
                            onChange={(e) => setRewardCampaign(e.target.value)}
                            className="w-full text-xs font-bold p-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400">Budget Limit (INR)</label>
                          <input
                            type="number"
                            value={rewardAmount}
                            onChange={(e) => setRewardAmount(Number(e.target.value))}
                            className="w-full text-xs font-bold p-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                          />
                        </div>
                      </div>
                      <button
                        onClick={async () => {
                          const res = await rewardServiceInstance.createBudget({
                            tenantId: authTenant,
                            branchId: "br_primary_outlet_01",
                            amount: rewardAmount,
                            campaignName: rewardCampaign
                          }, "admin");
                          
                          // Autoselect this budget ID for subsequent steps
                          setDistBudget(res.id);
                          setSettleBudget(res.id);

                          setApiResponseJson(JSON.stringify({
                            status: 200,
                            ok: true,
                            message: "Internal marketing promo budget limit set. NO marketing expense recorded yet.",
                            data: res
                          }, null, 2));
                          onLog(`Provisioned promotional limit of ${rewardAmount} for ${rewardCampaign}`, "success");
                        }}
                        className="py-1.5 px-3 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-indigo-600 transition-all block w-full text-center"
                      >
                        1. Provision Promo Budget
                      </button>
                    </div>

                    {/* Step B: Distribute to User Wallet */}
                    <div className="border border-slate-150 rounded-2xl p-4 space-y-3">
                      <span className="text-[9px] font-black tracking-wider uppercase text-slate-400 block">
                        Step B: Distribute Loyalty Credits to User Wallet
                      </span>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-400">Campaign ID</label>
                          <input
                            type="text"
                            value={distBudget}
                            onChange={(e) => setDistBudget(e.target.value)}
                            placeholder="Provision a budget first"
                            className="w-full text-xs font-bold font-mono p-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400">Target Wallet</label>
                          <input
                            type="text"
                            value={distWallet}
                            onChange={(e) => setDistWallet(e.target.value)}
                            className="w-full text-xs font-bold font-mono p-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold text-slate-400">Amount (Credits)</label>
                          <input
                            type="number"
                            value={distAmount}
                            onChange={(e) => setDistAmount(Number(e.target.value))}
                            className="w-full text-xs font-bold font-mono p-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                          />
                        </div>
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            if (!distBudget) throw new Error("Please provision a promotional budget first in Step 1.");
                            await rewardServiceInstance.distributeToUser({
                              tenantId: authTenant,
                              walletId: distWallet,
                              budgetId: distBudget,
                              amount: distAmount
                            }, "admin");

                            setApiResponseJson(JSON.stringify({
                              status: 200,
                              ok: true,
                              message: "Distributed loyalty credits. Customer balance updated. NO expense recorded yet.",
                              activeWallets: rewardServiceInstance.getWallets()
                            }, null, 2));
                            onLog(`Transferred ${distAmount} credits to customer wallet: ${distWallet}`, "success");
                          } catch (err: any) {
                            onLog(err.message, "error");
                          }
                        }}
                        className="py-1.5 px-3 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-indigo-600 transition-all block w-full text-center"
                      >
                        2. Distribute Credits to Customer
                      </button>
                    </div>

                    {/* Step C: Final Cash Audit Settlement */}
                    <div className="border border-slate-150 rounded-2xl p-4 space-y-3 bg-emerald-50/50">
                      <span className="text-[9px] font-black tracking-wider uppercase text-emerald-800 block font-bold">
                        Step C: Audit Approved Cash Reconciliation (The Expense Trigger)
                      </span>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-emerald-800">Budget Pool ID</label>
                          <input
                            type="text"
                            value={settleBudget}
                            onChange={(e) => setSettleBudget(e.target.value)}
                            placeholder="Select active budget"
                            className="w-full text-xs font-bold font-mono p-1.5 bg-white border border-slate-200 rounded-lg"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-emerald-800">Reconciled Cash Expense (INR)</label>
                          <input
                            type="number"
                            value={settleAmount}
                            onChange={(e) => setSettleAmount(Number(e.target.value))}
                            className="w-full text-xs font-bold font-mono p-1.5 bg-white border border-slate-200 rounded-lg"
                          />
                        </div>
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            if (!settleBudget) throw new Error("Select an active budget pool first.");
                            const res = await rewardServiceInstance.settleBudgetAsExpense({
                              tenantId: authTenant,
                              budgetId: settleBudget,
                              settledAmount: settleAmount,
                              auditorId: settleAuditor,
                              notes: settleNotes
                            }, "auditor");

                            setApiResponseJson(JSON.stringify({
                              status: 200,
                              ok: true,
                              message: "Audit settled. Realized Marketing Expense registered in Accounting Service.",
                              settlementRecord: res,
                              operatingLedger: accountingServiceInstance.getExpenses()
                            }, null, 2));
                            onLog(`Auditor approved cash reconciliation. Realized Marketing Expense recorded: ${settleAmount} INR`, "success");
                          } catch (err: any) {
                            onLog(err.message, "error");
                          }
                        }}
                        className="py-1.5 px-3 bg-emerald-600 text-white rounded-lg text-xs font-black hover:bg-emerald-700 transition-all block w-full text-center"
                      >
                        3. Commit Audit & Trigger Expense Ledger
                      </button>
                    </div>

                  </div>
                </div>

                {/* Sandbox API Console Panel */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-slate-950 text-slate-200 rounded-3xl p-5 border border-slate-850 shadow-xl space-y-4 sticky top-6">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2">
                        <Terminal className="h-4 w-4 text-indigo-400" />
                        <h4 className="text-xs font-black uppercase tracking-widest text-slate-200">Sandbox API Console</h4>
                      </div>
                      <button
                        onClick={() => {
                          setApiResponseJson("{}");
                          setApiToken("");
                          setApiUser(null);
                        }}
                        className="text-[10px] font-bold text-slate-500 hover:text-white"
                      >
                        Reset Console
                      </button>
                    </div>

                    {/* Active tokens summary */}
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                        <span className="text-slate-500">Bearer Auth Token</span>
                        <code className="text-indigo-400 font-mono text-[10px] truncate max-w-[200px]">
                          {apiToken || "NO_ACTIVE_SESSION"}
                        </code>
                      </div>
                      <div className="flex justify-between items-center bg-slate-900/60 p-2 rounded-xl border border-slate-800">
                        <span className="text-slate-500">Representative</span>
                        <span className="text-indigo-300 font-bold font-mono text-[10px]">
                          {apiUser ? apiUser.email : "GUEST"}
                        </span>
                      </div>
                    </div>

                    {/* HTTP RESPONSE BODY */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">HTTP Payload Response</span>
                      <pre className="bg-slate-900 p-4 rounded-2xl text-[10px] font-mono text-indigo-300 overflow-x-auto h-[220px] overflow-y-auto leading-relaxed border border-slate-850">
                        {apiResponseJson}
                      </pre>
                    </div>

                    {/* Audit Logs */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">Live Trace Callbacks</span>
                      <div className="bg-slate-900 p-3 rounded-2xl h-[150px] overflow-y-auto text-[10px] font-mono text-slate-400 space-y-1 border border-slate-850">
                        {apiLogs.length === 0 ? (
                          <span className="text-slate-600 block italic">Waiting for Sandbox HTTP executions...</span>
                        ) : (
                          apiLogs.map((log, index) => (
                            <span key={index} className="block text-slate-400 leading-normal border-b border-slate-800/40 pb-1">
                              {log}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {apiSubTab === "openapi" && (
              <div className="bg-slate-950 rounded-3xl p-6 space-y-4 border border-slate-850 shadow-xl relative">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">OpenAPI Spec JSON V3.0.3</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Strictly standard OpenAPI representation outlining schemas, scopes, parameters, and version definitions.
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopyText(JSON.stringify(ENTERPRISE_OPENAPI_SPEC, null, 2), "OpenAPI Spec JSON")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 text-white rounded-xl text-xs font-black hover:bg-indigo-600 transition-all shadow-sm"
                  >
                    {copiedText === "OpenAPI Spec JSON" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Spec JSON
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <pre className="bg-slate-900 p-4 rounded-2xl text-[10px] font-mono text-indigo-300 overflow-x-auto h-[500px] overflow-y-auto select-all leading-relaxed border border-slate-850">
                    {JSON.stringify(ENTERPRISE_OPENAPI_SPEC, null, 2)}
                  </pre>
                  <div className="absolute top-2.5 right-2.5 bg-slate-950 border border-slate-800 text-indigo-400 px-2 py-0.5 rounded text-[9px] font-black uppercase font-sans pointer-events-none">
                    OpenAPI V3
                  </div>
                </div>
              </div>
            )}

            {apiSubTab === "topology" && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-950 rounded-3xl p-6 border border-slate-850 shadow-xl relative self-start space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-slate-200">System Integration Graph</h4>
                    <button
                      onClick={() => handleCopyText(SERVICE_DEPENDENCY_GRAPH, "Topology UML")}
                      className="px-2.5 py-1 bg-slate-800 text-xs font-bold text-slate-300 rounded border border-slate-700 hover:text-white"
                    >
                      Copy UML Code
                    </button>
                  </div>
                  <pre className="bg-slate-900 p-4 rounded-2xl text-[10px] font-mono text-indigo-300 overflow-x-auto h-[400px] overflow-y-auto leading-relaxed border border-slate-850">
                    {SERVICE_DEPENDENCY_GRAPH}
                  </pre>
                </div>

                <div className="bg-slate-950 rounded-3xl p-6 border border-slate-850 shadow-xl relative self-start space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-bold text-slate-200">Reward Fund Sequence Diagram</h4>
                    <button
                      onClick={() => handleCopyText(REWARD_FUND_SEQUENCE_FLOW, "Sequence Flow UML")}
                      className="px-2.5 py-1 bg-slate-800 text-xs font-bold text-slate-300 rounded border border-slate-700 hover:text-white"
                    >
                      Copy Sequence UML
                    </button>
                  </div>
                  <pre className="bg-slate-900 p-4 rounded-2xl text-[10px] font-mono text-indigo-300 overflow-x-auto h-[400px] overflow-y-auto leading-relaxed border border-slate-850">
                    {REWARD_FUND_SEQUENCE_FLOW}
                  </pre>
                </div>
              </div>
            )}

            {apiSubTab === "events" && (
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-base font-black text-slate-900">Decoupled Domain Event Bus Stream</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Proves full modular segregation. Services publish transactional milestones here; other modules react asynchronously.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      eventBusInstance.clearHistory();
                      setApiLogs([]);
                      onLog("Cleared active event bus history", "info");
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
                  >
                    Clear Event Ledger
                  </button>
                </div>

                <div className="space-y-3">
                  {eventBusInstance.getHistory().length === 0 ? (
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-400 italic">
                      Zero events published so far. Open the API Sandbox tab above and trigger actions like Authentication, Sku Creation, or Audit Settlements!
                    </div>
                  ) : (
                    eventBusInstance.getHistory().map((evt) => (
                      <div key={evt.eventId} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 font-mono text-[11px] hover:shadow-2xs transition-all">
                        <div className="flex justify-between items-start flex-wrap gap-2">
                          <div className="space-y-0.5">
                            <span className="text-indigo-600 font-extrabold font-mono uppercase bg-indigo-50 px-2 py-0.5 rounded mr-2">
                              {evt.eventType}
                            </span>
                            <span className="text-slate-400 text-[10px]">{evt.eventId}</span>
                          </div>
                          <span className="text-[10px] text-slate-500">{evt.timestamp}</span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-100 space-y-1 text-slate-600 leading-relaxed font-sans">
                          <strong>Decoupled Payload Assertions:</strong>
                          <pre className="text-[10px] font-mono text-slate-500 mt-1.5 overflow-x-auto select-all leading-normal">
                            {JSON.stringify(evt.payload, null, 2)}
                          </pre>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: ENTERPRISE DATABASE FOUNDATION ==================== */}
        {systemTab === "database" && (
          <div className="space-y-6">
            {/* Top overview card */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 relative overflow-hidden border border-slate-800 shadow-xl">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Database className="h-48 w-48 text-indigo-400" />
              </div>
              <div className="relative z-10 space-y-4 max-w-4xl">
                <div className="flex items-center gap-2.5">
                  <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                    SaaS Enterprise Ready
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                    Multi-Tenant Isolated
                  </span>
                </div>
                <h2 className="text-xl font-black tracking-tight text-white md:text-2xl">
                  Lajo Store OS Database Foundation v2.0
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Welcome to the permanent production-grade relational database architecture. This design comprises 17 decoupled modules
                  optimized for PostgreSQL, featuring composite indexing strategies, partial indexes for soft deletes, robust foreign keys,
                  and a strict zero-hardcoded-rules design. Fully compliant with multi-tenant SaaS standards.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                  <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Schema Modules</span>
                    <span className="text-lg font-black text-indigo-400 font-mono">17 Modules</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Isolation Tier</span>
                    <span className="text-lg font-black text-indigo-400 font-mono">UUID & Tenant ID</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Primary Engine</span>
                    <span className="text-lg font-black text-indigo-400 font-mono">PostgreSQL</span>
                  </div>
                  <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Reward Fund Rules</span>
                    <span className="text-lg font-black text-emerald-400 font-mono">Frozen & Secure</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Inner Subtabs Row */}
            <div className="flex border-b border-slate-200 gap-2 pb-2 overflow-x-auto">
              <button
                onClick={() => setDbSubTab("dictionary")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  dbSubTab === "dictionary"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                Database Dictionary
              </button>
              <button
                onClick={() => setDbSubTab("ddl")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  dbSubTab === "ddl"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <FileCode className="h-4 w-4" />
                PostgreSQL Schema (DDL)
              </button>
              <button
                onClick={() => setDbSubTab("rollback")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  dbSubTab === "rollback"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                Rollback SQL Migrations
              </button>
              <button
                onClick={() => setDbSubTab("mermaid")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  dbSubTab === "mermaid"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Network className="h-4 w-4" />
                Entity Relationship UML
              </button>
              <button
                onClick={() => setDbSubTab("standards")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  dbSubTab === "standards"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                    : "bg-slate-50 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Sliders className="h-4 w-4" />
                Naming & Index Standards
              </button>
            </div>

            {/* Inner Subtab Panels */}
            {dbSubTab === "dictionary" && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-4 items-center justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search tables, columns, constraints, or purposes..."
                      value={dbSearch}
                      onChange={(e) => setDbSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full font-mono">
                    Showing {DATABASE_DICTIONARY.filter(table => {
                      const q = dbSearch.toLowerCase();
                      return (
                        table.tableName.toLowerCase().includes(q) ||
                        table.module.toLowerCase().includes(q) ||
                        table.purpose.toLowerCase().includes(q) ||
                        table.columns.some(col => col.name.toLowerCase().includes(q) || col.description.toLowerCase().includes(q))
                      );
                    }).length} of {DATABASE_DICTIONARY.length} Primary Model Mappings
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {DATABASE_DICTIONARY.filter(table => {
                    const q = dbSearch.toLowerCase();
                    return (
                      table.tableName.toLowerCase().includes(q) ||
                      table.module.toLowerCase().includes(q) ||
                      table.purpose.toLowerCase().includes(q) ||
                      table.columns.some(col => col.name.toLowerCase().includes(q) || col.description.toLowerCase().includes(q))
                    );
                  }).map((table) => (
                    <div key={table.tableName} className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 hover:shadow-xs transition-all">
                      <div className="flex items-start justify-between flex-wrap gap-2">
                        <div className="space-y-1">
                          <span className="text-[9px] font-black tracking-wider uppercase text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
                            {table.module}
                          </span>
                          <h4 className="text-base font-black text-slate-900 font-mono mt-1">
                            {table.tableName}
                          </h4>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 font-semibold">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          <span>Isolation: Tenant ID + Soft Delete Ready</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-500 leading-relaxed font-medium">
                        {table.purpose}
                      </p>

                      <div className="overflow-x-auto rounded-2xl border border-slate-100">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="bg-slate-50/80 text-[10px] text-slate-400 font-black border-b border-slate-100 uppercase">
                              <th className="p-3">Column Key Name</th>
                              <th className="p-3">Data Type</th>
                              <th className="p-3">SQL Constraints</th>
                              <th className="p-3">Functional Description</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {table.columns.map((col) => (
                              <tr key={col.name} className="hover:bg-slate-50/50">
                                <td className="p-3 font-bold text-slate-800 font-mono text-[11px]">{col.name}</td>
                                <td className="p-3 text-slate-600 font-mono text-[11px]">{col.type}</td>
                                <td className="p-3">
                                  <span className={`text-[10px] font-extrabold font-mono px-2 py-0.5 rounded ${
                                    col.constraints.includes("Primary Key")
                                      ? "bg-rose-50 text-rose-600 border border-rose-100"
                                      : col.constraints.includes("NOT NULL")
                                      ? "bg-amber-50 text-amber-700 border border-amber-100"
                                      : "bg-slate-100 text-slate-500"
                                  }`}>
                                    {col.constraints}
                                  </span>
                                </td>
                                <td className="p-3 text-slate-500 text-xs leading-normal">{col.description}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {table.indexes && table.indexes.length > 0 && (
                        <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 space-y-1.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                            Optimized Database Indices
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {table.indexes.map((idx, index) => (
                              <code key={index} className="bg-white px-2 py-1 border border-slate-200 rounded text-[10px] text-slate-700 font-mono font-bold block">
                                {idx}
                              </code>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {dbSubTab === "ddl" && (
              <div className="bg-slate-950 rounded-3xl p-6 space-y-4 border border-slate-850 shadow-xl relative">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">PostgreSQL Schema (DDL)</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Contains the full schema creation scripts for all 17 modules including constraint overrides, table spaces, and multi-tenant keys.
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopyText(ENTERPRISE_DATABASE_DDL, "DDL Schema Script")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500 text-white rounded-xl text-xs font-black hover:bg-indigo-600 transition-all shadow-sm"
                  >
                    {copiedText === "DDL Schema Script" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy SQL Script
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <pre className="bg-slate-900 p-4 rounded-2xl text-[10px] font-mono text-indigo-300 overflow-x-auto border border-slate-800 h-[600px] overflow-y-auto select-all leading-relaxed">
                    {ENTERPRISE_DATABASE_DDL}
                  </pre>
                  <div className="absolute top-2.5 right-2.5 bg-slate-950 border border-slate-800 text-indigo-400 px-2 py-0.5 rounded text-[9px] font-black uppercase font-sans pointer-events-none">
                    v2.0 DDL
                  </div>
                </div>
              </div>
            )}

            {dbSubTab === "rollback" && (
              <div className="bg-slate-950 rounded-3xl p-6 space-y-4 border border-slate-850 shadow-xl relative">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-slate-200">Safe SQL Rollback Script</h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Provides immediate, cascade-safe deletion scripts in exact reverse-dependency mapping orders. Use with caution.
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopyText(ENTERPRISE_DATABASE_ROLLBACK_SQL, "SQL Rollback Script")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500 text-white rounded-xl text-xs font-black hover:bg-rose-600 transition-all shadow-sm"
                  >
                    {copiedText === "SQL Rollback Script" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Rollback Script
                      </>
                    )}
                  </button>
                </div>

                <div className="relative">
                  <pre className="bg-slate-900 p-4 rounded-2xl text-[10px] font-mono text-rose-300 overflow-x-auto border border-slate-800 h-[450px] overflow-y-auto select-all leading-relaxed">
                    {ENTERPRISE_DATABASE_ROLLBACK_SQL}
                  </pre>
                  <div className="absolute top-2.5 right-2.5 bg-slate-950 border border-slate-800 text-rose-400 px-2 py-0.5 rounded text-[9px] font-black uppercase font-sans pointer-events-none">
                    v2.0 ROLLBACK
                  </div>
                </div>
              </div>
            )}

            {dbSubTab === "mermaid" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-3xl space-y-4 self-start">
                  <h4 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                    UML Relational Structure
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    The entities in Lajo Store OS are coupled using strict multi-tenant referential isolation constraints. Here is the Mermaid.js markup mapping:
                  </p>
                  <button
                    onClick={() => handleCopyText(ENTERPRISE_DATABASE_MERMAID, "Mermaid Code")}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-xl text-xs font-bold hover:bg-indigo-100 transition-all"
                  >
                    {copiedText === "Mermaid Code" ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Copied code!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Mermaid Diagram
                      </>
                    )}
                  </button>

                  <div className="border-t border-slate-100 pt-3 space-y-2 text-xs font-semibold text-slate-600">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                      Coupling Highlights
                    </span>
                    <div className="space-y-1.5 font-sans">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-indigo-500" />
                        <span>Tenants isolate Branches and Users.</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-indigo-500" />
                        <span>Categories classify Products & SKU Variants.</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-indigo-500" />
                        <span>Variants drive Stock and Pricing matrix.</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-indigo-500" />
                        <span>Reward budgets back Wallet Ledger balances.</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-2 bg-slate-950 rounded-3xl p-6 border border-slate-850 shadow-xl relative self-start">
                  <h4 className="text-sm font-bold text-slate-200 mb-3">Mermaid.js Diagram Context</h4>
                  <pre className="bg-slate-900 p-4 rounded-2xl text-[10px] font-mono text-indigo-300 overflow-x-auto border border-slate-800">
                    {ENTERPRISE_DATABASE_MERMAID}
                  </pre>
                </div>
              </div>
            )}

            {dbSubTab === "standards" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Sliders className="h-5 w-5 text-indigo-400" />
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                      Advanced Naming Conventions
                    </h3>
                  </div>
                  <pre className="text-[10px] font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {DATABASE_NAMING_STANDARDS}
                  </pre>
                </div>

                <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Activity className="h-5 w-5 text-emerald-400" />
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                      Database Indexing Strategy
                    </h3>
                  </div>
                  <pre className="text-[10px] font-mono text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {DATABASE_INDEX_STRATEGY}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB: WORKFLOWS & AUTOMATIONS ==================== */}
        {systemTab === "workflows" && (
          <CoreWorkflowEngine onLog={onLog} />
        )}

        {/* ==================== TAB: PLATFORM UTILITIES ==================== */}
        {systemTab === "utilities" && (
          <CoreUtilityEngines onLog={onLog} />
        )}

        {/* ==================== TAB: SYSTEM AUDIT LOGS ==================== */}
        {systemTab === "audit" && (
          <CoreAuditEngine onLog={onLog} />
        )}

        {/* ==================== TAB 1: ADMIN INTEGRATION CENTER ==================== */}
        {systemTab === "integrations" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Integration Gateway Directory</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Set API credentials, sandbox options, and manage automatic fallback priority for third-party systems.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-[11px] text-slate-600 font-medium">
                <Wifi className="h-3.5 w-3.5 text-emerald-500" />
                <span>All Core Services Routing Active</span>
              </div>
            </div>

            {/* Grid of Providers categorized */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {providers.map((p) => (
                <div key={p.id} className="border border-slate-200 rounded-xl bg-white p-4 space-y-3.5 hover:shadow-xs transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-bold tracking-wider uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                          {p.category}
                        </span>
                        <h4 className="text-sm font-bold text-slate-800 mt-1.5 flex items-center gap-1.5">
                          {p.name}
                          {p.status === "active" ? (
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          ) : (
                            <span className="h-2 w-2 rounded-full bg-slate-300" />
                          )}
                        </h4>
                      </div>

                      {/* Controls Toggle */}
                      <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold">
                        <button
                          onClick={() => toggleProviderMode(p.id)}
                          className={`px-2 py-1 rounded-md transition-all ${
                            p.mode === "Sandbox" ? "bg-white text-indigo-700 shadow-xs" : "text-slate-500"
                          }`}
                        >
                          Demo Mode
                        </button>
                        <button
                          onClick={() => toggleProviderMode(p.id)}
                          className={`px-2 py-1 rounded-md transition-all ${
                            p.mode === "Live" ? "bg-white text-emerald-700 shadow-xs" : "text-slate-500"
                          }`}
                        >
                          Live Mode
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                      Secure connection provider supporting high-concurrency event streams with automated failover retry logs.
                    </p>

                    {/* Masked Credentials Block */}
                    <div className="bg-slate-50/70 p-2.5 rounded-lg border border-slate-200/60 mt-3 text-xs space-y-1 font-mono text-slate-600 flex justify-between items-center">
                      <div className="space-y-0.5 truncate pr-2">
                        <div className="flex items-center gap-1 text-[10px] text-slate-400">
                          <Key className="h-3 w-3 text-slate-400 shrink-0" />
                          <span>Secret Keys:</span>
                        </div>
                        <div className="truncate">
                          {showKeys[p.id] ? p.apiKey : `••••••••••••${p.apiKey.slice(-4)}`}
                        </div>
                      </div>
                      <button
                        onClick={() => setShowKeys((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-200 shrink-0"
                      >
                        {showKeys[p.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-1 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleProviderStatus(p.id)}
                        className={`font-semibold px-2.5 py-1.5 rounded-lg border transition-all ${
                          p.status === "active"
                            ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                            : "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                        }`}
                      >
                        {p.status === "active" ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => setEditingProvider(p)}
                        className="font-medium text-slate-600 hover:text-slate-900 border border-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-50"
                      >
                        Configure Key
                      </button>
                    </div>

                    <button
                      onClick={() => testProviderConnection(p.id)}
                      disabled={p.testStatus === "testing"}
                      className={`font-bold flex items-center gap-1.5 transition-all px-3 py-1.5 rounded-lg ${
                        p.testStatus === "testing"
                          ? "text-indigo-400 animate-pulse cursor-not-allowed"
                          : p.testStatus === "success"
                          ? "text-emerald-700 bg-emerald-50 border border-emerald-200"
                          : p.testStatus === "error"
                          ? "text-rose-700 bg-rose-50 border border-rose-200"
                          : "text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100"
                      }`}
                    >
                      {p.testStatus === "testing" ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          Testing...
                        </>
                      ) : p.testStatus === "success" ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Passed
                        </>
                      ) : p.testStatus === "error" ? (
                        <>
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Retry
                        </>
                      ) : (
                        "Test Gateway"
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: NOTIFICATION CENTER ==================== */}
        {systemTab === "notifications" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Unified Notification Center</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure store event alerts, select messaging channels, and edit custom text messages.
                </p>
              </div>
            </div>

            {/* Notification List Panel */}
            <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <th className="p-3.5">Trigger Event</th>
                    <th className="p-3.5">Active Channels</th>
                    <th className="p-3.5">Priority</th>
                    <th className="p-3.5">Delivery Delay</th>
                    <th className="p-3.5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs text-slate-700">
                  {notificationEvents.map((evt) => (
                    <tr key={evt.id} className="hover:bg-slate-50/50 transition-all">
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{evt.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{evt.description}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            onClick={() => toggleEventChannel(evt.id, "sms")}
                            className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase border transition-all ${
                              evt.channels.sms
                                ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                                : "bg-slate-50 border-slate-100 text-slate-400"
                            }`}
                          >
                            SMS
                          </button>
                          <button
                            onClick={() => toggleEventChannel(evt.id, "whatsapp")}
                            className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase border transition-all ${
                              evt.channels.whatsapp
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : "bg-slate-50 border-slate-100 text-slate-400"
                            }`}
                          >
                            WhatsApp
                          </button>
                          <button
                            onClick={() => toggleEventChannel(evt.id, "email")}
                            className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase border transition-all ${
                              evt.channels.email
                                ? "bg-amber-50 border-amber-200 text-amber-700"
                                : "bg-slate-50 border-slate-100 text-slate-400"
                            }`}
                          >
                            Email
                          </button>
                          <button
                            onClick={() => toggleEventChannel(evt.id, "inApp")}
                            className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase border transition-all ${
                              evt.channels.inApp
                                ? "bg-cyan-50 border-cyan-200 text-cyan-700"
                                : "bg-slate-50 border-slate-100 text-slate-400"
                            }`}
                          >
                            In-App
                          </button>
                          <button
                            onClick={() => toggleEventChannel(evt.id, "push")}
                            className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase border transition-all ${
                              evt.channels.push
                                ? "bg-rose-50 border-rose-200 text-rose-700"
                                : "bg-slate-50 border-slate-100 text-slate-400"
                            }`}
                          >
                            Push
                          </button>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wide uppercase ${
                          evt.priority === "High"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : evt.priority === "Medium"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}>
                          {evt.priority}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-slate-500">
                        {evt.delay}
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => setEditingNotification(evt)}
                          className="font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-all"
                        >
                          Edit Template
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-100 flex items-start gap-2.5">
              <MessageSquare className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-xs font-semibold text-indigo-900">Custom Notification Placeholders</h5>
                <p className="text-[11px] text-indigo-700/80 leading-relaxed mt-0.5">
                  You can use dynamic codes in templates: <code>{"{customer_name}"}</code>, <code>{"{order_id}"}</code>, <code>{"{amount}"}</code>, <code>{"{otp_code}"}</code>, <code>{"{shipping_partner}"}</code>. The Notification Engine resolves these values at runtime.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: EVENT FLOW SIMULATOR ==================== */}
        {systemTab === "simulator" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Dynamic Core Event Pipeline</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visualize and inspect how a shop event propagates through our core architecture seamlessly.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Controls Column */}
              <div className="lg:col-span-1 border border-slate-200 rounded-xl p-5 bg-white space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Select Trigger Event</label>
                  <select
                    value={simulatedEventId}
                    onChange={(e) => setSimulatedEventId(e.target.value)}
                    disabled={simActive}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {notificationEvents.map((evt) => (
                      <option key={evt.id} value={evt.id}>
                        {evt.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl text-xs text-slate-500 space-y-2.5">
                  <div className="font-bold text-slate-700">Pipeline Rules:</div>
                  <ul className="list-disc list-inside space-y-1.5 pl-1 leading-relaxed">
                    <li>Apps never talk to API providers directly.</li>
                    <li>Events are captured on the core bus.</li>
                    <li>Failover routers guard against network drop.</li>
                  </ul>
                </div>

                <button
                  onClick={runEventSimulation}
                  disabled={simActive}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-350 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
                >
                  <Play className="h-4 w-4 shrink-0" />
                  {simActive ? "Simulating Pipeline..." : "Trigger Test Event"}
                </button>
              </div>

              {/* Dynamic Interactive Pipeline Column */}
              <div className="lg:col-span-2 border border-slate-200 rounded-xl p-5 bg-slate-950 text-white flex flex-col justify-between min-h-[380px]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2">
                      <Terminal className="h-4 w-4 text-slate-400" />
                      <span className="text-xs font-bold text-slate-300">Live Architecture Inspector</span>
                    </div>
                    {simActive && (
                      <span className="text-[10px] text-amber-400 animate-pulse font-mono font-bold">
                        &gt; Pipeline active
                      </span>
                    )}
                  </div>

                  {/* Flow Graph */}
                  <div className="py-4 space-y-3 font-mono text-xs text-slate-300">
                    {/* Step 1 */}
                    <div className={`flex items-center gap-3 p-2.5 rounded-lg border transition-all ${
                      simStep >= 1 ? "bg-slate-900/80 border-slate-700 text-slate-200" : "border-transparent text-slate-600"
                    }`}>
                      <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        simStep === 1 ? "bg-indigo-500 text-white animate-pulse" : simStep > 1 ? "bg-indigo-900 text-indigo-300" : "bg-slate-800 text-slate-500"
                      }`}>
                        1
                      </div>
                      <div className="flex-1">
                        <span className="font-bold">Active App Trigger</span>
                        <p className="text-[10px] text-slate-500 mt-0.5">Smart POS or Store Dispatch dispatches event.</p>
                      </div>
                      {simStep === 1 && <span className="text-[10px] text-amber-400">Processing...</span>}
                      {simStep > 1 && <Check className="h-4 w-4 text-emerald-400" />}
                    </div>

                    {/* Arrow */}
                    <div className="flex justify-center -my-2.5">
                      <ArrowRight className="h-4 w-4 text-slate-700 rotate-90" />
                    </div>

                    {/* Step 2 */}
                    <div className={`flex items-center gap-3 p-2.5 rounded-lg border transition-all ${
                      simStep >= 2 ? "bg-slate-900/80 border-slate-700 text-slate-200" : "border-transparent text-slate-600"
                    }`}>
                      <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        simStep === 2 ? "bg-indigo-500 text-white animate-pulse" : simStep > 2 ? "bg-indigo-900 text-indigo-300" : "bg-slate-800 text-slate-500"
                      }`}>
                        2
                      </div>
                      <div className="flex-1">
                        <span className="font-bold">Core Event Bus</span>
                        <p className="text-[10px] text-slate-500 mt-0.5">Intercepts event and triggers appropriate system handlers.</p>
                      </div>
                      {simStep === 2 && <span className="text-[10px] text-amber-400">Processing...</span>}
                      {simStep > 2 && <Check className="h-4 w-4 text-emerald-400" />}
                    </div>

                    {/* Arrow */}
                    <div className="flex justify-center -my-2.5">
                      <ArrowRight className="h-4 w-4 text-slate-700 rotate-90" />
                    </div>

                    {/* Step 3 */}
                    <div className={`flex items-center gap-3 p-2.5 rounded-lg border transition-all ${
                      simStep >= 3 ? "bg-slate-900/80 border-slate-700 text-slate-200" : "border-transparent text-slate-600"
                    }`}>
                      <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        simStep === 3 ? "bg-indigo-500 text-white animate-pulse" : simStep > 3 ? "bg-indigo-900 text-indigo-300" : "bg-slate-800 text-slate-500"
                      }`}>
                        3
                      </div>
                      <div className="flex-1">
                        <span className="font-bold">Notification Engine</span>
                        <p className="text-[10px] text-slate-500 mt-0.5">Loads custom message template & resolves placeholders.</p>
                      </div>
                      {simStep === 3 && <span className="text-[10px] text-amber-400">Processing...</span>}
                      {simStep > 3 && <Check className="h-4 w-4 text-emerald-400" />}
                    </div>

                    {/* Arrow */}
                    <div className="flex justify-center -my-2.5">
                      <ArrowRight className="h-4 w-4 text-slate-700 rotate-90" />
                    </div>

                    {/* Step 4 */}
                    <div className={`flex items-center gap-3 p-2.5 rounded-lg border transition-all ${
                      simStep >= 4 ? "bg-slate-900/80 border-slate-700 text-slate-200" : "border-transparent text-slate-600"
                    }`}>
                      <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        simStep === 4 ? "bg-indigo-500 text-white animate-pulse" : simStep > 4 ? "bg-indigo-900 text-indigo-300" : "bg-slate-800 text-slate-500"
                      }`}>
                        4
                      </div>
                      <div className="flex-1">
                        <span className="font-bold">Integration Engine</span>
                        <p className="text-[10px] text-slate-500 mt-0.5">Fetches API keys and routes payload to active gateway provider.</p>
                      </div>
                      {simStep === 4 && <span className="text-[10px] text-amber-400">Processing...</span>}
                      {simStep > 4 && <Check className="h-4 w-4 text-emerald-400" />}
                    </div>

                    {/* Arrow */}
                    <div className="flex justify-center -my-2.5">
                      <ArrowRight className="h-4 w-4 text-slate-700 rotate-90" />
                    </div>

                    {/* Step 5 */}
                    <div className={`flex items-center gap-3 p-2.5 rounded-lg border transition-all ${
                      simStep >= 5 ? "bg-slate-900/80 border-slate-700 text-slate-200" : "border-transparent text-slate-600"
                    }`}>
                      <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        simStep === 5 ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-500"
                      }`}>
                        5
                      </div>
                      <div className="flex-1">
                        <span className="font-bold">Configured Provider Gateway</span>
                        <p className="text-[10px] text-slate-500 mt-0.5">Twilio, Razorpay or MSG91 dispatches alert/receipt to user.</p>
                      </div>
                      {simStep === 5 && !simActive && <span className="text-[10px] text-emerald-400">Delivered</span>}
                    </div>
                  </div>
                </div>

                {/* Simulated log statements */}
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg font-mono text-[10px] space-y-1.5 max-h-[120px] overflow-y-auto mt-4 text-slate-400">
                  {simLogs.length === 0 ? (
                    <div className="text-slate-600 italic">
                      &gt; Pipeline idle. Click &quot;Trigger Test Event&quot; to inspect propagation...
                    </div>
                  ) : (
                    simLogs.map((log, index) => (
                      <div key={index} className={log.includes("❌") ? "text-rose-400" : log.includes("✅") || log.includes("🎉") ? "text-emerald-400" : "text-slate-300"}>
                        {log}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 4: CORE APP ENGINE ==================== */}
        {systemTab === "apps" && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-800">App Lifecycle & Sandbox Controls</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Check compatibility limits, manage active app packages, or apply safe live updates.
                </p>
              </div>
            </div>

            {/* List of Apps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {coreApps.map((app) => (
                <div key={app.id} className="border border-slate-200 rounded-xl bg-white p-5 space-y-4 hover:shadow-xs transition-all flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{app.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-mono text-[10px] text-slate-400">{app.version}</span>
                          <span className="h-1 w-1 bg-slate-300 rounded-full" />
                          <span className="text-[10px] text-slate-400">By {app.developer}</span>
                        </div>
                      </div>

                      {/* App Status Indicator */}
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wide uppercase ${
                        app.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}>
                        {app.status === "active" ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      {app.description}
                    </p>

                    {/* App Health */}
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <span className="font-bold text-slate-600">Health Check:</span>
                      {app.health === "Checking" ? (
                        <span className="text-amber-500 animate-pulse font-bold flex items-center gap-1">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          Verifying...
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <Check className="h-3.5 w-3.5" />
                          Healthy & Configured
                        </span>
                      )}
                    </div>

                    {/* App updates notification */}
                    {app.isUpgradable && app.updatesAvailable && (
                      <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-2.5 flex items-start gap-2 text-xs text-indigo-800">
                        <Sparkles className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                        <div>
                          <strong>Update Available</strong>
                          <p className="text-[11px] text-indigo-700/80 mt-0.5">{app.updatesAvailable}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions row */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <button
                      onClick={() => toggleAppStatus(app.id)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${
                        app.status === "active"
                          ? "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100"
                          : "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                      }`}
                    >
                      {app.status === "active" ? "Deactivate" : "Activate"}
                    </button>

                    {app.isUpgradable ? (
                      <button
                        onClick={() => handleAppUpdate(app.id)}
                        disabled={app.health === "Checking"}
                        className="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg shadow-sm transition-all flex items-center gap-1.5"
                      >
                        <RefreshCw className="h-3 w-3" />
                        1-Click Update
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400">Latest Version Installed</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ==================== EDIT PROVIDER CREDENTIALS MODAL ==================== */}
      <AnimatePresence>
        {editingProvider && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full shadow-2xl overflow-hidden"
            >
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="text-sm font-bold text-slate-900">Configure {editingProvider.name}</h3>
                <button
                  type="button"
                  onClick={() => setEditingProvider(null)}
                  className="p-1 hover:bg-slate-100 text-slate-400 rounded"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={saveProviderCredentials} className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">API Key / Client ID</label>
                  <input
                    type="text"
                    required
                    value={editingProvider.apiKey}
                    onChange={(e) => setEditingProvider({ ...editingProvider, apiKey: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Secret Token / Key</label>
                  <input
                    type="text"
                    required
                    value={editingProvider.secret}
                    onChange={(e) => setEditingProvider({ ...editingProvider, secret: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Automatic Backup Failover</label>
                  <select
                    value={editingProvider.failoverProvider || "none"}
                    onChange={(e) => setEditingProvider({ ...editingProvider, failoverProvider: e.target.value === "none" ? undefined : e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="none">No Failover</option>
                    <option value="razorpay">Razorpay</option>
                    <option value="phonepe">PhonePe</option>
                    <option value="stripe">Stripe</option>
                    <option value="twilio">Twilio</option>
                  </select>
                </div>

                <div className="flex gap-2 pt-2 justify-end text-xs">
                  <button
                    type="button"
                    onClick={() => setEditingProvider(null)}
                    className="px-3.5 py-1.5 text-slate-500 hover:bg-slate-50 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ==================== EDIT NOTIFICATION TEMPLATE MODAL ==================== */}
      <AnimatePresence>
        {editingNotification && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl border border-slate-200 max-w-md w-full shadow-2xl overflow-hidden"
            >
              <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <h3 className="text-sm font-bold text-slate-900">Configure {editingNotification.name}</h3>
                <button
                  type="button"
                  onClick={() => setEditingNotification(null)}
                  className="p-1 hover:bg-slate-100 text-slate-400 rounded"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={saveNotificationTemplate} className="p-5 space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Message Template</label>
                  <textarea
                    rows={4}
                    required
                    value={editingNotification.template}
                    onChange={(e) => setEditingNotification({ ...editingNotification, template: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Tip: Use placeholders like <code>{"{customer_name}"}</code> or <code>{"{order_id}"}</code>.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">Target Language</label>
                    <select
                      value={editingNotification.language}
                      onChange={(e) => setEditingNotification({ ...editingNotification, language: e.target.value })}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none"
                    >
                      <option value="English">English</option>
                      <option value="Hindi">Hindi (हिंदी)</option>
                      <option value="Spanish">Spanish (Español)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">Priority</label>
                    <select
                      value={editingNotification.priority}
                      onChange={(e) => setEditingNotification({ ...editingNotification, priority: e.target.value as any })}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Dispatch Delay</label>
                  <select
                    value={editingNotification.delay}
                    onChange={(e) => setEditingNotification({ ...editingNotification, delay: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none"
                  >
                    <option value="Instant">Instant (On Event Trigger)</option>
                    <option value="5 minutes">5 Minutes</option>
                    <option value="15 minutes">15 Minutes</option>
                    <option value="1 hour">1 Hour</option>
                  </select>
                </div>

                <div className="flex gap-2 pt-2 justify-end text-xs">
                  <button
                    type="button"
                    onClick={() => setEditingNotification(null)}
                    className="px-3.5 py-1.5 text-slate-500 hover:bg-slate-50 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg"
                  >
                    Save Template
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
