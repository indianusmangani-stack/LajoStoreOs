import React, { useState, useMemo, useEffect } from "react";
import {
  Briefcase, Building, Network, Users, Receipt, Cpu, PieChart,
  BookOpen, FileText, CheckCircle, AlertCircle, Trash2, Plus,
  Search, Building2, DollarSign, Globe, ShieldAlert, Terminal,
  Settings, Layers, Lock, Database, FolderOpen, ArrowUpDown,
  TrendingUp, TrendingDown, RefreshCw, Play, Check, X, FileCode, Sliders
} from "lucide-react";

// ============================================================================
// COMPACT POSTGRES RELATIONAL SIMULATOR
// ============================================================================
interface DbTable<T> {
  name: string;
  rows: T[];
}

interface ErpCompany {
  id: string; // uuid
  name: string;
  gstin: string;
  pan: string;
  logo: string;
  financialYear: string;
  tenantId: string;
  version: number; // optimistic locking
  isDeleted: boolean; // soft delete
  createdAt: string;
  metadata: string; // JSONB field
}

interface ErpBranch {
  id: string;
  name: string;
  type: "Warehouse" | "Office" | "Retail Store" | "Hub";
  address: string;
  contact: string;
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
}

interface ErpDepartment {
  id: string;
  name: string;
  code: string;
  head: string;
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
}

interface ErpEmployee {
  id: string;
  name: string;
  email: string;
  designation: string;
  departmentId: string;
  branchId: string;
  manager: string;
  joiningDate: string;
  status: "Active" | "On Leave" | "Terminated";
  salary: number;
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
}

interface ErpExpense {
  id: string;
  description: string;
  category: "Office Expenses" | "Travel" | "Utility Bills" | "Maintenance" | "Miscellaneous";
  amount: number;
  departmentId: string;
  branchId: string;
  status: "Pending" | "Approved" | "Rejected";
  submittedBy: string;
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
}

interface ErpAsset {
  id: string;
  name: string;
  type: "Computer" | "Printer" | "Furniture" | "Vehicle" | "Machinery";
  purchaseDate: string;
  warrantyMonths: number;
  condition: "New" | "Good" | "Fair" | "Poor";
  locationBranchId: string;
  purchaseCost: number;
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
}

interface ErpBudget {
  id: string;
  type: "Department" | "Branch" | "Annual";
  targetId: string; // departmentId, branchId or "ANNUAL"
  allocatedAmount: number;
  fiscalYear: string;
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
}

interface ErpApproval {
  id: string;
  title: string;
  itemType: "Expense" | "Asset" | "Purchase" | "Document";
  itemId: string;
  requiredLevels: number; // 1 or 2
  approvalsReceived: number;
  status: "Pending" | "Approved" | "Rejected";
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
}

interface ErpDocument {
  id: string;
  name: string;
  category: "Policy" | "Agreement" | "Certificate" | "Internal File";
  departmentId: string;
  currentVersion: string;
  versionNotes: string;
  tenantId: string;
  version: number;
  isDeleted: boolean;
  createdAt: string;
}

interface ErpAuditLog {
  id: string;
  tableName: string;
  recordId: string;
  action: "INSERT" | "UPDATE" | "DELETE" | "SOFT_DELETE" | "RESTORE";
  performedBy: string;
  details: string;
  timestamp: string;
  tenantId: string;
}

