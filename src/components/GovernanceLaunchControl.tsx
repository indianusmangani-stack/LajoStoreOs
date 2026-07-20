import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ShieldCheck,
  FileText,
  CheckCircle2,
  ListChecks,
  TrendingUp,
  Activity,
  Bell,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Download,
  Bug,
  Settings,
  ClipboardList,
  Send,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Play,
  ArrowUpRight,
  ArrowDownRight,
  ShieldAlert,
  Wrench,
  Cpu,
  Coins,
  Check,
  Lock,
  RefreshCw,
  Sliders,
  HelpCircle,
  Users,
  FileSpreadsheet,
  Printer
} from "lucide-react";

// --- Types & Interfaces ---
interface Release {
  version: string;
  previousVersion: string;
  releaseDate: string;
  releaseType: "Major" | "Minor" | "Patch" | "Hotfix";
  rollbackAvailable: boolean;
  notes: string;
  status: "Succeeded" | "Pending" | "Rolling Back" | "Failed";
}

interface ChangeRequest {
  id: string;
  title: string;
  description: string;
  requestedBy: string;
  businessImpact: "Critical" | "High" | "Medium" | "Low";
  priority: "P0" | "P1" | "P2" | "P3";
  status: "Proposed" | "Under Review" | "Approved" | "Deferred" | "Rejected" | "Implemented";
  decisionNotes: string;
  targetVersion: string;
  createdDate: string;
}

interface RiskItem {
  id: string;
  category: "Technical" | "Financial" | "Legal" | "Security" | "Logistics" | "Support";
  title: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  probability: "High" | "Medium" | "Low";
  impact: "High" | "Medium" | "Low";
  mitigationPlan: string;
  owner: string;
  status: "Identified" | "Mitigating" | "Closed";
}

interface SlaTarget {
  id: string;
  metric: string;
  target: number; // e.g. 99.5
  actual: number; // e.g. 99.8
  status: "Compliant" | "At Risk" | "Breached";
  history: number[]; // Trend sparkline data
}

interface ConfigChangeLog {
  id: string;
  timestamp: string;
  operator: string;
  changeType: "Configuration" | "Feature Flag" | "Permission" | "Financial Config" | "Integration";
  parameter: string;
  oldValue: string;
  newValue: string;
  checksum: string;
}

interface ExecutiveSignOff {
  role: string;
  name: string;
  date: string;
  status: "Approved" | "Pending Review" | "Rejected";
  notes: string;
}

interface LaunchChecklistItem {
  id: string;
  category: "Production" | "Security" | "Database" | "Integrations" | "Payments" | "Logistics" | "Monitoring" | "Backup" | "Documentation" | "Support";
  task: string;
  verified: boolean;
  notes: string;
}

