import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  TrendingUp,
  Activity,
  Users,
  Coins,
  ShieldAlert,
  ListChecks,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Play,
  RotateCw,
  Plus,
  Search,
  Filter,
  Check,
  Building2,
  Truck,
  HeartHandshake,
  DollarSign,
  AlertCircle,
  TrendingDown,
  Download,
  ClipboardList,
  Flame,
  ArrowUpRight,
  ArrowDownRight,
  Share2,
  BadgeAlert,
  Sparkles,
  Award
} from "lucide-react";

// --- Types & Interfaces ---
interface DailyOpsMetrics {
  ordersReceived: number;
  ordersCompleted: number;
  ordersFailed: number;
  paymentsSuccess: number;
  paymentsValue: number;
  refundsProcessed: number;
  refundsValue: number;
  deliveriesDispatched: number;
  deliveriesCompleted: number;
  settlementsCompleted: number;
  settlementsValue: number;
  walletTopups: number;
  walletValue: number;
}

interface MerchantMetric {
  id: string;
  name: string;
  status: "Active" | "New" | "Inactive";
  revenue: number;
  orders: number;
  supportRequests: number;
  kycStatus: "Verified" | "Pending" | "Action Required";
  assistanceRequired: boolean;
  assistanceReason?: string;
}

interface CustomerMetric {
  id: string;
  name: string;
  type: "New" | "Returning";
  orderCount: number;
  totalSpent: number;
  walletBalance: number;
  rewardPoints: number;
  lastActive: string;
  retentionScore: number; // 0-100
}

interface SystemParameter {
  id: string;
  name: string;
  value: number; // percentage or time
  target: number;
  unit: string;
  status: "Compliant" | "At Risk" | "Breached";
  category: "Payment" | "Delivery" | "Settlement" | "API" | "Database" | "Cache" | "Queue";
}

interface FeedbackItem {
  id: string;
  source: "Customer" | "Merchant" | "Seller" | "Delivery Partner";
  author: string;
  category: "Bug" | "Performance" | "Usability" | "Feature Request" | "Complaint" | "Appreciation";
  content: string;
  rating: number; // 1-5
  timestamp: string;
  resolved: boolean;
}

interface WeeklyReport {
  weekNumber: number;
  dateGenerated: string;
  opsSummary: {
    totalOrders: number;
    completionRate: number;
    paymentSuccess: number;
    grossSales: number;
    platformComm: number;
  };
  merchantSummary: {
    activeCount: number;
    assistanceResolved: number;
  };
  customerSummary: {
    retentionRate: number;
    avgOrderValue: number;
  };
  systemSummary: {
    avgHealthScore: number;
    alertCount: number;
  };
  launchStatus: "Continue Pilot" | "Ready for Public Launch" | "Hold Launch";
  approvalSignature: string;
}

