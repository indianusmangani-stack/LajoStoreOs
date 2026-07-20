/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Users,
  TrendingUp,
  Target,
  BarChart2,
  Calendar,
  MessageSquare,
  Award,
  Plus,
  Send,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Search,
  Filter,
  CheckSquare,
  ChevronRight,
  Database,
  Code,
  Sliders,
  UserCheck,
  Building,
  Mail,
  Phone,
  ArrowRight,
  Sparkles,
  Ticket,
  Percent,
  Gift,
  RefreshCw,
  Heart,
  PlusCircle,
  Trash2,
  Share2,
  Settings,
  Star,
  Check,
  X,
  FileCode,
  LayoutGrid,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  LineChart,
  Line,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { crmSdk, POSTGRESQL_CRM_SCHEMA_DDL, CRM_ER_DIAGRAM_MERMAID } from "../application/crmSdk";
import { customerSdk } from "../application/customerSdk";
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
} from "../domain/crmTypes";

export default function CrmEngagementManager({ isSuperAdminDevMode }: { isSuperAdminDevMode?: boolean }) {
  // Global Workspace Switcher State
  const [selectedBranch, setSelectedBranch] = useState<string>("BR-BOM-01");
  const branches = [
    { id: "BR-BOM-01", name: "Mumbai Hyperlocal Core" },
    { id: "BR-DEL-01", name: "Delhi NCR Outer Circle" },
    { id: "BR-BLR-01", name: "Bangalore Whitefield Hub" },
  ];

  // Tab State
  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "customer360"
    | "leads"
    | "opportunities"
    | "campaigns"
    | "feedback"
    | "groups"
    | "apiPlayground"
  >("dashboard");

  useEffect(() => {
    if (isSuperAdminDevMode === false && activeTab === "apiPlayground") {
      setActiveTab("dashboard");
    }
  }, [isSuperAdminDevMode, activeTab]);

  // Force re-render tick
  const [tick, setTick] = useState<number>(0);
  const forceUpdate = () => setTick((t) => t + 1);

  // Read CRM Data
  const leads = crmSdk.getLeads();
  const opportunities = crmSdk.getOpportunities();
  const notes = crmSdk.getNotes();
  const tasks = crmSdk.getTasks();
  const tickets = crmSdk.getSupportTickets();
  const feedbacks = crmSdk.getFeedbacks();
  const campaigns = crmSdk.getCampaigns();
  const coupons = crmSdk.getCoupons();
  const giftCards = crmSdk.getGiftCards();
  const customerTagsMap = crmSdk.getCustomerTagsMap();
  const reports = crmSdk.getReports();

  // Selected entities for drill-down details
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("id_aarav_sharma");
  const [selectedLeadId, setSelectedLeadId] = useState<string>("");

  // Modals / Form Triggers
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [isAddTicketOpen, setIsAddTicketOpen] = useState(false);
  const [isAddCampaignOpen, setIsAddCampaignOpen] = useState(false);
  const [isAddFeedbackOpen, setIsAddFeedbackOpen] = useState(false);

  // Form states - Lead Capture
  const [leadName, setLeadName] = useState("");
  const [leadBusiness, setLeadBusiness] = useState("");
  const [leadMobile, setLeadMobile] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadSource, setLeadSource] = useState<LeadSource>("Website");
  const [leadPriority, setLeadPriority] = useState<LeadPriority>("Medium");
  const [leadNotes, setLeadNotes] = useState("");

  // Form states - Pre-Sales Qualification Selectors
  const [qualifyLeadId, setQualifyLeadId] = useState<string>("");
  const [qualifyGroup, setQualifyGroup] = useState<"Retail" | "VIP" | "Wholesale" | "Corporate">("Retail");

  // Form states - Notes Ingestion
  const [noteCustomerId, setNoteCustomerId] = useState<string>("");
  const [noteText, setNoteText] = useState("");

  // Form states - CRM Follow-Up Task
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [taskTargetType, setTaskTargetType] = useState<"customer" | "lead">("customer");
  const [taskTargetId, setTaskTargetId] = useState("");

  // Form states - Support Ticket Ingestion
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketCategory, setTicketCategory] = useState<SupportCategory>("General");
  const [ticketPriority, setTicketPriority] = useState<SupportPriority>("Medium");
  const [ticketDesc, setTicketDesc] = useState("");

  // Form states - CSAT NPS Submission
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackNps, setFeedbackNps] = useState<number>(10);
  const [feedbackCategory, setFeedbackCategory] = useState<FeedbackCategory>("General");
  const [feedbackText, setFeedbackText] = useState("");

  // Form states - Campaign Construction
  const [campName, setCampName] = useState("");
  const [campType, setCampType] = useState<CampaignType>("Broadcast");
  const [campSegment, setCampSegment] = useState<string>("All");
  const [campChannel, setCampChannel] = useState<CommunicationChannel>("EMAIL");
  const [campTemplate, setCampTemplate] = useState<string>("TMP_B2B_GENERIC");
  const [campCoupon, setCampCoupon] = useState<string>("WELCOME10");

  // Form states - Tag Ingestion
  const [newTagText, setNewTagText] = useState("");

  // API Playground states
  const [apiMethod, setApiMethod] = useState<"GET" | "POST" | "PUT" | "DELETE">("GET");
  const [apiPath, setApiPath] = useState("/api/v1/crm/dashboard");
  const [apiPayload, setApiPayload] = useState(
    JSON.stringify(
      {
        name: "Acme Distribution Group",
        businessName: "Acme Corp Ltd",
        mobile: "9876543200",
        email: "contact@acme.com",
        source: "Referral",
        priority: "High",
        branchId: "BR-BOM-01",
      },
      null,
      2
    )
  );
  const [apiResponseStatus, setApiResponseStatus] = useState<number | null>(null);
  const [apiResponseBody, setApiResponseBody] = useState<any>(null);

  // Synchronize lead selection dropdown
  useEffect(() => {
    if (leads.length > 0 && !selectedLeadId) {
      setSelectedLeadId(leads[0].id);
    }
  }, [leads, selectedLeadId]);

  // Aggregate Customer 360 & Unified Timeline
  const customer360 = crmSdk.getCustomer360Profile(selectedCustomerId);
  const timeline = crmSdk.getCustomerTimeline(selectedCustomerId);

  // Custom Operations Handlers
  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName || !leadMobile) {
      alert("Lead Name and Mobile are strictly required.");
      return;
    }
    crmSdk.captureLead({
      name: leadName,
      businessName: leadBusiness || undefined,
      mobile: leadMobile,
      email: leadEmail || undefined,
      source: leadSource,
      status: "New",
      priority: leadPriority,
      assignedToUserId: "id_lajo_admin",
      branchId: selectedBranch,
      notes: leadNotes || undefined,
    });
    // Reset Form
    setLeadName("");
    setLeadBusiness("");
    setLeadMobile("");
    setLeadEmail("");
    setLeadNotes("");
    setIsAddLeadOpen(false);
    forceUpdate();
  };

  const handleQualifyLead = (leadId: string) => {
    if (!leadId) return;
    try {
      const result = crmSdk.qualifyLead(leadId, qualifyGroup);
      setSelectedCustomerId(result.identityId);
      setActiveTab("customer360");
      forceUpdate();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddCrmNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText) return;
    crmSdk.addNote({
      customerId: noteCustomerId || undefined,
      leadId: undefined,
      authorName: "Administrator",
      noteText,
      isSystemGenerated: false,
    });
    setNoteText("");
    setIsAddNoteOpen(false);
    forceUpdate();
  };

  const handleScheduleTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle || !taskDueDate) {
      alert("Task Title and Due Date are required.");
      return;
    }
    crmSdk.scheduleFollowUp({
      title: taskTitle,
      description: taskDesc || undefined,
      dueDate: taskDueDate,
      assignedTo: taskAssignee || "Admin Sophia",
      customerId: taskTargetType === "customer" ? taskTargetId : undefined,
      leadId: taskTargetType === "lead" ? taskTargetId : undefined,
    });
    setTaskTitle("");
    setTaskDesc("");
    setTaskDueDate("");
    setTaskAssignee("");
    setIsAddTaskOpen(false);
    forceUpdate();
  };

  const handleCreateSupportTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketDesc) {
      alert("Subject and Description are required.");
      return;
    }
    crmSdk.createSupportTicket({
      customerId: selectedCustomerId,
      category: ticketCategory,
      subject: ticketSubject,
      description: ticketDesc,
      priority: ticketPriority,
      status: "Open",
    });
    setTicketSubject("");
    setTicketDesc("");
    setIsAddTicketOpen(false);
    forceUpdate();
  };

  const handleAddFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText) {
      alert("Feedback review details cannot be left blank.");
      return;
    }
    crmSdk.submitFeedback({
      customerId: selectedCustomerId,
      rating: feedbackRating,
      npsScore: feedbackNps,
      category: feedbackCategory,
      feedbackText,
    });
    setFeedbackText("");
    setIsAddFeedbackOpen(false);
    forceUpdate();
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName) {
      alert("Campaign Name is required.");
      return;
    }
    crmSdk.createCampaign({
      name: campName,
      type: campType,
      audienceSegment: campSegment,
      communicationChannel: campChannel,
      templateCode: campTemplate,
      couponId: campCoupon || undefined,
    });
    setCampName("");
    setIsAddCampaignOpen(false);
    forceUpdate();
  };

  const handleTriggerCampaignSend = (campId: string) => {
    try {
      crmSdk.executeCampaignSend(campId);
      forceUpdate();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleTriggerAddTag = (customerId: string) => {
    if (!newTagText.trim()) return;
    crmSdk.tagCustomer(customerId, newTagText.trim());
    setNewTagText("");
    forceUpdate();
  };

  const handleTriggerRemoveTag = (customerId: string, tag: string) => {
    crmSdk.untagCustomer(customerId, tag);
    forceUpdate();
  };

  const executeApiRequestSim = () => {
    setApiResponseStatus(null);
    setApiResponseBody(null);
    try {
      let parsedPayload = null;
      if (apiPayload && (apiMethod === "POST" || apiMethod === "PUT")) {
        parsedPayload = JSON.parse(apiPayload);
      }
      const response = crmSdk.simulateApiCall(apiMethod, apiPath, parsedPayload);
      setApiResponseStatus(response.status);
      setApiResponseBody(response.body);
      forceUpdate();
    } catch (err: any) {
      setApiResponseStatus(500);
      setApiResponseBody({ error: `JSON Parse error or core REST API failure: ${err.message}` });
    }
  };

  // Recharts Seed Data Processors
  const funnelChartData = [
    { name: "Leads Ingested", value: reports.funnel.totalLeads },
    { name: "Contacted Stage", value: reports.funnel.byStatus.Contacted + reports.funnel.byStatus.Qualified + reports.funnel.byStatus.Proposal + reports.funnel.byStatus.Won },
    { name: "Proposal Drafted", value: reports.funnel.byStatus.Proposal + reports.funnel.byStatus.Won },
    { name: "Acquired Customers", value: reports.funnel.byStatus.Won },
  ];

  const npsDistributionData = [
    { name: "Detractors (0-6)", value: reports.nps.detractors, color: "#ef4444" },
    { name: "Passives (7-8)", value: reports.nps.passives, color: "#f59e0b" },
    { name: "Promoters (9-10)", value: reports.nps.promoters, color: "#10b981" },
  ];

  const tierChartData = Object.entries(reports.loyaltyTiers).map(([tier, count]) => ({
    name: tier,
    value: count,
  }));

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

  return (
    <div id="crm-manager-root" className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      {/* HEADER BAR */}
      <header className="border-b border-slate-800 bg-slate-950 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-600 to-violet-500 p-2.5 rounded-2xl shadow-lg shadow-indigo-900/30">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              LAJO CRM & ENGAGEMENT HUB
            </h1>
            <p className="text-xs text-slate-400 font-medium">Phase 20 - Enterprise Relationship & CSAT Engine</p>
          </div>
        </div>

        {/* WORKSPACE SWITCHER */}
        <div id="workspace-switcher-crm" className="flex items-center gap-3 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-xl">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Workspace</span>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="text-xs font-semibold text-indigo-400 bg-transparent border-none outline-hidden focus:ring-0 cursor-pointer"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id} className="bg-slate-900 text-slate-100">
                  {b.name} ({b.id})
                </option>
              ))}
            </select>
          </div>
          <div className="h-6 w-[1px] bg-slate-800" />
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono text-slate-400">SaaS Node Live</span>
          </div>
        </div>
      </header>

      {/* WORKSPACE TABS */}
      <nav className="border-b border-slate-800 bg-slate-950/60 px-6 py-2 flex flex-wrap gap-1.5 overflow-x-auto">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "dashboard"
              ? "bg-slate-800 text-white border-b-2 border-indigo-500 shadow-md"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          <LayoutGrid className="h-4 w-4 text-indigo-400" />
          CRM Dashboard
        </button>
        <button
          onClick={() => setActiveTab("customer360")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "customer360"
              ? "bg-slate-800 text-white border-b-2 border-indigo-500 shadow-md"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          <UserCheck className="h-4 w-4 text-indigo-400" />
          Customer 360 & Timeline
        </button>
        <button
          onClick={() => setActiveTab("leads")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "leads"
              ? "bg-slate-800 text-white border-b-2 border-indigo-500 shadow-md"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          <Target className="h-4 w-4 text-indigo-400" />
          Lead Pipeline
        </button>
        <button
          onClick={() => setActiveTab("opportunities")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "opportunities"
              ? "bg-slate-800 text-white border-b-2 border-indigo-500 shadow-md"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          <TrendingUp className="h-4 w-4 text-indigo-400" />
          Opportunities (Deals)
        </button>
        <button
          onClick={() => setActiveTab("campaigns")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "campaigns"
              ? "bg-slate-800 text-white border-b-2 border-indigo-500 shadow-md"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          <Send className="h-4 w-4 text-indigo-400" />
          Campaigns & Comm Center
        </button>
        <button
          onClick={() => setActiveTab("feedback")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "feedback"
              ? "bg-slate-800 text-white border-b-2 border-indigo-500 shadow-md"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          <MessageSquare className="h-4 w-4 text-indigo-400" />
          Feedback & NPS
        </button>
        <button
          onClick={() => setActiveTab("groups")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
            activeTab === "groups"
              ? "bg-slate-800 text-white border-b-2 border-indigo-500 shadow-md"
              : "text-slate-400 hover:text-white hover:bg-slate-900"
          }`}
        >
          <Building className="h-4 w-4 text-indigo-400" />
          Customer Groups
        </button>
        {isSuperAdminDevMode !== false && (
          <button
            onClick={() => setActiveTab("apiPlayground")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "apiPlayground"
                ? "bg-slate-800 text-white border-b-2 border-indigo-500 shadow-md"
                : "text-slate-400 hover:text-white hover:bg-slate-900"
            }`}
          >
            <Database className="h-4 w-4 text-indigo-400" />
            REST API & Schema Viewer
          </button>
        )}
      </nav>

      {/* CORE WORKSPACE CONTENT */}
      <main className="p-6 max-w-7xl mx-auto space-y-6">
        {/* ==================== 1. CRM DASHBOARD TAB ==================== */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* QUICK STATS GRIDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Active Customers</span>
                  <div className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
                    <Users className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-white">{reports.customerCount}</span>
                  <span className="text-xs text-emerald-400 font-bold">+{reports.activeRate}% active</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-2">Drawn in real-time from CustomerIdentity SDK</p>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Funnel Conversion</span>
                  <div className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Target className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-white">{reports.funnel.conversionRate}%</span>
                  <span className="text-xs text-indigo-400 font-bold">Lajo Average</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-2">Leads captured converted to customer logins</p>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pipeline Deal Value</span>
                  <div className="p-1.5 bg-violet-500/10 text-violet-400 rounded-lg">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-white">₹{(reports.pipeline.totalValue / 1000).toFixed(0)}k</span>
                  <span className="text-xs text-violet-400 font-bold">Active stage</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-2">Sum of active sales negotiation deals</p>
              </div>

              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Customer Satisfaction</span>
                  <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg">
                    <Star className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-white">NPS {reports.nps.score}</span>
                  <span className="text-xs text-amber-400 font-bold">Excellent Index</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-2">NPS score averaged from reviews & feedback</p>
              </div>
            </div>

            {/* CHARTS CONTAINER */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Funnel chart */}
              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <BarChart2 className="h-4 w-4 text-indigo-400" />
                  Lead Funnel Velocity & Conversion
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={funnelChartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }} />
                      <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]}>
                        {funnelChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 3 ? "#10b981" : "#4f46e5"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* NPS Score Distribution */}
              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-indigo-400" />
                  CSAT Reviews & Net Promoter Score Analysis
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={npsDistributionData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {npsDistributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }} />
                      <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* GRID LOWER - QUICK ACTIONS & INTEGRATION ALERTS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quick action tools */}
              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl lg:col-span-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-400" />
                    Staff CRM Quick Actions
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      onClick={() => setIsAddLeadOpen(true)}
                      className="w-full flex items-center justify-between text-left px-4 py-3 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-xs font-semibold text-slate-200 transition-all hover:-translate-y-0.5"
                    >
                      <span className="flex items-center gap-2">
                        <PlusCircle className="h-4 w-4 text-indigo-400" />
                        Capture Inbound Lead
                      </span>
                      <ChevronRight className="h-3 w-3 text-slate-500" />
                    </button>
                    <button
                      onClick={() => {
                        setNoteCustomerId(selectedCustomerId);
                        setIsAddNoteOpen(true);
                      }}
                      className="w-full flex items-center justify-between text-left px-4 py-3 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-xs font-semibold text-slate-200 transition-all hover:-translate-y-0.5"
                    >
                      <span className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-teal-400" />
                        Log Customer note
                      </span>
                      <ChevronRight className="h-3 w-3 text-slate-500" />
                    </button>
                    <button
                      onClick={() => {
                        setTaskTargetType("customer");
                        setTaskTargetId(selectedCustomerId);
                        setIsAddTaskOpen(true);
                      }}
                      className="w-full flex items-center justify-between text-left px-4 py-3 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-xs font-semibold text-slate-200 transition-all hover:-translate-y-0.5"
                    >
                      <span className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-purple-400" />
                        Schedule Follow-Up Task
                      </span>
                      <ChevronRight className="h-3 w-3 text-slate-500" />
                    </button>
                    <button
                      onClick={() => setIsAddCampaignOpen(true)}
                      className="w-full flex items-center justify-between text-left px-4 py-3 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-xs font-semibold text-slate-200 transition-all hover:-translate-y-0.5"
                    >
                      <span className="flex items-center gap-2">
                        <Send className="h-4 w-4 text-emerald-400" />
                        Construct Promo Campaign
                      </span>
                      <ChevronRight className="h-3 w-3 text-slate-500" />
                    </button>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between bg-indigo-950/20 -mx-5 -mb-5 p-4 rounded-b-2xl">
                  <div className="flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-indigo-400 animate-spin-slow" />
                    <span className="text-[10px] text-slate-400">Campaign automated engine</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">ACTIVE</span>
                </div>
              </div>

              {/* CRM alerts / support queue */}
              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    Escalated Support & Engagement Actions
                  </h3>
                  <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                    {tickets.filter(t => t.status !== "Resolved").length} Active Tickets
                  </span>
                </div>

                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {tickets.map((t) => (
                    <div key={t.id} className="p-3 bg-slate-900 border border-slate-850 rounded-xl flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`h-2 w-2 rounded-full ${t.priority === "High" ? "bg-red-500 animate-ping" : "bg-amber-500"}`} />
                          <span className="text-xs font-bold text-white">{t.subject}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{t.description}</p>
                        <div className="flex items-center gap-3 text-[10px] text-slate-500">
                          <span>Cat: {t.category}</span>
                          <span>•</span>
                          <span>Registered to: <strong className="text-slate-300 font-mono">{t.customerId.split("_")[1]?.toUpperCase()}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {t.status !== "Resolved" ? (
                          <button
                            onClick={() => {
                              crmSdk.updateTicketStatus(t.id, "Resolved", "Staff resolved via crm quick workspace desk");
                              forceUpdate();
                            }}
                            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-emerald-500/20"
                          >
                            Resolve
                          </button>
                        ) : (
                          <span className="bg-slate-850 text-slate-500 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-slate-800">
                            Closed
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 2. CUSTOMER 360 PROFILE TAB ==================== */}
        {activeTab === "customer360" && (
          <div className="space-y-6">
            {/* DRILL DOWN HEADER SELECTOR */}
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-indigo-400" />
                <span className="text-sm font-semibold text-slate-200">Inspect Customer Relationship Profile</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">Select Identity:</span>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold text-white py-1.5 px-3 focus:ring-1 focus:ring-indigo-500 outline-hidden"
                >
                  {customerSdk.getIdentities().filter(i => !i.isDeleted).map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.id.split("_")[1]?.toUpperCase()} ({i.mobileNumber})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* PROFILE GRID LAYOUT */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Profile Card details */}
              <div className="space-y-6 lg:col-span-1">
                {/* 360 card */}
                <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl relative">
                  <div className="flex items-start gap-4">
                    <img
                      src={customer360.profile?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120"}
                      referrerPolicy="no-referrer"
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-indigo-500/30 shadow-lg"
                      alt="Avatar"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h2 className="text-base font-bold text-white">{customer360.profile?.name}</h2>
                        {customer360.loyalty && (
                          <span className="bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider">
                            {customer360.loyalty.tier}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 font-mono">{customer360.identity?.email}</p>
                      <p className="text-xs text-slate-400 font-mono">{customer360.identity?.mobileNumber}</p>
                    </div>
                  </div>

                  {/* Tags panel */}
                  <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Relationship Labels / Tags</span>
                    <div className="flex flex-wrap gap-1">
                      {customer360.tags.map((tag) => (
                        <span key={tag} className="bg-slate-900 border border-slate-800 text-indigo-400 text-[10px] font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1">
                          {tag}
                          <button
                            onClick={() => handleTriggerRemoveTag(selectedCustomerId, tag)}
                            className="text-slate-500 hover:text-red-400 ml-0.5"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      <div className="flex items-center gap-1 mt-1 w-full">
                        <input
                          type="text"
                          placeholder="New Label..."
                          value={newTagText}
                          onChange={(e) => setNewTagText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleTriggerAddTag(selectedCustomerId);
                          }}
                          className="bg-slate-900 border border-slate-800 rounded-lg text-[10px] px-2 py-1 text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-indigo-500 w-full"
                        />
                        <button
                          onClick={() => handleTriggerAddTag(selectedCustomerId)}
                          className="p-1 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg"
                        >
                          <Plus className="h-3 w-3 text-indigo-400" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Business details */}
                  {customer360.business && (
                    <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-1.5">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                        <Building className="h-3.5 w-3.5 text-indigo-400" />
                        Corporate / B2B profile
                      </span>
                      <p className="text-xs font-bold text-white">{customer360.business.businessName}</p>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 mt-1">
                        <div>
                          <span>Credit Limit</span>
                          <p className="font-semibold text-slate-200">₹{customer360.business.creditLimit}</p>
                        </div>
                        <div>
                          <span>Terms</span>
                          <p className="font-semibold text-slate-200">{customer360.business.creditTermDays} Days Net</p>
                        </div>
                        {customer360.business.gstin && (
                          <div className="col-span-2">
                            <span>GSTIN</span>
                            <p className="font-mono text-slate-200">{customer360.business.gstin}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Address default */}
                  {customer360.addresses.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Default Billing Address</span>
                      <p className="text-xs text-slate-300">
                        {customer360.addresses[0].addressLine1}, {customer360.addresses[0].city} - {customer360.addresses[0].pincode}
                      </p>
                    </div>
                  )}

                  {/* Consent Checkbox Status indicators */}
                  <div className="mt-5 pt-4 border-t border-slate-800/80">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Consent & Comm Preferences</span>
                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-lg">
                        <CheckCircle className={`h-3.5 w-3.5 ${customer360.consent?.marketingConsent ? "text-emerald-500" : "text-slate-600"}`} />
                        <span className="text-slate-300">Promo Consent</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-lg">
                        <CheckCircle className={`h-3.5 w-3.5 ${customer360.consent?.termsAccepted ? "text-emerald-500" : "text-slate-600"}`} />
                        <span className="text-slate-300">Terms Approved</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-lg col-span-2">
                        <span className="text-slate-400 font-mono mr-1">Active channels:</span>
                        <div className="flex gap-1">
                          {customer360.preference?.smsEnabled && <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-1 py-0.2 rounded font-bold">SMS</span>}
                          {customer360.preference?.emailEnabled && <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-1 py-0.2 rounded font-bold">EMAIL</span>}
                          {customer360.preference?.whatsAppEnabled && <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-1 py-0.2 rounded font-bold">WA</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Loyalty profile wallet integration */}
                <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl space-y-4">
                  <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
                    <span>Loyalty & Wallet Integration</span>
                    <Award className="h-4 w-4 text-indigo-400" />
                  </h3>

                  <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">Accrued Points</span>
                      <span className="text-2xl font-extrabold text-white">{customer360.loyalty?.currentPoints || 0}</span>
                    </div>
                    <button
                      onClick={() => {
                        const amtStr = prompt("Enter adjustment points (e.g. 100 or -50):");
                        if (!amtStr) return;
                        const amt = parseInt(amtStr);
                        if (isNaN(amt)) return;
                        crmSdk.updateCustomerLoyaltyPoints(selectedCustomerId, amt, "Staff manual ledger adjustments via desk terminal");
                        forceUpdate();
                      }}
                      className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1 px-3 rounded-lg text-xs"
                    >
                      Adjust Points
                    </button>
                  </div>

                  {/* Gift Card List */}
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <Gift className="h-3.5 w-3.5 text-indigo-400" />
                      Gift Cards & Vouchers ({giftCards.filter(g => g.customerId === selectedCustomerId).length})
                    </span>
                    <div className="space-y-1.5">
                      {giftCards.filter(g => g.customerId === selectedCustomerId).map((card) => (
                        <div key={card.id} className="p-2.5 bg-slate-900 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                          <div className="space-y-0.5">
                            <span className="font-mono font-bold text-white">{card.code}</span>
                            <span className="block text-[9px] text-slate-400">Expires: {card.expiryDate}</span>
                          </div>
                          <span className="font-bold text-emerald-400">₹{card.balance}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* CRM TIMELINE LOG */}
              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl lg:col-span-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <Clock className="h-4 w-4 text-indigo-400" />
                      Unified Relationship & Activity Timeline
                    </h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setNoteCustomerId(selectedCustomerId);
                          setIsAddNoteOpen(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"
                      >
                        <Plus className="h-3.5 w-3.5 text-indigo-400" />
                        Staff Note
                      </button>
                      <button
                        onClick={() => setIsAddFeedbackOpen(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-white" />
                        Log CSAT Review
                      </button>
                    </div>
                  </div>

                  {/* TIMELINE LIST */}
                  <div className="space-y-5 max-h-[580px] overflow-y-auto pr-2 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-800">
                    {timeline.length === 0 ? (
                      <div className="text-center py-10 text-slate-500 text-xs">
                        No relationship timeline events pre-populated for this identity yet.
                      </div>
                    ) : (
                      timeline.map((item) => (
                        <div key={item.id} className="relative pl-8 group">
                          {/* Circle indicators */}
                          <div className={`absolute left-[5px] top-1 h-3.5 w-3.5 rounded-full border-2 border-slate-950 flex items-center justify-center transition-all group-hover:scale-110 ${
                            item.type === "Registration" ? "bg-indigo-500" :
                            item.type === "Order" ? "bg-emerald-500" :
                            item.type === "Return" ? "bg-amber-500" :
                            item.type === "Feedback" ? "bg-purple-500" :
                            item.type === "Support" ? "bg-red-500" : "bg-sky-500"
                          }`} />

                          <div className="space-y-1">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <span className="text-xs font-bold text-white">{item.title}</span>
                              <span className="text-[10px] text-slate-500 font-mono">{new Date(item.date).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs text-slate-400">{item.description}</p>
                            {item.meta && (
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[9px] font-mono font-bold bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.2 rounded">
                                  {JSON.stringify(item.meta)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80 text-[10px] text-slate-500 flex items-center justify-between">
                  <span>Aggregation index pulls from Customer, Delivery, Order and Payment SDK structures dynamically</span>
                  <span>Isolation tenant verified</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. LEAD MANAGEMENT TAB ==================== */}
        {activeTab === "leads" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Target className="h-4 w-4 text-indigo-400" />
                  Pre-Sales CRM Leads Funnel
                </h3>
                <p className="text-xs text-slate-500">Capture inbound client requests, qualify, and convert to system customer profile</p>
              </div>
              <button
                onClick={() => setIsAddLeadOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-xl flex items-center gap-1.5 transition-all"
              >
                <Plus className="h-4 w-4" />
                Capture Inbound Lead
              </button>
            </div>

            {/* LEADS LIST */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {leads.map((l) => (
                <div key={l.id} className="bg-slate-950/80 border border-slate-800 p-4.5 rounded-2xl space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                        l.status === "New" ? "bg-sky-500/10 text-sky-400 border border-sky-500/20" :
                        l.status === "Contacted" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                        l.status === "Qualified" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
                        l.status === "Won" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400"
                      }`}>
                        {l.status}
                      </span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded font-mono ${
                        l.priority === "Critical" ? "bg-red-500 text-white" :
                        l.priority === "High" ? "bg-amber-500 text-slate-950" : "bg-slate-900 text-slate-400"
                      }`}>
                        {l.priority}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">{l.name}</h4>
                      {l.businessName && (
                        <p className="text-xs text-indigo-400 font-medium flex items-center gap-1">
                          <Building className="h-3.5 w-3.5" />
                          {l.businessName}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-1 text-[11px] text-slate-400 font-mono">
                      <span className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-500" />
                        {l.mobile}
                      </span>
                      {l.email && (
                        <span className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-slate-500" />
                          {l.email}
                        </span>
                      )}
                    </div>

                    {l.notes && (
                      <p className="text-[11px] text-slate-400 bg-slate-900 p-2.5 rounded-xl border border-slate-850/80 italic">
                        "{l.notes}"
                      </p>
                    )}

                    <div className="text-[10px] text-slate-500">
                      <span>Source: <strong>{l.source}</strong></span>
                      <span className="mx-2">•</span>
                      <span>Branch: <strong>{l.branchId}</strong></span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center gap-1.5">
                    {l.status !== "Won" && l.status !== "Lost" ? (
                      <>
                        <button
                          onClick={() => {
                            setQualifyLeadId(l.id);
                            // Simple in-line prompt to select group
                            const g = prompt("Convert this lead! Enter Group Name: 'Retail', 'VIP', 'Wholesale', 'Corporate'");
                            if (g === "Retail" || g === "VIP" || g === "Wholesale" || g === "Corporate") {
                              crmSdk.qualifyLead(l.id, g);
                              forceUpdate();
                            } else {
                              alert("Invalid choice. Operation cancelled.");
                            }
                          }}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-2 rounded-lg text-xs"
                        >
                          Qualify & Convert
                        </button>
                        <button
                          onClick={() => {
                            crmSdk.updateLeadStatus(l.id, "Lost", "Customer opted out of sales trajectory.");
                            forceUpdate();
                          }}
                          className="bg-slate-900 border border-slate-800 text-slate-400 hover:text-red-400 hover:border-red-500/20 px-2.5 py-1.5 rounded-lg text-xs font-bold"
                        >
                          Lost
                        </button>
                      </>
                    ) : l.convertedCustomerId ? (
                      <div className="flex-1 flex items-center justify-between text-[11px] bg-emerald-500/5 border border-emerald-500/10 p-2 rounded-xl">
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckSquare className="h-3.5 w-3.5" />
                          Converted Account
                        </span>
                        <button
                          onClick={() => {
                            if (l.convertedCustomerId) {
                              setSelectedCustomerId(l.convertedCustomerId);
                              setActiveTab("customer360");
                            }
                          }}
                          className="text-indigo-400 hover:underline font-bold"
                        >
                          View 360 Profile
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 italic block text-center w-full py-1">
                        Archived trajectory: {l.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 4. OPPORTUNITIES TAB ==================== */}
        {activeTab === "opportunities" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-indigo-400" />
                  Wholesale & B2B Deals Pipeline
                </h3>
                <p className="text-xs text-slate-500">Track contract deal sizes, current negotiations, and projected sales closure metrics</p>
              </div>
            </div>

            {/* DEAL PIPELINE BY STAGES */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(["Discovery", "Proposal_Sent", "Negotiation", "Closed_Won"] as OpportunityStatus[]).map((stage) => {
                const stageOps = opportunities.filter((o) => o.status === stage);
                const stageTotal = stageOps.reduce((sum, o) => sum + o.dealSize, 0);

                return (
                  <div key={stage} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col space-y-4">
                    {/* Column Header */}
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                        {stage.replace("_", " ")}
                      </span>
                      <span className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full font-bold">
                        ₹{stageTotal.toLocaleString()}
                      </span>
                    </div>

                    {/* Column Cards */}
                    <div className="space-y-2 max-h-[450px] overflow-y-auto">
                      {stageOps.length === 0 ? (
                        <div className="text-center py-8 text-slate-600 text-xs italic">
                          No pipeline deals in this stage.
                        </div>
                      ) : (
                        stageOps.map((op) => (
                          <div key={op.id} className="p-3 bg-slate-900 border border-slate-850 rounded-xl space-y-2">
                            <div>
                              <span className="text-[10px] font-mono text-slate-500">Deal size:</span>
                              <p className="text-xs font-bold text-emerald-400">₹{op.dealSize.toLocaleString()}</p>
                            </div>
                            <h4 className="text-xs font-bold text-white line-clamp-1">{op.title}</h4>
                            <p className="text-[10px] text-slate-400 line-clamp-2">{op.description}</p>

                            <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
                              <span className="text-[9px] text-slate-500">Close projected: {op.closingDate}</span>
                              <select
                                value={op.status}
                                onChange={(e) => {
                                  crmSdk.updateOpportunityStatus(op.id, e.target.value as OpportunityStatus);
                                  forceUpdate();
                                }}
                                className="text-[9px] bg-slate-950 border border-slate-800 rounded text-slate-300 py-0.5 px-1 focus:outline-hidden"
                              >
                                <option value="Discovery">Discovery</option>
                                <option value="Proposal_Sent">Proposal</option>
                                <option value="Negotiation">Negotiation</option>
                                <option value="Closed_Won">Won</option>
                                <option value="Closed_Lost">Lost</option>
                              </select>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 5. CAMPAIGNS & COMMUNICATION CENTER ==================== */}
        {activeTab === "campaigns" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Send className="h-4 w-4 text-indigo-400" />
                  Targeted Promotions & Campaigns Broadcaster
                </h3>
                <p className="text-xs text-slate-500">Draft personalized bulk templates, select recipient segments, and dispatch through Platform Notification Queues</p>
              </div>
              <button
                onClick={() => setIsAddCampaignOpen(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-xl flex items-center gap-1.5 transition-all"
              >
                <Plus className="h-4 w-4" />
                Construct Campaign
              </button>
            </div>

            {/* CAMPAIGNS CARD GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {campaigns.map((c) => (
                <div key={c.id} className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      c.status === "Sent" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}>
                      {c.status}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">Created: {new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-white">{c.name}</h4>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-medium">
                      <span>Channel: <strong className="text-indigo-400">{c.communicationChannel}</strong></span>
                      <span>Audience Segment: <strong className="text-indigo-400">{c.audienceSegment}</strong></span>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-850/80 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Sent Count</span>
                      <span className="text-lg font-bold text-white">{c.metrics.sent}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Open Rate</span>
                      <span className="text-lg font-bold text-white">
                        {c.metrics.sent > 0 ? `${Math.round((c.metrics.opened / c.metrics.sent) * 100)}%` : "0%"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Click Rate</span>
                      <span className="text-lg font-bold text-white">
                        {c.metrics.sent > 0 ? `${Math.round((c.metrics.clicked / c.metrics.sent) * 100)}%` : "0%"}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">Template code: <code className="text-indigo-400 font-mono">{c.templateCode}</code></span>
                    </div>
                    {c.status !== "Sent" ? (
                      <button
                        onClick={() => handleTriggerCampaignSend(c.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-3.5 rounded-lg text-xs"
                      >
                        Broadcast Campaign
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500 italic">Dispatched {new Date(c.sentAt || "").toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 6. FEEDBACK & CSAT TAB ==================== */}
        {activeTab === "feedback" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-indigo-400" />
                  Direct Customer CSAT Reviews & NPS Audits
                </h3>
                <p className="text-xs text-slate-500">Monitor star ratings, suggestions, complaint logs and provide moderator audits</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Feedback list */}
              <div className="lg:col-span-2 space-y-4">
                {feedbacks.map((f) => (
                  <div key={f.id} className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-1.5">
                        <div className="flex gap-0.5 text-amber-500">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star key={idx} className={`h-4 w-4 ${idx < f.rating ? "fill-current" : "text-slate-700"}`} />
                          ))}
                        </div>
                        <span className="text-xs text-slate-400">NPS: <strong className="text-white font-mono">{f.npsScore}/10</strong></span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">{new Date(f.createdAt).toLocaleDateString()}</span>
                    </div>

                    <p className="text-xs text-slate-200 bg-slate-900/60 p-3 rounded-xl border border-slate-850">
                      "{f.feedbackText}"
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Category: <strong className="text-indigo-400">{f.category}</strong></span>
                      <span>Customer: <strong className="text-slate-300">{f.customerId.split("_")[1]?.toUpperCase()}</strong></span>
                    </div>

                    {f.reviewerName && (
                      <div className="bg-emerald-950/20 border border-emerald-500/10 p-2.5 rounded-xl text-[11px] text-emerald-400">
                        <strong>Reviewed by {f.reviewerName}:</strong> {f.reviewerNotes || "Verified testimonial candidate."}
                      </div>
                    )}

                    {!f.reviewerName && (
                      <div className="pt-2 border-t border-slate-800/60 flex justify-end">
                        <button
                          onClick={() => {
                            const notes = prompt("Enter moderation / review notes:");
                            if (notes === null) return;
                            crmSdk.reviewFeedback(f.id, "Admin Staff", notes);
                            forceUpdate();
                          }}
                          className="bg-slate-900 border border-slate-800 hover:border-emerald-500/30 text-xs font-bold text-slate-300 py-1 px-3 rounded-lg"
                        >
                          Audit Review
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* NPS Indicator Details */}
              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl space-y-4 lg:col-span-1 h-fit">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider block">NPS Score breakdown</h3>

                <div className="text-center py-6 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-xs text-slate-400 block uppercase font-bold">Consolidated NPS</span>
                  <span className="text-4xl font-extrabold text-white">{reports.nps.score}</span>
                  <p className="text-[10px] text-emerald-400 mt-1 font-semibold">Promoters - Detractors Ratio</p>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-emerald-400">
                    <span>Promoters (9-10)</span>
                    <span className="font-mono font-bold">{reports.nps.promoters}</span>
                  </div>
                  <div className="flex items-center justify-between text-amber-400">
                    <span>Passives (7-8)</span>
                    <span className="font-mono font-bold">{reports.nps.passives}</span>
                  </div>
                  <div className="flex items-center justify-between text-red-400">
                    <span>Detractors (0-6)</span>
                    <span className="font-mono font-bold">{reports.nps.detractors}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 7. CUSTOMER GROUPS TAB ==================== */}
        {activeTab === "groups" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4 bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Building className="h-4 w-4 text-indigo-400" />
                  Enterprise Customer Groups & Segments
                </h3>
                <p className="text-xs text-slate-500">View registered merchant wholesalers, B2B corporates, VIPs, and custom promotional segments</p>
              </div>
            </div>

            {/* GROUPS LIST */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customerSdk.getGroups().map((g) => {
                // Find members count
                const loyaltyProfiles = customerSdk.getLoyaltyProfiles();
                const businesses = customerSdk.getBusinesses();
                let memberCount = 0;

                if (g.name === "VIP") {
                  memberCount = loyaltyProfiles.filter(l => l.tier === "Gold" || l.tier === "Platinum").length;
                } else if (g.name === "Wholesale") {
                  memberCount = businesses.filter(b => b.businessType === "Wholesaler").length;
                } else if (g.name === "Corporate") {
                  memberCount = businesses.filter(b => b.businessType === "Manufacturer" || b.businessType === "Franchise" || b.businessType === "Distributor").length;
                } else {
                  memberCount = loyaltyProfiles.length - 2; // Retail fallback simulation
                }

                return (
                  <div key={g.id} className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-base font-bold text-white">{g.name} Group</h4>
                        <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
                          {memberCount} Profiles mapped
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{g.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 bg-slate-900/60 p-3 rounded-xl border border-slate-850 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Contract Discount</span>
                        <p className="font-bold text-slate-200">{g.discountPercentage}% off catalogue prices</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Min Monthly Spend</span>
                        <p className="font-bold text-slate-200">₹{g.minimumMonthlySpend.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== 8. REST API & SETTINGS TAB ==================== */}
        {activeTab === "apiPlayground" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* REST API Sandbox */}
              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <Code className="h-4 w-4 text-indigo-400" />
                      REST API v1 Sandbox Gateway
                    </h3>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      SANDBOX ONLINE
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {/* Method & Path selectors */}
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={apiMethod}
                        onChange={(e) => setApiMethod(e.target.value as any)}
                        className="bg-slate-900 border border-slate-800 text-xs font-bold rounded-xl text-white py-2 px-3 focus:outline-hidden"
                      >
                        <option value="GET">GET</option>
                        <option value="POST">POST</option>
                        <option value="PUT">PUT</option>
                        <option value="DELETE">DELETE</option>
                      </select>
                      <select
                        value={apiPath}
                        onChange={(e) => setApiPath(e.target.value)}
                        className="bg-slate-900 border border-slate-800 text-xs font-bold rounded-xl text-white py-2 px-3 focus:outline-hidden col-span-2"
                      >
                        <option value="/api/v1/crm/dashboard">/api/v1/crm/dashboard</option>
                        <option value="/api/v1/crm/leads">/api/v1/crm/leads</option>
                        <option value="/api/v1/crm/opportunities">/api/v1/crm/opportunities</option>
                        <option value="/api/v1/crm/tasks">/api/v1/crm/tasks</option>
                        <option value="/api/v1/crm/notes">/api/v1/crm/notes</option>
                        <option value="/api/v1/crm/customer-360/id_aarav_sharma">/api/v1/crm/customer-360/id_aarav_sharma</option>
                        <option value="/api/v1/crm/customer-360/id_vijay_kirana">/api/v1/crm/customer-360/id_vijay_kirana</option>
                      </select>
                    </div>

                    {/* Payload input if POST/PUT */}
                    {(apiMethod === "POST" || apiMethod === "PUT") && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">JSON Request Body Payload</span>
                        <textarea
                          rows={6}
                          value={apiPayload}
                          onChange={(e) => setApiPayload(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 text-xs font-mono p-3 rounded-xl text-slate-100 focus:outline-hidden focus:border-indigo-500"
                        />
                      </div>
                    )}

                    <button
                      onClick={executeApiRequestSim}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs transition-all"
                    >
                      Dispatch Simulated API Request
                    </button>
                  </div>

                  {/* Response Box */}
                  {apiResponseStatus !== null && (
                    <div className="mt-5 space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-400">Response Status:</span>
                        <span className={`font-bold ${apiResponseStatus >= 200 && apiResponseStatus < 300 ? "text-emerald-400" : "text-red-400"}`}>
                          {apiResponseStatus} {apiResponseStatus === 200 ? "OK" : apiResponseStatus === 201 ? "Created" : "Internal Error"}
                        </span>
                      </div>
                      <pre className="bg-slate-900 p-3 rounded-xl text-[10px] font-mono text-indigo-300 overflow-x-auto border border-slate-800 max-h-48 overflow-y-auto">
                        {JSON.stringify(apiResponseBody, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>

                <div className="border-t border-slate-800/80 pt-4 mt-6">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">REST v1 API Logs</span>
                  <div className="space-y-1 max-h-36 overflow-y-auto font-mono text-[9px]">
                    {crmSdk.getApiLogs().map((l) => (
                      <div key={l.id} className="flex items-center justify-between py-1 border-b border-slate-900">
                        <span className="text-slate-400">
                          {l.method} {l.path}
                        </span>
                        <span className={l.status < 300 ? "text-emerald-400" : "text-red-400"}>
                          {l.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* PostgreSQL DDL Schema */}
              <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Database className="h-4 w-4 text-indigo-400" />
                    PostgreSQL CRM Schema (DDL)
                  </h3>
                </div>

                <div className="relative">
                  <pre className="bg-slate-900 p-4 rounded-xl text-[9px] font-mono text-slate-300 overflow-x-auto border border-slate-800 h-[480px] overflow-y-auto select-all">
                    {POSTGRESQL_CRM_SCHEMA_DDL}
                  </pre>
                  <div className="absolute top-2.5 right-2.5 bg-indigo-500 text-slate-950 px-2 py-0.5 rounded text-[9px] font-black uppercase font-sans pointer-events-none">
                    PROD DDL
                  </div>
                </div>
              </div>
            </div>

            {/* MERMAID ER DIAGRAM */}
            <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-2xl">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                <FileCode className="h-4 w-4 text-indigo-400" />
                Mermaid Entity Relationship (ER) Diagram
              </h3>
              <pre className="bg-slate-900 p-4 rounded-xl text-[11px] font-mono text-indigo-400 border border-slate-800 overflow-x-auto">
                {CRM_ER_DIAGRAM_MERMAID}
              </pre>
            </div>
          </div>
        )}
      </main>

      {/* ==================== FORM MODALS ==================== */}

      {/* 1. Capture Inbound Lead Modal */}
      {isAddLeadOpen && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleCreateLead} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Capture Inbound Lead</h3>
              <button type="button" onClick={() => setIsAddLeadOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold">Contact Name *</label>
                  <input
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="e.g. Rahul Gupta"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold">Business / Store</label>
                  <input
                    type="text"
                    value={leadBusiness}
                    onChange={(e) => setLeadBusiness(e.target.value)}
                    placeholder="e.g. Gupta General Stores"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={leadMobile}
                    onChange={(e) => setLeadMobile(e.target.value)}
                    placeholder="e.g. 9123456780"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold">Email Address</label>
                  <input
                    type="email"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    placeholder="e.g. rahul@guptastore.in"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold">Source Channel</label>
                  <select
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                  >
                    <option value="Website">Website</option>
                    <option value="Referral">Referral</option>
                    <option value="In-Store Inquiry">In-Store Enquiry</option>
                    <option value="Trade Show">Trade Show</option>
                    <option value="Campaign">Campaign</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold">Priority Level</label>
                  <select
                    value={leadPriority}
                    onChange={(e) => setLeadPriority(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold">Additional pre-qualification logs</label>
                <textarea
                  rows={3}
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                  placeholder="Notes or custom requirements..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs"
            >
              Qualify & Create Lead Ingestion
            </button>
          </form>
        </div>
      )}

      {/* 2. Log Customer Note Modal */}
      {isAddNoteOpen && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleAddCrmNote} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log Customer staff Note</h3>
              <button type="button" onClick={() => setIsAddNoteOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="space-y-1">
                <label className="font-bold">Customer Identity ID</label>
                <input
                  type="text"
                  readOnly
                  value={noteCustomerId}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-400 focus:outline-hidden cursor-not-allowed"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold">Staff Note Content</label>
                <textarea
                  rows={4}
                  required
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Details regarding call or query..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs"
            >
              Add Staff Note
            </button>
          </form>
        </div>
      )}

      {/* 3. Schedule Task Follow-up Modal */}
      {isAddTaskOpen && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleScheduleTask} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Schedule Follow-up Task</h3>
              <button type="button" onClick={() => setIsAddTaskOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="space-y-1">
                <label className="font-bold">Task Title *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Follow-up regarding credit checks"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold">Description</label>
                <textarea
                  rows={3}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Additional task details..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold">Assigned To</label>
                  <input
                    type="text"
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                    placeholder="e.g. Roy Executive"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs"
            >
              Schedule Follow-up Task
            </button>
          </form>
        </div>
      )}

      {/* 4. Construct Promotional Campaign Modal */}
      {isAddCampaignOpen && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleCreateCampaign} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Construct Campaign</h3>
              <button type="button" onClick={() => setIsAddCampaignOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="space-y-1">
                <h4 className="font-bold">Campaign Name *</h4>
                <input
                  type="text"
                  required
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  placeholder="e.g. Festive Coupon Special Campaign"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold">Campaign Type</label>
                  <select
                    value={campType}
                    onChange={(e) => setCampType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden"
                  >
                    <option value="Broadcast">Broadcast</option>
                    <option value="Targeted">Targeted</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold">Audience Segment</label>
                  <select
                    value={campSegment}
                    onChange={(e) => setCampSegment(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden"
                  >
                    <option value="All">All Registered Customers</option>
                    <option value="VIP">VIP Gold & Platinum Tiers</option>
                    <option value="Wholesale">Wholesalers</option>
                    <option value="Corporate">Corporates</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold">Comm Channel</label>
                  <select
                    value={campChannel}
                    onChange={(e) => setCampChannel(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden"
                  >
                    <option value="EMAIL">EMAIL</option>
                    <option value="SMS">SMS</option>
                    <option value="WHATSAPP">WHATSAPP</option>
                    <option value="PUSH">PUSH</option>
                    <option value="IN_APP">IN_APP</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold">Coupon Code Link</label>
                  <select
                    value={campCoupon}
                    onChange={(e) => setCampCoupon(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden"
                  >
                    {coupons.map(cp => (
                      <option key={cp.id} value={cp.code}>{cp.code} - {cp.description}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold">Comm Template</label>
                <select
                  value={campTemplate}
                  onChange={(e) => setCampTemplate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden"
                >
                  <option value="TMP_B2B_GENERIC">Welcome B2B Template [TMP_B2B_GENERIC]</option>
                  <option value="TMP_VIP_WELCOME">VIP Invitation [TMP_VIP_WELCOME]</option>
                  <option value="TMP_SMS_STORE_HOURS">Holiday Broadcast Template [TMP_SMS_STORE_HOURS]</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs"
            >
              Save Campaign Draft
            </button>
          </form>
        </div>
      )}

      {/* 5. CSAT / NPS feedback Modal */}
      {isAddFeedbackOpen && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleAddFeedback} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Log CSAT Review Feedback</h3>
              <button type="button" onClick={() => setIsAddFeedbackOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold">Rating (1 to 5 Stars) *</label>
                  <select
                    value={feedbackRating}
                    onChange={(e) => setFeedbackRating(parseInt(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden"
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold">NPS Score (0 to 10) *</label>
                  <select
                    value={feedbackNps}
                    onChange={(e) => setFeedbackNps(parseInt(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden"
                  >
                    {Array.from({ length: 11 }).map((_, idx) => (
                      <option key={idx} value={idx}>{idx} - {idx >= 9 ? "Promoter" : idx >= 7 ? "Passive" : "Detractor"}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold">Feedback Category</label>
                <select
                  value={feedbackCategory}
                  onChange={(e) => setFeedbackCategory(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden"
                >
                  <option value="General">General Inquiry / Review</option>
                  <option value="Complaint">Complaint Category</option>
                  <option value="Suggestion">Suggestion / Idea</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold">Staff / Customer feedback review notes *</label>
                <textarea
                  rows={4}
                  required
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Details regarding review, rating, or complaint category..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-xl text-xs"
            >
              Save Feedback Record
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