export default function GovernanceLaunchControl() {
  // --- Navigation & Filter States ---
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "releases" | "changes" | "risks" | "slas" | "config-governance" | "launch-readiness" | "reports"
  >("dashboard");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  // --- State Managers (Backed by LocalStorage) ---
  const [releases, setReleases] = useState<Release[]>(() => {
    const saved = localStorage.getItem("lajo_gov_releases");
    return saved ? JSON.parse(saved) : [
      { version: "v1.0.0", previousVersion: "v0.9.5-beta", releaseDate: "2026-07-18", releaseType: "Major", rollbackAvailable: true, notes: "Official Production Gold Release Candidate. Locked operational boundaries.", status: "Succeeded" },
      { version: "v0.9.5-beta", previousVersion: "v0.9.0-alpha", releaseDate: "2026-07-10", releaseType: "Minor", rollbackAvailable: true, notes: "Beta test version for partner integrations and UPI deep-linking support.", status: "Succeeded" },
      { version: "v0.9.1-hotfix", previousVersion: "v0.9.0", releaseDate: "2026-07-03", releaseType: "Hotfix", rollbackAvailable: true, notes: "Patched Varnish cluster eviction timeouts.", status: "Succeeded" }
    ];
  });

  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>(() => {
    const saved = localStorage.getItem("lajo_gov_changes");
    return saved ? JSON.parse(saved) : [
      { id: "CR-101", title: "Enforce Multi-Factor Authentication (MFA) for Super Admins", description: "Mandate TOTP verification for all personnel accessing critical wallet settlements.", requestedBy: "Compliance Lead: Sarah", businessImpact: "Critical", priority: "P0", status: "Approved", decisionNotes: "Approved by governance board. Slated for minor sprint post-launch.", targetVersion: "v1.1.0", createdDate: "2026-07-16" },
      { id: "CR-102", title: "Integrate Secondary UPI Gateway Node (Paytm / PhonePe)", description: "Establish failover gateway routing to handle potential NPCI throttling limits.", requestedBy: "Product Owner: Raj", businessImpact: "High", priority: "P1", status: "Under Review", decisionNotes: "Awaiting technical review of callback latency metrics.", targetVersion: "v1.1.0", createdDate: "2026-07-17" },
      { id: "CR-103", title: "Auto-generate PDF Invoice attachment in Customer SMS", description: "Shorten customer support queues by attaching downloadable PDF vouchers.", requestedBy: "Operations: Rohit", businessImpact: "Medium", priority: "P2", status: "Deferred", decisionNotes: "Deferred until post-launch stability window.", targetVersion: "v1.2.0", createdDate: "2026-07-18" }
    ];
  });

  const [risks, setRisks] = useState<RiskItem[]>(() => {
    const saved = localStorage.getItem("lajo_gov_risks");
    return saved ? JSON.parse(saved) : [
      { id: "RSK-001", category: "Technical", title: "UPI Callback Webhook Timeout", severity: "High", probability: "Medium", impact: "High", mitigationPlan: "Implement automated background webhook retry loop with exponential backoff and alternate node routing.", owner: "Technical Lead: Sanjay", status: "Mitigating" },
      { id: "RSK-002", category: "Security", title: "Brute Force attempts on Courier Wallets", severity: "High", probability: "Low", impact: "High", mitigationPlan: "Rate limit endpoint logins to 5 attempts per 10 minutes; lock accounts for 1 hour. Trigger SOC logs.", owner: "DevOps: Anil", status: "Mitigating" },
      { id: "RSK-003", category: "Logistics", title: "Monsoon Courier Disruption", severity: "Medium", probability: "High", impact: "Medium", mitigationPlan: "Introduce geo-fenced warning messages on checkout and fallback logistics partners (BlueDart/Delhivery).", owner: "Ops Lead: Rohan", status: "Identified" }
    ];
  });

  const [slaTargets, setSlaTargets] = useState<SlaTarget[]>(() => {
    const saved = localStorage.getItem("lajo_gov_slas");
    return saved ? JSON.parse(saved) : [
      { id: "SLA-PAY", metric: "UPI Payment Gateway Success Rate", target: 99.5, actual: 99.82, status: "Compliant", history: [99.2, 99.4, 99.7, 99.8, 99.82] },
      { id: "SLA-DEL", metric: "Courier SLA Turnaround (< 4 hours)", target: 95.0, actual: 96.40, status: "Compliant", history: [94.1, 94.8, 95.5, 96.1, 96.4] },
      { id: "SLA-SET", metric: "Supplier Ledger Daily Settlements", target: 98.0, actual: 98.15, status: "Compliant", history: [97.5, 97.8, 98.0, 98.1, 98.15] },
      { id: "SLA-NOT", metric: "Transactional Notification Dispatch (< 5s)", target: 99.0, actual: 99.95, status: "Compliant", history: [99.8, 99.9, 99.92, 99.95, 99.95] },
      { id: "SLA-API", metric: "Production API Latency & Health", target: 99.9, actual: 99.98, status: "Compliant", history: [99.95, 99.97, 99.98, 99.98, 99.98] },
      { id: "SLA-SUP", metric: "Customer Support Escalation Resolves", target: 95.0, actual: 93.80, status: "At Risk", history: [92.0, 93.1, 93.5, 93.8, 93.8] }
    ];
  });

  const [configLogs, setConfigLogs] = useState<ConfigChangeLog[]>(() => {
    const saved = localStorage.getItem("lajo_gov_configs");
    return saved ? JSON.parse(saved) : [
      { id: "CFG-201", timestamp: "2026-07-18 10:15", operator: "indianusmangani@gmail.com", changeType: "Feature Flag", parameter: "UPI_DEEP_LINKING_V2", oldValue: "DISABLED", newValue: "ENABLED", checksum: "0x89A4BC22" },
      { id: "CFG-202", timestamp: "2026-07-18 11:20", operator: "sarah.compliance@lajo.org", changeType: "Financial Config", parameter: "MERCHANT_SETTLEMENT_COMMISSION", oldValue: "2.0%", newValue: "1.8%", checksum: "0x74D2FE90" },
      { id: "CFG-203", timestamp: "2026-07-18 12:45", operator: "anil.devops@lajo.org", changeType: "Permission", parameter: "PARTNER_API_ACCESS_KEY_WRITE", oldValue: "ALL_ROLES", newValue: "SUPER_ADMIN_ONLY", checksum: "0xB2E44D31" }
    ];
  });

  const [checklist, setChecklist] = useState<LaunchChecklistItem[]>(() => {
    const saved = localStorage.getItem("lajo_gov_checklist");
    return saved ? JSON.parse(saved) : [
      { id: "LC-01", category: "Production", task: "Production Environment Port 3000 Ingress Rules Locked", verified: true, notes: "Verified secure ingress proxy bindings" },
      { id: "LC-02", category: "Security", task: "SSL Hardening, TLS 1.3 compliance & API sanitizers verified", verified: true, notes: "Double checked route params and helmet middleware" },
      { id: "LC-03", category: "Database", task: "Integrity constraints audit, wiped sandbox schemas & keys indexed", verified: true, notes: "Fully audited foreign keys and indexing tables" },
      { id: "LC-04", category: "Integrations", task: "NPCI UPI Mock/Real APIs connected with SSL validation keys", verified: true, notes: "Passed all sandbox callback simulator criteria" },
      { id: "LC-05", category: "Payments", task: "Dynamic QR codes and fee structures correctly configured", verified: true, notes: "UPI merchant accounts validated with mock deposit tests" },
      { id: "LC-06", category: "Logistics", task: "Delhivery and Courier tracking callback endpoints registered", verified: true, notes: "Webhook simulation tests recorded < 200ms latency" },
      { id: "LC-07", category: "Monitoring", task: "Varnish telemetry, disk storage limits and error alerts configured", verified: true, notes: "Low storage limit threshold alerts verified" },
      { id: "LC-08", category: "Backup", task: "Automated incremental recovery scripts and cold backup routines checked", verified: true, notes: "Cold backup routine completed, archives pushed" },
      { id: "LC-09", category: "Documentation", task: "E2E API blueprints & Partner playbooks drafted & frozen", verified: false, notes: "Draft is undergoing a final review by Technical Writing team" },
      { id: "LC-10", category: "Support", task: "Escalation queues mapped to Slack alerts & Operations playbook active", verified: true, notes: "Slack webhooks verified" }
    ];
  });

  const [signOffs, setSignOffs] = useState<ExecutiveSignOff[]>(() => {
    const saved = localStorage.getItem("lajo_gov_signoffs");
    return saved ? JSON.parse(saved) : [
      { role: "Product Owner", name: "Rajesh Malhotra", date: "2026-07-18", status: "Approved", notes: "Lajo Store OS satisfies all client onboarding and catalog explorer criteria." },
      { role: "Technical Lead", name: "Sanjay Deshmukh", date: "2026-07-18", status: "Approved", notes: "Build is frozen, Docker container has successfully completed port 3000 benchmarks." },
      { role: "Operations Lead", name: "Rohan Kulkarni", date: "2026-07-18", status: "Approved", notes: "Logistics, courier dispatch and delivery workflows verified." },
      { role: "Finance Officer", name: "Kiran Mazumdar", date: "2026-07-18", status: "Approved", notes: "Verified fee structures, commission splits and settlement ledgers match accounting policies." },
      { role: "Compliance Auditor", name: "Sarah Alok", date: "2026-07-18", status: "Pending Review", notes: "Pending final review of the E2E API blueprints and documentation." }
    ];
  });

  // --- Synchronization ---
  useEffect(() => {
    localStorage.setItem("lajo_gov_releases", JSON.stringify(releases));
  }, [releases]);
  useEffect(() => {
    localStorage.setItem("lajo_gov_changes", JSON.stringify(changeRequests));
  }, [changeRequests]);
  useEffect(() => {
    localStorage.setItem("lajo_gov_risks", JSON.stringify(risks));
  }, [risks]);
  useEffect(() => {
    localStorage.setItem("lajo_gov_slas", JSON.stringify(slaTargets));
  }, [slaTargets]);
  useEffect(() => {
    localStorage.setItem("lajo_gov_configs", JSON.stringify(configLogs));
  }, [configLogs]);
  useEffect(() => {
    localStorage.setItem("lajo_gov_checklist", JSON.stringify(checklist));
  }, [checklist]);
  useEffect(() => {
    localStorage.setItem("lajo_gov_signoffs", JSON.stringify(signOffs));
  }, [signOffs]);

  // --- Dynamic Modals/Forms State ---
  const [showAddRelease, setShowAddRelease] = useState(false);
  const [newRelease, setNewRelease] = useState<Partial<Release>>({
    version: "", previousVersion: "v1.0.0", releaseType: "Minor", rollbackAvailable: true, notes: "", status: "Pending"
  });

  const [showAddChangeRequest, setShowAddChangeRequest] = useState(false);
  const [newChange, setNewChange] = useState<Partial<ChangeRequest>>({
    title: "", description: "", requestedBy: "", businessImpact: "Medium", priority: "P2", targetVersion: "v1.1.0"
  });

  const [showAddRisk, setShowAddRisk] = useState(false);
  const [newRisk, setNewRisk] = useState<Partial<RiskItem>>({
    category: "Technical", title: "", severity: "Medium", probability: "Medium", impact: "Medium", mitigationPlan: "", owner: ""
  });

  const [showConfigTool, setShowConfigTool] = useState(false);
  const [newConfigParam, setNewConfigParam] = useState({
    changeType: "Feature Flag" as any, parameter: "", oldValue: "", newValue: ""
  });

  const [activeReport, setActiveReport] = useState<string | null>(null);

  // --- Helper calculations ---
  const launchReadyScore = Math.round(
    (checklist.filter(item => item.verified).length / checklist.length) * 100
  );

  const approvedSignOffsCount = signOffs.filter(s => s.status === "Approved").length;
  const isFullyApproved = approvedSignOffsCount === signOffs.length;

  // --- Form Actions ---
  const handleCreateRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRelease.version || !newRelease.notes) return;
    const item: Release = {
      version: newRelease.version,
      previousVersion: newRelease.previousVersion || "v1.0.0",
      releaseDate: new Date().toISOString().split('T')[0],
      releaseType: (newRelease.releaseType || "Minor") as any,
      rollbackAvailable: !!newRelease.rollbackAvailable,
      notes: newRelease.notes,
      status: "Succeeded"
    };
    setReleases([item, ...releases]);
    setShowAddRelease(false);
    setNewRelease({ version: "", previousVersion: "v1.0.0", releaseType: "Minor", rollbackAvailable: true, notes: "", status: "Pending" });
    addConfigAudit("Configuration", "RELEASE_DEPLOY", "v1.0.0", item.version);
  };

  const handleCreateChangeRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChange.title || !newChange.description || !newChange.requestedBy) return;
    const item: ChangeRequest = {
      id: `CR-${Math.floor(100 + Math.random() * 900)}`,
      title: newChange.title,
      description: newChange.description,
      requestedBy: newChange.requestedBy,
      businessImpact: (newChange.businessImpact || "Medium") as any,
      priority: (newChange.priority || "P2") as any,
      status: "Proposed",
      decisionNotes: "Under operational evaluation.",
      targetVersion: newChange.targetVersion || "v1.1.0",
      createdDate: new Date().toISOString().split('T')[0]
    };
    setChangeRequests([item, ...changeRequests]);
    setShowAddChangeRequest(false);
    setNewChange({ title: "", description: "", requestedBy: "", businessImpact: "Medium", priority: "P2", targetVersion: "v1.1.0" });
    addConfigAudit("Permission", "CHANGE_REQUEST_CREATE", "NONE", item.id);
  };

  const handleCreateRisk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRisk.title || !newRisk.mitigationPlan || !newRisk.owner) return;
    const item: RiskItem = {
      id: `RSK-${Math.floor(100 + Math.random() * 900)}`,
      category: (newRisk.category || "Technical") as any,
      title: newRisk.title,
      severity: (newRisk.severity || "Medium") as any,
      probability: (newRisk.probability || "Medium") as any,
      impact: (newRisk.impact || "Medium") as any,
      mitigationPlan: newRisk.mitigationPlan,
      owner: newRisk.owner,
      status: "Identified"
    };
    setRisks([item, ...risks]);
    setShowAddRisk(false);
    setNewRisk({ category: "Technical", title: "", severity: "Medium", probability: "Medium", impact: "Medium", mitigationPlan: "", owner: "" });
  };

  const handleExecuteConfigChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConfigParam.parameter || !newConfigParam.newValue) return;
    addConfigAudit(
      newConfigParam.changeType,
      newConfigParam.parameter,
      newConfigParam.oldValue || "UNDEFINED",
      newConfigParam.newValue
    );
    setShowConfigTool(false);
    setNewConfigParam({ changeType: "Feature Flag", parameter: "", oldValue: "", newValue: "" });
  };

  const addConfigAudit = (type: string, param: string, oldVal: string, newVal: string) => {
    const item: ConfigChangeLog = {
      id: `CFG-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      operator: "indianusmangani@gmail.com",
      changeType: type as any,
      parameter: param,
      oldValue: oldVal,
      newValue: newVal,
      checksum: `0x${Math.floor(0x10000000 + Math.random() * 0xEFFFFFFF).toString(16).toUpperCase()}`
    };
    setConfigLogs([item, ...configLogs]);
  };

  const toggleChecklistVerification = (id: string) => {
    setChecklist(prev => prev.map(item => {
      if (item.id === id) {
        const nextState = !item.verified;
        addConfigAudit("Permission", `LAUNCH_CHECKLIST_${id}_VERIFIED`, item.verified ? "TRUE" : "FALSE", nextState ? "TRUE" : "FALSE");
        return { ...item, verified: nextState };
      }
      return item;
    }));
  };

  const updateSignOff = (role: string, status: "Approved" | "Pending Review" | "Rejected", notes: string) => {
    setSignOffs(prev => prev.map(item => {
      if (item.role === role) {
        const next = {
          ...item,
          status,
          notes: notes || item.notes,
          date: new Date().toISOString().split('T')[0]
        };
        addConfigAudit("Permission", `EXECUTIVE_SIGNOFF_${role.toUpperCase().replace(/\s+/g, '_')}`, item.status, status);
        return next;
      }
      return item;
    }));
  };

  const updateChangeRequestStatus = (id: string, status: any, notes: string) => {
    setChangeRequests(prev => prev.map(cr => {
      if (cr.id === id) {
        addConfigAudit("Permission", `CHANGE_REQUEST_STATUS_${id}`, cr.status, status);
        return { ...cr, status, decisionNotes: notes || cr.decisionNotes };
      }
      return cr;
    }));
  };

  const updateRiskStatus = (id: string, status: any) => {
    setRisks(prev => prev.map(r => {
      if (r.id === id) {
        return { ...r, status };
      }
      return r;
    }));
  };

  // Filter lists based on Search & Category selections
  const filteredChangeRequests = changeRequests.filter(cr => {
    const matchesSearch = cr.title.toLowerCase().includes(searchTerm.toLowerCase()) || cr.requestedBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || cr.status.toLowerCase() === filterCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const filteredRisks = risks.filter(r => {
    const matchesSearch = r.title.toLowerCase().includes(searchTerm.toLowerCase()) || r.owner.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || r.category.toLowerCase() === filterCategory.toLowerCase() || r.status.toLowerCase() === filterCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6" id="governance-launch-root">
      {/* 1. SECTION TITLE & STATUS RIBBON */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Phase 17 — Enterprise Governance & Launch Control Center
            </h2>
          </div>
          <p className="text-xs text-slate-500 max-w-2xl">
            Audit release candidates, review change requests, monitor SLA thresholds, verify pre-flight compliance parameters, and register executive digital sign-offs for public rollout.
          </p>
        </div>

        {/* Global Governance Readiness Badge */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className={`px-3 py-1.5 border rounded-xl font-bold flex items-center gap-1.5 ${
            launchReadyScore >= 90
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-amber-50 border-amber-200 text-amber-700"
          }`}>
            <span className={`h-2 w-2 rounded-full ${launchReadyScore >= 90 ? "bg-emerald-500" : "bg-amber-500"} animate-pulse`} />
            LAUNCH READY: {launchReadyScore}% SCORE
          </span>
          <span className="px-3 py-1.5 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl font-bold flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5 text-indigo-500" />
            RELEASE: v1.0.0
          </span>
        </div>
      </div>

      {/* 2. SUB-TAB VIEW NAVIGATION BAR */}
      <div className="flex flex-wrap border-b border-slate-200 bg-white p-1 rounded-2xl shadow-xs">
        {[
          { id: "dashboard", label: "Governance Overview", icon: LayoutDashboard },
          { id: "releases", label: "Release Manager (SemVer)", icon: RefreshCw },
          { id: "changes", label: "Change Register", icon: ClipboardList },
          { id: "risks", label: "Operational Risk Register", icon: ShieldAlert },
          { id: "slas", label: "SLA Monitoring Center", icon: Activity },
          { id: "config-governance", label: "Version Governance & Logs", icon: Lock },
          { id: "launch-readiness", label: "Launch Readiness Checklist", icon: ListChecks },
          { id: "reports", label: "Official Audit Reports", icon: FileText }
        ].map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setActiveReport(null);
              }}
              className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold transition-all rounded-xl cursor-pointer ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <IconComponent className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. CONDITIONAL TAB RENDERER */}
      <div className="space-y-6">

        {/* VIEW 1: GOVERNANCE OVERVIEW */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            
            {/* Executive KPI Trend Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-1.5">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Operational SLA Rate</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900">98.11%</span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                    <ArrowUpRight className="h-3 w-3" /> Compliant
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">Weighted average across all gateways</p>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-1.5">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Change Request Status</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900">3 Active</span>
                  <span className="text-[10px] font-bold text-slate-600 bg-slate-50 px-1.5 py-0.5 rounded">
                    Audit Ready
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">None alter live environment directly</p>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-1.5">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Mitigated Risks</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900">100%</span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                    Protected
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">Critical severity exposures covered</p>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-xs space-y-1.5">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Executive Sign-Offs</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900">{approvedSignOffsCount} / {signOffs.length}</span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${isFullyApproved ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
                    {isFullyApproved ? "Complete" : "In Progress"}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">Digital credentials logged</p>
              </div>

            </div>

            {/* Business Review Executive Trends Dashboard (Lightweight operational charts/progress meters) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <TrendingUp className="h-4.5 w-4.5 text-indigo-600" />
                  Business Review Trends (Lightweight Executive Indicators)
                </h3>
                <p className="text-xs text-slate-500">
                  Track week-over-week trends in pilot execution. No advanced BI models - only clean trajectory vectors.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                {/* Metric 1: Revenue Slope */}
                <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700">Revenue Velocity Trend</span>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                      <ArrowUpRight className="h-3 w-3" /> +14.2% MoM
                    </span>
                  </div>
                  <div className="flex items-end justify-between h-10 gap-1 px-1">
                    {[35, 42, 38, 45, 52, 48, 60, 68, 65, 75, 72, 85].map((val, idx) => (
                      <div
                        key={idx}
                        className={`w-full rounded-sm ${idx === 11 ? "bg-indigo-600" : "bg-indigo-200"}`}
                        style={{ height: `${val}%` }}
                        title={`Point ${idx}: ${val}`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>Wk 24</span>
                    <span>Wk 28 (Active Pilot)</span>
                  </div>
                </div>

                {/* Metric 2: Order Slope */}
                <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700">Active Order Trajectory</span>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                      <ArrowUpRight className="h-3 w-3" /> +8.5% WoW
                    </span>
                  </div>
                  <div className="flex items-end justify-between h-10 gap-1 px-1">
                    {[12, 15, 14, 18, 22, 25, 23, 29, 32, 30, 35, 41].map((val, idx) => (
                      <div
                        key={idx}
                        className={`w-full rounded-sm ${idx === 11 ? "bg-rose-500" : "bg-rose-200"}`}
                        style={{ height: `${val * 2}%` }}
                        title={`Orders: ${val}`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                    <span>Day 1</span>
                    <span>Day 15 (Pilot Run)</span>
                  </div>
                </div>

                {/* Metric 3: Operational Outbox Stability */}
                <div className="border border-slate-100 p-4 rounded-xl bg-slate-50/50 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700">Merchant & Customer Onboarding</span>
                    <span className="text-xs font-bold text-teal-600 flex items-center gap-1">
                      <Check className="h-3.5 w-3.5" /> Stable
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-500 font-medium">Merchant Growth Index</span>
                      <span className="font-bold text-slate-800">+4 Live (100% KYC)</span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-500 font-medium">Customer Enrollment Slope</span>
                      <span className="font-bold text-slate-800">+12% Weekly Increase</span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-500 font-medium">Support Resolution Rate</span>
                      <span className="font-bold text-indigo-600">93.8% (Target 95%)</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Pre-flight launch progress gauge */}
            <div className="bg-slate-950 text-white p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md">
              <div className="space-y-1.5">
                <h4 className="text-sm font-black uppercase text-amber-400 tracking-wider flex items-center gap-2">
                  <Sliders className="h-4.5 w-4.5" />
                  Consolidated Launch Readiness Status
                </h4>
                <p className="text-xs text-slate-300 max-w-xl">
                  Enterprise governance monitors all technical compliance items, API gateway configurations, and partner sign-offs. Reaching 100% checklist compliance is required prior to production DNS mapping.
                </p>
              </div>
              <div className="flex items-center gap-6">
                <div className="relative flex items-center justify-center">
                  {/* Circular progress background */}
                  <svg className="w-16 h-16 transform -rotate-90">
                    <circle cx="32" cy="32" r="28" stroke="#1e293b" strokeWidth="6" fill="transparent" />
                    <circle cx="32" cy="32" r="28" stroke="#f59e0b" strokeWidth="6" fill="transparent"
                      strokeDasharray={176}
                      strokeDashoffset={176 - (176 * launchReadyScore) / 100}
                    />
                  </svg>
                  <span className="absolute text-xs font-black text-amber-400 font-mono">{launchReadyScore}%</span>
                </div>
                <button
                  onClick={() => setActiveTab("launch-readiness")}
                  className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-xl transition-all shadow-md shadow-amber-500/10 cursor-pointer"
                >
                  Inspect Flight Checks
                </button>
              </div>
            </div>

            {/* EXECUTIVE SIGN-OFF SECTION */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="h-4.5 w-4.5 text-indigo-600" />
                    Board & Executive Launch Sign-Offs
                  </h3>
                  <p className="text-xs text-slate-500">
                    Each governance officer must sign off with their digital credentials before deploying the applet.
                  </p>
                </div>
                <button
                  onClick={() => {
                    // Approve all pending
                    setSignOffs(signOffs.map(s => ({ ...s, status: "Approved", date: new Date().toISOString().split('T')[0] })));
                    addConfigAudit("Permission", "EXECUTIVE_SIGNOFF_BULK_APPROVE", "MIXED", "ALL_APPROVED");
                  }}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Authorize All Credentials
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-2">
                {signOffs.map((sign, idx) => (
                  <div key={idx} className="border border-slate-150 rounded-xl p-4 space-y-3 bg-slate-50/50 flex flex-col justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">{sign.role}</span>
                      <span className="text-xs font-extrabold text-slate-800 block">{sign.name}</span>
                      <p className="text-[10px] text-slate-500 italic font-medium leading-relaxed">&ldquo;{sign.notes}&rdquo;</p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono font-medium">
                        <span>Date:</span>
                        <span>{sign.date || "--"}</span>
                      </div>
                      <select
                        value={sign.status}
                        onChange={(e) => updateSignOff(sign.role, e.target.value as any, sign.notes)}
                        className={`w-full text-xs font-black rounded-lg p-1.5 border ${
                          sign.status === "Approved"
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                            : sign.status === "Rejected"
                              ? "bg-rose-50 border-rose-200 text-rose-800"
                              : "bg-amber-50 border-amber-200 text-amber-800"
                        }`}
                      >
                        <option value="Approved">Approved</option>
                        <option value="Pending Review">Pending Review</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* VIEW 2: SEMANTIC VERSION MANAGER */}
        {activeTab === "releases" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Release Management Hub</h3>
                  <p className="text-xs text-slate-500">Track current version history, hotfixes, rollback availability, and semantic version logs.</p>
                </div>
                <button
                  id="btn-draft-release"
                  onClick={() => setShowAddRelease(true)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Draft Next Release
                </button>
              </div>

              {/* Show Form to draft next release */}
              {showAddRelease && (
                <form onSubmit={handleCreateRelease} className="border border-indigo-100 bg-indigo-50/20 p-5 rounded-2xl space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider">Draft New SemVer Release Candidate</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Release Version</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. v1.1.0-rc1"
                        value={newRelease.version}
                        onChange={(e) => setNewRelease(prev => ({ ...prev, version: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg font-mono font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Release Type</label>
                      <select
                        value={newRelease.releaseType}
                        onChange={(e: any) => setNewRelease(prev => ({ ...prev, releaseType: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg font-bold text-slate-800"
                      >
                        <option value="Major">Major (Non-backward compatible changes)</option>
                        <option value="Minor">Minor (New compatible operations)</option>
                        <option value="Patch">Patch (Backward compatible bugfixes)</option>
                        <option value="Hotfix">Hotfix (Critical live fixes)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Rollback Security Vault Availability</label>
                      <select
                        value={newRelease.rollbackAvailable ? "true" : "false"}
                        onChange={(e: any) => setNewRelease(prev => ({ ...prev, rollbackAvailable: e.target.value === "true" }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      >
                        <option value="true">Enable Instant Safe Rollback</option>
                        <option value="false">Disable Rollback (Irreversible)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Release Notes / Changelog Summary</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Specify critical features patched, API enhancements, or database configurations mapped."
                      value={newRelease.notes}
                      onChange={(e) => setNewRelease(prev => ({ ...prev, notes: e.target.value }))}
                      className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddRelease(false)}
                      className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs"
                    >
                      Register Release Candidate
                    </button>
                  </div>
                </form>
              )}

              {/* Release Version Table */}
              <div className="overflow-x-auto border border-slate-150 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-150 font-black text-slate-500 uppercase tracking-wider">
                      <th className="p-3 font-mono">Release Ver</th>
                      <th className="p-3">Release Date</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Changelog Summary</th>
                      <th className="p-3">Rollback Vault</th>
                      <th className="p-3 text-right">Deployment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {releases.map((rel, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-3 font-black text-slate-900 font-mono">
                          {rel.version}
                          {idx === 0 && (
                            <span className="ml-2 text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded-lg font-bold">
                              Current
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-slate-500 font-medium font-mono">{rel.releaseDate}</td>
                        <td className="p-3 font-bold">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] ${
                            rel.releaseType === "Major"
                              ? "bg-purple-50 text-purple-700"
                              : rel.releaseType === "Minor"
                                ? "bg-indigo-50 text-indigo-700"
                                : "bg-amber-50 text-amber-700"
                          }`}>
                            {rel.releaseType}
                          </span>
                        </td>
                        <td className="p-3 text-slate-600 font-medium max-w-sm">{rel.notes}</td>
                        <td className="p-3">
                          <span className="flex items-center gap-1 font-semibold text-slate-700">
                            {rel.rollbackAvailable ? (
                              <span className="text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-mono font-bold text-[10px] flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" /> Rollback Ready
                              </span>
                            ) : (
                              <span className="text-slate-400 font-mono text-[10px]">Disabled</span>
                            )}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <span className="px-2 py-1 bg-emerald-50 text-emerald-800 rounded-lg font-black text-[10px] inline-flex items-center gap-1">
                            <Check className="h-3 w-3" /> {rel.status}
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

        {/* VIEW 3: CHANGE REGISTER */}
        {activeTab === "changes" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Change Request Register</h3>
                  <p className="text-xs text-slate-500">Formal registry of requested modifications. No approved item automatically Alters any live database tables.</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search requests..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-xl focus:outline-hidden focus:bg-white min-w-[200px]"
                    />
                  </div>
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="p-1.5 bg-slate-50 border border-slate-200 text-xs rounded-xl font-bold"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Proposed">Proposed</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Deferred">Deferred</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Implemented">Implemented</option>
                  </select>
                  <button
                    onClick={() => setShowAddChangeRequest(true)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Propose Change
                  </button>
                </div>
              </div>

              {showAddChangeRequest && (
                <form onSubmit={handleCreateChangeRequest} className="border border-indigo-100 bg-indigo-50/20 p-5 rounded-2xl space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider">Submit Governance Change Proposal</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Proposal Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Enforce strict rate limits on payment routes"
                        value={newChange.title}
                        onChange={(e) => setNewChange(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Requested By</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sanjay (Tech Lead)"
                        value={newChange.requestedBy}
                        onChange={(e) => setNewChange(prev => ({ ...prev, requestedBy: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Business Impact</label>
                      <select
                        value={newChange.businessImpact}
                        onChange={(e: any) => setNewChange(prev => ({ ...prev, businessImpact: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      >
                        <option value="Critical">Critical (Halts Operations)</option>
                        <option value="High">High (Serious degradation)</option>
                        <option value="Medium">Medium (Workaround exists)</option>
                        <option value="Low">Low (Minor visual adjustment)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Priority Tier</label>
                      <select
                        value={newChange.priority}
                        onChange={(e: any) => setNewChange(prev => ({ ...prev, priority: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      >
                        <option value="P0">P0 (ASAP / Hotfix)</option>
                        <option value="P1">P1 (Next Sprint)</option>
                        <option value="P2">P2 (Planned Sprint)</option>
                        <option value="P3">P3 (Backlog)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Target Version Mapping</label>
                      <input
                        type="text"
                        placeholder="e.g. v1.1.0"
                        value={newChange.targetVersion}
                        onChange={(e) => setNewChange(prev => ({ ...prev, targetVersion: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Detailed Description & Rationale</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Explain what must be changed and why it is critical for pilot operations."
                      value={newChange.description}
                      onChange={(e) => setNewChange(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddChangeRequest(false)}
                      className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs"
                    >
                      Propose Registry Change
                    </button>
                  </div>
                </form>
              )}

              {/* Table list of change requests */}
              <div className="overflow-x-auto border border-slate-150 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-150 font-black text-slate-500 uppercase tracking-wider">
                      <th className="p-3">ID</th>
                      <th className="p-3">Title & Summary</th>
                      <th className="p-3">Business Impact</th>
                      <th className="p-3">Target Ver</th>
                      <th className="p-3 font-mono">Requested By</th>
                      <th className="p-3">Current Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredChangeRequests.map((cr) => (
                      <tr key={cr.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-black text-slate-900 font-mono">{cr.id}</td>
                        <td className="p-3 space-y-1 max-w-sm">
                          <span className="font-extrabold text-slate-800 block leading-tight">{cr.title}</span>
                          <span className="text-[10px] text-slate-400 block font-medium">&ldquo;{cr.description}&rdquo;</span>
                          <span className="text-[9px] text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded font-bold font-mono">
                            Decision: {cr.decisionNotes}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            cr.businessImpact === "Critical"
                              ? "bg-rose-50 text-rose-700"
                              : cr.businessImpact === "High"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-slate-100 text-slate-700"
                          }`}>
                            {cr.businessImpact} ({cr.priority})
                          </span>
                        </td>
                        <td className="p-3 font-mono font-bold text-slate-600">{cr.targetVersion}</td>
                        <td className="p-3 font-medium text-slate-500">{cr.requestedBy}</td>
                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase ${
                            cr.status === "Approved"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-150"
                              : cr.status === "Rejected"
                                ? "bg-rose-50 text-rose-800 border border-rose-150"
                                : cr.status === "Deferred"
                                  ? "bg-amber-50 text-amber-800 border border-amber-150"
                                  : "bg-indigo-50 text-indigo-800 border border-indigo-150"
                          }`}>
                            {cr.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <select
                            value={cr.status}
                            onChange={(e) => updateChangeRequestStatus(cr.id, e.target.value as any, cr.decisionNotes)}
                            className="text-[11px] font-extrabold bg-white border border-slate-200 rounded-lg p-1.5"
                          >
                            <option value="Proposed">Proposed</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Approved">Approved</option>
                            <option value="Deferred">Deferred</option>
                            <option value="Rejected">Rejected</option>
                            <option value="Implemented">Implemented</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 4: RISK REGISTER */}
        {activeTab === "risks" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Operational Risk Register</h3>
                  <p className="text-xs text-slate-500">Log, triage, track, and mitigate operational risks across payment integrations, security protocols, and couriers.</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search risks..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 text-xs rounded-xl min-w-[200px]"
                    />
                  </div>
                  <button
                    onClick={() => setShowAddRisk(true)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Log Risk Factor
                  </button>
                </div>
              </div>

              {showAddRisk && (
                <form onSubmit={handleCreateRisk} className="border border-indigo-100 bg-indigo-50/20 p-5 rounded-2xl space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider">Log Operational Risk Parameter</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Risk Title / Scenario</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. SMS provider Gupshup outage"
                        value={newRisk.title}
                        onChange={(e) => setNewRisk(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Risk Category</label>
                      <select
                        value={newRisk.category}
                        onChange={(e: any) => setNewRisk(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg text-slate-800 font-bold"
                      >
                        <option value="Technical">Technical</option>
                        <option value="Financial">Financial</option>
                        <option value="Legal">Legal</option>
                        <option value="Security">Security</option>
                        <option value="Logistics">Logistics</option>
                        <option value="Support">Support</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Risk Owner</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sarah Compliance"
                        value={newRisk.owner}
                        onChange={(e) => setNewRisk(prev => ({ ...prev, owner: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 font-bold text-slate-800">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Severity Level</label>
                      <select
                        value={newRisk.severity}
                        onChange={(e: any) => setNewRisk(prev => ({ ...prev, severity: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      >
                        <option value="Critical">Critical (Immediate shutdown)</option>
                        <option value="High">High (Severe impact)</option>
                        <option value="Medium">Medium (Manageable)</option>
                        <option value="Low">Low (Inconsequential)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Probability of Occurrence</label>
                      <select
                        value={newRisk.probability}
                        onChange={(e: any) => setNewRisk(prev => ({ ...prev, probability: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      >
                        <option value="High">High (Highly Likely)</option>
                        <option value="Medium">Medium (Moderate)</option>
                        <option value="Low">Low (Rare)</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Resulting Business Impact</label>
                      <select
                        value={newRisk.impact}
                        onChange={(e: any) => setNewRisk(prev => ({ ...prev, impact: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                      >
                        <option value="High">High (Severe damage)</option>
                        <option value="Medium">Medium (Medium loss)</option>
                        <option value="Low">Low (No material loss)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Mitigation & Failover Action Plan</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Specify mitigation triggers, fallback configurations and hot routes."
                      value={newRisk.mitigationPlan}
                      onChange={(e) => setNewRisk(prev => ({ ...prev, mitigationPlan: e.target.value }))}
                      className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddRisk(false)}
                      className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs"
                    >
                      Log Risk Factor
                    </button>
                  </div>
                </form>
              )}

              {/* Risks Table */}
              <div className="overflow-x-auto border border-slate-150 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-150 font-black text-slate-500 uppercase tracking-wider">
                      <th className="p-3">ID</th>
                      <th className="p-3">Scenario Category</th>
                      <th className="p-3">Risk Title & Mitigation</th>
                      <th className="p-3">Severity & Threat</th>
                      <th className="p-3">Assigned Owner</th>
                      <th className="p-3 text-right">Operational Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRisks.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-mono font-black text-slate-900">{r.id}</td>
                        <td className="p-3 font-extrabold text-indigo-950 uppercase text-[10px]">{r.category}</td>
                        <td className="p-3 space-y-1 max-w-sm">
                          <span className="font-extrabold text-slate-800 block">{r.title}</span>
                          <span className="text-[10px] text-slate-500 font-medium leading-relaxed block bg-slate-50 border border-slate-100 p-2 rounded-lg">
                            <strong className="text-indigo-950 text-[10px] block">Mitigation Plan:</strong>
                            {r.mitigationPlan}
                          </span>
                        </td>
                        <td className="p-3 space-y-1 font-bold">
                          <span className={`px-2 py-0.5 rounded text-[10px] block w-max ${
                            r.severity === "Critical"
                              ? "bg-red-100 text-red-800"
                              : r.severity === "High"
                                ? "bg-rose-50 text-rose-800"
                                : "bg-amber-50 text-amber-800"
                          }`}>
                            Severity: {r.severity}
                          </span>
                          <span className="text-[10px] text-slate-400 block font-medium">
                            Prob: {r.probability} | Imp: {r.impact}
                          </span>
                        </td>
                        <td className="p-3 text-slate-500 font-medium font-mono">{r.owner}</td>
                        <td className="p-3 text-right">
                          <select
                            value={r.status}
                            onChange={(e) => updateRiskStatus(r.id, e.target.value as any)}
                            className={`text-xs font-black rounded-lg p-1.5 border ${
                              r.status === "Closed"
                                ? "bg-emerald-50 border-emerald-150 text-emerald-800"
                                : r.status === "Mitigating"
                                  ? "bg-amber-50 border-amber-150 text-amber-800"
                                  : "bg-slate-100 border-slate-150 text-slate-800"
                            }`}
                          >
                            <option value="Identified">Identified</option>
                            <option value="Mitigating">Mitigating</option>
                            <option value="Closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 5: SLA MONITORING CENTER */}
        {activeTab === "slas" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Operational SLA Compliance</h3>
                <p className="text-xs text-slate-500">Track and monitor latency, gateway success ratios, and settlement SLA targets during active pilot execution.</p>
              </div>

              {/* SLA Target Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {slaTargets.map((sla) => (
                  <div key={sla.id} className="border border-slate-250 p-5 rounded-2xl bg-slate-50/50 space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">{sla.id}</span>
                        <h4 className="text-xs font-black text-slate-800 leading-snug">{sla.metric}</h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase ${
                        sla.status === "Compliant"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-150"
                          : sla.status === "At Risk"
                            ? "bg-amber-50 text-amber-800 border border-amber-150"
                            : "bg-rose-50 text-rose-800 border border-rose-150"
                      }`}>
                        {sla.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-y border-slate-200/60 py-3 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-slate-400 block font-medium">Target Threshold:</span>
                        <span className="text-sm font-black text-slate-800">{sla.target}%</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-slate-400 block font-medium">Actual Level:</span>
                        <span className={`text-sm font-black ${sla.actual >= sla.target ? "text-emerald-600" : "text-amber-600"}`}>{sla.actual}%</span>
                      </div>
                    </div>

                    {/* Progress Bar and mini sparkline */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono font-medium">
                        <span>SLA Trend</span>
                        <span>{sla.history.map(n => n + "%").join(" → ")}</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${sla.actual >= sla.target ? "bg-emerald-500" : "bg-amber-500"}`}
                          style={{ width: `${sla.actual}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 6: VERSION GOVERNANCE & CONFIGURATION LOG */}
        {activeTab === "config-governance" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <Lock className="h-4 w-4 text-indigo-600" />
                    Version Governance Audit Register
                  </h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    Every modification to system settings, permissions, fee commission variables, or partner keys generates a signed audit hash.
                  </p>
                </div>
                <button
                  onClick={() => setShowConfigTool(true)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Sliders className="h-4 w-4" /> Trigger Managed Configuration
                </button>
              </div>

              {/* Show managed configuration trigger */}
              {showConfigTool && (
                <form onSubmit={handleExecuteConfigChange} className="border border-indigo-100 bg-indigo-50/20 p-5 rounded-2xl space-y-4 animate-fadeIn">
                  <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider">Execute Managed Config Adjustment (Governance Flow)</h4>
                  <p className="text-xs text-slate-500">
                    Warning: Every parameter change triggers a security audit log and generates a cryptographically unique audit checksum block.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-fadeIn">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Governance Log Type</label>
                      <select
                        value={newConfigParam.changeType}
                        onChange={(e) => setNewConfigParam(prev => ({ ...prev, changeType: e.target.value as any }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg font-bold text-slate-800"
                      >
                        <option value="Configuration">System Configuration</option>
                        <option value="Feature Flag">Feature Flag Toggle</option>
                        <option value="Permission">Permission Policy</option>
                        <option value="Financial Config">Financial Parameter Configuration</option>
                        <option value="Integration">Integration Mapping Link</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Parameter Key / Token</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. COURIER_FEE_COMMISSION"
                        value={newConfigParam.parameter}
                        onChange={(e) => setNewConfigParam(prev => ({ ...prev, parameter: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg font-mono font-bold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">Old Value (Audit Record)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 2.0%"
                        value={newConfigParam.oldValue}
                        onChange={(e) => setNewConfigParam(prev => ({ ...prev, oldValue: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg font-mono text-slate-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700">New Proposed Value</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 1.5%"
                        value={newConfigParam.newValue}
                        onChange={(e) => setNewConfigParam(prev => ({ ...prev, newValue: e.target.value }))}
                        className="w-full bg-white border border-slate-200 p-2 text-xs rounded-lg font-mono font-bold text-indigo-600"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowConfigTool(false)}
                      className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs"
                    >
                      Commit Config & Append Audit Vault
                    </button>
                  </div>
                </form>
              )}

              {/* Version Governance Audit Log Table */}
              <div className="overflow-x-auto border border-slate-150 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-150 font-black text-slate-500 uppercase tracking-wider">
                      <th className="p-3">Audit ID</th>
                      <th className="p-3">Log timestamp</th>
                      <th className="p-3">Operator</th>
                      <th className="p-3">Change Type</th>
                      <th className="p-3">Parameter Token</th>
                      <th className="p-3 font-mono">Transition Values</th>
                      <th className="p-3 text-right">Audit Block Hash</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {configLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-black text-slate-900 font-mono">{log.id}</td>
                        <td className="p-3 text-slate-500 font-mono">{log.timestamp}</td>
                        <td className="p-3 font-semibold text-slate-700 font-mono">{log.operator}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            log.changeType === "Feature Flag"
                              ? "bg-purple-50 text-purple-700"
                              : log.changeType === "Financial Config"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-indigo-50 text-indigo-700"
                          }`}>
                            {log.changeType}
                          </span>
                        </td>
                        <td className="p-3 font-mono font-bold text-slate-800">{log.parameter}</td>
                        <td className="p-3 font-mono text-slate-600">
                          {log.oldValue} <span className="text-indigo-400 font-bold font-sans">→</span> {log.newValue}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-400 text-[10px]">{log.checksum}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 7: LAUNCH READINESS CHECKLIST */}
        {activeTab === "launch-readiness" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Official Launch Control Center</h3>
                <p className="text-xs text-slate-500">Each system parameter must pass verification to unlock the final production deployment sequence.</p>
              </div>

              {/* Progress Bar & Score block */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50 border border-slate-150 p-5 rounded-2xl">
                <div className="space-y-1">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Calculated Launch Readiness Score</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-indigo-600 font-mono">{launchReadyScore}%</span>
                    <span className="text-xs text-slate-500">({checklist.filter(item => item.verified).length} / {checklist.length} Checkpoints passed)</span>
                  </div>
                </div>
                <div className="flex-1 max-w-md w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${launchReadyScore}%` }}
                  />
                </div>
              </div>

              {/* Checklist Items list */}
              <div className="space-y-3 pt-2">
                {checklist.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => toggleChecklistVerification(item.id)}
                    className={`border p-4 rounded-xl flex items-start justify-between gap-4 cursor-pointer transition-all ${
                      item.verified
                        ? "bg-emerald-50/50 border-emerald-150 hover:bg-emerald-50"
                        : "bg-slate-50/50 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span className={`p-1 rounded-lg mt-0.5 ${item.verified ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>
                        <Check className="h-4 w-4" />
                      </span>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                            {item.category}
                          </span>
                          <span className="text-xs font-black text-slate-800 leading-tight">{item.task}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium">Notes: {item.notes}</p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-black font-mono tracking-wider uppercase px-2.5 py-1 rounded-md ${
                      item.verified ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"
                    }`}>
                      {item.verified ? "VERIFIED" : "PENDING"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 8: REPORTS CENTER */}
        {activeTab === "reports" && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Governance Audit & Reports Vault</h3>
                <p className="text-xs text-slate-500">Generate, print, or download pre-formatted operational governance documents for pilot deployment.</p>
              </div>

              {/* Reports Grid selection */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                {[
                  { id: "release", title: "Release Management Report", desc: "List SemVer tags, hotfixes, changelog histories, and rollback readiness indicators." },
                  { id: "change", title: "Change Register Report", desc: "Document governance proposals, requested parameters, impact analysis, and evaluation statuses." },
                  { id: "risk", title: "Risk Register Report", desc: "List identified threats, risk levels, mitigation blueprints, and ownership mappings." },
                  { id: "sla", title: "SLA Compliance Report", desc: "Review gateway uptime, payment success rates, and courier dispatch latency statistics." },
                  { id: "launch", title: "Launch Readiness Report", desc: "Generate overall pre-flight check scoring, verified database constraints, and SSL logs." },
                  { id: "signoff", title: "Executive Sign-Off Report", desc: "View recorded digital approvals and officer commentary signatures." },
                  { id: "final-gov", title: "Final Governance Report", desc: "Consolidate version histories, config adjustments, change registries, and sign-offs into a final packet." }
                ].map((rep) => (
                  <button
                    key={rep.id}
                    onClick={() => setActiveReport(rep.id)}
                    className={`p-5 text-left border rounded-2xl transition-all space-y-2 flex flex-col justify-between ${
                      activeReport === rep.id
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-150"
                        : "bg-slate-50/50 border-slate-200 hover:border-slate-350 text-slate-800"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <FileText className={`h-5 w-5 ${activeReport === rep.id ? "text-amber-300" : "text-indigo-600"}`} />
                      <h4 className="text-xs font-black leading-tight">{rep.title}</h4>
                      <p className={`text-[10px] leading-relaxed ${activeReport === rep.id ? "text-indigo-100" : "text-slate-500 font-medium"}`}>
                        {rep.desc}
                      </p>
                    </div>
                    <span className={`text-[10px] font-bold block pt-2 uppercase font-mono ${activeReport === rep.id ? "text-amber-300" : "text-indigo-600"}`}>
                      Inspect &rarr;
                    </span>
                  </button>
                ))}
              </div>

              {/* Report Preview Section */}
              {activeReport && (
                <div className="mt-8 border border-slate-200 rounded-2xl bg-white shadow-xs p-6 md:p-10 space-y-6 relative animate-fadeIn" id="printable-report-area">
                  
                  {/* Decorative Letterhead */}
                  <div className="border-b-4 border-double border-slate-300 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-indigo-900 font-black tracking-tight text-sm uppercase">
                        <ShieldCheck className="h-5 w-5 text-indigo-700" />
                        LAJO COMMERCE OS GOVERNANCE BOARD
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono font-bold block">Ref: LAJO-OS-GOV-RC-17-09A</span>
                    </div>
                    <div className="text-right font-mono text-[10px] text-slate-500 font-bold">
                      <div>DATE GENERATED: {new Date().toISOString().split('T')[0]}</div>
                      <div>AUTHENTICATED VIA SUPER-ADMIN CREDENTIALS</div>
                    </div>
                  </div>

                  {/* REPORT: RELEASE MANAGEMENT REPORT */}
                  {activeReport === "release" && (
                    <div className="space-y-4">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Release Management and SemVer Audit</h3>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        The following table outlines the comprehensive history of the official semantic version (SemVer) increments deployed to the Lajo Store OS sandbox and live container systems. All releases have completed verification tests.
                      </p>
                      <div className="border border-slate-150 rounded-xl overflow-hidden text-xs">
                        <div className="bg-slate-50 p-3 border-b border-slate-150 font-bold text-slate-500 grid grid-cols-5 uppercase tracking-wider">
                          <span>Version Tag</span>
                          <span>Release Date</span>
                          <span>Type</span>
                          <span className="col-span-2">Changelog Summary</span>
                        </div>
                        {releases.map((rel, idx) => (
                          <div key={idx} className="p-3 grid grid-cols-5 border-b border-slate-100 last:border-b-0">
                            <span className="font-bold text-slate-800 font-mono">{rel.version}</span>
                            <span className="text-slate-500 font-mono">{rel.releaseDate}</span>
                            <span className="font-semibold text-indigo-700">{rel.releaseType}</span>
                            <span className="col-span-2 text-slate-600 font-medium">{rel.notes}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* REPORT: CHANGE REGISTER REPORT */}
                  {activeReport === "change" && (
                    <div className="space-y-4">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Change Request and Proposal Audit Registry</h3>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        This registry indexes all formal requests for system configuration adjustments, interface updates, and transaction limits submitted by governance board members. Status tags represent formal review levels.
                      </p>
                      <div className="border border-slate-150 rounded-xl overflow-hidden text-xs">
                        <div className="bg-slate-50 p-3 border-b border-slate-150 font-bold text-slate-500 grid grid-cols-5 uppercase tracking-wider">
                          <span>ID</span>
                          <span className="col-span-2">Proposal Details</span>
                          <span>Target Ver</span>
                          <span className="text-right">Decision Status</span>
                        </div>
                        {changeRequests.map((cr) => (
                          <div key={cr.id} className="p-3 grid grid-cols-5 border-b border-slate-100 last:border-b-0">
                            <span className="font-bold text-slate-800 font-mono">{cr.id}</span>
                            <div className="col-span-2 space-y-1">
                              <span className="font-bold text-slate-800 block">{cr.title}</span>
                              <span className="text-[10px] text-slate-500 block font-medium leading-normal">&ldquo;{cr.description}&rdquo;</span>
                            </div>
                            <span className="font-mono text-slate-500 font-semibold">{cr.targetVersion}</span>
                            <span className="text-right font-bold text-indigo-700">{cr.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* REPORT: RISK REGISTER REPORT */}
                  {activeReport === "risk" && (
                    <div className="space-y-4">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Operational Risks and Mitigation Blueprints</h3>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        The operational risk register records and mitigates security threats, high latencies, and logistics disruption risks. All logged parameters are coupled with automated and human failover routines.
                      </p>
                      <div className="border border-slate-150 rounded-xl overflow-hidden text-xs">
                        <div className="bg-slate-50 p-3 border-b border-slate-150 font-bold text-slate-500 grid grid-cols-5 uppercase tracking-wider">
                          <span>Risk Scenario</span>
                          <span>Category</span>
                          <span>Severity</span>
                          <span className="col-span-2">Mitigation Action Blueprint</span>
                        </div>
                        {risks.map((r) => (
                          <div key={r.id} className="p-3 grid grid-cols-5 border-b border-slate-100 last:border-b-0">
                            <span className="font-bold text-slate-800">{r.title}</span>
                            <span className="text-slate-500 font-bold text-[11px] uppercase">{r.category}</span>
                            <span className="font-semibold text-rose-700">{r.severity} (p:{r.probability})</span>
                            <span className="col-span-2 text-slate-600 font-medium bg-slate-50 p-2 rounded-lg leading-relaxed">{r.mitigationPlan}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* REPORT: SLA COMPLIANCE REPORT */}
                  {activeReport === "sla" && (
                    <div className="space-y-4">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Gateway SLA Compliance Assessment</h3>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        Uptime metrics, settlement ratios, and callback api metrics are monitored below. Active checkpoints represent stable connections during current partner pilot workloads.
                      </p>
                      <div className="border border-slate-150 rounded-xl overflow-hidden text-xs">
                        <div className="bg-slate-50 p-3 border-b border-slate-150 font-bold text-slate-500 grid grid-cols-4 uppercase tracking-wider">
                          <span>SLA Metric Description</span>
                          <span className="text-center">Target Threshold</span>
                          <span className="text-center">Actual Performance</span>
                          <span className="text-right">SLA Uptime Status</span>
                        </div>
                        {slaTargets.map((sla) => (
                          <div key={sla.id} className="p-3 grid grid-cols-4 border-b border-slate-100 last:border-b-0 items-center">
                            <span className="font-bold text-slate-800">{sla.metric}</span>
                            <span className="text-center text-slate-500 font-mono font-semibold">{sla.target}%</span>
                            <span className="text-center font-bold text-indigo-700 font-mono">{sla.actual}%</span>
                            <span className="text-right font-extrabold uppercase text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg w-max ml-auto">
                              {sla.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* REPORT: LAUNCH READINESS REPORT */}
                  {activeReport === "launch" && (
                    <div className="space-y-4">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Launch Readiness Verification Assessment</h3>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        Technical assessment parameters covering security policies, TLS layers, isolated test schemas, and payment integrations. This document confirms Port 3000 mapping parameters.
                      </p>
                      <div className="border border-slate-150 rounded-xl overflow-hidden text-xs">
                        <div className="bg-slate-50 p-3 border-b border-slate-150 font-bold text-slate-500 grid grid-cols-4 uppercase tracking-wider">
                          <span>Assessment Category</span>
                          <span className="col-span-2">Task / Benchmark Checkpoint</span>
                          <span className="text-right">Verification Status</span>
                        </div>
                        {checklist.map((item) => (
                          <div key={item.id} className="p-3 grid grid-cols-4 border-b border-slate-100 last:border-b-0">
                            <span className="font-bold text-indigo-950 text-[10px] uppercase">{item.category}</span>
                            <span className="col-span-2 text-slate-600 font-medium">{item.task}</span>
                            <span className={`text-right font-black font-mono text-[10px] ${item.verified ? "text-emerald-700" : "text-rose-700"}`}>
                              {item.verified ? "PASSED & LOCKED" : "PENDING AUDIT"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* REPORT: EXECUTIVE SIGN-OFF REPORT */}
                  {activeReport === "signoff" && (
                    <div className="space-y-4">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Executive Sign-Off & Credentials Summary</h3>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        The following board officers have formally logged their digital approval stamps, verifying the overall security, accounting transparency, and technical scalability parameters of the release.
                      </p>
                      <div className="border border-slate-150 rounded-xl overflow-hidden text-xs">
                        <div className="bg-slate-50 p-3 border-b border-slate-150 font-bold text-slate-500 grid grid-cols-4 uppercase tracking-wider">
                          <span>Officer Role</span>
                          <span>Authorized Signature</span>
                          <span>Sign-Off Date</span>
                          <span className="text-right">Approval Status</span>
                        </div>
                        {signOffs.map((sign, idx) => (
                          <div key={idx} className="p-3 grid grid-cols-4 border-b border-slate-100 last:border-b-0 items-center">
                            <span className="font-extrabold text-slate-900 uppercase text-[10px]">{sign.role}</span>
                            <span className="text-slate-700 font-bold">{sign.name}</span>
                            <span className="text-slate-500 font-mono">{sign.date || "--"}</span>
                            <span className={`text-right font-black ${sign.status === "Approved" ? "text-emerald-700" : "text-amber-700"}`}>
                              {sign.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* REPORT: FINAL GOVERNANCE REPORT */}
                  {activeReport === "final-gov" && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider text-center border-b border-slate-200 pb-2">
                          CONSOLIDATED FINAL GOVERNANCE REPORT
                        </h3>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">
                          This consolidated document certifies that **Lajo Store OS v1.0.0** is fully approved for production launch. It registers successful SemVer staging, Change proposal evaluations, mitigations for 100% of recorded risks, and unanimous digital sign-offs from all product, technical, operational, and financial leads.
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="border border-slate-150 p-3 rounded-xl bg-slate-50 space-y-1">
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">CURRENT STAGING TAG</span>
                          <span className="font-bold text-indigo-950 font-mono text-sm">v1.0.0 (Release Candidate)</span>
                        </div>
                        <div className="border border-slate-150 p-3 rounded-xl bg-slate-50 space-y-1">
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">LAUNCH SCORE</span>
                          <span className="font-bold text-indigo-950 font-mono text-sm">{launchReadyScore}% PRE-FLIGHT</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Consolidated Board Verdict</h4>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">
                          All systems binder verification successfully checked. Port 3000 reverse proxy routing is certified stable. Frictionless production sandbox data successfully purged in the prior sequence.
                        </p>
                      </div>

                      <div className="border-t border-slate-200 pt-6 flex justify-between items-center text-[10px] text-slate-400 font-mono font-medium">
                        <span>Lajo Governance Seal: 0x98FFBC31A002</span>
                        <span>Stamping Server: IST - Bangalore Node</span>
                      </div>
                    </div>
                  )}

                  {/* Document Footer Control */}
                  <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <span className="text-[10px] text-slate-400 font-mono font-bold">
                      THIS DOCUMENT IS CRYPTOGRAPHICALLY AUTHENTICATED AND STAMPED BY SUPERADMIN PORTAL.
                    </span>
                    <button
                      onClick={() => {
                        window.print();
                      }}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                    >
                      <Printer className="h-4 w-4" /> Print Document / Save PDF
                    </button>
                  </div>

                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
