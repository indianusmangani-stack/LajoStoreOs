import React, { useState } from "react";
import {
  ClipboardList,
  Search,
  UploadCloud,
  FileSpreadsheet,
  Folder,
  Check,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Info,
  Download,
  ShieldCheck,
  Zap,
} from "lucide-react";

interface CoreUtilityEnginesProps {
  onLog: (message: string, status?: "info" | "success" | "warning" | "error") => void;
}

// ----------------------------------------------------
// FORM ENGINE TYPES
// ----------------------------------------------------
interface FormConfig {
  id: string;
  title: string;
  description: string;
  fields: { name: string; type: string; required: boolean; label: string }[];
}

// ----------------------------------------------------
// FILE STORAGE TYPES
// ----------------------------------------------------
interface FileRecord {
  name: string;
  size: string;
  type: string;
  compression: string;
  status: "Public" | "Secure" | "Encrypted";
}

export default function CoreUtilityEngines({ onLog }: CoreUtilityEnginesProps) {
  const [subTab, setSubTab] = useState<"forms" | "search" | "import" | "files">("forms");

  // 1. FORM ENGINE STATE
  const [forms, setForms] = useState<FormConfig[]>([
    {
      id: "form_vendor_kyc",
      title: "Vendor Onboarding KYC Profile",
      description: "Mandatory attestation form required for third-party marketplace merchants.",
      fields: [
        { name: "legal_name", type: "text", required: true, label: "Business Legal Name" },
        { name: "gstin_number", type: "text", required: true, label: "GSTIN Certificate Number" },
        { name: "pan_card_doc", type: "file", required: true, label: "PAN Card PDF Upload" },
        { name: "payout_bank_ac", type: "number", required: true, label: "Settlement Bank Account Number" },
      ],
    },
    {
      id: "form_business_kyc",
      title: "Business Enterprise Validation",
      description: "Collects legal documents for enterprise credit limit & bulk discount eligibility.",
      fields: [
        { name: "incorporation_doc", type: "file", required: true, label: "Certificate of Incorporation" },
        { name: "business_pincode", type: "text", required: true, label: "Registered Office ZIP" },
        { name: "website_url", type: "url", required: false, label: "Corporate Website URL" },
      ],
    },
  ]);

  // Dynamic state for editing fields
  const toggleFieldRequired = (formId: string, fieldName: string) => {
    setForms((prev) =>
      prev.map((f) => {
        if (f.id === formId) {
          const updatedFields = f.fields.map((fld) => {
            if (fld.name === fieldName) {
              const nextRequired = !fld.required;
              onLog(`Form Engine: Set field "${fld.label}" to ${nextRequired ? "REQUIRED" : "OPTIONAL"}.`, "info");
              return { ...fld, required: nextRequired };
            }
            return fld;
          });
          return { ...f, fields: updatedFields };
        }
        return f;
      })
    );
  };

  // 2. SEARCH ENGINE STATE
  const [searchQuery, setSearchQuery] = useState("");
  const [searchIndexStatus, setSearchIndexStatus] = useState({
    totalIndexed: 45291,
    latency: "2ms",
    indexHealth: "Optimum",
    lastRebuilt: "30 minutes ago",
  });

  const searchIndexData = [
    { type: "Product", score: "0.98", slug: "P-9807", title: "Premium Men's Leather Shoes", category: "Apparel" },
    { type: "Product", score: "0.92", slug: "P-1045", title: "Smart Leather Wallet", category: "Accessories" },
    { type: "Order", score: "0.85", slug: "ORD-9023", title: "Order by Usman Gani (Completed)", category: "Sales" },
    { type: "Customer", score: "0.74", slug: "CUST-451", title: "indianusmangani@gmail.com Profile", category: "Users" },
    { type: "Invoice", score: "0.68", slug: "INV-9023-A", title: "Tax Invoice for Usman Gani (Paid)", category: "Billing" },
  ];

  const filteredSearchResults = searchQuery
    ? searchIndexData.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.type.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : searchIndexData;

  const rebuildSearchIndex = () => {
    onLog("Core Search Engine: Triggering zero-downtime Elasticsearch cluster rebuild...", "info");
    setSearchIndexStatus((prev) => ({ ...prev, indexHealth: "Reindexing..." }));
    setTimeout(() => {
      setSearchIndexStatus({
        totalIndexed: 45312, // simulated new count
        latency: "1.8ms",
        indexHealth: "Optimum",
        lastRebuilt: "Just now",
      });
      onLog("Core Search Engine: Reindexing success. 45,312 documents synced instantly with 256ms hot-cache warmup.", "success");
    }, 1500);
  };

  // 3. IMPORT / EXPORT STATE
  const [isUploading, setIsUploading] = useState(false);
  const [importHistory, setImportHistory] = useState([
    { id: "imp_1", file: "catalog_products_v3.csv", status: "Success", rows: 142, date: "1 hour ago", rollbackable: true },
    { id: "imp_2", file: "wholesale_prices.xlsx", status: "Success", rows: 45, date: "Yesterday", rollbackable: true },
    { id: "imp_3", file: "invalid_customers.csv", status: "Rejected", rows: 0, date: "2 days ago", error: "Missing required column 'phone'" },
  ]);

  const triggerMockImport = () => {
    setIsUploading(true);
    onLog("Core Import Engine: Initializing file checksum validation...", "info");
    setTimeout(() => {
      setIsUploading(false);
      const newImport = {
        id: `imp_${Date.now()}`,
        file: "bulk_sellers_onboard.csv",
        status: "Success" as const,
        rows: 89,
        date: "Just now",
        rollbackable: true,
      };
      setImportHistory((prev) => [newImport, ...prev]);
      onLog("Core Import Engine: File checksum verified. Parsed 89 sellers successfully. Row structures validated.", "success");
    }, 1400);
  };

  const rollbackImportItem = (id: string, fileName: string) => {
    setImportHistory((prev) => prev.filter((item) => item.id !== id));
    onLog(`Core Import Engine: RESTORE ROLLBACK completed for "${fileName}". System state restored before point of entry.`, "warning");
  };

  // 4. FILE STORAGE STATE
  const [filesList, setFilesList] = useState<FileRecord[]>([
    { name: "seller_agreement_template.pdf", size: "1.4 MB", type: "Document", compression: "Standard", status: "Secure" },
    { name: "shoe_hero_display_optimized.webp", size: "84 KB", type: "Image", compression: "WebP (Compressed 82%)", status: "Public" },
    { name: "payout_transit_ledger_keys.pem", size: "2 KB", type: "Security Key", compression: "Uncompressed", status: "Encrypted" },
    { name: "brand_logo_highres_source.png", size: "4.2 MB", type: "Image", compression: "Bypassed", status: "Public" },
  ]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    onLog(`Core File Engine: Streaming uploaded file "${file.name}" to cloud bucket...`, "info");
    
    setTimeout(() => {
      const isImage = file.type.startsWith("image/");
      const compressedSize = isImage ? `${Math.round(file.size / 1024 / 5)} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`;
      const newFile: FileRecord = {
        name: file.name,
        size: isImage ? compressedSize : `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        type: isImage ? "Image" : "Document",
        compression: isImage ? `WebP (Compressed 80%)` : "Standard",
        status: "Secure",
      };
      setFilesList((prev) => [newFile, ...prev]);
      onLog(`Core File Engine: File "${file.name}" uploaded successfully. Saved in protected storage.`, "success");
    }, 1500);
  };

  return (
    <div id="core-utility-engines-container" className="space-y-6">
      {/* Sub tabs nav */}
      <div className="flex border-b border-slate-100 pb-3 gap-2">
        <button
          onClick={() => setSubTab("forms")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
            subTab === "forms" ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <ClipboardList className="h-3.5 w-3.5" />
          Form Engine (KYC)
        </button>
        <button
          onClick={() => setSubTab("search")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
            subTab === "search" ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          Search Indexer
        </button>
        <button
          onClick={() => setSubTab("import")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
            subTab === "import" ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Import & Export
        </button>
        <button
          onClick={() => setSubTab("files")}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
            subTab === "files" ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Folder className="h-3.5 w-3.5" />
          File Storage
        </button>
      </div>

      {/* ==================== FORM ENGINE (KYC) ==================== */}
      {subTab === "forms" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800">SaaS Form Attestation Engine</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage automated KYC field checklists, toggle validator parameters, and preview onboarding forms.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Form list and fields toggle */}
            <div className="space-y-4">
              {forms.map((form) => (
                <div key={form.id} className="border border-slate-200 rounded-xl bg-white p-4 space-y-4 shadow-2xs">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">{form.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{form.description}</p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fields & Validator Controls</span>
                    <div className="divide-y divide-slate-100 border border-slate-150 rounded-lg overflow-hidden">
                      {form.fields.map((fld) => (
                        <div key={fld.name} className="flex items-center justify-between p-2.5 bg-slate-50/50 hover:bg-slate-50 text-xs">
                          <div>
                            <span className="font-bold text-slate-800 block">{fld.label}</span>
                            <span className="text-[10px] text-slate-400 font-mono">Field Key: {fld.name} ({fld.type.toUpperCase()})</span>
                          </div>

                          <button
                            onClick={() => toggleFieldRequired(form.id, fld.name)}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold border transition-all ${
                              fld.required
                                ? "bg-rose-50 border-rose-200 text-rose-700"
                                : "bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200"
                            }`}
                          >
                            {fld.required ? "Required" : "Optional"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Dynamic Live Onboarding Preview */}
            <div className="border border-slate-200 rounded-xl bg-slate-900 text-white p-5 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-xs font-bold text-slate-300 font-mono">&gt; Portal Form Sandbox Rendering</span>
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-indigo-400">Merchant Access Application Form</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">Rendered automatically by Lajo Form Engine.</p>
                  </div>

                  {/* Display fields of first form as a live preview */}
                  <form className="space-y-3 text-xs" onSubmit={(e) => { e.preventDefault(); onLog("Sandbox application completed successfully. Verification workflow initiated.", "success"); }}>
                    {forms[0].fields.map((fld) => (
                      <div key={fld.name} className="space-y-1">
                        <label className="text-slate-300 font-medium flex items-center gap-1">
                          {fld.label}
                          {fld.required && <span className="text-rose-500">*</span>}
                        </label>
                        {fld.type === "file" ? (
                          <div className="border border-dashed border-slate-700 rounded-lg p-2.5 text-center text-[10px] text-slate-400 hover:border-indigo-500 transition-all cursor-pointer">
                            Drag or click to choose document
                          </div>
                        ) : (
                          <input
                            type={fld.type}
                            required={fld.required}
                            disabled
                            placeholder={`e.g. Enter input matching format...`}
                            className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                        )}
                      </div>
                    ))}

                    <button
                      type="submit"
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-all"
                    >
                      Verify Sandbox Application Submit
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SEARCH INDEXER ==================== */}
      {subTab === "search" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Unified Store Search Indexer</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Query search data instantly across products, orders, customers, and invoices powered by our central indexer.
              </p>
            </div>
            <button
              onClick={rebuildSearchIndex}
              className="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg shadow-sm transition-all"
            >
              Rebuild Search Index
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Index performance details */}
            <div className="lg:col-span-1 border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-4 self-start">
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Search Cluster Status</h4>

              <div className="space-y-3 font-mono text-[11px]">
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Total Indexed Docs</span>
                  <span className="font-bold text-slate-800">{searchIndexStatus.totalIndexed.toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Query Latency (Avg)</span>
                  <span className="font-bold text-slate-800">{searchIndexStatus.latency}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Health Indicator</span>
                  <span className={`font-bold ${searchIndexStatus.indexHealth === "Optimum" ? "text-emerald-600" : "text-amber-500 animate-pulse"}`}>
                    {searchIndexStatus.indexHealth}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Last Synced</span>
                  <span className="font-bold text-slate-800">{searchIndexStatus.lastRebuilt}</span>
                </div>
              </div>

              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-[10px] text-indigo-800 leading-relaxed">
                <Info className="h-3.5 w-3.5 text-indigo-600 inline shrink-0 mr-1 mt-0.5 align-middle" />
                <span>Search Index is automatic. Every time a seller inserts a product or updates an invoice, the indexer updates near-instantly with zero lag.</span>
              </div>
            </div>

            {/* Live Search Console */}
            <div className="lg:col-span-2 border border-slate-200 rounded-xl p-4 bg-white space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Test Search Engine indexer (e.g., search 'leather', 'usman', 'wallet', 'P-')..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Search Results */}
              <div className="border border-slate-150 rounded-xl overflow-hidden divide-y divide-slate-100">
                <div className="bg-slate-50 p-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider grid grid-cols-6 gap-2">
                  <span className="col-span-1">Module</span>
                  <span className="col-span-1 font-mono">ID / Key</span>
                  <span className="col-span-3">Indexed Content</span>
                  <span className="col-span-1 text-right font-mono">Score</span>
                </div>

                {filteredSearchResults.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 italic">
                    No indexing results match "{searchQuery}"
                  </div>
                ) : (
                  filteredSearchResults.map((res) => (
                    <div key={res.slug} className="p-3 grid grid-cols-6 gap-2 items-center text-xs hover:bg-slate-50 transition-all">
                      <span className="col-span-1 font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-md px-1.5 py-0.5 text-center text-[10px] self-start sm:self-auto uppercase">
                        {res.type}
                      </span>
                      <span className="col-span-1 font-mono text-[11px] text-slate-400">{res.slug}</span>
                      <div className="col-span-3">
                        <span className="font-semibold text-slate-800 block">{res.title}</span>
                        <span className="text-[10px] text-slate-400 font-medium">Category: {res.category}</span>
                      </div>
                      <span className="col-span-1 text-right font-mono text-slate-500 font-bold">{res.score}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== IMPORT & EXPORT ==================== */}
      {subTab === "import" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800">CSV & Document Data Entry Portals</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Bulk upload catalogs or inventories safely with schema checks, automated correction parameters, and 1-click restore rollback.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* CSV File Upload Zone */}
            <div className="lg:col-span-1 space-y-4">
              <div
                onClick={triggerMockImport}
                className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[180px] ${
                  isUploading ? "bg-indigo-50/50 border-indigo-500" : "bg-white border-slate-200 hover:border-indigo-500 hover:bg-slate-50/50"
                }`}
              >
                <UploadCloud className={`h-10 w-10 ${isUploading ? "text-indigo-600 animate-bounce" : "text-slate-400"}`} />
                {isUploading ? (
                  <div className="mt-3">
                    <span className="text-xs font-bold text-indigo-700 block">Parsing Catalog Rows...</span>
                    <span className="text-[10px] text-slate-400 block mt-1">Validating structural headers</span>
                  </div>
                ) : (
                  <div className="mt-3">
                    <span className="text-xs font-bold text-slate-700 block">Upload Bulk Catalog Products</span>
                    <span className="text-[10px] text-slate-400 block mt-1">Accepts CSV, XLSX, JSON (Max 50MB)</span>
                  </div>
                )}
              </div>

              {/* Quick Export Panel */}
              <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Export Complete Store Datasets</h4>
                <div className="space-y-2 text-xs">
                  <button
                    onClick={() => onLog("Exporting products catalog file CSV... Generated INV-Catalog-2026.csv", "success")}
                    className="w-full py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg font-bold flex items-center justify-center gap-2 transition-all"
                  >
                    <Download className="h-4 w-4" />
                    Export Complete Catalog (CSV)
                  </button>
                  <button
                    onClick={() => onLog("Exporting accounting ledgers JSON... Generated Ledger-Audit.json", "success")}
                    className="w-full py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg font-bold flex items-center justify-center gap-2 transition-all"
                  >
                    <Download className="h-4 w-4" />
                    Export Ledger Audit (JSON)
                  </button>
                </div>
              </div>
            </div>

            {/* Import History & Rollback Controls */}
            <div className="lg:col-span-2 border border-slate-200 rounded-xl p-4 bg-white space-y-4">
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Recent point-of-entry imports</h4>

              <div className="divide-y divide-slate-100 border border-slate-150 rounded-xl overflow-hidden">
                {importHistory.map((item) => (
                  <div key={item.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 hover:bg-slate-50 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 font-mono">{item.file}</span>
                        <span
                          className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded border ${
                            item.status === "Success"
                              ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                              : "bg-rose-50 border-rose-100 text-rose-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500 font-medium">
                        {item.status === "Success" ? (
                          <span>Imported {item.rows} items successfully • {item.date}</span>
                        ) : (
                          <span className="text-rose-500 font-bold flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            {item.error} • {item.date}
                          </span>
                        )}
                      </div>
                    </div>

                    {item.rollbackable && item.status === "Success" && (
                      <button
                        onClick={() => rollbackImportItem(item.id, item.file)}
                        className="text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg border border-amber-200 flex items-center gap-1 transition-all self-end sm:self-auto"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Rollback Entry
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== FILE STORAGE ==================== */}
      {subTab === "files" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex justify-between items-start flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Decentralized Object Storage</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                View uploaded files, inspect automatic compression ratios (WebP optimizations), and toggle access control rules.
              </p>
            </div>
            <div className="relative">
              <input
                type="file"
                id="file-hub-manual"
                onChange={handleFileUpload}
                className="hidden"
              />
              <label
                htmlFor="file-hub-manual"
                className="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
              >
                <UploadCloud className="h-4 w-4" />
                Upload New Asset
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filesList.map((file) => (
              <div key={file.name} className="border border-slate-200 bg-white rounded-xl p-4 flex items-start gap-3 hover:shadow-xs transition-all">
                <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600 shrink-0">
                  <Folder className="h-5 w-5" />
                </div>

                <div className="flex-1 space-y-1 overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800 block truncate text-xs font-mono">{file.name}</span>
                    <span
                      className={`px-1.5 py-0.5 text-[9px] font-extrabold uppercase rounded border ${
                        file.status === "Encrypted"
                          ? "bg-rose-50 border-rose-100 text-rose-700"
                          : file.status === "Secure"
                          ? "bg-indigo-50 border-indigo-100 text-indigo-700"
                          : "bg-slate-100 border-slate-200 text-slate-600"
                      }`}
                    >
                      {file.status}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-500 font-medium flex items-center gap-3">
                    <span>Size: <strong className="text-slate-700">{file.size}</strong></span>
                    <span className="h-1 w-1 bg-slate-300 rounded-full" />
                    <span>Type: <strong className="text-indigo-600">{file.type}</strong></span>
                  </div>

                  <div className="text-[11px] text-slate-400 flex items-center gap-1 pt-1 font-mono">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    <span>Optimization: <strong className="text-slate-600 font-sans">{file.compression}</strong></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