export default function LivePilotOperations() {
  // --- Selected Sub-Module ---
  const [activeSubModule, setActiveSubModule] = useState<
    "daily-ops" | "merchant-success" | "customer-success" | "ops-monitoring" | "financials" | "feedback" | "executive" | "launch-readiness" | "weekly-reports"
  >("daily-ops");

  // --- Current Simulated Date and Week ---
  const [simulatedWeek, setSimulatedWeek] = useState<number>(() => {
    return Number(localStorage.getItem("lajo_p18_week") || "1");
  });
  const [currentSimDate, setCurrentSimDate] = useState<string>(() => {
    return localStorage.getItem("lajo_p18_date") || "2026-07-18";
  });

  // --- Daily Operations Center Metrics ---
  const [dailyMetrics, setDailyMetrics] = useState<DailyOpsMetrics>(() => {
    const saved = localStorage.getItem("lajo_p18_daily_metrics");
    return saved ? JSON.parse(saved) : {
      ordersReceived: 148,
      ordersCompleted: 142,
      ordersFailed: 6,
      paymentsSuccess: 142,
      paymentsValue: 324500,
      refundsProcessed: 4,
      refundsValue: 9800,
      deliveriesDispatched: 145,
      deliveriesCompleted: 138,
      settlementsCompleted: 122,
      settlementsValue: 286000,
      walletTopups: 41,
      walletValue: 48500
    };
  });

  // --- Merchant Success Data ---
  const [merchants, setMerchants] = useState<MerchantMetric[]>(() => {
    const saved = localStorage.getItem("lajo_p18_merchants");
    const parsed: MerchantMetric[] = saved ? JSON.parse(saved) : [
      { id: "M-101", name: "Lajo Fresh & Grocery", status: "Active", revenue: 142500, orders: 68, supportRequests: 0, kycStatus: "Verified", assistanceRequired: false },
      { id: "M-102", name: "Apex Electronics Hub", status: "Active", revenue: 125000, orders: 42, supportRequests: 1, kycStatus: "Verified", assistanceRequired: false },
      { id: "M-103", name: "Nouveau Apparels & Threads", status: "New", revenue: 38200, orders: 15, supportRequests: 4, kycStatus: "Action Required", assistanceRequired: true, assistanceReason: "UPI signature mismatch during settlement registration" },
      { id: "M-104", name: "Organic Spice Route", status: "Active", revenue: 18800, orders: 17, supportRequests: 2, kycStatus: "Verified", assistanceRequired: false },
      { id: "M-105", name: "Vardhaman Textiles", status: "Inactive", revenue: 0, orders: 0, supportRequests: 3, kycStatus: "Pending", assistanceRequired: true, assistanceReason: "Bank account micro-deposit verification pending support response" },
      { id: "M-106", name: "Royal Sweet Delights", status: "Active", revenue: 19800, orders: 22, supportRequests: 1, kycStatus: "Verified", assistanceRequired: false }
    ];
    const seen = new Set<string>();
    return parsed.filter((m) => {
      if (!m || !m.id) return false;
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });
  });

  // --- Customer Success Data ---
  const [customers, setCustomers] = useState<CustomerMetric[]>(() => {
    const saved = localStorage.getItem("lajo_p18_customers");
    const parsed: CustomerMetric[] = saved ? JSON.parse(saved) : [
      { id: "C-201", name: "Anjali Gupta", type: "Returning", orderCount: 14, totalSpent: 28400, walletBalance: 4200, rewardPoints: 850, lastActive: "2026-07-18", retentionScore: 98 },
      { id: "C-202", name: "Rajat Kapoor", type: "Returning", orderCount: 6, totalSpent: 12500, walletBalance: 350, rewardPoints: 240, lastActive: "2026-07-17", retentionScore: 85 },
      { id: "C-203", name: "Meera Sen", type: "Returning", orderCount: 22, totalSpent: 56300, walletBalance: 8900, rewardPoints: 1680, lastActive: "2026-07-18", retentionScore: 100 },
      { id: "C-204", name: "Suresh Provision Store Owner", type: "Returning", orderCount: 11, totalSpent: 31200, walletBalance: 1400, rewardPoints: 620, lastActive: "2026-07-18", retentionScore: 92 },
      { id: "C-205", name: "Devendra Patil", type: "New", orderCount: 1, totalSpent: 3500, walletBalance: 1200, rewardPoints: 70, lastActive: "2026-07-18", retentionScore: 70 },
      { id: "C-206", name: "Priya Nair", type: "New", orderCount: 2, totalSpent: 5400, walletBalance: 0, rewardPoints: 100, lastActive: "2026-07-16", retentionScore: 75 }
    ];
    const seen = new Set<string>();
    return parsed.filter((c) => {
      if (!c || !c.id) return false;
      if (seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    });
  });

  // --- System Parameters Monitoring (Threshold State) ---
  const [systemParams, setSystemParams] = useState<SystemParameter[]>(() => {
    const saved = localStorage.getItem("lajo_p18_system_params");
    const parsed: SystemParameter[] = saved ? JSON.parse(saved) : [
      { id: "SYS-01", name: "Payment Success Rate", value: 98.65, target: 98.0, unit: "%", status: "Compliant", category: "Payment" },
      { id: "SYS-02", name: "Delivery Success Rate (SLA)", value: 96.55, target: 95.0, unit: "%", status: "Compliant", category: "Delivery" },
      { id: "SYS-03", name: "Average Settlement Time", value: 42, target: 60, unit: "min", status: "Compliant", category: "Settlement" },
      { id: "SYS-04", name: "API Availability", value: 99.98, target: 99.9, unit: "%", status: "Compliant", category: "API" },
      { id: "SYS-05", name: "Database Health (IOPS limits)", value: 24, target: 80, unit: "% CPU", status: "Compliant", category: "Database" },
      { id: "SYS-06", name: "Cache Performance (Varnish Hit Rate)", value: 94.2, target: 90.0, unit: "%", status: "Compliant", category: "Cache" },
      { id: "SYS-07", name: "Queue Processing (Active Outbox)", value: 12, target: 50, unit: "jobs", status: "Compliant", category: "Queue" }
    ];
    const seen = new Set<string>();
    return parsed.filter((p) => {
      if (!p || !p.id) return false;
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
  });

  // --- Feedback Analysis Register ---
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>(() => {
    const saved = localStorage.getItem("lajo_p18_feedbacks");
    const parsed: FeedbackItem[] = saved ? JSON.parse(saved) : [
      { id: "FB-501", source: "Customer", author: "Anjali Gupta", category: "Appreciation", content: "The instant wallet refund feature worked flawlessly within 2 seconds. Highly secure!", rating: 5, timestamp: "2026-07-18 10:24", resolved: true },
      { id: "FB-502", source: "Merchant", author: "Nouveau Apparels & Threads", category: "Bug", content: "UPI dynamic signature callback occasionally times out during high latency windows.", rating: 2, timestamp: "2026-07-18 11:15", resolved: false },
      { id: "FB-503", source: "Seller", author: "Suresh Provision Store", category: "Performance", content: "Stock ledger increments synchronize in near-realtime. Very smooth indexing.", rating: 5, timestamp: "2026-07-17 16:40", resolved: true },
      { id: "FB-504", source: "Delivery Partner", author: "Rohan Das", category: "Usability", content: "Mapping navigation to specific coordinates is highly precise, but order dispatch page takes 4 seconds to load.", rating: 3, timestamp: "2026-07-18 09:30", resolved: false },
      { id: "FB-505", source: "Customer", author: "Rajat Kapoor", category: "Complaint", content: "Delivery driver arrived 10 minutes past the 4-hour SLA window due to monsoon road closure.", rating: 3, timestamp: "2026-07-18 12:10", resolved: false }
    ];
    const seen = new Set<string>();
    return parsed.filter((f) => {
      if (!f || !f.id) return false;
      if (seen.has(f.id)) return false;
      seen.add(f.id);
      return true;
    });
  });

  // --- Launch Readiness Checklist ---
  const [readinessChecklist, setReadinessChecklist] = useState<{ [key: string]: boolean }>({
    zeroCriticalBugs: true,
    stableOperations: true,
    paymentReliability: true,
    deliveryReliability: true,
    merchantReadiness: true,
    supportReadiness: true
  });

  // --- Archived Weekly Reports ---
  const [weeklyReports, setWeeklyReports] = useState<WeeklyReport[]>(() => {
    const saved = localStorage.getItem("lajo_p18_weekly_reports");
    const parsed: WeeklyReport[] = saved ? JSON.parse(saved) : [];
    const seen = new Set<number>();
    return parsed.filter((r) => {
      if (!r || r.weekNumber === undefined) return false;
      if (seen.has(r.weekNumber)) return false;
      seen.add(r.weekNumber);
      return true;
    });
  });

  // --- Dynamic Form / Tool States ---
  const [showAddFeedbackModal, setShowAddFeedbackModal] = useState(false);
  const [newFeedback, setNewFeedback] = useState({
    source: "Customer" as any,
    author: "",
    category: "Bug" as any,
    content: "",
    rating: 5
  });

  const [opsAlerts, setOpsAlerts] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // --- SRE Simulator States ---
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationLogs, setOptimizationLogs] = useState<string[]>([]);
  const [optimizationProgress, setOptimizationProgress] = useState(0);

  // --- Synced Local Storage Writing ---
  useEffect(() => {
    localStorage.setItem("lajo_p18_week", String(simulatedWeek));
    localStorage.setItem("lajo_p18_date", currentSimDate);
    localStorage.setItem("lajo_p18_daily_metrics", JSON.stringify(dailyMetrics));
    localStorage.setItem("lajo_p18_merchants", JSON.stringify(merchants));
    localStorage.setItem("lajo_p18_customers", JSON.stringify(customers));
    localStorage.setItem("lajo_p18_system_params", JSON.stringify(systemParams));
    localStorage.setItem("lajo_p18_feedbacks", JSON.stringify(feedbacks));
    localStorage.setItem("lajo_p18_weekly_reports", JSON.stringify(weeklyReports));
  }, [simulatedWeek, currentSimDate, dailyMetrics, merchants, customers, systemParams, feedbacks, weeklyReports]);

  // --- Continuous Operational Monitoring: Trigger Alerts ---
  useEffect(() => {
    const alerts: string[] = [];
    systemParams.forEach(p => {
      if (p.category === "Payment" && p.value < p.target) {
        alerts.push(`ALERT: ${p.name} drops to ${p.value}% (Target: >${p.target}%)`);
      }
      if (p.category === "Delivery" && p.value < p.target) {
        alerts.push(`ALERT: ${p.name} drops to ${p.value}% (Target: >${p.target}%)`);
      }
      if (p.category === "Settlement" && p.value > p.target) {
        alerts.push(`ALERT: ${p.name} took ${p.value} mins (Target: <${p.target} min)`);
      }
      if (p.category === "API" && p.value < p.target) {
        alerts.push(`CRITICAL: ${p.name} degraded to ${p.value}% (Target: >${p.target}%)`);
      }
      if (p.category === "Database" && p.value > p.target) {
        alerts.push(`ALERT: ${p.name} usage spikes to ${p.value}% CPU (Target: <${p.target}%)`);
      }
      if (p.category === "Cache" && p.value < p.target) {
        alerts.push(`ALERT: ${p.name} drops to ${p.value}% (Target: >${p.target}%)`);
      }
      if (p.category === "Queue" && p.value > p.target) {
        alerts.push(`WARNING: ${p.name} has ${p.value} backed up outbox jobs (Target: <${p.target})`);
      }
    });

    setOpsAlerts(alerts);
  }, [systemParams]);

  // --- Dynamic Calculation: Operational Health Score ---
  const calculateHealthScore = () => {
    // Weighted combination of multiple system + business parameters
    const paymentSuccessWeight = systemParams.find(p => p.id === "SYS-01")?.value || 98;
    const deliverySlaWeight = systemParams.find(p => p.id === "SYS-02")?.value || 96;
    const apiAvailWeight = systemParams.find(p => p.id === "SYS-04")?.value || 99.9;
    const dbCpu = systemParams.find(p => p.id === "SYS-05")?.value || 24;
    const cacheHit = systemParams.find(p => p.id === "SYS-06")?.value || 94;

    // Convert values out of 100
    const apiHealth = apiAvailWeight;
    const dbHealth = Math.max(0, 100 - dbCpu);
    const feedbackRatings = feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length;
    const satisfactionScore = (feedbackRatings / 5) * 100;

    const rawScore = (paymentSuccessWeight * 0.25) +
                     (deliverySlaWeight * 0.2) +
                     (apiHealth * 0.2) +
                     (dbHealth * 0.1) +
                     (cacheHit * 0.1) +
                     (satisfactionScore * 0.15);

    return Math.min(100, Math.round(rawScore));
  };

  const healthScore = calculateHealthScore();

  const getHealthStatusTag = (score: number): "Excellent" | "Good" | "Average" | "Needs Attention" => {
    if (score >= 92) return "Excellent";
    if (score >= 82) return "Good";
    if (score >= 72) return "Average";
    return "Needs Attention";
  };

  const healthTag = getHealthStatusTag(healthScore);

  // --- Dynamic Calculation: Public Launch Recommendation ---
  const getLaunchRecommendation = () => {
    const verifiedCheckboxesCount = Object.values(readinessChecklist).filter(Boolean).length;
    if (healthScore >= 90 && verifiedCheckboxesCount === 6) {
      return "Ready for Public Launch";
    } else if (healthScore < 70 || verifiedCheckboxesCount <= 3) {
      return "Hold Launch";
    } else {
      return "Continue Pilot";
    }
  };

  const launchRecommendation = getLaunchRecommendation();

  // --- Simulation Triggers (Operate Platform) ---
  const handleSimulateOrderReceived = () => {
    setDailyMetrics(prev => ({
      ...prev,
      ordersReceived: prev.ordersReceived + 1,
      paymentsValue: prev.paymentsValue + 2450,
      paymentsSuccess: prev.paymentsSuccess + 1
    }));
    triggerSuccess("Simulated incoming order of ₹2,450. Payment processed successfully.");
  };

  const handleSimulateOrderCompleted = () => {
    if (dailyMetrics.ordersReceived <= dailyMetrics.ordersCompleted) {
      triggerSuccess("All received orders are already completed.");
      return;
    }
    setDailyMetrics(prev => ({
      ...prev,
      ordersCompleted: prev.ordersCompleted + 1,
      deliveriesCompleted: prev.deliveriesCompleted + 1,
      settlementsCompleted: prev.settlementsCompleted + 1,
      settlementsValue: prev.settlementsValue + 2100
    }));
    triggerSuccess("Simulated order completion, delivery fulfillment, and merchant settlement credit of ₹2,100.");
  };

  const handleSimulatePaymentFailure = () => {
    setDailyMetrics(prev => ({
      ...prev,
      ordersReceived: prev.ordersReceived + 1,
      ordersFailed: prev.ordersFailed + 1
    }));
    // Drop system parameters momentarily to trigger high-contrast alarm
    setSystemParams(prev => prev.map(p => {
      if (p.id === "SYS-01") {
        const nextVal = Number((p.value - 0.75).toFixed(2));
        return { ...p, value: nextVal, status: nextVal < p.target ? "Breached" : "Compliant" };
      }
      return p;
    }));
    triggerSuccess("Simulated failed UPI transaction. Live system telemetry registered dropping Payment Success Rate.");
  };

  const handleTriggerLatencySpike = () => {
    setSystemParams(prev => prev.map(p => {
      if (p.id === "SYS-04") {
        return { ...p, value: 99.85, status: "Breached" };
      }
      if (p.id === "SYS-05") {
        return { ...p, value: 87, status: "Breached" }; // high CPU
      }
      return p;
    }));
    triggerSuccess("Simulated database IOPS lock and latency spike. High-contrast alerts raised.");
  };

  const handleOptimizeSystem = () => {
    if (isOptimizing) return;
    setIsOptimizing(true);
    setOptimizationProgress(5);
    setOptimizationLogs(["[INFO] Initializing Live SRE Autopilot & Optimization Suite..."]);

    const steps = [
      { progress: 20, log: "[INFO] Gaining secure exclusive write lock on transactional DB tables..." },
      { progress: 40, log: "[INFO] Executing 'VACUUM ANALYZE' on multi-tenant ledger accounts..." },
      { progress: 60, log: "[INFO] Re-indexing and defragmenting database outbox keys..." },
      { progress: 85, log: "[INFO] Purging stale Redis cache blocks and refreshing cache layers..." },
      { progress: 95, log: "[INFO] Recalculating telemetry sensors and running post-flight integrity audits..." },
      { progress: 100, log: "[SUCCESS] System sweep complete. 0 alerts active. Telemetry fully optimized!" }
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        setOptimizationProgress(step.progress);
        setOptimizationLogs(prev => [...prev, step.log]);

        if (step.progress === 100) {
          setTimeout(() => {
            setSystemParams(prev => prev.map(p => {
              if (p.id === "SYS-01") return { ...p, value: 99.12, status: "Compliant" };
              if (p.id === "SYS-02") return { ...p, value: 97.80, status: "Compliant" };
              if (p.id === "SYS-03") return { ...p, value: 35, status: "Compliant" };
              if (p.id === "SYS-04") return { ...p, value: 99.99, status: "Compliant" };
              if (p.id === "SYS-05") return { ...p, value: 18, status: "Compliant" };
              if (p.id === "SYS-06") return { ...p, value: 96.4, status: "Compliant" };
              if (p.id === "SYS-07") return { ...p, value: 4, status: "Compliant" };
              return p;
            }));
            setIsOptimizing(false);
            setOptimizationLogs([]);
            triggerSuccess("Executed background cache purge, vacuum tables, and indexed outbox locks. Telemetry optimized.");
          }, 800);
        }
      }, (index + 1) * 450);
    });
  };

  const handleMerchantSettleAction = (id: string) => {
    setMerchants(prev => prev.map(m => {
      if (m.id === id) {
        return { ...m, assistanceRequired: false, kycStatus: "Verified" };
      }
      return m;
    }));
    triggerSuccess(`Dispatched compliance assistance for merchant ${id}. KYC and UPI dynamic signature verified.`);
  };

  const handleAwardRewardPoints = (id: string) => {
    setCustomers(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, rewardPoints: c.rewardPoints + 200, retentionScore: Math.min(100, c.retentionScore + 10) };
      }
      return c;
    }));
    triggerSuccess(`Successfully awarded +200 reward points. Customer engagement score strengthened.`);
  };

  const handleResolveFeedback = (id: string) => {
    setFeedbacks(prev => prev.map(f => {
      if (f.id === id) {
        return { ...f, resolved: true };
      }
      return f;
    }));
    triggerSuccess(`Feedback item ${id} resolved and categorized.`);
  };

  const handleCreateFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFeedback.author || !newFeedback.content) return;
    const item: FeedbackItem = {
      id: `FB-${Math.floor(500 + Math.random() * 500)}`,
      source: newFeedback.source,
      author: newFeedback.author,
      category: newFeedback.category,
      content: newFeedback.content,
      rating: newFeedback.rating,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      resolved: false
    };

    setFeedbacks([item, ...feedbacks]);
    setShowAddFeedbackModal(false);
    setNewFeedback({ source: "Customer", author: "", category: "Bug", content: "", rating: 5 });
    triggerSuccess("Success: Feedback recorded and registered inside category buckets.");
  };

  // --- AUTOMATIC WEEKLY REPORT ARCHIVER ---
  const handleSimulateWeekCompletion = () => {
    const nextWeek = simulatedWeek + 1;
    const reportDate = new Date().toISOString().split('T')[0];

    const newReport: WeeklyReport = {
      weekNumber: simulatedWeek,
      dateGenerated: reportDate,
      opsSummary: {
        totalOrders: dailyMetrics.ordersReceived,
        completionRate: Math.round((dailyMetrics.ordersCompleted / dailyMetrics.ordersReceived) * 100) || 95,
        paymentSuccess: Math.round((dailyMetrics.paymentsSuccess / dailyMetrics.ordersReceived) * 100) || 98,
        grossSales: dailyMetrics.paymentsValue,
        platformComm: Math.round(dailyMetrics.paymentsValue * 0.02)
      },
      merchantSummary: {
        activeCount: merchants.filter(m => m.status === "Active").length,
        assistanceResolved: merchants.filter(m => !m.assistanceRequired).length
      },
      customerSummary: {
        retentionRate: Math.round(customers.reduce((acc, c) => acc + c.retentionScore, 0) / customers.length),
        avgOrderValue: Math.round(dailyMetrics.paymentsValue / dailyMetrics.ordersReceived) || 1200
      },
      systemSummary: {
        avgHealthScore: healthScore,
        alertCount: opsAlerts.length
      },
      launchStatus: launchRecommendation,
      approvalSignature: "Authorized by digital governance proxy: indianusmangani@gmail.com"
    };

    setWeeklyReports([newReport, ...weeklyReports]);
    setSimulatedWeek(nextWeek);

    // Update simulated calendar date slightly forward
    const currentMs = new Date(currentSimDate).getTime();
    const nextDateStr = new Date(currentMs + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    setCurrentSimDate(nextDateStr);

    // Soft reset daily metrics for the next week's simulation run
    setDailyMetrics({
      ordersReceived: 0,
      ordersCompleted: 0,
      ordersFailed: 0,
      paymentsSuccess: 0,
      paymentsValue: 0,
      refundsProcessed: 0,
      refundsValue: 0,
      deliveriesDispatched: 0,
      deliveriesCompleted: 0,
      settlementsCompleted: 0,
      settlementsValue: 0,
      walletTopups: 0,
      walletValue: 0
    });

    triggerSuccess(`Archived Week ${simulatedWeek} operational logs. Initiating Week ${nextWeek} pilot simulation.`);
  };

  const triggerSuccess = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // --- Dynamic Operations Summary Export ---
  const [showSummaryExport, setShowSummaryExport] = useState(false);
  const getDailySummaryText = () => {
    return `=====================================================
LAJO COMMERCE OS - DAILY OPERATIONS SUMMARY
Simulated Date: ${currentSimDate} | Current Week: ${simulatedWeek}
Operator Code: indianusmangani@gmail.com
=====================================================
1. KPI Telemetry Summary
-----------------------------------------------------
- Orders Received: ${dailyMetrics.ordersReceived}
- Orders Completed: ${dailyMetrics.ordersCompleted}
- Orders Failed: ${dailyMetrics.ordersFailed}
- Completion Rate: ${((dailyMetrics.ordersCompleted / dailyMetrics.ordersReceived) * 100 || 100).toFixed(1)}%

2. Financial Settlements Ledger
-----------------------------------------------------
- Gross Sales Cashflow: ₹${dailyMetrics.paymentsValue.toLocaleString("en-IN")}
- Payments Success Count: ${dailyMetrics.paymentsSuccess}
- Refunds Processed: ${dailyMetrics.refundsProcessed} (Value: ₹${dailyMetrics.refundsValue.toLocaleString("en-IN")})
- Wallet Dynamic Top-ups: ${dailyMetrics.walletTopups} (Value: ₹${dailyMetrics.walletValue.toLocaleString("en-IN")})
- Settlements Paid: ${dailyMetrics.settlementsCompleted} (Value: ₹${dailyMetrics.settlementsValue.toLocaleString("en-IN")})

3. System Monitoring Outbox
-----------------------------------------------------
- Operational Health Score: ${healthScore}/100 [Rating: ${healthTag}]
- Active System Alarms: ${opsAlerts.length}
- API Availability: ${systemParams.find(p => p.id === "SYS-04")?.value}%
- Cache Performance: ${systemParams.find(p => p.id === "SYS-06")?.value}%

4. Pre-flight Launch Integrity
-----------------------------------------------------
- Recommendation: ${launchRecommendation}
- Verified checklist parameters: ${Object.values(readinessChecklist).filter(Boolean).length}/6
=====================================================`;
  };

  const handleCopySummaryToClipboard = () => {
    navigator.clipboard.writeText(getDailySummaryText());
    triggerSuccess("Daily operations summary copied to secure clipboard.");
  };

  return (
    <div className="space-y-6" id="live-pilot-root">
      
      {/* SRE Auto-Correction Terminal Overlay */}
      {isOptimizing && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-zoomIn flex flex-col h-96">
            <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" />
                <span className="text-xs font-black font-mono text-slate-300">LAJO SRE CONTROL PANEL - OPTIMIZER ACTIVE</span>
              </div>
              <span className="text-[10px] font-mono text-indigo-400 font-bold">{optimizationProgress}%</span>
            </div>

            <div className="flex-1 p-5 font-mono text-[11px] text-slate-300 space-y-2 overflow-y-auto bg-slate-950/90 leading-relaxed scrollbar-thin scrollbar-thumb-slate-800">
              {optimizationLogs.map((log, i) => (
                <div key={i} className={log.startsWith("[SUCCESS]") ? "text-emerald-400 font-bold" : log.startsWith("[ERROR]") ? "text-rose-400 font-bold" : "text-slate-300"}>
                  {log}
                </div>
              ))}
              <div className="h-4" />
            </div>

            <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-3">
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${optimizationProgress}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-500">
                <span>Thread pool locked for optimization integrity</span>
                <span className="animate-pulse text-indigo-400 font-black">PROCESSING...</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Toast Success Banner */}
      {successMessage && (
        <div className="fixed bottom-6 right-6 z-50 max-w-md bg-slate-900 border border-slate-800 text-slate-100 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-slideIn">
          <Sparkles className="h-4.5 w-4.5 text-amber-400 shrink-0" />
          <span className="text-xs font-medium font-mono">{successMessage}</span>
        </div>
      )}

      {/* --- HEADER BLOCK --- */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-rose-50 text-rose-600 rounded-xl">
              <Activity className="h-5 w-5 animate-pulse" />
            </span>
            <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              Lajo Store OS <span className="text-xs px-2 py-0.5 bg-rose-100 text-rose-800 rounded-full font-mono">Live Pilot Control Center</span>
            </h1>
          </div>
          <p className="text-xs text-slate-500 max-w-2xl">
            Continuous operational auditing of pilot deployments. Perform safe client simulations, oversee merchant & customer health indices, maintain platform stability, and compile auto-generated compliance sheets.
          </p>
        </div>

        {/* Global Time & Date Simulation Vault */}
        <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl flex items-center gap-4 font-mono text-xs">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">Pilot Timeline</span>
            <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-indigo-500" />
              Week {simulatedWeek} / {currentSimDate}
            </span>
          </div>
          <button
            onClick={handleSimulateWeekCompletion}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black rounded-lg transition-all flex items-center gap-1 cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5" /> Simulate Week Wrap
          </button>
        </div>
      </div>

      {/* --- LIVE ALERTS MONITORING BANNER (Raise high-contrast alerts if thresholds exceeded) --- */}
      {opsAlerts.length > 0 && (
        <div className="bg-rose-50 border border-rose-150 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-start gap-3">
            <span className="p-2 bg-rose-100 text-rose-700 rounded-xl shrink-0">
              <BadgeAlert className="h-5 w-5 animate-bounce" />
            </span>
            <div className="space-y-1">
              <h4 className="text-xs font-black text-rose-950 uppercase tracking-wider">
                Telemetry Breached: Live Operational Alarms Active ({opsAlerts.length})
              </h4>
              <ul className="text-[11px] text-rose-800 space-y-1 list-disc pl-4 font-mono">
                {opsAlerts.map((alert, idx) => (
                  <li key={idx} className="font-bold">{alert}</li>
                ))}
              </ul>
            </div>
          </div>
          <button
            onClick={handleOptimizeSystem}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Flame className="h-3.5 w-3.5" /> Automate Optimizer Run
          </button>
        </div>
      )}

      {/* --- EXECUTIVE DASHBOARD & OPERATIONAL HEALTH SCORE SECTION --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Metric Card 1: Operational Health Score Gauges */}
        <div className="bg-slate-950 text-white p-5 rounded-2xl shadow-sm space-y-3 flex flex-col justify-between border border-slate-900">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Operational Health</span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-wider ${
              healthTag === "Excellent" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
              healthTag === "Good" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
              healthTag === "Average" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
              "bg-rose-500/10 text-rose-400 border border-rose-500/20"
            }`}>
              {healthTag}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-4xl font-black tracking-tight font-mono text-amber-400">
              {healthScore}
              <span className="text-sm text-slate-400 font-medium">/100</span>
            </span>
            <div className="flex-1 space-y-1">
              <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    healthScore >= 90 ? "bg-emerald-500" :
                    healthScore >= 80 ? "bg-indigo-500" :
                    healthScore >= 70 ? "bg-amber-500" : "bg-rose-500"
                  }`}
                  style={{ width: `${healthScore}%` }}
                />
              </div>
              <span className="text-[9px] text-slate-400 block font-mono">Weighted aggregate telemetry</span>
            </div>
          </div>

          <p className="text-[10px] text-slate-300 leading-relaxed italic">
            Calculated dynamically against payments success, courier dispatch SLA, support response, and customer friction feedback.
          </p>
        </div>

        {/* Metric Card 2: Executive Revenue Velocity */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-3 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Revenue Velocity</span>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
              <ArrowUpRight className="h-3 w-3" /> +14.2%
            </span>
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 block font-mono">₹{dailyMetrics.paymentsValue.toLocaleString("en-IN")}</span>
            <span className="text-[10px] text-slate-400 block font-mono">Platform Revenue Commission: ₹{Math.round(dailyMetrics.paymentsValue * 0.02).toLocaleString("en-IN")} (2.0%)</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <TrendingUp className="h-3.5 w-3.5 text-indigo-500" />
            <span>Weekly gross trend stable</span>
          </div>
        </div>

        {/* Metric Card 3: Merchant Growth Index */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-3 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Merchant Count Index</span>
            <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
              Active Pilot Mode
            </span>
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 block font-mono">{merchants.length} Registered</span>
            <span className="text-[10px] text-slate-400 block font-mono">{merchants.filter(m => m.status === "Active").length} active, {merchants.filter(m => m.assistanceRequired).length} need compliance help</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <Building2 className="h-3.5 w-3.5 text-rose-500" />
            <span className="font-semibold text-rose-600 font-mono">100% KYC integration checks active</span>
          </div>
        </div>

        {/* Metric Card 4: Launch Recommendation */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-3 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest font-mono">Launch Recommendation</span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-wider ${
              launchRecommendation === "Ready for Public Launch" ? "bg-emerald-100 text-emerald-800" :
              launchRecommendation === "Continue Pilot" ? "bg-amber-100 text-amber-800" :
              "bg-rose-100 text-rose-800"
            }`}>
              {launchRecommendation}
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500 font-medium">Checklist Passed:</span>
              <span className="font-bold text-slate-900">{Object.values(readinessChecklist).filter(Boolean).length} / 6</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600"
                style={{ width: `${(Object.values(readinessChecklist).filter(Boolean).length / 6) * 100}%` }}
              />
            </div>
          </div>
          <button
            onClick={() => setActiveSubModule("launch-readiness")}
            className="w-full text-center text-[11px] font-black text-indigo-600 hover:text-indigo-800 bg-indigo-50 py-1.5 rounded-lg transition-all cursor-pointer"
          >
            View Pre-Flight Audits &rarr;
          </button>
        </div>

      </div>

      {/* --- SECTOR SUB-MENU NAVIGATION --- */}
      <div className="flex flex-wrap border-b border-slate-200 bg-white p-1 rounded-2xl shadow-xs">
        {[
          { id: "daily-ops", label: "Daily Operations Center", icon: ClipboardList },
          { id: "merchant-success", label: "Merchant Success Dashboard", icon: Building2 },
          { id: "customer-success", label: "Customer Success Dashboard", icon: Users },
          { id: "ops-monitoring", label: "Operations Monitoring (Telemetry)", icon: Activity },
          { id: "financials", label: "Financial Monitoring Dashboard", icon: Coins },
          { id: "feedback", label: "Customer Feedback Analysis", icon: HeartHandshake },
          { id: "executive", label: "Executive KPIs & Trend Vectors", icon: TrendingUp },
          { id: "launch-readiness", label: "Public Launch Readiness", icon: ListChecks },
          { id: "weekly-reports", label: "Automatic Weekly Report Archives", icon: FileText }
        ].map((sub) => {
          const SubIcon = sub.icon;
          return (
            <button
              key={sub.id}
              onClick={() => {
                setActiveSubModule(sub.id as any);
                setShowSummaryExport(false);
              }}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold transition-all rounded-xl cursor-pointer ${
                activeSubModule === sub.id
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <SubIcon className="h-4 w-4" />
              {sub.label}
            </button>
          );
        })}
      </div>

      {/* --- ACTIVE SUB-MODULE CONTENT --- */}
      <div className="space-y-6">

        {/* 1. DAILY OPERATIONS CENTER */}
        {activeSubModule === "daily-ops" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Daily Operations Control Ledger</h3>
                  <p className="text-xs text-slate-500">Log incoming customer order volumes, process instant settlements, dispatch simulated transactions, and track operational velocity indices.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowSummaryExport(!showSummaryExport)}
                    className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" /> Generate Daily Ops Summary
                  </button>
                  <button
                    onClick={handleSimulateOrderReceived}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Simulate Incoming Order
                  </button>
                </div>
              </div>

              {/* Show Summary Export Box */}
              {showSummaryExport && (
                <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl font-mono text-xs space-y-3 border border-slate-800 animate-fadeIn">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-amber-400 font-bold uppercase tracking-wider">Dynamic Summary Console Output</span>
                    <div className="flex gap-2">
                      <button
                        onClick={handleCopySummaryToClipboard}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 rounded-lg transition-all"
                      >
                        Copy to Clipboard
                      </button>
                      <button
                        onClick={() => setShowSummaryExport(false)}
                        className="text-slate-400 hover:text-slate-200 text-xs font-sans"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                  <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed text-slate-300">
                    {getDailySummaryText()}
                  </pre>
                </div>
              )}

              {/* Simulation Quick Triggers Box */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Standard Flow Simulations</span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSimulateOrderReceived}
                      className="flex-1 py-2 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5 text-indigo-600" /> Order Received
                    </button>
                    <button
                      onClick={handleSimulateOrderCompleted}
                      className="flex-1 py-2 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> Order Completed
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Friction & Alert Tests</span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleSimulatePaymentFailure}
                      className="flex-1 py-2 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 text-rose-600 cursor-pointer"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" /> Payment Fail Test
                    </button>
                    <button
                      onClick={handleTriggerLatencySpike}
                      className="flex-1 py-2 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 text-amber-600 cursor-pointer"
                    >
                      <BadgeAlert className="h-3.5 w-3.5" /> Delay Spike Test
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Operational Corrections</span>
                  <button
                    onClick={handleOptimizeSystem}
                    className="w-full py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-black rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCw className="h-3.5 w-3.5" /> Optimize Tables & Flush Cache
                  </button>
                </div>
              </div>

              {/* Primary Daily KPIs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                
                <div className="border border-slate-150 rounded-xl p-4 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Order Volume</span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-xl font-black text-slate-900 font-mono">{dailyMetrics.ordersReceived}</span>
                    <span className="text-[11px] text-slate-500 font-mono">{dailyMetrics.ordersCompleted} completed, {dailyMetrics.ordersFailed} failed</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full"
                      style={{ width: `${(dailyMetrics.ordersCompleted / dailyMetrics.ordersReceived) * 100 || 100}%` }}
                    />
                  </div>
                </div>

                <div className="border border-slate-150 rounded-xl p-4 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Payment Gateways</span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-xl font-black text-slate-900 font-mono">₹{dailyMetrics.paymentsValue.toLocaleString("en-IN")}</span>
                    <span className="text-[11px] text-emerald-600 font-bold">100% UPI Settlement</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block font-mono">Total Successful: {dailyMetrics.paymentsSuccess}</span>
                </div>

                <div className="border border-slate-150 rounded-xl p-4 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Courier Dispatch</span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-xl font-black text-slate-900 font-mono">{dailyMetrics.deliveriesDispatched}</span>
                    <span className="text-[11px] text-indigo-600 font-semibold">{dailyMetrics.deliveriesCompleted} Fulfilled</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block font-mono">SLA Delivery Met: 96.5%</span>
                </div>

                <div className="border border-slate-150 rounded-xl p-4 space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Wallet Transactions</span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-xl font-black text-slate-900 font-mono">₹{dailyMetrics.walletValue.toLocaleString("en-IN")}</span>
                    <span className="text-[11px] text-slate-500 font-mono">{dailyMetrics.walletTopups} Topups</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block font-mono">No direct DB credit changes allowed</span>
                </div>

              </div>

              {/* Dynamic Operations Table Display (Current activity log) */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Simulated Operational Output Streams</h4>
                <div className="overflow-x-auto border border-slate-150 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-150 font-black text-slate-500 uppercase tracking-wider">
                        <th className="p-3">Source Channel</th>
                        <th className="p-3">Reference Parameter</th>
                        <th className="p-3">Financial Value</th>
                        <th className="p-3">SLA Outbox Status</th>
                        <th className="p-3 text-right">Audit Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                      <tr className="hover:bg-slate-50/50">
                        <td className="p-3 font-sans font-bold flex items-center gap-1.5 text-slate-800">
                          <Plus className="h-3.5 w-3.5 text-indigo-500" /> UPI Gateway Inbound
                        </td>
                        <td className="p-3 text-slate-500 font-bold">TXN-UPI-992A</td>
                        <td className="p-3 font-bold text-slate-800">₹4,250</td>
                        <td className="p-3">
                          <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-sans font-bold">COMPLETED</span>
                        </td>
                        <td className="p-3 text-right text-slate-400">12:15 PM</td>
                      </tr>
                      <tr className="hover:bg-slate-50/50">
                        <td className="p-3 font-sans font-bold flex items-center gap-1.5 text-slate-800">
                          <Truck className="h-3.5 w-3.5 text-rose-500" /> Courier SLA Dispatch
                        </td>
                        <td className="p-3 text-slate-500">DEL-COURIER-281</td>
                        <td className="p-3 text-slate-400">--</td>
                        <td className="p-3">
                          <span className="bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-sans font-bold">DISPATCHED</span>
                        </td>
                        <td className="p-3 text-right text-slate-400">12:12 PM</td>
                      </tr>
                      <tr className="hover:bg-slate-50/50">
                        <td className="p-3 font-sans font-bold flex items-center gap-1.5 text-slate-800">
                          <Coins className="h-3.5 w-3.5 text-amber-500" /> Ledger Settlement Split
                        </td>
                        <td className="p-3 text-slate-500 font-bold">SETTLE-LEDG-811</td>
                        <td className="p-3 font-bold text-slate-800">₹24,800</td>
                        <td className="p-3">
                          <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-sans font-bold">PROCESSED</span>
                        </td>
                        <td className="p-3 text-right text-slate-400">11:58 AM</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 2. MERCHANT SUCCESS DASHBOARD */}
        {activeSubModule === "merchant-success" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Merchant Success Portal</h3>
                <p className="text-xs text-slate-500">Track dynamic merchant activation lists, KYC statuses, ledger balances, and pending platform support requests.</p>
              </div>

              {/* Metrics Summary Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 border border-slate-150 rounded-xl p-4">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Merchant Retention Rate</span>
                  <span className="text-xl font-black text-slate-900 block font-mono">98.2% <span className="text-xs text-emerald-600 font-bold">+0.4% WoW</span></span>
                </div>
                <div className="bg-slate-50 border border-slate-150 rounded-xl p-4">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Daily Revenue / Partner</span>
                  <span className="text-xl font-black text-slate-900 block font-mono">₹44,350</span>
                </div>
                <div className="bg-slate-50 border border-slate-150 rounded-xl p-4">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pending Assistance Tickets</span>
                  <span className="text-xl font-black text-rose-600 block font-mono">{merchants.filter(m => m.assistanceRequired).length} Action Items</span>
                </div>
              </div>

              {/* Merchants Requiring Assistance Warning Section */}
              {merchants.some(m => m.assistanceRequired) && (
                <div className="border border-rose-150 bg-rose-50/20 rounded-xl p-4 space-y-3 animate-fadeIn">
                  <h4 className="text-xs font-black text-rose-950 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="h-4.5 w-4.5 text-rose-600" /> Merchant Success Alerts: Immediate Resolution Advised
                  </h4>
                  <div className="divide-y divide-rose-100">
                    {merchants.filter(m => m.assistanceRequired).map((m, idx) => (
                      <div key={`${m.id}-${idx}`} className="py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <span className="font-extrabold text-slate-800">{m.name} ({m.id})</span>
                          <p className="text-[11px] text-slate-600 font-medium">Issue: <span className="font-semibold text-rose-700">{m.assistanceReason}</span></p>
                        </div>
                        <button
                          onClick={() => handleMerchantSettleAction(m.id)}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[10px] transition-all cursor-pointer"
                        >
                          Verify KYC & UPI Channels
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Master Merchant Directory */}
              <div className="overflow-x-auto border border-slate-150 rounded-xl pt-2">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-150 font-black text-slate-500 uppercase tracking-wider">
                      <th className="p-3">Merchant Partner</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">KYC Verification</th>
                      <th className="p-3">Simulated Revenue</th>
                      <th className="p-3">Order Share</th>
                      <th className="p-3 text-right">Support Log</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {merchants.map((m, idx) => (
                      <tr key={`${m.id}-${idx}`} className="hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-slate-900">{m.name}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            m.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                          }`}>
                            {m.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                            m.kycStatus === "Verified" ? "bg-indigo-50 text-indigo-700" : "bg-rose-50 text-rose-700 animate-pulse"
                          }`}>
                            {m.kycStatus}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-slate-700 font-mono">₹{m.revenue.toLocaleString("en-IN")}</td>
                        <td className="p-3 text-slate-500 font-mono">{m.orders} items</td>
                        <td className="p-3 text-right">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                            m.supportRequests > 1 ? "bg-rose-50 text-rose-700 font-bold" : "bg-slate-50 text-slate-400"
                          }`}>
                            {m.supportRequests} Open Request
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        )}

        {/* 3. CUSTOMER SUCCESS DASHBOARD */}
        {activeSubModule === "customer-success" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Customer Success Engine</h3>
                <p className="text-xs text-slate-500">Track transaction retention metrics, wallet integration usage ratios, and rewards liability ledgers.</p>
              </div>

              {/* Cohort KPIs */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="border border-slate-150 rounded-xl p-4 bg-slate-50/50">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Customer Retention Rate</span>
                  <span className="text-xl font-black text-slate-900 font-mono">86.4%</span>
                </div>
                <div className="border border-slate-150 rounded-xl p-4 bg-slate-50/50">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Wallet Adoption Ratio</span>
                  <span className="text-xl font-black text-slate-900 font-mono">74.8%</span>
                </div>
                <div className="border border-slate-150 rounded-xl p-4 bg-slate-50/50">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Rewards Redeemed</span>
                  <span className="text-xl font-black text-slate-900 font-mono">3,490 pts</span>
                </div>
                <div className="border border-slate-150 rounded-xl p-4 bg-slate-50/50">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Order Value (AOV)</span>
                  <span className="text-xl font-black text-slate-900 font-mono">₹2,192</span>
                </div>
              </div>

              {/* Customer Directory */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">Top Simulated Customer Segment Profiles</h4>
                <div className="overflow-x-auto border border-slate-150 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-150 font-black text-slate-500 uppercase tracking-wider">
                        <th className="p-3">Customer Profile</th>
                        <th className="p-3">Cohort Type</th>
                        <th className="p-3">Simulated Spending</th>
                        <th className="p-3">Wallet Integration</th>
                        <th className="p-3">Reward Balance</th>
                        <th className="p-3">Loyalty score</th>
                        <th className="p-3 text-right">Promotions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {customers.map((c, idx) => (
                        <tr key={`${c.id}-${idx}`} className="hover:bg-slate-50/50">
                          <td className="p-3 font-bold text-slate-900">{c.name}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
                              c.type === "Returning" ? "bg-teal-50 text-teal-700" : "bg-indigo-50 text-indigo-700"
                            }`}>
                              {c.type}
                            </span>
                          </td>
                          <td className="p-3 font-bold text-slate-700 font-mono">₹{c.totalSpent.toLocaleString("en-IN")} ({c.orderCount} orders)</td>
                          <td className="p-3 font-mono text-slate-600">₹{c.walletBalance.toLocaleString("en-IN")}</td>
                          <td className="p-3 font-mono text-slate-500">{c.rewardPoints} pts</td>
                          <td className="p-3 font-mono">
                            <span className={`font-bold ${c.retentionScore >= 90 ? "text-emerald-600" : "text-amber-600"}`}>
                              {c.retentionScore}%
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => handleAwardRewardPoints(c.id)}
                              className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded text-[9px] transition-all cursor-pointer"
                            >
                              Award +200 pts
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 4. OPERATIONS MONITORING (TELEMETRY) */}
        {activeSubModule === "ops-monitoring" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Live Infrastructure & SLA Monitoring Telemetry</h3>
                  <p className="text-xs text-slate-500">Monitor database, cache parameters, and gateway APIs. If any value slips past the frozen governance threshold, warning logs are generated.</p>
                </div>
                <button
                  onClick={handleOptimizeSystem}
                  className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" /> Execute Live Optimization Sweep
                </button>
              </div>

              {/* SLA Telemetry Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {systemParams.map((param, idx) => {
                  const isBreached = param.category === "Settlement"
                    ? param.value > param.target
                    : param.value < param.target;

                  return (
                    <div
                      key={`${param.id}-${idx}`}
                      className={`border rounded-xl p-4 space-y-3 transition-all ${
                        isBreached
                          ? "bg-rose-50/55 border-rose-200"
                          : "bg-slate-50/55 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider font-mono">{param.category} Sensor</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-black font-mono ${
                          isBreached ? "bg-rose-100 text-rose-800 animate-pulse" : "bg-emerald-50 text-emerald-800"
                        }`}>
                          {isBreached ? "BREACHED" : "COMPLIANT"}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-xs font-extrabold text-slate-700 block">{param.name}</span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black text-slate-900 font-mono">
                            {param.value}
                            <span className="text-xs font-medium text-slate-500 ml-0.5">{param.unit}</span>
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            (Limit: {param.category === "Settlement" ? "<" : ">"}{param.target}{param.unit})
                          </span>
                        </div>
                      </div>

                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${isBreached ? "bg-rose-500" : "bg-emerald-500"}`}
                          style={{
                            width: `${Math.min(100, (param.value / param.target) * 100)}%`
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        )}

        {/* 5. FINANCIAL MONITORING DASHBOARD */}
        {activeSubModule === "financials" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Financial Audit Logs & Ledger</h3>
                <p className="text-xs text-slate-500">Track real platform split revenue, cash ledger accounts, and pending split settlements. Frozen financial commission calculations enforced at 2.0%.</p>
              </div>

              {/* Financial Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                
                <div className="border border-slate-200 rounded-xl p-5 space-y-3 bg-slate-50/50">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Aggregate Ledger Cashflow</span>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Gross Sales:</span>
                      <span className="font-extrabold text-slate-800 font-mono">₹{dailyMetrics.paymentsValue.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Processed UPI Sales:</span>
                      <span className="font-bold text-slate-700 font-mono">₹{(dailyMetrics.paymentsValue - dailyMetrics.refundsValue).toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-xs pt-1.5 border-t border-slate-200">
                      <span className="text-slate-700 font-bold">Total Platform Reserve:</span>
                      <span className="font-black text-indigo-700 font-mono">₹{Math.round(dailyMetrics.paymentsValue * 0.02).toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl p-5 space-y-3 bg-slate-50/50">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Wallet Liability Accounts</span>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Outstanding Wallet Balance:</span>
                      <span className="font-bold text-slate-800 font-mono">₹85,400</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Unspent Reward Points Liability:</span>
                      <span className="font-bold text-slate-800 font-mono">₹12,000</span>
                    </div>
                    <div className="flex justify-between text-xs pt-1.5 border-t border-slate-200">
                      <span className="text-slate-700 font-bold">Unclaimed Merchant Holds:</span>
                      <span className="font-black text-amber-700 font-mono">₹32,150</span>
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl p-5 space-y-3 bg-slate-50/50">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Settlement split telemetry</span>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Total Settlements Executed:</span>
                      <span className="font-bold text-slate-800 font-mono">₹{dailyMetrics.settlementsValue.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Completed Settlements:</span>
                      <span className="font-bold text-slate-800 font-mono">{dailyMetrics.settlementsCompleted} batches</span>
                    </div>
                    <div className="flex justify-between text-xs pt-1.5 border-t border-slate-200">
                      <span className="text-slate-700 font-bold">Average Settlement SLA:</span>
                      <span className="font-black text-emerald-600 font-mono">42 minutes</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* 6. CUSTOMER FEEDBACK ANALYSIS */}
        {activeSubModule === "feedback" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">E2E Customer & Partner Feedback Register</h3>
                  <p className="text-xs text-slate-500">Collect feedback from customers, merchants, sellers, and drivers to categorize usability complaints.</p>
                </div>
                <button
                  onClick={() => setShowAddFeedbackModal(true)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add Feedback Log
                </button>
              </div>

              {/* Feedback Category Buckets Summary */}
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {[
                  { cat: "Bug", count: feedbacks.filter(f => f.category === "Bug").length, color: "bg-rose-50 text-rose-700" },
                  { cat: "Performance", count: feedbacks.filter(f => f.category === "Performance").length, color: "bg-amber-50 text-amber-700" },
                  { cat: "Usability", count: feedbacks.filter(f => f.category === "Usability").length, color: "bg-indigo-50 text-indigo-700" },
                  { cat: "Feature Request", count: feedbacks.filter(f => f.category === "Feature Request").length, color: "bg-purple-50 text-purple-700" },
                  { cat: "Complaint", count: feedbacks.filter(f => f.category === "Complaint").length, color: "bg-orange-50 text-orange-700" },
                  { cat: "Appreciation", count: feedbacks.filter(f => f.category === "Appreciation").length, color: "bg-emerald-50 text-emerald-700" }
                ].map((bucket) => (
                  <div key={bucket.cat} className={`rounded-xl p-3 text-center space-y-0.5 ${bucket.color}`}>
                    <span className="text-[10px] font-bold tracking-tight block">{bucket.cat}</span>
                    <span className="text-lg font-black font-mono block">{bucket.count}</span>
                  </div>
                ))}
              </div>

              {/* Add Feedback Modal Dialog */}
              {showAddFeedbackModal && (
                <form onSubmit={handleCreateFeedback} className="border border-slate-200 bg-slate-50/50 p-5 rounded-2xl space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">Record Operational Stakeholder Feedback</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Feedback Submitter</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramesh Kumar"
                        value={newFeedback.author}
                        onChange={(e) => setNewFeedback(prev => ({ ...prev, author: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Stakeholder Role</label>
                      <select
                        value={newFeedback.source}
                        onChange={(e: any) => setNewFeedback(prev => ({ ...prev, source: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      >
                        <option value="Customer">Customer</option>
                        <option value="Merchant">Merchant</option>
                        <option value="Seller">Seller</option>
                        <option value="Delivery Partner">Delivery Partner</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Governance Category</label>
                      <select
                        value={newFeedback.category}
                        onChange={(e: any) => setNewFeedback(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      >
                        <option value="Bug">Bug</option>
                        <option value="Performance">Performance</option>
                        <option value="Usability">Usability</option>
                        <option value="Feature Request">Feature Request</option>
                        <option value="Complaint">Complaint</option>
                        <option value="Appreciation">Appreciation</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Feedback Transcript Content</label>
                      <textarea
                        required
                        rows={2}
                        placeholder="Provide explicit transcript details regarding operational friction..."
                        value={newFeedback.content}
                        onChange={(e) => setNewFeedback(prev => ({ ...prev, content: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Satisfaction Score Rating (1-5)</label>
                      <select
                        value={newFeedback.rating}
                        onChange={(e) => setNewFeedback(prev => ({ ...prev, rating: Number(e.target.value) }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg font-bold"
                      >
                        <option value="5">5 Stars (Excellent / Frictionless)</option>
                        <option value="4">4 Stars (Good)</option>
                        <option value="3">3 Stars (Average / Usability issues)</option>
                        <option value="2">2 Stars (Friction / Complaint)</option>
                        <option value="1">1 Star (Critical block)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddFeedbackModal(false)}
                      className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg"
                    >
                      Record Feedback Entry
                    </button>
                  </div>
                </form>
              )}

              {/* Master Feedback Logs */}
              <div className="space-y-2.5 pt-2">
                {feedbacks.map((f, idx) => (
                  <div key={`${f.id}-${idx}`} className="border border-slate-150 rounded-xl p-4 space-y-2 hover:shadow-xs transition-all bg-slate-50/20">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-xs text-slate-900">{f.author}</span>
                        <span className="text-[10px] text-slate-500">({f.source})</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          f.category === "Bug" ? "bg-rose-50 text-rose-700" :
                          f.category === "Complaint" ? "bg-orange-50 text-orange-700" :
                          f.category === "Appreciation" ? "bg-emerald-50 text-emerald-700" :
                          "bg-indigo-50 text-indigo-700"
                        }`}>
                          {f.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                        <span>{f.timestamp}</span>
                        <span className="text-amber-500 font-bold">{"★".repeat(f.rating)}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      &ldquo;{f.content}&rdquo;
                    </p>

                    <div className="flex justify-end pt-1">
                      {f.resolved ? (
                        <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md font-bold flex items-center gap-0.5">
                          <CheckCircle2 className="h-3 w-3" /> Categorized & Mitigated
                        </span>
                      ) : (
                        <button
                          onClick={() => handleResolveFeedback(f.id)}
                          className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-[10px] font-black transition-all cursor-pointer"
                        >
                          Acknowledge & Close Ticket
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}

        {/* 7. EXECUTIVE DASHBOARD & TREND INDICATORS */}
        {activeSubModule === "executive" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Executive Performance Indicators & Trend Dashboard</h3>
                <p className="text-xs text-slate-500">Consolidated weekly and monthly trend metrics for board presentations. Showing vector velocity only.</p>
              </div>

              {/* Trend Vector Display Panel */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                
                {/* Slope Section 1 */}
                <div className="border border-slate-150 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-xs font-extrabold text-slate-800">Weekly Revenue Trajectory</span>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                      <ArrowUpRight className="h-4 w-4" /> +18.4%
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Daily Revenue Slope:</span>
                      <span className="font-extrabold text-slate-800 font-mono">₹{dailyMetrics.paymentsValue.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Projected Monthly Velocity:</span>
                      <span className="font-extrabold text-slate-800 font-mono">₹{(dailyMetrics.paymentsValue * 30).toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>

                {/* Slope Section 2 */}
                <div className="border border-slate-150 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-xs font-extrabold text-slate-800">Merchant Growth Vector</span>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                      <ArrowUpRight className="h-4 w-4" /> +12.0% Weekly
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Verified Partner Count:</span>
                      <span className="font-extrabold text-slate-800 font-mono">{merchants.filter(m => m.kycStatus === "Verified").length} partners</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Unresolved KYC Disputes:</span>
                      <span className="font-bold text-rose-600 font-mono">{merchants.filter(m => m.assistanceRequired).length} item</span>
                    </div>
                  </div>
                </div>

                {/* Slope Section 3 */}
                <div className="border border-slate-150 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-xs font-extrabold text-slate-800">Operational SLA Performance</span>
                    <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                      Stable
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">UPI Payments Success Rate:</span>
                      <span className="font-extrabold text-emerald-600 font-mono">{systemParams.find(p => p.id === "SYS-01")?.value}%</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Customer Support SLA:</span>
                      <span className="font-extrabold text-slate-800 font-mono">94.8%</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* 8. PUBLIC LAUNCH READINESS */}
        {activeSubModule === "launch-readiness" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Pre-flight Launch Control Checklist</h3>
                <p className="text-xs text-slate-500">Continuously verify checklist compliance to generate public launch recommendations.</p>
              </div>

              {/* Checklist verification toggles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: "zeroCriticalBugs", title: "Zero Critical Bugs in Codebase", desc: "Freeze and complete compilation without open incidents." },
                  { key: "stableOperations", title: "Stable Operations System Telemetry", desc: "No active queue blockages or memory limit breaches." },
                  { key: "paymentReliability", title: "Payment Reliability SLA > 98.0%", desc: "Verified dynamic UPI payouts and instant refunds loop." },
                  { key: "deliveryReliability", title: "Delivery SLA Fulfilled Under 4 hours", desc: "Dispatched couriers verified via routing coordinates." },
                  { key: "merchantReadiness", title: "Merchant KYC & Store Configuration Verified", desc: "Ledgers and commission splits synchronized." },
                  { key: "supportReadiness", title: "Operational Support Playbook Active", desc: "Slack callback alerts integrated with help desks." }
                ].map((item) => (
                  <div
                    key={item.key}
                    onClick={() => {
                      const nextVal = !readinessChecklist[item.key];
                      setReadinessChecklist(prev => ({ ...prev, [item.key]: nextVal }));
                      triggerSuccess(`Updated checklist state: ${item.title}`);
                    }}
                    className={`border rounded-xl p-4 flex items-start gap-3 cursor-pointer hover:shadow-xs transition-all ${
                      readinessChecklist[item.key]
                        ? "bg-emerald-50/50 border-emerald-200 text-emerald-900"
                        : "bg-slate-50 border-slate-200 text-slate-500"
                    }`}
                  >
                    <div className="pt-0.5">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                        readinessChecklist[item.key] ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {readinessChecklist[item.key] && <Check className="h-3 w-3" />}
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-xs font-extrabold block">{item.title}</span>
                      <p className="text-[10px] text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Consolidated Decision Banner */}
              <div className="bg-slate-900 text-white p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider">Dynamic Launch Advisory Panel</h4>
                  <p className="text-xs text-slate-300 max-w-xl">
                    Advisory recommendations are computed based on health telemetry scores. Reaching Excellent (score &ge; 90) and fulfilling all 6 pre-flight compliance rules will trigger public rollout readiness.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-400">STATUS:</span>
                  <span className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider ${
                    launchRecommendation === "Ready for Public Launch" ? "bg-emerald-600 text-white" :
                    launchRecommendation === "Continue Pilot" ? "bg-amber-500 text-slate-950" :
                    "bg-rose-600 text-white"
                  }`}>
                    {launchRecommendation}
                  </span>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* 9. WEEKLY AUTOMATION REPORTS */}
        {activeSubModule === "weekly-reports" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-150 pb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Automated Weekly Audit Reports</h3>
                  <p className="text-xs text-slate-500">Every simulated calendar cycle auto-generates comprehensive compliance ledgers.</p>
                </div>
                <button
                  onClick={handleSimulateWeekCompletion}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCw className="h-4 w-4 animate-spin-slow" /> Force Generate Weekly Report
                </button>
              </div>

              {weeklyReports.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                  <FileText className="h-8 w-8 text-slate-300 mx-auto" />
                  <h4 className="text-xs font-bold text-slate-700">No Weekly Report Logs Archived Yet</h4>
                  <p className="text-[10px] text-slate-500">Click &ldquo;Force Generate Weekly Report&rdquo; or &ldquo;Simulate Week Wrap&rdquo; in the header to wrap the timeline.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {weeklyReports.map((report, idx) => (
                    <div key={`${report.weekNumber}-${idx}`} className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs bg-white">
                      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                        <span className="font-extrabold text-slate-800 font-mono">WEEK {report.weekNumber} AUDIT SUMMARY LOG</span>
                        <span className="text-[11px] text-slate-400 font-mono">Generated: {report.dateGenerated}</span>
                      </div>
                      
                      <div className="p-5 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs divide-y md:divide-y-0 md:divide-x divide-slate-100">
                        
                        <div className="space-y-1 bg-slate-50/50 p-3 rounded-lg">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Weekly Operations Report</span>
                          <p className="font-mono text-slate-700">Orders: <strong>{report.opsSummary.totalOrders}</strong></p>
                          <p className="font-mono text-slate-700">Completion SLA: <strong>{report.opsSummary.completionRate}%</strong></p>
                          <p className="font-mono text-slate-700">Payment Success: <strong>{report.opsSummary.paymentSuccess}%</strong></p>
                        </div>

                        <div className="space-y-1 pt-3 md:pt-0 md:pl-4 bg-slate-50/50 p-3 rounded-lg">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Business & Merchant growth</span>
                          <p className="font-mono text-slate-700">Active Partners: <strong>{report.merchantSummary.activeCount}</strong></p>
                          <p className="font-mono text-slate-700">Settle Disputes: <strong>Resolved</strong></p>
                        </div>

                        <div className="space-y-1 pt-3 md:pt-0 md:pl-4 bg-slate-50/50 p-3 rounded-lg">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Customer cohorts</span>
                          <p className="font-mono text-slate-700">Retention Index: <strong>{report.customerSummary.retentionRate}%</strong></p>
                          <p className="font-mono text-slate-700 font-bold">AOV Spent: ₹{report.customerSummary.avgOrderValue}</p>
                        </div>

                        <div className="space-y-1 pt-3 md:pt-0 md:pl-4 bg-slate-50/50 p-3 rounded-lg">
                          <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Launch Advisory</span>
                          <p className="font-mono text-slate-700">Avg Health: <strong>{report.systemSummary.avgHealthScore}/100</strong></p>
                          <p className="font-mono text-slate-700">Recommendation: <strong className="text-indigo-700">{report.launchStatus}</strong></p>
                        </div>

                      </div>

                      <div className="bg-slate-50/50 px-5 py-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-2 text-[10px]">
                        <span className="text-slate-500 italic font-medium font-mono">{report.approvalSignature}</span>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full uppercase font-sans flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" /> Integrity Secured
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        )}

      </div>

    </div>
  );
}