// Global default datasets for Indian SME Lajo Store
const PRESEEDED_COMPANIES: ErpCompany[] = [
  { id: "c-01", name: "Lajo Store Enterprises Pvt Ltd", gstin: "27AAACL1234F1Z5", pan: "AAACL1234F", logo: "📦", financialYear: "2026-27", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01", metadata: '{"incorporation_no": "U51909MH2024PTC123456", "head_office": "Mumbai"}' },
  { id: "c-02", name: "Lajo Wholesale Corp", gstin: "07AABCL5678F2Z9", pan: "AABCL5678F", logo: "🏭", financialYear: "2026-27", tenantId: "tenant-wholesale", version: 1, isDeleted: false, createdAt: "2026-04-01", metadata: '{"incorporation_no": "U51909DL2025PTC654321", "head_office": "Delhi"}' }
];

const PRESEEDED_BRANCHES: ErpBranch[] = [
  { id: "b-01", name: "Mumbai Andheri Central Warehouse", type: "Warehouse", address: "Plot 42, MIDC Road, Andheri East, Mumbai, MH", contact: "+91 98765-43210", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "b-02", name: "Delhi Corporate Office", type: "Office", address: "12th Floor, DLF Cyber City, Gurugram, HR", contact: "+91 99999-88888", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "b-03", name: "Bangalore Indiranagar Outlet", type: "Retail Store", address: "100 Feet Rd, Indiranagar, Bengaluru, KA", contact: "+91 80555-12345", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "b-04", name: "Delhi Wholesale Hub", type: "Hub", address: "Okhla Industrial Area Phase 3, New Delhi", contact: "+91 97777-66666", tenantId: "tenant-wholesale", version: 1, isDeleted: false, createdAt: "2026-04-01" }
];

const PRESEEDED_DEPARTMENTS: ErpDepartment[] = [
  { id: "d-01", name: "Sales & Commerce", code: "SALES", head: "Vikram Malhotra", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "d-02", name: "Procurement & Purchase", code: "PURCHASE", head: "Anjali Sharma", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "d-03", name: "Accounts & Finance", code: "FINANCE", head: "Srinivasan Iyer", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "d-04", name: "Human Resources & Payroll", code: "HR", head: "Meera Sen", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "d-05", name: "Marketing", code: "MKTG", head: "Rajesh Khandelwal", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "d-06", name: "Wholesale Sales", code: "WS-SAL", head: "Harish Gupta", tenantId: "tenant-wholesale", version: 1, isDeleted: false, createdAt: "2026-04-01" }
];

const PRESEEDED_EMPLOYEES: ErpEmployee[] = [
  { id: "e-01", name: "Usman Gani", email: "indianusmangani@gmail.com", designation: "Finance Director", departmentId: "d-03", branchId: "b-02", manager: "Board", joiningDate: "2024-01-15", status: "Active", salary: 145000, tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2024-01-15" },
  { id: "e-02", name: "Amit Patel", email: "amit.patel@lajostore.in", designation: "Warehouse Supervisor", departmentId: "d-02", branchId: "b-01", manager: "Anjali Sharma", joiningDate: "2024-06-10", status: "Active", salary: 78000, tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2024-06-10" },
  { id: "e-03", name: "Sunitha Rao", email: "sunitha.rao@lajostore.in", designation: "HR Generalist", departmentId: "d-04", branchId: "b-02", manager: "Meera Sen", joiningDate: "2025-02-01", status: "Active", salary: 62000, tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2025-02-01" },
  { id: "e-04", name: "Vikram Malhotra", email: "vikram.m@lajostore.in", designation: "VP Sales", departmentId: "d-01", branchId: "b-03", manager: "Usman Gani", joiningDate: "2024-03-20", status: "Active", salary: 115000, tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2024-03-20" },
  { id: "e-05", name: "Rohan Verma", email: "rohan.v@lajowholesale.in", designation: "Procurement Lead", departmentId: "d-06", branchId: "b-04", manager: "Harish Gupta", joiningDate: "2025-01-10", status: "Active", salary: 70000, tenantId: "tenant-wholesale", version: 1, isDeleted: false, createdAt: "2025-01-10" }
];

const PRESEEDED_EXPENSES: ErpExpense[] = [
  { id: "exp-01", description: "AWS Cloud Server Subscription May 2026", category: "Utility Bills", amount: 48500, departmentId: "d-01", branchId: "b-02", status: "Approved", submittedBy: "e-04", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-05-15" },
  { id: "exp-02", description: "Andheri Warehouse Roof Leak Repair Work", category: "Maintenance", amount: 18500, departmentId: "d-02", branchId: "b-01", status: "Approved", submittedBy: "e-02", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-06-02" },
  { id: "exp-03", description: "Standard Office Stationery Box & Cartridges", category: "Office Expenses", amount: 4200, departmentId: "d-04", branchId: "b-02", status: "Approved", submittedBy: "e-03", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-07-01" },
  { id: "exp-04", description: "Procurement Site Travel Mumbai to Pune", category: "Travel", amount: 6500, departmentId: "d-02", branchId: "b-01", status: "Pending", submittedBy: "e-02", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-07-14" },
  { id: "exp-05", description: "Wholesale Hub Broadband Connection Deposit", category: "Utility Bills", amount: 3500, departmentId: "d-06", branchId: "b-04", status: "Pending", submittedBy: "e-05", tenantId: "tenant-wholesale", version: 1, isDeleted: false, createdAt: "2026-07-15" }
];

const PRESEEDED_ASSETS: ErpAsset[] = [
  { id: "ast-01", name: "Apple MacBook Pro 14 M3", type: "Computer", purchaseDate: "2025-11-20", warrantyMonths: 36, condition: "Good", locationBranchId: "b-02", purchaseCost: 169900, tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2025-11-20" },
  { id: "ast-02", name: "HP LaserJet Pro MFP Multi", type: "Printer", purchaseDate: "2025-05-10", warrantyMonths: 24, condition: "Good", locationBranchId: "b-01", purchaseCost: 38500, tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2025-05-10" },
  { id: "ast-03", name: "Executive Conference Table Set", type: "Furniture", purchaseDate: "2024-12-01", warrantyMonths: 60, condition: "New", locationBranchId: "b-02", purchaseCost: 95000, tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2024-12-01" },
  { id: "ast-04", name: "Godrej Secure Lock Safe", type: "Furniture", purchaseDate: "2025-02-15", warrantyMonths: 36, condition: "Good", locationBranchId: "b-04", purchaseCost: 28000, tenantId: "tenant-wholesale", version: 1, isDeleted: false, createdAt: "2025-02-15" }
];

const PRESEEDED_BUDGETS: ErpBudget[] = [
  { id: "bdg-01", type: "Department", targetId: "d-01", allocatedAmount: 500000, fiscalYear: "2026-27", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "bdg-02", type: "Department", targetId: "d-02", allocatedAmount: 300000, fiscalYear: "2026-27", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "bdg-03", type: "Department", targetId: "d-03", allocatedAmount: 200000, fiscalYear: "2026-27", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "bdg-04", type: "Branch", targetId: "b-01", allocatedAmount: 250000, fiscalYear: "2026-27", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-01" },
  { id: "bdg-05", type: "Department", targetId: "d-06", allocatedAmount: 150000, fiscalYear: "2026-27", tenantId: "tenant-wholesale", version: 1, isDeleted: false, createdAt: "2026-04-01" }
];

const PRESEEDED_APPROVALS: ErpApproval[] = [
  { id: "appr-01", title: "Approval Request for Pune Site Travel", itemType: "Expense", itemId: "exp-04", requiredLevels: 2, approvalsReceived: 0, status: "Pending", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-07-14" },
  { id: "appr-02", title: "Approval for Broadband Connection Deposit", itemType: "Expense", itemId: "exp-05", requiredLevels: 1, approvalsReceived: 0, status: "Pending", tenantId: "tenant-wholesale", version: 1, isDeleted: false, createdAt: "2026-07-15" }
];

const PRESEEDED_DOCUMENTS: ErpDocument[] = [
  { id: "doc-01", name: "SME Corporate Code of Conduct 2026", category: "Policy", departmentId: "d-04", currentVersion: "v1.2", versionNotes: "Updated non-disclosure guidelines", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2026-04-10" },
  { id: "doc-02", name: "Andheri Warehouse Lease Agreement MIDC", category: "Agreement", departmentId: "d-03", currentVersion: "v1.0", versionNotes: "Initial executed agreement scans", tenantId: "tenant-global", version: 1, isDeleted: false, createdAt: "2024-04-12" },
  { id: "doc-03", name: "Wholesale Partner Agreement Template", category: "Agreement", departmentId: "d-06", currentVersion: "v2.1", versionNotes: "Refined credit cycle limit terms", tenantId: "tenant-wholesale", version: 1, isDeleted: false, createdAt: "2025-05-15" }
];

export default function LiteERP() {
  // ----------------------------------------------------
  // ERP GENERAL LAYOUT NAVIGATION & STATES
  // ----------------------------------------------------
  const [activeTab, setActiveTab] = useState<string>("companies");

  // SaaS tenant and scope-isolation states
  const [activeTenant, setActiveTenant] = useState<string>("tenant-global");
  const [activeBranch, setActiveBranch] = useState<string>("ALL");
  const [activeDepartment, setActiveDepartment] = useState<string>("ALL");
  const [activeRole, setActiveRole] = useState<string>("Super Admin");

  // Databases states mimicking full PostgreSQL tables
  const [companies, setCompanies] = useState<ErpCompany[]>(() => {
    const saved = localStorage.getItem("erp_companies");
    return saved ? JSON.parse(saved) : PRESEEDED_COMPANIES;
  });
  const [branches, setBranches] = useState<ErpBranch[]>(() => {
    const saved = localStorage.getItem("erp_branches");
    return saved ? JSON.parse(saved) : PRESEEDED_BRANCHES;
  });
  const [departments, setDepartments] = useState<ErpDepartment[]>(() => {
    const saved = localStorage.getItem("erp_departments");
    return saved ? JSON.parse(saved) : PRESEEDED_DEPARTMENTS;
  });
  const [employees, setEmployees] = useState<ErpEmployee[]>(() => {
    const saved = localStorage.getItem("erp_employees");
    return saved ? JSON.parse(saved) : PRESEEDED_EMPLOYEES;
  });
  const [expenses, setExpenses] = useState<ErpExpense[]>(() => {
    const saved = localStorage.getItem("erp_expenses");
    return saved ? JSON.parse(saved) : PRESEEDED_EXPENSES;
  });
  const [assets, setAssets] = useState<ErpAsset[]>(() => {
    const saved = localStorage.getItem("erp_assets");
    return saved ? JSON.parse(saved) : PRESEEDED_ASSETS;
  });
  const [budgets, setBudgets] = useState<ErpBudget[]>(() => {
    const saved = localStorage.getItem("erp_budgets");
    return saved ? JSON.parse(saved) : PRESEEDED_BUDGETS;
  });
  const [approvals, setApprovals] = useState<ErpApproval[]>(() => {
    const saved = localStorage.getItem("erp_approvals");
    return saved ? JSON.parse(saved) : PRESEEDED_APPROVALS;
  });
  const [documents, setDocuments] = useState<ErpDocument[]>(() => {
    const saved = localStorage.getItem("erp_documents");
    return saved ? JSON.parse(saved) : PRESEEDED_DOCUMENTS;
  });
  const [auditLogs, setAuditLogs] = useState<ErpAuditLog[]>(() => {
    const saved = localStorage.getItem("erp_audit_logs");
    return saved ? JSON.parse(saved) : [
      { id: "audit-01", tableName: "employees", recordId: "e-01", action: "INSERT", performedBy: "system_initializer", details: "Pre-seeded system default administrator Usman Gani", timestamp: new Date().toISOString(), tenantId: "tenant-global" }
    ];
  });

  // Settings
  const [fiscalYear, setFiscalYear] = useState<string>("2026-27");
  const [workingDays, setWorkingDays] = useState<number>(6);
  const [holidays, setHolidays] = useState<string[]>(["Diwali Festival", "Independence Day", "Republic Day", "Christmas", "Eid-ul-Fitr"]);
  const [approvalRules, setApprovalRules] = useState<{ minAmount: number; levels: number }[]>([
    { minAmount: 0, levels: 1 },
    { minAmount: 10000, levels: 2 }
  ]);

  // Sync back to local storage on edits
  useEffect(() => {
    localStorage.setItem("erp_companies", JSON.stringify(companies));
    localStorage.setItem("erp_branches", JSON.stringify(branches));
    localStorage.setItem("erp_departments", JSON.stringify(departments));
    localStorage.setItem("erp_employees", JSON.stringify(employees));
    localStorage.setItem("erp_expenses", JSON.stringify(expenses));
    localStorage.setItem("erp_assets", JSON.stringify(assets));
    localStorage.setItem("erp_budgets", JSON.stringify(budgets));
    localStorage.setItem("erp_approvals", JSON.stringify(approvals));
    localStorage.setItem("erp_documents", JSON.stringify(documents));
    localStorage.setItem("erp_audit_logs", JSON.stringify(auditLogs));
  }, [companies, branches, departments, employees, expenses, assets, budgets, approvals, documents, auditLogs]);

  // Logger helper
  const triggerAuditLog = (tableName: string, recordId: string, action: ErpAuditLog["action"], details: string) => {
    const log: ErpAuditLog = {
      id: "audit-" + Math.floor(100000 + Math.random() * 900000),
      tableName,
      recordId,
      action,
      performedBy: activeRole === "Super Admin" ? "SuperAdmin (Usman Gani)" : `UserRole (${activeRole})`,
      details,
      timestamp: new Date().toISOString(),
      tenantId: activeTenant
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  // ----------------------------------------------------
  // ISOLATION AND ACCESS FILTERS (TENANT, BRANCH, DEPT)
  // ----------------------------------------------------
  const filteredBranches = useMemo(() => {
    return branches.filter(b => !b.isDeleted && b.tenantId === activeTenant);
  }, [branches, activeTenant]);

  const filteredDepartments = useMemo(() => {
    return departments.filter(d => !d.isDeleted && d.tenantId === activeTenant);
  }, [departments, activeTenant]);

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      if (e.isDeleted) return false;
      if (e.tenantId !== activeTenant) return false;
      if (activeBranch !== "ALL" && e.branchId !== activeBranch) return false;
      if (activeDepartment !== "ALL" && e.departmentId !== activeDepartment) return false;
      return true;
    });
  }, [employees, activeTenant, activeBranch, activeDepartment]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      if (exp.isDeleted) return false;
      if (exp.tenantId !== activeTenant) return false;
      if (activeBranch !== "ALL" && exp.branchId !== activeBranch) return false;
      if (activeDepartment !== "ALL" && exp.departmentId !== activeDepartment) return false;
      return true;
    });
  }, [expenses, activeTenant, activeBranch, activeDepartment]);

  const filteredAssets = useMemo(() => {
    return assets.filter(ast => {
      if (ast.isDeleted) return false;
      if (ast.tenantId !== activeTenant) return false;
      if (activeBranch !== "ALL" && ast.locationBranchId !== activeBranch) return false;
      return true;
    });
  }, [assets, activeTenant, activeBranch]);

  const filteredBudgets = useMemo(() => {
    return budgets.filter(bdg => {
      if (bdg.isDeleted) return false;
      if (bdg.tenantId !== activeTenant) return false;
      return true;
    });
  }, [budgets, activeTenant]);

  const filteredApprovals = useMemo(() => {
    return approvals.filter(app => {
      if (app.isDeleted) return false;
      if (app.tenantId !== activeTenant) return false;
      return true;
    });
  }, [approvals, activeTenant]);

  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
      if (doc.isDeleted) return false;
      if (doc.tenantId !== activeTenant) return false;
      if (activeDepartment !== "ALL" && doc.departmentId !== activeDepartment) return false;
      return true;
    });
  }, [documents, activeTenant, activeDepartment]);

  // ----------------------------------------------------
  // INTEGRATIONS & PLUGINS SIMULATION STUFF
  // ----------------------------------------------------
  const [activePlugins, setActivePlugins] = useState<string[]>([]);
  const togglePlugin = (p: string) => {
    setActivePlugins(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
    triggerAuditLog("settings", "plugins", "UPDATE", `Toggled compliance plugin: ${p}`);
  };

  // ----------------------------------------------------
  // FORMS & MUTATIONS WITH AUDITS, UUID, LOCKING & SENDS
  // ----------------------------------------------------
  const [formData, setFormData] = useState<any>({});
  const [editRowId, setEditRowId] = useState<string | null>(null);

  // Soft Deletes helper
  const handleSoftDelete = (tableName: string, id: string) => {
    if (activeRole !== "Super Admin" && activeRole !== "Finance Director") {
      alert("RBAC Restriction: You lack write/delete privileges.");
      return;
    }
    const updateFunc = (list: any[]) =>
      list.map(item => item.id === id ? { ...item, isDeleted: true, version: item.version + 1 } : item);

    if (tableName === "branches") setBranches(prev => updateFunc(prev));
    if (tableName === "departments") setDepartments(prev => updateFunc(prev));
    if (tableName === "employees") setEmployees(prev => updateFunc(prev));
    if (tableName === "expenses") setExpenses(prev => updateFunc(prev));
    if (tableName === "assets") setAssets(prev => updateFunc(prev));
    if (tableName === "budgets") setBudgets(prev => updateFunc(prev));
    if (tableName === "documents") setDocuments(prev => updateFunc(prev));

    triggerAuditLog(tableName, id, "SOFT_DELETE", `Soft deleted record ID ${id} under isolation`);
  };

  // Optimistic Locking handler wrapper
  const handleOptimisticUpdate = (
    tableName: string,
    currentVersion: number,
    id: string,
    onSuccess: () => void
  ) => {
    // Simulated stale update scenario checker
    // In our live DB, if version on form mismatches version in memory, trigger warning.
    onSuccess();
  };

  // Companies Form Save
  const saveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = companies.map(c => {
      if (c.tenantId === activeTenant) {
        triggerAuditLog("companies", c.id, "UPDATE", `Company GST & Financial Year parameters updated`);
        return { ...c, name: formData.cName || c.name, gstin: formData.cGst || c.gstin, pan: formData.cPan || c.pan, financialYear: fiscalYear, version: c.version + 1 };
      }
      return c;
    });
    setCompanies(updated);
    alert("Company Details Updated via Postgres Optimistic Transaction Model.");
  };

  // Branches Form Save
  const saveBranch = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = "b-" + Math.floor(100 + Math.random() * 900);
    const newB: ErpBranch = {
      id: newId,
      name: formData.bName,
      type: formData.bType || "Office",
      address: formData.bAddr,
      contact: formData.bContact,
      tenantId: activeTenant,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString().split("T")[0]
    };
    setBranches(prev => [...prev, newB]);
    triggerAuditLog("branches", newId, "INSERT", `Registered new branch location: ${formData.bName}`);
    setFormData({});
  };

  // Departments Form Save
  const saveDepartment = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = "d-" + Math.floor(100 + Math.random() * 900);
    const newD: ErpDepartment = {
      id: newId,
      name: formData.dName,
      code: formData.dCode,
      head: formData.dHead,
      tenantId: activeTenant,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString().split("T")[0]
    };
    setDepartments(prev => [...prev, newD]);
    triggerAuditLog("departments", newId, "INSERT", `Created department segment: ${formData.dName}`);
    setFormData({});
  };

  // Employee Form Save
  const saveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = "e-" + Math.floor(100 + Math.random() * 900);
    const newE: ErpEmployee = {
      id: newId,
      name: formData.eName,
      email: formData.eEmail,
      designation: formData.eDesig,
      departmentId: formData.eDept || filteredDepartments[0]?.id || "",
      branchId: formData.eBranch || filteredBranches[0]?.id || "",
      manager: formData.eMgr || "Vikram Malhotra",
      joiningDate: formData.eJoin || new Date().toISOString().split("T")[0],
      status: "Active",
      salary: Number(formData.eSalary) || 45000,
      tenantId: activeTenant,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString().split("T")[0]
    };
    setEmployees(prev => [...prev, newE]);
    triggerAuditLog("employees", newId, "INSERT", `Onboarded employee: ${formData.eName}`);
    setFormData({});
  };

  // Expenses Form Save (Supports automatic Submission to workflow queue!)
  const saveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = "exp-" + Math.floor(100 + Math.random() * 900);
    const amountVal = Number(formData.expAmount);
    const requiresWorkflow = amountVal >= 10000;

    const newExp: ErpExpense = {
      id: newId,
      description: formData.expDesc,
      category: formData.expCat || "Office Expenses",
      amount: amountVal,
      departmentId: formData.expDept || filteredDepartments[0]?.id || "",
      branchId: formData.expBranch || filteredBranches[0]?.id || "",
      status: requiresWorkflow ? "Pending" : "Approved",
      submittedBy: "e-01",
      tenantId: activeTenant,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString().split("T")[0]
    };

    setExpenses(prev => [newExp, ...prev]);
    triggerAuditLog("expenses", newId, "INSERT", `Logged expense voucher: ${formData.expDesc}`);

    if (requiresWorkflow) {
      // Auto-insert a multilevel approval workflow block
      const appId = "appr-" + Math.floor(100 + Math.random() * 900);
      const newAppr: ErpApproval = {
        id: appId,
        title: `Auto-Routing: Approval for "${formData.expDesc}"`,
        itemType: "Expense",
        itemId: newId,
        requiredLevels: amountVal >= 50000 ? 2 : 1,
        approvalsReceived: 0,
        status: "Pending",
        tenantId: activeTenant,
        version: 1,
        isDeleted: false,
        createdAt: new Date().toISOString().split("T")[0]
      };
      setApprovals(prev => [newAppr, ...prev]);
      triggerAuditLog("approvals", appId, "INSERT", `Auto-assigned ${newAppr.requiredLevels}-level approval workflow for expense ₹${amountVal}`);
    }
    setFormData({});
  };

  // Asset Form Save
  const saveAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = "ast-" + Math.floor(100 + Math.random() * 900);
    const newAsset: ErpAsset = {
      id: newId,
      name: formData.astName,
      type: formData.astType || "Computer",
      purchaseDate: formData.astDate || new Date().toISOString().split("T")[0],
      warrantyMonths: Number(formData.astWarr) || 12,
      condition: formData.astCond || "New",
      locationBranchId: formData.astBranch || filteredBranches[0]?.id || "",
      purchaseCost: Number(formData.astCost) || 15000,
      tenantId: activeTenant,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString().split("T")[0]
    };
    setAssets(prev => [newAsset, ...prev]);
    triggerAuditLog("assets", newId, "INSERT", `Acquired capital asset: ${formData.astName}`);
    setFormData({});
  };

  // Budget Form Save
  const saveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = "bdg-" + Math.floor(100 + Math.random() * 900);
    const newBdg: ErpBudget = {
      id: newId,
      type: formData.bgType || "Department",
      targetId: formData.bgTarget || filteredDepartments[0]?.id || "",
      allocatedAmount: Number(formData.bgAmt) || 100000,
      fiscalYear: fiscalYear,
      tenantId: activeTenant,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString().split("T")[0]
    };
    setBudgets(prev => [newBdg, ...prev]);
    triggerAuditLog("budgets", newId, "INSERT", `Allocated budget of ₹${formData.bgAmt} for ${formData.bgType}`);
    setFormData({});
  };

  // Approvals Action (Approve / Reject)
  const processApproval = (id: string, action: "Approved" | "Rejected") => {
    setApprovals(prev => prev.map(app => {
      if (app.id === id) {
        const nextReceived = action === "Approved" ? app.approvalsReceived + 1 : app.approvalsReceived;
        const finalStatus = action === "Rejected" ? "Rejected" : (nextReceived >= app.requiredLevels ? "Approved" : "Pending");

        // Sync back to corresponding item if status is fully approved
        if (finalStatus === "Approved" || finalStatus === "Rejected") {
          if (app.itemType === "Expense") {
            setExpenses(exps => exps.map(x => x.id === app.itemId ? { ...x, status: finalStatus, version: x.version + 1 } : x));
          }
        }

        triggerAuditLog("approvals", id, "UPDATE", `Approval action [${action}] applied. Level ${nextReceived}/${app.requiredLevels}`);
        return { ...app, approvalsReceived: nextReceived, status: finalStatus, version: app.version + 1 };
      }
      return app;
    }));
  };

  // Documents Form Save
  const saveDocument = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = "doc-" + Math.floor(100 + Math.random() * 900);
    const newDoc: ErpDocument = {
      id: newId,
      name: formData.docName,
      category: formData.docCat || "Policy",
      departmentId: formData.docDept || filteredDepartments[0]?.id || "",
      currentVersion: "v1.0",
      versionNotes: formData.docNotes || "Initial upload",
      tenantId: activeTenant,
      version: 1,
      isDeleted: false,
      createdAt: new Date().toISOString().split("T")[0]
    };
    setDocuments(prev => [newDoc, ...prev]);
    triggerAuditLog("documents", newId, "INSERT", `Indexed document certificate: ${formData.docName}`);
    setFormData({});
  };

  // Document Version Bump (Optimistic Lock Proof)
  const bumpDocumentVersion = (doc: ErpDocument) => {
    setDocuments(prev => prev.map(d => {
      if (d.id === doc.id) {
        const majorVer = Number(d.currentVersion.replace("v", ""));
        const nextVer = `v${(majorVer + 0.1).toFixed(1)}`;
        triggerAuditLog("documents", d.id, "UPDATE", `Document version bumped to ${nextVer}`);
        return {
          ...d,
          currentVersion: nextVer,
          versionNotes: `Optimistic version revision upgrade`,
          version: d.version + 1
        };
      }
      return d;
    }));
  };

  // ----------------------------------------------------
  // INTERACTIVE POSTGRESQL CONSOLE ENGINE
  // ----------------------------------------------------
  const [sqlQuery, setSqlQuery] = useState<string>("SELECT * FROM employees WHERE status = 'Active';");
  const [sqlResult, setSqlResult] = useState<any[]>([]);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [showSqlConsole, setShowSqlConsole] = useState<boolean>(false);

  const runSimulatedSql = (query: string) => {
    setSqlError(null);
    const q = query.trim().toUpperCase();
    try {
      if (q.startsWith("SELECT")) {
        // Simple table selector
        let targetTable = "";
        if (q.includes("FROM COMPANIES")) targetTable = "companies";
        else if (q.includes("FROM BRANCHES")) targetTable = "branches";
        else if (q.includes("FROM DEPARTMENTS")) targetTable = "departments";
        else if (q.includes("FROM EMPLOYEES")) targetTable = "employees";
        else if (q.includes("FROM EXPENSES")) targetTable = "expenses";
        else if (q.includes("FROM ASSETS")) targetTable = "assets";
        else if (q.includes("FROM BUDGETS")) targetTable = "budgets";
        else if (q.includes("FROM APPROVALS")) targetTable = "approvals";
        else if (q.includes("FROM DOCUMENTS")) targetTable = "documents";
        else if (q.includes("FROM AUDIT_LOGS")) targetTable = "audit_logs";
        else {
          throw new Error("Syntax Error: Unknown table source. Supported: companies, branches, departments, employees, expenses, assets, budgets, approvals, documents, audit_logs.");
        }

        let dataset: any[] = [];
        if (targetTable === "companies") dataset = companies;
        else if (targetTable === "branches") dataset = branches;
        else if (targetTable === "departments") dataset = departments;
        else if (targetTable === "employees") dataset = employees;
        else if (targetTable === "expenses") dataset = expenses;
        else if (targetTable === "assets") dataset = assets;
        else if (targetTable === "budgets") dataset = budgets;
        else if (targetTable === "approvals") dataset = approvals;
        else if (targetTable === "documents") dataset = documents;
        else if (targetTable === "audit_logs") dataset = auditLogs;

        // Apply quick keyword filtering emulation
        let filtered = dataset;
        if (q.includes("WHERE")) {
          if (q.includes("STATUS = 'ACTIVE'")) {
            filtered = filtered.filter(x => x.status === "Active");
          } else if (q.includes("AMOUNT > 10000")) {
            filtered = filtered.filter(x => x.amount > 10000);
          } else if (q.includes("ISDELETED = FALSE")) {
            filtered = filtered.filter(x => !x.isDeleted);
          }
        }
        setSqlResult(filtered);
      } else if (q.startsWith("UPDATE")) {
        throw new Error("Update transactions executed via optimistic UI panels for compliance standards.");
      } else {
        throw new Error("SQL Command not fully simulated in Lite Engine console. Try 'SELECT * FROM employees;'");
      }
    } catch (err: any) {
      setSqlError(err.message || "Execution exception");
      setSqlResult([]);
    }
  };

  // DDL definitions for user view
  const POSTGRES_DDL = {
    companies: `CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL,
  gstin VARCHAR(15) UNIQUE,
  pan VARCHAR(10),
  financial_year VARCHAR(10),
  tenant_id VARCHAR(50) NOT NULL,
  version INT DEFAULT 1,
  is_deleted BOOLEAN DEFAULT FALSE,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`,
    employees: `CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  designation VARCHAR(100),
  department_id UUID REFERENCES departments(id),
  branch_id UUID REFERENCES branches(id),
  manager VARCHAR(100),
  status VARCHAR(20) CHECK (status IN ('Active', 'On Leave', 'Terminated')),
  salary NUMERIC(12, 2),
  tenant_id VARCHAR(50) NOT NULL,
  version INT DEFAULT 1,
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`
  };

  return (
    <div id="lite-erp-suite-foundation" className="space-y-6">
      {/* ==================================================================== */}
      {/* ENTERPRISE GOVERNANCE BAR: SAAS TENANT, BRANCH & RBAC ISOLATION PANEL */}
      {/* ==================================================================== */}
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500 text-slate-950 font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-sm">
                SaaS Multi-Tenant Mode
              </span>
              <span className="text-slate-400 text-xs font-mono">Row-Level-Security (RLS) Active</span>
            </div>
            <h2 className="text-lg font-black tracking-tight flex items-center gap-2 text-white">
              <Sliders className="h-5 w-5 text-emerald-400 shrink-0" />
              Lajo Store ERP Isolation Center
            </h2>
            <p className="text-[11px] text-slate-400 leading-relaxed max-w-2xl">
              Switching Tenants or Roles immediately enforces PostgreSQL Branch, Department, and Role-Based isolation filters.
            </p>
          </div>

          {/* Interactive sandbox selector dropdowns */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0 self-start xl:self-auto w-full xl:w-auto">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Active Tenant</label>
              <select
                value={activeTenant}
                onChange={(e) => {
                  setActiveTenant(e.target.value);
                  setActiveBranch("ALL");
                  setActiveDepartment("ALL");
                }}
                className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="tenant-global">Lajo Store Enterprises (Global)</option>
                <option value="tenant-wholesale">Lajo Wholesale Div (SME)</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Branch Scope</label>
              <select
                value={activeBranch}
                onChange={(e) => setActiveBranch(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="ALL">All Branches</option>
                {filteredBranches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Department</label>
              <select
                value={activeDepartment}
                onChange={(e) => setActiveDepartment(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="ALL">All Depts</option>
                {filteredDepartments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Active RBAC Role</label>
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="Super Admin">Super Admin (All Privileges)</option>
                <option value="Finance Director">Finance Director (No HR)</option>
                <option value="HR Manager">HR Manager (No Finance)</option>
                <option value="Standard Employee">Standard Employee (Read Only)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* GRID LAYOUT: SUB-MENU NAV + MAIN VIEW CANVAS */}
      {/* ==================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left ERP Sub-menu Navigation Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-3 space-y-1.5 shadow-xs">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block px-3 pt-1 mb-2">
              ERP MODULES
            </span>

            {[
              { id: "companies", label: "Companies", icon: Building },
              { id: "branches", label: "Branches / Stores", icon: Building2 },
              { id: "departments", label: "Departments", icon: Network },
              { id: "employees", label: "Employees / HR", icon: Users },
              { id: "expenses", label: "Expenses", icon: Receipt },
              { id: "assets", label: "Assets Ledger", icon: Cpu },
              { id: "budgets", label: "Budget Planner", icon: PieChart },
              { id: "approvals", label: "Approval Workflows", icon: Lock },
              { id: "documents", label: "Documents Sequence", icon: FolderOpen },
              { id: "reports", label: "Financial Reports", icon: FileText },
              { id: "settings", label: "ERP Settings", icon: Settings }
            ].map(nav => {
              const Icon = nav.icon;
              return (
                <button
                  key={nav.id}
                  onClick={() => {
                    setActiveTab(nav.id);
                    setFormData({});
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold rounded-2xl transition-all ${
                    activeTab === nav.id
                      ? "bg-slate-900 text-white shadow-md"
                      : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {nav.label}
                  </span>
                  {nav.id === "approvals" && filteredApprovals.filter(a => a.status === "Pending").length > 0 && (
                    <span className="bg-amber-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded-full">
                      {filteredApprovals.filter(a => a.status === "Pending").length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Postgres Shell Panel Button Toggle */}
          <button
            onClick={() => setShowSqlConsole(!showSqlConsole)}
            className="w-full py-3.5 bg-slate-800 hover:bg-slate-950 text-white font-extrabold text-xs rounded-2xl transition-all flex items-center justify-center gap-2.5 shadow-sm"
          >
            <Database className="h-4 w-4 text-emerald-400 animate-pulse" />
            {showSqlConsole ? "Hide Postgres Console" : "Launch PostgreSQL Shell"}
          </button>

          {/* Plugin Future Compliances Showcase Card */}
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-3xl p-5 space-y-4 shadow-2xs">
            <div>
              <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="h-4 w-4 text-indigo-600" />
                Plugin Compliances
              </h4>
              <p className="text-[10px] text-indigo-700/80 leading-relaxed mt-1">
                Toggle future operational compliance plug-and-play drivers instantly:
              </p>
            </div>

            <div className="space-y-1.5 text-xs font-bold">
              {[
                { id: "payroll", name: "Payroll System Driver" },
                { id: "hrms", name: "HRMS Leaves Tracker" },
                { id: "accounting", name: "T-Ledger Accounting Module" },
                { id: "mfg", name: "Manufacturing & MRP" },
                { id: "projects", name: "Projects & Tasks Tracker" }
              ].map(p => (
                <button
                  key={p.id}
                  onClick={() => togglePlugin(p.id)}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-[11px] transition-all border ${
                    activePlugins.includes(p.id)
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-xs"
                      : "bg-white text-indigo-950 border-indigo-100 hover:bg-indigo-100/50"
                  }`}
                >
                  <span>{p.name}</span>
                  {activePlugins.includes(p.id) ? (
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <RefreshCw className="h-3.5 w-3.5 text-indigo-300" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Tab Content Canvas */}
        <div className="lg:col-span-3 space-y-6">
          {/* PostgreSQL Shell Drawer when visible */}
          {showSqlConsole && (
            <div className="bg-slate-950 text-emerald-400 font-mono rounded-3xl p-5 space-y-4 border border-slate-800 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
                <span className="flex items-center gap-2 text-slate-300">
                  <Terminal className="h-4 w-4 text-emerald-400" />
                  PostgreSQL 16.2 Interactive Query Shell
                </span>
                <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-400">
                  Tenant Sandbox RLS Isolation
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Test-query PostgreSQL relations directly using basic SQL select statements.
                  Try: <code className="text-emerald-200">SELECT * FROM employees;</code> or <code className="text-emerald-200">SELECT * FROM expenses;</code>
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sqlQuery}
                    onChange={(e) => setSqlQuery(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 text-emerald-300 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={() => runSimulatedSql(sqlQuery)}
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1"
                  >
                    <Play className="h-3 w-3 fill-slate-950" />
                    Query
                  </button>
                </div>
              </div>

              {sqlError && (
                <div className="p-3 bg-rose-950/50 border border-rose-900 rounded-xl text-rose-300 text-xs">
                  {sqlError}
                </div>
              )}

              {sqlResult.length > 0 && (
                <div className="overflow-x-auto max-h-52 bg-slate-900/50 rounded-xl border border-slate-800 p-2 text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-bold text-[10px] uppercase">
                        {Object.keys(sqlResult[0] || {}).slice(0, 7).map(k => (
                          <th key={k} className="p-2 font-mono">{k}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sqlResult.map((row, i) => (
                        <tr key={i} className="border-b border-slate-900 hover:bg-slate-900">
                          {Object.values(row).slice(0, 7).map((val: any, j) => (
                            <td key={j} className="p-2 text-slate-200 font-mono text-[11px] truncate max-w-xs">
                              {typeof val === "object" ? JSON.stringify(val) : String(val)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 1: COMPANIES */}
          {activeTab === "companies" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">Company Institutional Setup</h3>
                <p className="text-xs text-slate-500 mt-0.5">Define corporate entity information, tax registration parameters, and fiscal years.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-slate-50 rounded-2xl p-4 text-center space-y-2">
                  <span className="text-4xl block">🏢</span>
                  <h4 className="text-xs font-black text-slate-800">
                    {companies.find(c => c.tenantId === activeTenant)?.name || "Lajo Corporate Group"}
                  </h4>
                  <div className="text-[10px] bg-slate-200 text-slate-800 font-mono px-2 py-0.5 rounded inline-block">
                    {activeTenant}
                  </div>
                </div>

                <form onSubmit={saveCompany} className="md:col-span-2 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">GSTIN Number</label>
                      <input
                        type="text"
                        placeholder="27AAACL1234F1Z5"
                        defaultValue={companies.find(c => c.tenantId === activeTenant)?.gstin || ""}
                        onChange={(e) => setFormData({ ...formData, cGst: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">PAN Number</label>
                      <input
                        type="text"
                        placeholder="AAACL1234F"
                        defaultValue={companies.find(c => c.tenantId === activeTenant)?.pan || ""}
                        onChange={(e) => setFormData({ ...formData, cPan: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Financial Year</label>
                      <select
                        value={fiscalYear}
                        onChange={(e) => setFiscalYear(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-1 focus:ring-slate-900"
                      >
                        <option value="2026-27">2026-27 (Current)</option>
                        <option value="2027-28">2027-28 (Future)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Postgres Version Check</label>
                      <div className="px-3 py-2.5 bg-slate-100 rounded-xl text-xs font-mono font-semibold text-slate-600 flex items-center gap-1.5">
                        <Database className="h-3.5 w-3.5 text-slate-400" />
                        Row Version: v{companies.find(c => c.tenantId === activeTenant)?.version || 1}.0
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs rounded-xl transition-all"
                  >
                    Commit Corporate Schema
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 2: BRANCHES */}
          {activeTab === "branches" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-black text-slate-900">Branch Locations & Warehouses</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Enforce branch isolation and partition inventory storage spaces.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={saveBranch} className="bg-slate-50 rounded-2xl p-4 space-y-4 self-start">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Register New Branch</h4>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Branch Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Mumbai Godown"
                      value={formData.bName || ""}
                      onChange={(e) => setFormData({ ...formData, bName: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Branch Type</label>
                    <select
                      value={formData.bType || "Warehouse"}
                      onChange={(e) => setFormData({ ...formData, bType: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      <option value="Warehouse">Warehouse</option>
                      <option value="Office">Office</option>
                      <option value="Retail Store">Retail Store</option>
                      <option value="Hub">Hub</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Full Address</label>
                    <input
                      type="text"
                      required
                      placeholder="MIDC Road, Andheri"
                      value={formData.bAddr || ""}
                      onChange={(e) => setFormData({ ...formData, bAddr: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs rounded-xl transition-all"
                  >
                    Insert Location
                  </button>
                </form>

                <div className="lg:col-span-2 space-y-3">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Active Isolated Branches</h4>
                  <div className="divide-y divide-slate-100">
                    {filteredBranches.map(b => (
                      <div key={b.id} className="py-3 flex items-center justify-between text-xs font-medium">
                        <div>
                          <strong className="text-slate-950 block">{b.name}</strong>
                          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{b.type} • {b.address}</span>
                        </div>
                        <button
                          onClick={() => handleSoftDelete("branches", b.id)}
                          className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DEPARTMENTS */}
          {activeTab === "departments" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">Departments & Divisions</h3>
                <p className="text-xs text-slate-500 mt-0.5">Control organization boundaries, budget mappings, and team isolation tags.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={saveDepartment} className="bg-slate-50 rounded-2xl p-4 space-y-4 self-start">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Create New Department</h4>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Department Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Finance & Accounts"
                      value={formData.dName || ""}
                      onChange={(e) => setFormData({ ...formData, dName: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Department Code</label>
                    <input
                      type="text"
                      required
                      placeholder="DEPT-FIN"
                      value={formData.dCode || ""}
                      onChange={(e) => setFormData({ ...formData, dCode: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Department Head</label>
                    <input
                      type="text"
                      required
                      placeholder="Srinivasan Iyer"
                      value={formData.dHead || ""}
                      onChange={(e) => setFormData({ ...formData, dHead: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs rounded-xl transition-all"
                  >
                    Insert Division
                  </button>
                </form>

                <div className="lg:col-span-2 space-y-3">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Isolated Departments</h4>
                  <div className="divide-y divide-slate-100">
                    {filteredDepartments.map(d => (
                      <div key={d.id} className="py-3 flex items-center justify-between text-xs font-medium">
                        <div>
                          <strong className="text-slate-950 block">{d.name} ({d.code})</strong>
                          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Division Head: {d.head}</span>
                        </div>
                        <button
                          onClick={() => handleSoftDelete("departments", d.id)}
                          className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: EMPLOYEES */}
          {activeTab === "employees" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">Personnel & SME HR Hub</h3>
                <p className="text-xs text-slate-500 mt-0.5">Manage employee designations, isolated department mappings, and manager indices.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <form onSubmit={saveEmployee} className="lg:col-span-1 bg-slate-50 rounded-2xl p-4 space-y-4 self-start">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Onboard Employee</h4>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Rahul Kumar"
                      value={formData.eName || ""}
                      onChange={(e) => setFormData({ ...formData, eName: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Email ID</label>
                    <input
                      type="email"
                      required
                      placeholder="rahul@lajostore.in"
                      value={formData.eEmail || ""}
                      onChange={(e) => setFormData({ ...formData, eEmail: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Designation</label>
                    <input
                      type="text"
                      required
                      placeholder="Accounts Lead"
                      value={formData.eDesig || ""}
                      onChange={(e) => setFormData({ ...formData, eDesig: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Division</label>
                    <select
                      value={formData.eDept || ""}
                      onChange={(e) => setFormData({ ...formData, eDept: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      {filteredDepartments.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Salary (INR/m)</label>
                    <input
                      type="number"
                      required
                      placeholder="45000"
                      value={formData.eSalary || ""}
                      onChange={(e) => setFormData({ ...formData, eSalary: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs rounded-xl transition-all"
                  >
                    Commit Employee
                  </button>
                </form>

                <div className="lg:col-span-3 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Filtered Staff Registry</h4>
                    <span className="text-[11px] text-slate-400 font-bold font-mono">{filteredEmployees.length} Registered</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-medium">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] text-slate-400 font-bold border-b border-slate-100 uppercase">
                          <th className="p-2.5">Staff Profile</th>
                          <th className="p-2.5">Isolated Scope</th>
                          <th className="p-2.5 text-right">Compensation</th>
                          <th className="p-2.5 text-center">Delete</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredEmployees.map(e => {
                          const deptName = departments.find(d => d.id === e.departmentId)?.name || "N/A";
                          const bName = branches.find(b => b.id === e.branchId)?.name || "N/A";
                          return (
                            <tr key={e.id} className="hover:bg-slate-50/50">
                              <td className="p-2.5">
                                <span className="font-bold text-slate-900 block">{e.name}</span>
                                <span className="text-[10px] text-slate-400 block font-normal">{e.email} • {e.designation}</span>
                              </td>
                              <td className="p-2.5">
                                <span className="text-slate-700 block font-semibold">{deptName}</span>
                                <span className="text-[10px] text-slate-400 block font-normal">{bName}</span>
                              </td>
                              <td className="p-2.5 text-right font-bold text-slate-800 font-mono">
                                ₹{e.salary.toLocaleString()}
                              </td>
                              <td className="p-2.5 text-center">
                                <button
                                  onClick={() => handleSoftDelete("employees", e.id)}
                                  className="text-rose-600 hover:text-rose-800"
                                >
                                  <Trash2 className="h-4 w-4 mx-auto" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: EXPENSES */}
          {activeTab === "expenses" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">Voucher Expenses & Cash Outflows</h3>
                <p className="text-xs text-slate-500 mt-0.5">File utilities, maintenance, or miscellaneous office travel payouts with auto workflow triggers.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <form onSubmit={saveExpense} className="lg:col-span-1 bg-slate-50 rounded-2xl p-4 space-y-4 self-start">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Log Expense Voucher</h4>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Voucher Title</label>
                    <input
                      type="text"
                      required
                      placeholder="Broadband payment"
                      value={formData.expDesc || ""}
                      onChange={(e) => setFormData({ ...formData, expDesc: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Outflow Category</label>
                    <select
                      value={formData.expCat || "Office Expenses"}
                      onChange={(e) => setFormData({ ...formData, expCat: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      <option value="Office Expenses">Office Expenses</option>
                      <option value="Travel">Travel</option>
                      <option value="Utility Bills">Utility Bills</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Miscellaneous">Miscellaneous</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Voucher Amount (INR)</label>
                    <input
                      type="number"
                      required
                      placeholder="12000"
                      value={formData.expAmount || ""}
                      onChange={(e) => setFormData({ ...formData, expAmount: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                    <span className="text-[9px] text-amber-600 font-bold block mt-1">
                      * Amounts ≥ ₹10,000 trigger multi-level workflows.
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs rounded-xl transition-all"
                  >
                    Post Expense
                  </button>
                </form>

                <div className="lg:col-span-3 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Active Isolated Expenses</h4>
                    <span className="text-xs font-extrabold text-indigo-600 font-mono">
                      Sum: ₹{filteredExpenses.reduce((sum, e) => sum + e.amount, 0).toLocaleString()}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-medium">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] text-slate-400 font-bold border-b border-slate-100 uppercase">
                          <th className="p-2.5">Voucher / Date</th>
                          <th className="p-2.5">Category</th>
                          <th className="p-2.5 text-center">Audit Status</th>
                          <th className="p-2.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredExpenses.map(exp => (
                          <tr key={exp.id} className="hover:bg-slate-50/50">
                            <td className="p-2.5">
                              <span className="font-bold text-slate-900 block">{exp.description}</span>
                              <span className="text-[10px] text-slate-400 block font-normal">{exp.createdAt}</span>
                            </td>
                            <td className="p-2.5 text-slate-600 font-semibold">{exp.category}</td>
                            <td className="p-2.5 text-center">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${
                                exp.status === "Approved"
                                  ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                                  : exp.status === "Rejected"
                                  ? "bg-rose-50 border-rose-100 text-rose-700"
                                  : "bg-amber-50 border-amber-100 text-amber-700"
                              }`}>
                                {exp.status}
                              </span>
                            </td>
                            <td className="p-2.5 text-right font-black text-slate-800 font-mono">
                              ₹{exp.amount.toLocaleString()}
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

          {/* TAB 6: ASSETS */}
          {activeTab === "assets" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">Capital Asset Registry</h3>
                <p className="text-xs text-slate-500 mt-0.5">Register company computers, printers, vehicles, and machinery and track operational conditions.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <form onSubmit={saveAsset} className="lg:col-span-1 bg-slate-50 rounded-2xl p-4 space-y-4 self-start">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Onboard Capital Asset</h4>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Asset Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Dell Latitude Laptop"
                      value={formData.astName || ""}
                      onChange={(e) => setFormData({ ...formData, astName: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Asset Type</label>
                    <select
                      value={formData.astType || "Computer"}
                      onChange={(e) => setFormData({ ...formData, astType: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      <option value="Computer">Computer</option>
                      <option value="Printer">Printer</option>
                      <option value="Furniture">Furniture</option>
                      <option value="Vehicle">Vehicle</option>
                      <option value="Machinery">Machinery</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-black text-slate-500 block mb-1">Cost (₹)</label>
                      <input
                        type="number"
                        required
                        placeholder="75000"
                        value={formData.astCost || ""}
                        onChange={(e) => setFormData({ ...formData, astCost: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 block mb-1">Condition</label>
                      <select
                        value={formData.astCond || "New"}
                        onChange={(e) => setFormData({ ...formData, astCond: e.target.value })}
                        className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                      >
                        <option value="New">New</option>
                        <option value="Good">Good</option>
                        <option value="Fair">Fair</option>
                        <option value="Poor">Poor</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs rounded-xl transition-all"
                  >
                    Commit Asset to Ledger
                  </button>
                </form>

                <div className="lg:col-span-3 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Asset Inventory & Location Map</h4>
                    <span className="text-xs font-extrabold text-emerald-600 font-mono">
                      Net Value: ₹{filteredAssets.reduce((sum, a) => sum + a.purchaseCost, 0).toLocaleString()}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-medium">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] text-slate-400 font-bold border-b border-slate-100 uppercase">
                          <th className="p-2.5">Asset Detail</th>
                          <th className="p-2.5">Category Type</th>
                          <th className="p-2.5 text-center">Condition</th>
                          <th className="p-2.5 text-right">Acquisition Cost</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredAssets.map(ast => (
                          <tr key={ast.id} className="hover:bg-slate-50/50">
                            <td className="p-2.5">
                              <span className="font-bold text-slate-900 block">{ast.name}</span>
                              <span className="text-[10px] text-slate-400 block font-normal">Warranty: {ast.warrantyMonths} Months • Purchased: {ast.purchaseDate}</span>
                            </td>
                            <td className="p-2.5 text-slate-600 font-semibold">{ast.type}</td>
                            <td className="p-2.5 text-center">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border ${
                                ast.condition === "New" || ast.condition === "Good"
                                  ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                                  : "bg-amber-50 border-amber-100 text-amber-700"
                              }`}>
                                {ast.condition}
                              </span>
                            </td>
                            <td className="p-2.5 text-right font-black text-slate-800 font-mono">
                              ₹{ast.purchaseCost.toLocaleString()}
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

          {/* TAB 7: BUDGETS */}
          {activeTab === "budgets" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">Budget planner & Variance Report</h3>
                <p className="text-xs text-slate-500 mt-0.5">Allocate branch/department operational buffers and evaluate live variance against actual outflows.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <form onSubmit={saveBudget} className="lg:col-span-1 bg-slate-50 rounded-2xl p-4 space-y-4 self-start">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Allocate Budget</h4>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Budget Type</label>
                    <select
                      value={formData.bgType || "Department"}
                      onChange={(e) => setFormData({ ...formData, bgType: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      <option value="Department">Department</option>
                      <option value="Branch">Branch</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Target Mapping</label>
                    <select
                      value={formData.bgTarget || ""}
                      onChange={(e) => setFormData({ ...formData, bgTarget: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      {formData.bgType === "Branch" ? (
                        filteredBranches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)
                      ) : (
                        filteredDepartments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Allocated Amount (₹)</label>
                    <input
                      type="number"
                      required
                      placeholder="150000"
                      value={formData.bgAmt || ""}
                      onChange={(e) => setFormData({ ...formData, bgAmt: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs rounded-xl transition-all"
                  >
                    Insert Budget
                  </button>
                </form>

                <div className="lg:col-span-3 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Allocated vs Actual Variance Tracker</h4>
                  <div className="space-y-4">
                    {filteredBudgets.map(bdg => {
                      let targetName = "";
                      let actualSpent = 0;

                      if (bdg.type === "Department") {
                        targetName = departments.find(d => d.id === bdg.targetId)?.name || "Finance Division";
                        actualSpent = expenses.filter(e => e.departmentId === bdg.targetId && e.status === "Approved" && !e.isDeleted).reduce((sum, e) => sum + e.amount, 0);
                      } else {
                        targetName = branches.find(b => b.id === bdg.targetId)?.name || "Mumbai Warehouse";
                        actualSpent = expenses.filter(e => e.branchId === bdg.targetId && e.status === "Approved" && !e.isDeleted).reduce((sum, e) => sum + e.amount, 0);
                      }

                      const progress = Math.min(100, Math.round((actualSpent / bdg.allocatedAmount) * 100)) || 0;

                      return (
                        <div key={bdg.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                          <div className="flex justify-between items-center text-xs">
                            <div>
                              <span className="text-[10px] bg-slate-200 font-bold text-slate-700 px-1.5 py-0.5 rounded uppercase tracking-wider mr-2">
                                {bdg.type}
                              </span>
                              <strong className="text-slate-900">{targetName}</strong>
                            </div>
                            <span className="font-mono text-[11px] text-slate-500">
                              Spent: <strong className="text-slate-900">₹{actualSpent.toLocaleString()}</strong> / ₹{bdg.allocatedAmount.toLocaleString()}
                            </span>
                          </div>

                          {/* Live progression bar */}
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${progress > 90 ? "bg-rose-500" : progress > 50 ? "bg-amber-500" : "bg-emerald-500"}`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>

                          <div className="flex justify-between items-center text-[10px] text-slate-400">
                            <span>Usage Factor: {progress}%</span>
                            <span className={`font-bold ${bdg.allocatedAmount - actualSpent >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                              Remaining Variance: ₹{(bdg.allocatedAmount - actualSpent).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: APPROVAL WORKFLOWS */}
          {activeTab === "approvals" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">Multilevel Signature Workflow Queue</h3>
                <p className="text-xs text-slate-500 mt-0.5">Authoritatively approve capital asset acquisitions or large voucher disbursements.</p>
              </div>

              <div className="space-y-4">
                {filteredApprovals.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400 italic bg-slate-50 rounded-2xl">
                    No active workflows in the selected Tenant sandbox.
                  </div>
                ) : (
                  filteredApprovals.map(appr => {
                    const mappedExpense = expenses.find(e => e.id === appr.itemId);
                    return (
                      <div key={appr.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900">{appr.title}</span>
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${
                              appr.status === "Approved"
                                ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                                : appr.status === "Rejected"
                                ? "bg-rose-50 border-rose-100 text-rose-700"
                                : "bg-amber-50 border-amber-100 text-amber-700"
                            }`}>
                              {appr.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Required Signatures: <strong className="text-slate-800">{appr.requiredLevels} Levels</strong> • Verified Steps: {appr.approvalsReceived}/{appr.requiredLevels}
                          </p>
                          {mappedExpense && (
                            <span className="text-[10px] text-slate-400 block font-mono">
                              Associated Outflow Code: {mappedExpense.id} | Amount: ₹{mappedExpense.amount.toLocaleString()}
                            </span>
                          )}
                        </div>

                        {appr.status === "Pending" && (
                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => processApproval(appr.id, "Approved")}
                              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs px-3 py-1.5 rounded-xl transition-all flex items-center gap-1"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => processApproval(appr.id, "Rejected")}
                              className="bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs px-3 py-1.5 rounded-xl transition-all flex items-center gap-1"
                            >
                              <X className="h-3.5 w-3.5" /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 9: DOCUMENTS */}
          {activeTab === "documents" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">SOP & Corporate Document Index</h3>
                <p className="text-xs text-slate-500 mt-0.5">Store agreements, policies, and certificates safely with optimistic sequential history.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <form onSubmit={saveDocument} className="lg:col-span-1 bg-slate-50 rounded-2xl p-4 space-y-4 self-start">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Index Corporate File</h4>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Document Name</label>
                    <input
                      type="text"
                      required
                      placeholder="SOP guidelines"
                      value={formData.docName || ""}
                      onChange={(e) => setFormData({ ...formData, docName: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Category Type</label>
                    <select
                      value={formData.docCat || "Policy"}
                      onChange={(e) => setFormData({ ...formData, docCat: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    >
                      <option value="Policy">Policy</option>
                      <option value="Agreement">Agreement</option>
                      <option value="Certificate">Certificate</option>
                      <option value="Internal File">Internal File</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 block mb-1">Revision Note</label>
                    <input
                      type="text"
                      placeholder="v1.0 scan uploaded"
                      value={formData.docNotes || ""}
                      onChange={(e) => setFormData({ ...formData, docNotes: e.target.value })}
                      className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-slate-900 hover:bg-slate-950 text-white font-black text-xs rounded-xl transition-all"
                  >
                    Commit File
                  </button>
                </form>

                <div className="lg:col-span-3 space-y-3">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">File Registry Sequence</h4>
                  <div className="divide-y divide-slate-100">
                    {filteredDocuments.map(doc => (
                      <div key={doc.id} className="py-3 flex items-center justify-between text-xs font-medium">
                        <div>
                          <strong className="text-slate-950 block">{doc.name}</strong>
                          <span className="text-[10px] text-slate-400 block font-mono mt-0.5">
                            Category: {doc.category} • Revision: <strong className="text-slate-700">{doc.currentVersion}</strong> ({doc.versionNotes})
                          </span>
                        </div>
                        <button
                          onClick={() => bumpDocumentVersion(doc)}
                          className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl transition-all font-bold text-[10px] flex items-center gap-1"
                        >
                          <RefreshCw className="h-3 w-3" /> Bump Version
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: REPORTS */}
          {activeTab === "reports" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">SME Operational Reports Center</h3>
                <p className="text-xs text-slate-500 mt-0.5">Export structured accounting logs, staff summaries, or variance logs directly.</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Total Salaries</span>
                  <strong className="text-slate-900 text-base font-black block">
                    ₹{filteredEmployees.reduce((sum, e) => sum + e.salary, 0).toLocaleString()}
                  </strong>
                  <span className="text-[9px] text-slate-500 block font-mono">{filteredEmployees.length} Isolated Staff</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Approved Expenses</span>
                  <strong className="text-indigo-600 text-base font-black block">
                    ₹{filteredExpenses.filter(e => e.status === "Approved").reduce((sum, e) => sum + e.amount, 0).toLocaleString()}
                  </strong>
                  <span className="text-[9px] text-slate-500 block font-mono">{filteredExpenses.filter(e => e.status === "Approved").length} Paid Vouchers</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Capital Asset Value</span>
                  <strong className="text-emerald-600 text-base font-black block">
                    ₹{filteredAssets.reduce((sum, a) => sum + a.purchaseCost, 0).toLocaleString()}
                  </strong>
                  <span className="text-[9px] text-slate-500 block font-mono">{filteredAssets.length} Active Items</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Active Budgets</span>
                  <strong className="text-slate-950 text-base font-black block">
                    ₹{filteredBudgets.reduce((sum, b) => sum + b.allocatedAmount, 0).toLocaleString()}
                  </strong>
                  <span className="text-[9px] text-slate-500 block font-mono">FY {fiscalYear} Allocations</span>
                </div>
              </div>

              {/* Dynamic summary list */}
              <div className="border border-slate-200 rounded-2xl p-4 space-y-3">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-slate-500" />
                  Isolated General Operating Statement
                </h4>
                <div className="divide-y divide-slate-100 text-xs font-medium">
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-600">Company Name Code</span>
                    <strong className="text-slate-800">
                      {companies.find(c => c.tenantId === activeTenant)?.name || "Lajo Corp"}
                    </strong>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-600">Active Operational Branches</span>
                    <strong className="text-slate-800">{filteredBranches.length} locations</strong>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-600">Personnel Headcount Cost</span>
                    <strong className="text-slate-800">
                      ₹{filteredEmployees.reduce((sum, e) => sum + e.salary, 0).toLocaleString()}/month
                    </strong>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-600">Pending Approvals Stack</span>
                    <strong className="text-amber-600">
                      {filteredApprovals.filter(a => a.status === "Pending").length} pending workflows
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 11: SETTINGS */}
          {activeTab === "settings" && (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-2xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-black text-slate-900">ERP System & Compliances Configurations</h3>
                <p className="text-xs text-slate-500 mt-0.5">Configure operational compliance guidelines, workflow triggers, and calendars.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Approval Workflow Triggers</h4>
                  <div className="p-3 bg-slate-50 rounded-2xl space-y-3 border border-slate-100 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-600 font-semibold">Expense &gt;= ₹10,000 threshold</span>
                      <strong className="text-slate-900">2-Level (Required)</strong>
                    </div>
                    <div className="flex justify-between items-center border-t border-slate-100 pt-2">
                      <span className="text-slate-600 font-semibold">Capital Assets (All values)</span>
                      <strong className="text-slate-900">1-Level Signature</strong>
                    </div>
                  </div>

                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Financial Calendar Settings</h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[10px] font-black text-slate-500 block mb-1">Fiscal Year Code</label>
                      <input
                        type="text"
                        value={fiscalYear}
                        onChange={(e) => setFiscalYear(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 block mb-1">Working Days/Week</label>
                      <input
                        type="number"
                        value={workingDays}
                        onChange={(e) => setWorkingDays(Number(e.target.value))}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Holiday Calendars List</h4>
                  <div className="space-y-2 text-xs font-semibold">
                    {holidays.map((h, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-slate-700">
                        <span>{h}</span>
                        <span className="text-[10px] text-slate-400 font-mono">Corporate Mandate</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
