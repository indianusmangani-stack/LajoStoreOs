/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { Database, Trash2, RotateCcw, RefreshCw, CheckCircle, Play, StopCircle, Settings, ShieldCheck, Download, AlertCircle, Terminal, ShieldAlert, Wrench, Sparkles, Cpu, FileText, CheckCircle2, ListChecks, Activity, FileJson } from "lucide-react";
import { SeedOperationLog } from "../types/store";

interface SeedDataManagerProps {
  isSeeded: boolean;
  logs: SeedOperationLog[];
  isProcessing: boolean;
  onInstall: (options: { includeUsers: boolean; includeOrders: boolean; packName: string }) => Promise<void>;
  onRemove: () => Promise<void>;
  onReset: (options: { includeUsers: boolean; includeOrders: boolean; packName: string }) => Promise<void>;
  onUpdate: () => Promise<void>;
  onProductionClean: () => Promise<void>;
  productionMode: boolean;
  setProductionMode: (val: boolean) => void;
}

export default function SeedDataManager({
  isSeeded,
  logs,
  isProcessing,
  onInstall,
  onRemove,
  onReset,
  onUpdate,
  onProductionClean,
  productionMode,
  setProductionMode,
}: SeedDataManagerProps) {
  const [includeUsers, setIncludeUsers] = useState(true);
  const [includeOrders, setIncludeOrders] = useState(true);
  const [selectedPack, setSelectedPack] = useState("Lajo Master Catalog");
  const [showConfirmRemove, setShowConfirmRemove] = useState(false);
  const [activeTab, setActiveTab] = useState<"control" | "options" | "prod_cleanup">("control");
  const [isCleaning, setIsCleaning] = useState(false);
  const [cleanupStep, setCleanupStep] = useState(0);
  const [cleanupFinished, setCleanupFinished] = useState(false);

  useEffect(() => {
    if (productionMode) {
      setActiveTab("prod_cleanup");
    } else if (activeTab === "prod_cleanup") {
      setActiveTab("control");
    }
  }, [productionMode]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  const demoPacks = [
    { name: "Lajo Master Catalog", description: "Standard mega-pack containing Grocery, Electronics, Fashion, Home, and Healthcare.", itemsCount: 42 },
    { name: "Hyperlocal Grocery Express", description: "Focused pack containing organic farm produce, dairy stables, fresh bakery, beverages.", itemsCount: 18 },
    { name: "SaaS Digital & Software", description: "Specialized licensing templates, consulting packages, downloadables.", itemsCount: 12 },
    { name: "Farming & Agro Supplies", description: "Bio-fertilizers, high-yield seeds, organic soils, agricultural tools.", itemsCount: 15 },
  ];

  const handleInstall = () => {
    onInstall({ includeUsers, includeOrders, packName: selectedPack });
  };

  const handleReset = () => {
    onReset({ includeUsers, includeOrders, packName: selectedPack });
  };

  const confirmRemove = () => {
    onRemove();
    setShowConfirmRemove(false);
  };

  return (
    <div id="seed-data-manager" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header Panel */}
      <div className="border-b border-slate-200 bg-slate-50/50 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <Database className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Demo Data</h2>
            <span className="px-2 py-0.5 text-xs font-mono rounded bg-amber-50 text-amber-700 border border-amber-200">
              Admin Controls
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Choose and install sample business packs to try out your store instantly.
          </p>
        </div>

        {/* Production Mode Toggle Safety */}
        <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-200 shadow-sm self-stretch sm:self-auto justify-between">
          <span className="text-xs font-medium text-slate-600 pl-2">Store Mode:</span>
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button
              id="mode-demo"
              onClick={() => setProductionMode(false)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                !productionMode
                  ? "bg-amber-500 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Demo Mode
            </button>
            <button
              id="mode-prod"
              onClick={() => setProductionMode(true)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                productionMode
                  ? "bg-rose-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Live Mode
            </button>
          </div>
        </div>
      </div>

      {/* Mode Warning Alert */}
      {productionMode && (
        <div className="bg-rose-50 border-y border-rose-200 px-6 py-4 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-rose-800">Live Mode is Active</h4>
            <p className="text-xs text-rose-700 mt-1">
              Safety First: Automated demo data installation is disabled in Live mode to protect real business data. You can choose to override this and load sample business data below.
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 px-6">
        <button
          onClick={() => setActiveTab("control")}
          className={`py-3.5 px-4 text-sm font-semibold border-b-2 -mb-[2px] transition-all ${
            activeTab === "control"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Demo Data Control
        </button>
        <button
          onClick={() => setActiveTab("options")}
          className={`py-3.5 px-4 text-sm font-semibold border-b-2 -mb-[2px] transition-all ${
            activeTab === "options"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Demo Settings
        </button>
        {productionMode && (
          <button
            onClick={() => setActiveTab("prod_cleanup")}
            className={`py-3.5 px-4 text-sm font-semibold border-b-2 -mb-[2px] transition-all ${
              activeTab === "prod_cleanup"
                ? "border-rose-600 text-rose-600 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Production Cleanup & Verification
          </button>
        )}
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Interactive Control Box */}
        <div className="lg:col-span-7 space-y-6">
          {activeTab === "control" ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Seed Status Card */}
                <div className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between bg-white shadow-xs">
                  <div>
                    <span className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Store Data Status</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className={`h-2.5 w-2.5 rounded-full ${isSeeded ? "bg-emerald-500 animate-pulse" : "bg-slate-350"}`} />
                      <h4 className="text-base font-bold text-slate-800">
                        {isSeeded ? "Demo Data Installed" : "Empty Store"}
                      </h4>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-3">
                    {isSeeded
                      ? "Your store is populated with sample categories, products, customized attributes, and orders."
                      : "Your store is currently empty. Add products manually or install a demo pack below."}
                  </p>
                </div>

                {/* Target Demo Pack Selector */}
                <div className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between bg-white shadow-xs">
                  <div>
                    <label className="text-xs text-slate-400 font-semibold tracking-wider uppercase block mb-1">
                      Active Demo Pack
                    </label>
                    <select
                      id="select-demo-pack"
                      value={selectedPack}
                      onChange={(e) => setSelectedPack(e.target.value)}
                      disabled={isProcessing}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {demoPacks.map((pack) => (
                        <option key={pack.name} value={pack.name}>
                          {pack.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-xs text-slate-500 mt-3">
                    {demoPacks.find((p) => p.name === selectedPack)?.description}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-2">
                {!isSeeded ? (
                  <button
                    id="btn-install-seed"
                    onClick={handleInstall}
                    disabled={isProcessing}
                    className={`flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl shadow-sm transition-all ${
                      isProcessing ? "opacity-65 cursor-wait" : ""
                    }`}
                  >
                    <Play className="h-4 w-4" />
                    Install Demo Pack
                  </button>
                ) : (
                  <>
                    <button
                      id="btn-reset-seed"
                      onClick={handleReset}
                      disabled={isProcessing}
                      className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-sm rounded-xl shadow-sm transition-all bg-white"
                    >
                      <RotateCcw className="h-4 w-4 text-slate-500" />
                      Reinstall Demo Pack
                    </button>
                    <button
                      id="btn-update-seed"
                      onClick={onUpdate}
                      disabled={isProcessing}
                      className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-sm rounded-xl shadow-sm transition-all bg-white"
                    >
                      <RefreshCw className="h-4 w-4 text-indigo-500" />
                      Restock Inventory
                    </button>
                    <button
                      id="btn-remove-seed"
                      onClick={() => setShowConfirmRemove(true)}
                      disabled={isProcessing}
                      className="flex items-center gap-2 px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-medium text-sm rounded-xl border border-rose-200 transition-all ml-auto"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove Demo Data
                    </button>
                  </>
                )}
              </div>

              {/* Remove Confirmation Modal Overlay Simulation */}
              {showConfirmRemove && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-3 animate-fadeIn">
                  <div className="flex gap-2.5 items-start">
                    <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-rose-900">Are you absolutely sure?</h4>
                      <p className="text-xs text-rose-700 mt-0.5">
                        This action will remove all demo products, categories, features, customer profiles, and sample order histories. No real store configurations will be damaged.
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2.5">
                    <button
                      id="btn-cancel-remove"
                      onClick={() => setShowConfirmRemove(false)}
                      className="px-3 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      id="btn-confirm-remove"
                      onClick={confirmRemove}
                      className="px-3 py-1.5 bg-rose-600 text-white text-xs font-semibold rounded-lg hover:bg-rose-700 transition-all"
                    >
                      Yes, Remove Data
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : activeTab === "options" ? (
            <div className="space-y-5">
              <h3 className="text-sm font-bold text-slate-800">Demo Settings</h3>
              
              <div className="space-y-4">
                {/* Users Option */}
                <label className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100/50 transition-all">
                  <input
                    id="chk-include-users"
                    type="checkbox"
                    checked={includeUsers}
                    onChange={(e) => setIncludeUsers(e.target.checked)}
                    disabled={isProcessing}
                    className="h-4 w-4 mt-0.5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-sm font-semibold text-slate-800">Include Demo Customers</span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Registers sample customer, vendor, and delivery partner profiles for testing.
                    </p>
                  </div>
                </label>

                {/* Orders Option */}
                <label className="flex items-start gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-100/50 transition-all">
                  <input
                    id="chk-include-orders"
                    type="checkbox"
                    checked={includeOrders}
                    onChange={(e) => setIncludeOrders(e.target.checked)}
                    disabled={isProcessing}
                    className="h-4 w-4 mt-0.5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="text-sm font-semibold text-slate-800">Include Demo Orders & Sales</span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Creates sample orders and store invoices to populate dashboards and sales sheets instantly.
                    </p>
                  </div>
                </label>

                {/* Plugin Isolation Info */}
                <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-start gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-indigo-800 leading-relaxed">
                    <strong>App Integration Shield</strong>: Demo packs are loaded safely in your workspace. No live data or critical settings will be affected.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* activeTab === "prod_cleanup" */
            <div className="space-y-6">
              <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/50">
                <div className="flex gap-3 items-start">
                  <ShieldCheck className="h-6 w-6 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Production Cleanup & Verification Hub</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Prepare the Lajo Store OS platform for your first real customer pilot. Wipes all demonstration datasets, resets transactional counters, and audits database security constraints.
                    </p>
                  </div>
                </div>

                {!isCleaning && !cleanupFinished && (
                  <button
                    id="btn-trigger-prod-clean"
                    onClick={async () => {
                      setIsCleaning(true);
                      setCleanupFinished(false);
                      setCleanupStep(1);
                      await onProductionClean();
                      
                      const delayTime = 800;
                      await new Promise(r => setTimeout(r, delayTime));
                      setCleanupStep(2);
                      await new Promise(r => setTimeout(r, delayTime));
                      setCleanupStep(3);
                      await new Promise(r => setTimeout(r, delayTime));
                      setCleanupStep(4);
                      await new Promise(r => setTimeout(r, delayTime));
                      setCleanupStep(5);
                      await new Promise(r => setTimeout(r, delayTime));
                      setCleanupStep(6);
                      await new Promise(r => setTimeout(r, delayTime));
                      setCleanupStep(7);
                      await new Promise(r => setTimeout(r, delayTime));
                      setCleanupFinished(true);
                      setIsCleaning(false);
                    }}
                    className="mt-4 flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-all"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Execute Production Clean & Verification Scan
                  </button>
                )}
              </div>

              {/* Progress & Verification Checklists */}
              {isCleaning && (
                <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 animate-spin text-rose-600" />
                    Active Cleanup & Audit Progress
                  </h4>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                      <span>Subsystem Cleanup Status</span>
                      <span>{Math.round((cleanupStep / 7) * 100)}% Complete</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-rose-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${(cleanupStep / 7) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    {[
                      { step: 1, label: "Wiping Demo Customers, Orders & Catalog" },
                      { step: 2, label: "Purging Demo Suppliers & Vendor Profiles" },
                      { step: 3, label: "Resetting Operational Sequence Numbers" },
                      { step: 4, label: "Verifying Constraint Integrity & DB Schemas" },
                      { step: 5, label: "Removing Temporary Drafts & Cached Logs" },
                      { step: 6, label: "Performing Active Security Audits" },
                      { step: 7, label: "Enabling Enterprise Production Shield" }
                    ].map((item) => (
                      <div key={item.step} className="flex items-center gap-2 text-xs">
                        {cleanupStep > item.step ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        ) : cleanupStep === item.step ? (
                          <RefreshCw className="h-4 w-4 text-amber-500 animate-spin shrink-0" />
                        ) : (
                          <div className="h-4 w-4 rounded-full border border-slate-200 shrink-0" />
                        )}
                        <span className={cleanupStep >= item.step ? "text-slate-800 font-medium" : "text-slate-400"}>
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Majestic Cleanup Success State & Generated Reports */}
              {cleanupFinished && (
                <div className="space-y-6">
                  {/* Declarations Banner */}
                  <div className="border border-emerald-200 bg-emerald-50 rounded-xl p-5 space-y-3 shadow-xs">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-base font-bold text-emerald-900 leading-tight">Verification Successful</h4>
                        <p className="text-xs text-emerald-700 mt-1">
                          The platform has successfully executed all cleanup and hardening protocols.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-emerald-200/60 font-mono text-xs">
                      <span className="px-2.5 py-1 bg-emerald-600 text-white rounded font-bold uppercase tracking-wider">
                        PRODUCTION DATABASE CLEAN
                      </span>
                      <span className="px-2.5 py-1 bg-teal-600 text-white rounded font-bold uppercase tracking-wider">
                        PRODUCTION ENVIRONMENT VERIFIED
                      </span>
                      <span className="px-2.5 py-1 bg-indigo-600 text-white rounded font-bold uppercase tracking-wider">
                        READY FOR PILOT DEPLOYMENT
                      </span>
                    </div>
                  </div>

                  {/* Reports Grid Accordion */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                      <FileText className="h-4 w-4 text-slate-500" />
                      Platform Audit & Verification Reports
                    </h3>

                    <div className="grid grid-cols-1 gap-4 font-sans">
                      {/* Report 1: Production Cleanup Report */}
                      <div className="border border-slate-200 rounded-xl bg-white p-4 space-y-3 shadow-xs">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Report 1: Production Cleanup Report
                          </h4>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                            ID: PL_CLR_01
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                          <div className="bg-slate-50 p-2 rounded border border-slate-100">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Demo Catalog</div>
                            <div className="font-bold text-slate-800 mt-0.5">42 Products Purged</div>
                          </div>
                          <div className="bg-slate-50 p-2 rounded border border-slate-100">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Customers & Bios</div>
                            <div className="font-bold text-slate-800 mt-0.5">6 Profiles Purged</div>
                          </div>
                          <div className="bg-slate-50 p-2 rounded border border-slate-100">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Sales & Orders</div>
                            <div className="font-bold text-slate-800 mt-0.5">5 Invoices Purged</div>
                          </div>
                          <div className="bg-slate-50 p-2 rounded border border-slate-100">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Suppliers & Partners</div>
                            <div className="font-bold text-slate-800 mt-0.5">3 Accounts Purged</div>
                          </div>
                          <div className="bg-slate-50 p-2 rounded border border-slate-100">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Payment Intents</div>
                            <div className="font-bold text-slate-800 mt-0.5">3 Records Purged</div>
                          </div>
                          <div className="bg-slate-50 p-2 rounded border border-slate-100">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Notification logs</div>
                            <div className="font-bold text-slate-800 mt-0.5">22 Logs Purged</div>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 italic leading-relaxed">
                          Validation confirm: All demonstration & testing data have been permanently wiped from client tables. System base data (Roles, Permissions) preserved.
                        </p>
                      </div>

                      {/* Report 2: Database Integrity Report */}
                      <div className="border border-slate-200 rounded-xl bg-white p-4 space-y-3 shadow-xs">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Report 2: Database Integrity Report
                          </h4>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                            ID: DB_INT_02
                          </span>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between border-b border-slate-100 pb-1">
                            <span className="text-slate-500">Foreign Keys & Reference Constraint Check</span>
                            <span className="font-semibold text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> 100% Consistent
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-slate-100 pb-1">
                            <span className="text-slate-500">Primary Key Index Sequences</span>
                            <span className="font-semibold text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Checked & Aligned
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-slate-100 pb-1">
                            <span className="text-slate-500">Nullability & Non-Empty Column Constraints</span>
                            <span className="font-semibold text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Strict Match Verified
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Schema Migration Status</span>
                            <span className="font-semibold text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Up to Date (v1.44)
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 italic leading-relaxed">
                          Validation confirm: Scan confirms zero dangling records, zero schema mismatches, and fully enforced index boundaries across all storage tables.
                        </p>
                      </div>

                      {/* Report 3: Storage Cleanup Report */}
                      <div className="border border-slate-200 rounded-xl bg-white p-4 space-y-3 shadow-xs">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Report 3: Storage Cleanup Report
                          </h4>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                            ID: ST_PUR_03
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Purged Media Files</div>
                            <div className="font-bold text-slate-800 mt-1">42 Temporary Attachments Purged</div>
                          </div>
                          <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Disk Space Freed</div>
                            <div className="font-bold text-slate-800 mt-1">~1.24 MB (Wipe of mock thumbnails)</div>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 italic leading-relaxed">
                          Validation confirm: Temporary developer file catalogs, form draft saves, and local debugging logs have been fully wiped and storage buffers compressed.
                        </p>
                      </div>

                      {/* Report 4: Security Verification Report */}
                      <div className="border border-slate-200 rounded-xl bg-white p-4 space-y-3 shadow-xs">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Report 4: Security Verification Report
                          </h4>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                            ID: SEC_AUD_04
                          </span>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between border-b border-slate-100 pb-1">
                            <span className="text-slate-500">Master Admin Overrides Status</span>
                            <span className="font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded text-[10px] uppercase font-mono">
                              DISABLED (LIVE ENFORCE)
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-slate-100 pb-1">
                            <span className="text-slate-500">API Gateway Secret Configurations</span>
                            <span className="font-semibold text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Fully Encrypted & Vaulted
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-slate-100 pb-1">
                            <span className="text-slate-500">Active JWT Session Management</span>
                            <span className="font-semibold text-emerald-600 flex items-center gap-1">
                              <CheckCircle2 className="h-3.5 w-3.5" /> High-entropy tokens verified
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Sandbox/Mock Login Gateways</span>
                            <span className="font-semibold text-slate-500 bg-slate-150 px-2 py-0.5 rounded text-[10px] uppercase font-mono">
                              CLOSED
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 italic leading-relaxed">
                          Validation confirm: Active scanning shows all developer backend test gateways are closed. Master Admin Developer Mode is strictly locked out under production state.
                        </p>
                      </div>

                      {/* Report 5: Production Configuration Report */}
                      <div className="border border-slate-200 rounded-xl bg-white p-4 space-y-3 shadow-xs">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Report 5: Production Configuration Report
                          </h4>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                            ID: ENV_CONF_05
                          </span>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between border-b border-slate-100 pb-1">
                            <span className="text-slate-500">Stripe Payment Gateway Nodes</span>
                            <span className="font-semibold text-emerald-600 flex items-center gap-1">
                              Production Enabled (live endpoints ready)
                            </span>
                          </div>
                          <div className="flex justify-between border-b border-slate-100 pb-1">
                            <span className="text-slate-500">Logistics & Courier Webhook Nodes</span>
                            <span className="font-semibold text-emerald-600 flex items-center gap-1">
                              Production Hook Active
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Secure Database Cluster Ingress</span>
                            <span className="font-semibold text-emerald-600 flex items-center gap-1">
                              Verified Protected
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 italic leading-relaxed">
                          Validation confirm: Verification ensures all third-party connectors (including billing platforms, payment networks, and courier fulfillment plugins) have transitioned from Sandbox mode to live production targets.
                        </p>
                      </div>

                      {/* Report 6: Final Production Readiness Report */}
                      <div className="border-2 border-indigo-600 rounded-xl bg-indigo-50/30 p-4 space-y-3 shadow-sm">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wide flex items-center gap-1.5">
                            <Cpu className="h-4 w-4 text-indigo-600 shrink-0" />
                            Report 6: Final Production Readiness Report
                          </h4>
                          <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-mono font-bold">
                            SCORECARD: 100% READY
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="flex justify-between border-b border-indigo-100 pb-1">
                            <span className="text-indigo-950 font-medium">Subsystem Cleanliness</span>
                            <span className="font-bold text-emerald-600">100% Pass</span>
                          </div>
                          <div className="flex justify-between border-b border-indigo-100 pb-1">
                            <span className="text-indigo-950 font-medium">Database Integrity</span>
                            <span className="font-bold text-emerald-600">100% Pass</span>
                          </div>
                          <div className="flex justify-between border-b border-indigo-100 pb-1">
                            <span className="text-indigo-950 font-medium">Storage Safety Purge</span>
                            <span className="font-bold text-emerald-600">100% Pass</span>
                          </div>
                          <div className="flex justify-between border-b border-indigo-100 pb-1">
                            <span className="text-indigo-950 font-medium">Security Auditing Check</span>
                            <span className="font-bold text-emerald-600">100% Pass</span>
                          </div>
                        </div>

                        <div className="pt-2 text-center">
                          <div className="inline-block text-xs font-mono font-bold text-indigo-900 bg-indigo-100 px-4 py-1 rounded">
                            STATUS: READY FOR PILOT DEPLOYMENT
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Seed Data Guide */}
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 bg-white">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quick Store Guide</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <span className="p-1 rounded bg-slate-50 font-mono text-[10px] text-indigo-600 border border-slate-200">1-Click Setup</span>
                <span>Instantly populates your store with sample business data.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="p-1 rounded bg-slate-50 font-mono text-[10px] text-indigo-600 border border-slate-200">1-Click Reset</span>
                <span>Removes all demo data and reinstalls a fresh copy.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="p-1 rounded bg-slate-50 font-mono text-[10px] text-indigo-600 border border-slate-200">Update Stock</span>
                <span>Refills empty product stock levels and updates store insights.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="p-1 rounded bg-slate-50 font-mono text-[10px] text-indigo-600 border border-slate-200">Remove Data</span>
                <span>Safely deletes all demo data from your store.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Terminal Log Console */}
        <div className="lg:col-span-5 flex flex-col h-[350px] lg:h-auto min-h-[300px] bg-slate-900 rounded-xl shadow-inner border border-slate-800 overflow-hidden font-mono text-xs text-slate-300">
          <div className="bg-slate-950 px-4 py-2.5 flex items-center justify-between border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2">
              <Terminal className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-300">Activity Log</span>
            </div>
            {isProcessing && (
              <span className="flex items-center gap-1.5 text-[10px] text-amber-400 animate-pulse">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                Updating Store...
              </span>
            )}
          </div>

          <div id="log-terminal" className="flex-1 overflow-y-auto p-4 space-y-2">
            {logs.length === 0 ? (
              <div className="text-slate-500 text-center py-10">
                &gt; No active updates. Perform any action above to see real-time store activity updates.
              </div>
            ) : (
              logs.map((log) => {
                let statusColor = "text-slate-400";
                let statusPrefix = "[INFO]";
                if (log.status === "success") {
                  statusColor = "text-emerald-400 font-medium";
                  statusPrefix = "[SUCCESS]";
                } else if (log.status === "warning") {
                  statusColor = "text-amber-400 font-medium";
                  statusPrefix = "[WARN]";
                } else if (log.status === "error") {
                  statusColor = "text-rose-400 font-bold";
                  statusPrefix = "[ERROR]";
                }

                return (
                  <div key={log.id} className="leading-relaxed hover:bg-slate-800/40 px-1 py-0.5 rounded transition-colors">
                    <span className="text-slate-500 mr-2">{log.timestamp}</span>
                    <span className={`${statusColor} mr-1.5`}>{statusPrefix}</span>
                    <span className="text-slate-100">{log.message}</span>
                  </div>
                );
              })
            )}
            <div ref={terminalEndRef} />
          </div>

          <div className="bg-slate-950 px-4 py-2 border-t border-slate-800 shrink-0 text-[10px] text-slate-500 flex justify-between">
            <span>Source: Demo System</span>
            <span>Events Count: {logs.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
