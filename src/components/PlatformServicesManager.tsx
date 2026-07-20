/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Settings,
  MapPin,
  Flag,
  FileText,
  FileUp,
  Cpu,
  Search,
  Key,
  Globe,
  Radio,
  Plus,
  Play,
  RotateCw,
  Trash2,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Loader2,
  Code,
  ShieldCheck,
  Percent,
  Layers,
  Sparkles,
  Bell,
  Languages,
  Zap,
  Terminal,
  RefreshCw,
} from "lucide-react";

import { platformSdk } from "../application/platformSdk";
import {
  ServiceZoneEntity,
  DocumentSequenceEntity,
  GlobalConfigEntity,
  FeatureFlagEntity,
  SchedulerJobEntity,
  TemplateEntity,
  FileRegistryEntity,
  SecretVaultEntity,
  WebhookSubscriptionEntity,
  PLATFORM_VALIDATION_RULES,
  PLATFORM_PERMISSION_MATRIX,
  PlatformRole,
} from "../domain/platformTypes";

export default function PlatformServicesManager({ isSuperAdminDevMode }: { isSuperAdminDevMode?: boolean }) {
  // Navigation tabs organized 100% by the 12 Platform Services modules
  const [activeTab, setActiveTab] = useState<
    | "settings"
    | "service-areas"
    | "files"
    | "templates"
    | "notifications"
    | "jobs"
    | "search"
    | "api"
    | "secrets"
    | "features"
    | "languages"
    | "events"
  >("settings");

  useEffect(() => {
    if (isSuperAdminDevMode === false) {
      const restricted = ["api", "secrets", "events", "jobs"];
      if (restricted.includes(activeTab)) {
        setActiveTab("settings");
      }
    }
  }, [isSuperAdminDevMode, activeTab]);

  // Multi-tenant simulated role selection
  const [activeRole, setActiveRole] = useState<PlatformRole>("Sys Admin");

  // Force re-renders for internal state changes
  const [tick, setTick] = useState<number>(0);
  const forceUpdate = () => setTick((t) => t + 1);

  // States for Zone & Geo (Service Areas)
  const [testPincode, setTestPincode] = useState<string>("560066");
  const [testLat, setTestLat] = useState<string>("12.9716");
  const [testLng, setTestLng] = useState<string>("77.5946");
  const [coverageResult, setCoverageResult] = useState<any>(null);
  const [newZoneName, setNewZoneName] = useState<string>("");
  const [newZoneCode, setNewZoneCode] = useState<string>("");
  const [newZoneType, setNewZoneType] = useState<"pincode" | "radius" | "polygon">("pincode");
  const [newZonePincodes, setNewZonePincodes] = useState<string>("");
  const [newZonePolygonCoords, setNewZonePolygonCoords] = useState<string>("[[[19.076, 72.877], [19.125, 72.885], [19.102, 72.931], [19.076, 72.877]]]");
  const [polygonCenterLat, setPolygonCenterLat] = useState<string>("19.076");
  const [polygonCenterLng, setPolygonCenterLng] = useState<string>("72.877");
  const [addressLookup, setAddressLookup] = useState<string>("Whitefield Bengaluru");
  const [lookupResult, setLookupResult] = useState<any>(null);

  // States for Sequence Generator (inside settings)
  const [lastGeneratedDoc, setLastGeneratedDoc] = useState<{ type: string; num: string } | null>(null);
  const [newSeqType, setNewSeqType] = useState<string>("SHIP");
  const [newSeqPrefix, setNewSeqPrefix] = useState<string>("SHIP-");
  const [newSeqPadding, setNewSeqPadding] = useState<number>(5);

  // States for Global Configurations & Company Preferences (Settings)
  const [newConfigKey, setNewConfigKey] = useState<string>("");
  const [newConfigVal, setNewConfigVal] = useState<string>("");
  const [newConfigGroup, setNewConfigGroup] = useState<"general" | "localization" | "branding" | "policies">("general");

  // States for Notifications Module
  const [notifChannel, setNotifChannel] = useState<"EMAIL" | "SMS" | "WHATSAPP" | "PUSH" | "IN_APP">("EMAIL");
  const [notifRecipient, setNotifRecipient] = useState<string>("arjun.mehta@enterprise.com");
  const [notifTemplateCode, setNotifTemplateCode] = useState<string>("SHIPMENT_DISPATCHED");
  const [notifDelaySeconds, setNotifDelaySeconds] = useState<number>(0);

  // States for API Gateway keys
  const [newApiKeyName, setNewApiKeyName] = useState<string>("");
  const [newApiKeyRateLimit, setNewApiKeyRateLimit] = useState<number>(300);

  // States for Feature Flags
  const [selectedFlagKey, setSelectedFlagKey] = useState<string>("enable_ai_route_optimization");
  const [rolloutVal, setRolloutVal] = useState<number>(30);

  // States for Background Jobs
  const [newJobName, setNewJobName] = useState<string>("");
  const [newJobQueue, setNewJobQueue] = useState<"default" | "email" | "sms" | "sync" | "report">("default");
  const [newJobType, setNewJobType] = useState<"one_time" | "cron" | "delayed">("one_time");
  const [newJobCron, setNewJobCron] = useState<string>("0 12 * * *");
  const [jobLoadingMap, setJobLoadingMap] = useState<Record<string, boolean>>({});

  // States for Templates
  const [selectedTemplateCode, setSelectedTemplateCode] = useState<string>("SHIPMENT_DISPATCHED");
  const [templateEditBody, setTemplateEditBody] = useState<string>("");
  const [templatePreviewContext, setTemplatePreviewContext] = useState<string>(
    JSON.stringify(
      {
        orderId: "ORD-9021",
        customerName: "Arjun Mehta",
        courierName: "Delhivery",
        trackingId: "TRAK-882190",
        otp: "4821",
        docNum: "INV-2026-000088",
        date: "2026-07-16",
        tenantId: "Lajo_SaaS_01",
        sku: "LAJO-TSHIRT-XL",
        qty: 2,
        currency: "INR",
        price: 1499,
      },
      null,
      2
    )
  );
  const [renderedOutput, setRenderedOutput] = useState<string>("");

  // States for Files
  const [uploadFileName, setUploadFileName] = useState<string>("");
  const [uploadFileSize, setUploadFileSize] = useState<string>("120000");
  const [uploadMime, setUploadMime] = useState<string>("image/png");
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // States for Webhooks
  const [whUrl, setWhUrl] = useState<string>("https://api.externalpartner.io/lajo-listener");
  const [whTopics, setWhTopics] = useState<string[]>(["ConfigUpdated", "FeatureFlagUpdated"]);

  // States for Secrets
  const [secretKeyToRotate, setSecretKeyToRotate] = useState<string>("GOOGLE_MAPS_SERVER_KEY");
  const [secretNewRaw, setSecretNewRaw] = useState<string>("");

  // States for Search Engine
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Coordinates matrix
  const [startCoords, setStartCoords] = useState<string>("19.076,72.8777");
  const [endCoords, setEndCoords] = useState<string>("19.2183,72.9781");
  const [matrixResult, setMatrixResult] = useState<any>(null);

  // Auto-render default template on load
  useEffect(() => {
    handleRenderTemplate();
  }, [selectedTemplateCode, tick]);

  // Action Check Coverage
  const handleCheckCoverage = () => {
    const latNum = testLat ? parseFloat(testLat) : undefined;
    const lngNum = testLng ? parseFloat(testLng) : undefined;
    const res = platformSdk.checkServiceZoneCoverage(testPincode, latNum, lngNum);
    setCoverageResult(res);
  };

  // Action Add Zone
  const handleCreateZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName || !newZoneCode) return;
    const pincodesArr = newZonePincodes ? newZonePincodes.split(",").map((p) => p.trim()) : [];
    platformSdk.createServiceZone({
      name: newZoneName,
      code: newZoneCode,
      type: newZoneType,
      pincodes: newZoneType === "pincode" ? pincodesArr : undefined,
      centerLatitude: newZoneType === "radius" ? 19.076 : (newZoneType === "polygon" ? parseFloat(polygonCenterLat) : undefined),
      centerLongitude: newZoneType === "radius" ? 72.8777 : (newZoneType === "polygon" ? parseFloat(polygonCenterLng) : undefined),
      radiusMeters: newZoneType === "radius" ? 20000 : undefined,
      polygonCoordinates: newZoneType === "polygon" ? newZonePolygonCoords : undefined,
    });
    setNewZoneName("");
    setNewZoneCode("");
    setNewZonePincodes("");
    forceUpdate();
  };

  // Action Dispatch Notification
  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    let parsedCtx = {};
    try {
      parsedCtx = JSON.parse(templatePreviewContext);
    } catch (err) {
      parsedCtx = { orderId: "ORD-9021", customerName: "Arjun Mehta", courierName: "Delhivery" };
    }
    platformSdk.queueNotification(
      notifChannel,
      notifRecipient,
      notifTemplateCode,
      parsedCtx,
      notifDelaySeconds
    );
    forceUpdate();
  };

  // Action Create API Key
  const handleCreateApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApiKeyName) return;
    platformSdk.generateApiKey(newApiKeyName, newApiKeyRateLimit);
    setNewApiKeyName("");
    forceUpdate();
  };

  // Action Geocode Lookup
  const handleGeocodeLookup = async () => {
    if (!addressLookup) return;
    const res = await platformSdk.getGeocoding(addressLookup);
    setLookupResult(res);
    setTestLat(String(res.lat));
    setTestLng(String(res.lng));
  };

  // Action Generate Sequence
  const handleGenerateSequence = (type: string) => {
    const num = platformSdk.generateNextDocumentNumber(type);
    setLastGeneratedDoc({ type, num });
    forceUpdate();
  };

  // Action Configure Sequence
  const handleConfigureSequence = (e: React.FormEvent) => {
    e.preventDefault();
    platformSdk.configureSequence(newSeqType, newSeqPrefix, newSeqPadding, "ANNUALLY");
    forceUpdate();
  };

  // Action Add Configuration
  const handleAddConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newConfigKey || !newConfigVal) return;
    let finalVal: any = newConfigVal;
    if (!isNaN(Number(newConfigVal))) {
      finalVal = Number(newConfigVal);
    } else if (newConfigVal.toLowerCase() === "true") {
      finalVal = true;
    } else if (newConfigVal.toLowerCase() === "false") {
      finalVal = false;
    }
    platformSdk.updateConfig(newConfigKey, finalVal, newConfigGroup);
    setNewConfigKey("");
    setNewConfigVal("");
    forceUpdate();
  };

  // Action Toggle Feature Flag
  const handleToggleFlag = (key: string) => {
    platformSdk.toggleFeatureFlag(key);
    forceUpdate();
  };

  // Action Update Rollout slider
  const handleRolloutSliderChange = (val: number) => {
    setRolloutVal(val);
    platformSdk.updateFeatureRollout(selectedFlagKey, val);
    forceUpdate();
  };

  // Action Submit Background Job
  const handleSubmitJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobName) return;
    platformSdk.submitJob(
      newJobName,
      newJobQueue,
      newJobType,
      newJobType === "cron" ? newJobCron : undefined,
      { triggeredBy: "Admin UI Console" },
      newJobType === "delayed" ? 45 : 0
    );
    setNewJobName("");
    forceUpdate();
  };

  // Action Trigger Job Manual Run
  const handleManualRunJob = (jobId: string) => {
    setJobLoadingMap((prev) => ({ ...prev, [jobId]: true }));
    setTimeout(() => {
      platformSdk.executeScheduledJob(jobId);
      setJobLoadingMap((prev) => ({ ...prev, [jobId]: false }));
      forceUpdate();
    }, 1000);
  };

  // Action Render Template
  const handleRenderTemplate = () => {
    try {
      const parsedCtx = JSON.parse(templatePreviewContext);
      const output = platformSdk.renderTemplate(selectedTemplateCode, parsedCtx);
      setRenderedOutput(output);
    } catch (err: any) {
      setRenderedOutput(`JSON parsing error in context: ${err.message}`);
    }
  };

  // Action Update Template Body
  const handleUpdateTemplate = () => {
    if (!templateEditBody) return;
    platformSdk.updateTemplateBody(selectedTemplateCode, templateEditBody);
    handleRenderTemplate();
    forceUpdate();
  };

  // Action Upload Mock File
  const handleMockUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFileName) return;
    setIsUploading(true);
    setTimeout(() => {
      platformSdk.registerUploadedFile(
        uploadFileName,
        uploadMime,
        Number(uploadFileSize)
      );
      setUploadFileName("");
      setIsUploading(false);
      forceUpdate();
    }, 1200);
  };

  // Action Delete File
  const handleDeleteFile = (id: string) => {
    platformSdk.deleteFile(id);
    forceUpdate();
  };

  // Action Webhook Subscription
  const handleWebhookSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whUrl) return;
    platformSdk.createWebhookSubscription(whUrl, whTopics);
    setWhUrl("");
    forceUpdate();
  };

  // Action Delete Webhook Subscription
  const handleDeleteWebhookSub = (id: string) => {
    platformSdk.deleteWebhookSubscription(id);
    forceUpdate();
  };

  // Action Rotate Secret
  const handleRotateSecret = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secretNewRaw) return;
    platformSdk.rotateSecret(secretKeyToRotate, secretNewRaw);
    setSecretNewRaw("");
    forceUpdate();
  };

  // Action Search Index
  const handleSearchIndex = (val: string) => {
    setGlobalSearchQuery(val);
    const results = platformSdk.searchPlatformIndex(val);
    setSearchResults(results);
  };

  // Action GIS Route matrix
  const handleCalculateGIS = () => {
    try {
      const s = startCoords.split(",").map((c) => parseFloat(c));
      const e = endCoords.split(",").map((c) => parseFloat(c));
      if (s.length === 2 && e.length === 2) {
        const dist = platformSdk.calculateHaversineDistance(s[0], s[1], e[0], e[1]);
        const eta = Math.ceil(dist * 2.2); // standard traffic ETA ratio
        setMatrixResult({
          distanceKm: dist.toFixed(2),
          etaMinutes: eta,
          mapProviderUsed: platformSdk.activeMapPlugin,
        });
      }
    } catch (err) {
      setMatrixResult({ error: "Invalid Lat/Lng pairs input." });
    }
  };

  // Helpers
  const checkPermission = (perm: string): boolean => {
    const permissions = PLATFORM_PERMISSION_MATRIX[activeRole] || [];
    return permissions.includes(perm);
  };

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-emerald-50 text-emerald-700 rounded-full">
                Phase 16 Built
              </span>
              <span className="px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-blue-50 text-blue-700 rounded-full">
                Infrastructure Foundation
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-2 flex items-center gap-2 font-sans tracking-tight">
              <Cpu className="h-6 w-6 text-indigo-600" />
              Lajo Store OS - Platform Services
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Reusable cross-domain infrastructure for Service Zones, Document Generators, Feature Flags, Job Schedulers, and Secure API Gateways.
            </p>
          </div>

          {/* TENANT & ROLE CONTEXT SELECTOR */}
          <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-100">
            <div className="flex flex-col text-right">
              <span className="text-[10px] font-semibold text-slate-400">ORGANIZATION CONTROLLER</span>
              <span className="text-xs font-bold text-indigo-600">TENANT_GLOBAL_01 (SaaS Root)</span>
            </div>
            <div className="h-8 w-[1px] bg-slate-200" />
            <div className="flex flex-col">
              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Access Role</label>
              <select
                className="text-xs font-bold bg-transparent text-slate-700 border-none p-0 focus:ring-0 cursor-pointer"
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as PlatformRole)}
              >
                <option value="Sys Admin">Sys Admin (All Perms)</option>
                <option value="Tenant Admin">Tenant Admin</option>
                <option value="Developer">Developer</option>
                <option value="Logistics Lead">Logistics Lead</option>
                <option value="Store Associate">Store Associate</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK SECURITY SHIELD NOTIFICATION */}
      <div className="bg-slate-900 text-slate-100 rounded-3xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-100">RBAC Isolation active for: {activeRole}</h4>
            <p className="text-[11px] text-slate-400">
              Only features permitted in your security scope are enabled. Unauthorized configurations are read-only.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 max-w-sm">
          {PLATFORM_PERMISSION_MATRIX[activeRole]?.slice(0, 3).map((perm) => (
            <span key={perm} className="text-[9px] font-mono bg-slate-800 text-indigo-300 px-2 py-0.5 rounded-md border border-slate-700/60">
              {perm}
            </span>
          ))}
          {PLATFORM_PERMISSION_MATRIX[activeRole]?.length > 3 && (
            <span className="text-[9px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md">
              +{PLATFORM_PERMISSION_MATRIX[activeRole].length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* MAIN NAVIGATION TAB CONTROLLER */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2">
        {[
          { id: "settings", label: "Settings", icon: Settings },
          { id: "service-areas", label: "Service Areas", icon: MapPin },
          { id: "files", label: "Files", icon: FileUp },
          { id: "templates", label: "Templates", icon: FileText },
          { id: "notifications", label: "Notifications", icon: Bell },
          ...(isSuperAdminDevMode !== false ? [{ id: "jobs", label: "Jobs / Queues", icon: Cpu }] : []),
          { id: "search", label: "Search Engine", icon: Search },
          ...(isSuperAdminDevMode !== false ? [{ id: "api", label: "API Gateway", icon: Terminal }] : []),
          ...(isSuperAdminDevMode !== false ? [{ id: "secrets", label: "Secrets Vault", icon: Key }] : []),
          { id: "features", label: "Features", icon: Flag },
          { id: "languages", label: "Languages", icon: Globe },
          ...(isSuperAdminDevMode !== false ? [{ id: "events", label: "Events PubSub", icon: Zap }] : []),
        ].map((tab) => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              id={`tab-btn-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition-all text-center gap-1.5 ${
                activeTab === tab.id
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-100"
                  : "bg-white border-slate-100 text-slate-600 hover:text-slate-900 hover:border-slate-300"
              }`}
            >
              <IconComponent className="h-4 w-4 shrink-0" />
              <span className="text-[10px] font-bold tracking-tight leading-none truncate w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* DETAILED CONTENT SECTION BY ACTIVE TAB */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN / CORE WORKINGS (2 COLUMNS IN DESKTOP) */}
        <div className="lg:col-span-2 space-y-6">

          {/* TAB 1: SERVICE AREAS & GEOGRAPHICAL COVERAGE */}
          {activeTab === "service-areas" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6" id="service-areas-panel">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Service Areas & GIS Zones</h3>
                    <p className="text-[11px] text-slate-400 font-medium">Configure delivery boundary polygons, radiuses, and covered pin codes</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-500">Maps Driver:</span>
                  <select
                    className="text-[10px] font-bold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700"
                    value={platformSdk.activeMapPlugin}
                    onChange={(e) => {
                      platformSdk.activeMapPlugin = e.target.value as any;
                      forceUpdate();
                    }}
                  >
                    <option value="google_maps">Google Maps SDK</option>
                    <option value="openstreetmap">OpenStreetMap API</option>
                    <option value="mapbox">Mapbox GL SDK</option>
                  </select>
                </div>
              </div>

              {/* COVERAGE CALCULATOR TESTBED */}
              <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 space-y-3">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600 animate-pulse" />
                  Interactive Coverage Solver & GIS Engine
                </h4>
                <p className="text-[10px] text-slate-500">
                  Input a pincode or geographical coordinates to query service coverage boundaries dynamically.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Pincode</label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-indigo-500 font-mono"
                      value={testPincode}
                      onChange={(e) => setTestPincode(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Latitude</label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                      value={testLat}
                      onChange={(e) => setTestLat(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Longitude</label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                      value={testLng}
                      onChange={(e) => setTestLng(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={handleCheckCoverage}
                    className="px-4 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition"
                  >
                    Solve Coverage
                  </button>
                  <button
                    onClick={() => {
                      setTestPincode("560066");
                      setTestLat("12.9716");
                      setTestLng("77.5946");
                      setCoverageResult(null);
                    }}
                    className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-200 transition"
                  >
                    Reset Check
                  </button>
                </div>

                {coverageResult && (
                  <div className={`p-3 rounded-xl border mt-2 ${coverageResult.covered ? "bg-emerald-50 border-emerald-100" : "bg-rose-50 border-rose-100"}`}>
                    <div className="flex items-center gap-2">
                      {coverageResult.covered ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" />
                      )}
                      <span className="text-xs font-bold text-slate-800">
                        {coverageResult.covered ? "Covered Successfully!" : "No Active Coverage"}
                      </span>
                    </div>
                    {coverageResult.covered && (
                      <div className="mt-1 space-y-1">
                        <p className="text-[10px] text-slate-500">
                          Your location matched the following registered logistical zone boundaries:
                        </p>
                        {coverageResult.matchedZones.map((z: any) => (
                          <div key={z.id} className="text-[10px] font-semibold text-slate-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                            {z.name} ({z.code}) - covers type: [{z.type.toUpperCase()}]
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ACTIVE SERVICE ZONES TABLE */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800">Registered Service Coverage Areas ({platformSdk.serviceZones.length})</h4>
                <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
                        <th className="p-3">Zone Code / Name</th>
                        <th className="p-3">Zone Type</th>
                        <th className="p-3">Boundaries / Coordinates</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {platformSdk.serviceZones.map((zone) => (
                        <tr key={zone.id} className="hover:bg-slate-50/50 text-xs">
                          <td className="p-3">
                            <div className="font-bold text-slate-800">{zone.name}</div>
                            <div className="text-[10px] font-mono text-indigo-600 font-semibold">{zone.code}</div>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase ${
                              zone.type === "pincode" ? "bg-amber-50 text-amber-700" : (zone.type === "radius" ? "bg-purple-50 text-purple-700" : "bg-blue-50 text-blue-700")
                            }`}>
                              {zone.type}
                            </span>
                          </td>
                          <td className="p-3 max-w-xs truncate text-[10px] text-slate-500 font-mono">
                            {zone.type === "pincode" ? (
                              <span>Covered Pincodes: {zone.pincodes?.join(", ")}</span>
                            ) : (zone.type === "radius" ? (
                              <span>Center: [{zone.centerLatitude}, {zone.centerLongitude}] | Radius: {zone.radiusMeters}m</span>
                            ) : (
                              <span>Polygon Center: [{zone.centerLatitude}, {zone.centerLongitude}] | Coord nodes present</span>
                            ))}
                          </td>
                          <td className="p-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                              zone.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-400"
                            }`}>
                              {zone.isActive ? "Active Coverage" : "Suspended"}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              disabled={!checkPermission("platform:zones:manage")}
                              onClick={() => {
                                platformSdk.toggleServiceZone(zone.id);
                                forceUpdate();
                              }}
                              className={`text-[10px] font-bold px-2 py-1 rounded-lg ${
                                zone.isActive ? "bg-slate-100 text-slate-700 hover:bg-slate-200" : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                              } transition disabled:opacity-50`}
                            >
                              Toggle
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* REGISTER NEW COVERAGE ZONE FORM */}
              <form onSubmit={handleCreateZone} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                <h4 className="text-xs font-bold text-slate-800">Register New Logistical Service Area</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Zone Name</label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                      placeholder="e.g. Pune City Outer"
                      value={newZoneName}
                      onChange={(e) => setNewZoneName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Unique Code</label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                      placeholder="ZONE_PNQ_01"
                      value={newZoneCode}
                      onChange={(e) => setNewZoneCode(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Coverage Boundaries Type</label>
                    <select
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                      value={newZoneType}
                      onChange={(e) => setNewZoneType(e.target.value as any)}
                    >
                      <option value="pincode">Pincode List based</option>
                      <option value="radius">Distance radius (simulated)</option>
                      <option value="polygon">Custom Polygon coordinates</option>
                    </select>
                  </div>
                </div>

                {newZoneType === "pincode" && (
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Pincodes (Comma separated)</label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                      placeholder="411001, 411002"
                      value={newZonePincodes}
                      onChange={(e) => setNewZonePincodes(e.target.value)}
                      required
                    />
                  </div>
                )}

                {newZoneType === "radius" && (
                  <p className="text-[10px] text-slate-500 italic bg-amber-50 border border-amber-100 p-2 rounded-xl">
                    Uses center coordinates [19.076, 72.877] and 20,000 meter radius standard.
                  </p>
                )}

                {newZoneType === "polygon" && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Centroid Latitude</label>
                      <input
                        type="text"
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                        value={polygonCenterLat}
                        onChange={(e) => setPolygonCenterLat(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Centroid Longitude</label>
                      <input
                        type="text"
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                        value={polygonCenterLng}
                        onChange={(e) => setPolygonCenterLng(e.target.value)}
                        required
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Polygon Coordinate Array (GeoJSON format)</label>
                      <textarea
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                        rows={2}
                        value={newZonePolygonCoords}
                        onChange={(e) => setNewZonePolygonCoords(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={!checkPermission("platform:zones:manage")}
                    className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Deploy Service Area
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2 & 3: SETTINGS & SEQUENCE GENERATORS */}
          {activeTab === "settings" && (
            <div className="space-y-6" id="settings-panel">
              {/* GLOBAL SYSTEM CONFIGURATIONS */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <Settings className="h-5 w-5 text-indigo-600" />
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Global System Configurations</h3>
                      <p className="text-[11px] text-slate-400">Manage tenant settings, company defaults, and core operation rules</p>
                    </div>
                  </div>
                </div>

                {/* SYSTEM PRESETS VIEWS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {platformSdk.globalConfigs.map((config) => (
                    <div key={config.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="font-mono text-xs font-bold text-indigo-600 select-all">{config.configKey}</span>
                        <span className="px-1.5 py-0.5 text-[8px] bg-indigo-50 text-indigo-700 font-bold uppercase rounded">
                          {config.groupName}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[10px] text-slate-400">Current Value:</span>
                        <span className="text-xs font-bold text-slate-800 font-mono bg-white px-2 py-0.5 rounded border border-slate-100">
                          {JSON.stringify(config.configValue)}
                        </span>
                      </div>
                      <div className="text-[9px] text-slate-400 pt-1 text-right">
                        Last modified: {new Date(config.updatedAt).toLocaleTimeString()}
                      </div>
                    </div>
                  ))}
                </div>

                {/* DYNAMIC CONFIG ADDITION */}
                <form onSubmit={handleAddConfig} className="p-4 bg-indigo-50/40 rounded-2xl border border-indigo-100/50 space-y-4">
                  <h4 className="text-xs font-bold text-slate-800">Store New Operational Parameter</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Configuration Key</label>
                      <input
                        type="text"
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                        placeholder="tax_default_percentage"
                        value={newConfigKey}
                        onChange={(e) => setNewConfigKey(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Config Value (Automated Parsed)</label>
                      <input
                        type="text"
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                        placeholder="e.g. 18, true, Asia/Kolkata"
                        value={newConfigVal}
                        onChange={(e) => setNewConfigVal(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Group Domain</label>
                      <select
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                        value={newConfigGroup}
                        onChange={(e) => setNewConfigGroup(e.target.value as any)}
                      >
                        <option value="general">General operations</option>
                        <option value="localization">Localization / Currencies</option>
                        <option value="branding">Store branding</option>
                        <option value="policies">Rules & constraints</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <p className="text-[9px] text-slate-400 italic">
                      Note: Storing integers, booleans, or string values is fully supported.
                    </p>
                    <button
                      type="submit"
                      disabled={!checkPermission("platform:config:edit")}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                      Commit Configuration
                    </button>
                  </div>
                </form>
              </div>

              {/* ATOMIC SEQUENCE GENERATORS */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-indigo-600" />
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Document Sequence Engine</h3>
                      <p className="text-[11px] text-slate-400">Atomic serial generators for Orders, Invoices, Shipments, and Return Merchandise</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* SEQUENCES VIEW */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-800">Available Document Sequences</h4>
                    <div className="space-y-3">
                      {platformSdk.documentSequences.map((seq) => (
                        <div key={seq.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-800">{seq.documentType}</span>
                              <span className="px-1.5 py-0.5 text-[9px] bg-slate-200/60 rounded text-slate-600 font-mono font-bold">
                                Reset: {seq.resetRule}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 mt-1 font-mono">
                              Prefix: {seq.prefix || "None"} | Counter: {seq.currentValue}
                            </div>
                          </div>
                          <button
                            onClick={() => handleGenerateSequence(seq.documentType)}
                            className="px-2.5 py-1.5 bg-white border border-slate-200 text-indigo-600 text-[10px] font-bold rounded-lg shadow-2xs hover:bg-slate-50 transition"
                          >
                            Generate Next
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* GENERATED RESULTS SCREEN */}
                  <div className="bg-indigo-950 text-slate-100 p-5 rounded-3xl flex flex-col justify-between border border-indigo-900">
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                        <Code className="h-3.5 w-3.5" />
                        Sequence Engine Terminal Output
                      </h4>
                      <p className="text-[10px] text-indigo-200 leading-relaxed">
                        Sequence generator locks atomic counters in transactional outbox records dynamically to prevent gaps on high concurrency.
                      </p>

                      {lastGeneratedDoc ? (
                        <div className="p-3 bg-indigo-900/60 rounded-2xl border border-indigo-800">
                          <label className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider block">Generated Number</label>
                          <div className="text-lg font-mono font-bold text-emerald-400 mt-1 select-all">
                            {lastGeneratedDoc.num}
                          </div>
                          <div className="text-[9px] text-indigo-300 mt-1">
                            Document Type Domain: {lastGeneratedDoc.type} | Versioned: 2026.1
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-indigo-900/30 text-indigo-300 border border-indigo-800/50 rounded-2xl text-[11px] text-center italic leading-relaxed">
                          Click 'Generate Next' on any sequence to view atomic serial output.
                        </div>
                      )}
                    </div>

                    <div className="text-[10px] text-indigo-400 border-t border-indigo-900/40 pt-3 mt-4">
                      Optimistic locks active. Format structure: [Prefix] + [Zero-Padding] + [SequentialCounter]
                    </div>
                  </div>
                </div>

                {/* CONFIGURE NEW SEQUENCE */}
                <form onSubmit={handleConfigureSequence} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                  <h4 className="text-xs font-bold text-slate-800">Configure or Override Document Format rules</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Doc Type Code</label>
                      <input
                        type="text"
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                        placeholder="e.g. RMA, SHIP"
                        value={newSeqType}
                        onChange={(e) => setNewSeqType(e.target.value.toUpperCase())}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Custom Prefix Format</label>
                      <input
                        type="text"
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                        placeholder="e.g. RETURN-"
                        value={newSeqPrefix}
                        onChange={(e) => setNewSeqPrefix(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Zero Padding Width</label>
                      <input
                        type="number"
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                        value={newSeqPadding}
                        onChange={(e) => setNewSeqPadding(Number(e.target.value))}
                        min="4"
                        max="12"
                        required
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={!checkPermission("platform:sequences:manage")}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                      Update Format Configuration
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 4: FEATURE FLAGS SYSTEM */}
          {activeTab === "features" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6" id="features-panel">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Flag className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Feature Flag Gateways</h3>
                    <p className="text-[11px] text-slate-400">Control gradual feature deployment and beta releases securely</p>
                  </div>
                </div>
              </div>

              {/* LIST OF CURRENT FEATURE FLAGS */}
              <div className="space-y-4">
                {platformSdk.featureFlags.map((flag) => (
                  <div
                    key={flag.id}
                    onClick={() => setSelectedFlagKey(flag.flagKey)}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                      selectedFlagKey === flag.flagKey
                        ? "bg-slate-50 border-indigo-300 shadow-xs"
                        : "bg-white border-slate-100 hover:border-slate-300"
                    }`}
                  >
                    <div className="space-y-1 max-w-lg">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-800 text-xs">{flag.name}</span>
                        <span className="font-mono text-[9px] bg-slate-100 text-indigo-600 px-1.5 py-0.5 rounded font-semibold">
                          {flag.flagKey}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-relaxed">{flag.description}</p>
                    </div>

                    <div className="flex items-center gap-4 self-stretch sm:self-auto justify-between border-t sm:border-t-0 pt-2 sm:pt-0">
                      <div className="flex flex-col items-end text-right sm:mr-2">
                        <span className="text-[10px] font-bold text-slate-500">ROLLOUT RANGE</span>
                        <span className="text-xs font-mono font-bold text-indigo-600">{flag.rolloutPercentage}%</span>
                      </div>

                      <button
                        disabled={!checkPermission("platform:features:manage")}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFlag(flag.flagKey);
                        }}
                        className={`text-xs font-bold px-4 py-1.5 rounded-xl transition ${
                          flag.isEnabled
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                        }`}
                      >
                        {flag.isEnabled ? "ACTIVE" : "DISABLED"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* DYNAMIC ROLLOUT ADJUSTMENT PANEL */}
              {selectedFlagKey && (
                <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-4">
                  <h4 className="text-xs font-bold text-indigo-950 flex items-center gap-2">
                    <Percent className="h-4 w-4 text-indigo-600" />
                    Configure Gradual Rollout: {selectedFlagKey}
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Adjust the percentage slider to roll this feature out incrementally. A value of 0% hides the feature for everyone unless specified in user rules. 100% enables it for all sessions.
                  </p>

                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={
                        platformSdk.featureFlags.find((f) => f.flagKey === selectedFlagKey)?.rolloutPercentage || 0
                      }
                      onChange={(e) => handleRolloutSliderChange(Number(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                    <span className="text-sm font-bold font-mono text-indigo-700 bg-white px-3 py-1 rounded-xl border border-indigo-100">
                      {platformSdk.featureFlags.find((f) => f.flagKey === selectedFlagKey)?.rolloutPercentage || 0}%
                    </span>
                  </div>

                  {/* SIMULATE ROLE BOUNDARY */}
                  <div className="bg-white p-3 rounded-xl border border-indigo-100/60 flex items-center justify-between">
                    <div>
                      <h5 className="text-[10px] font-bold text-slate-700 uppercase">Beta Testing Authorization Rule</h5>
                      <p className="text-[9px] text-slate-400 mt-0.5">
                        Role authorization list bypasses percentage rollout for debugging teams.
                      </p>
                    </div>
                    <span className="text-[9px] font-mono bg-amber-50 text-amber-700 border border-amber-100 rounded px-2 py-0.5">
                      Bypass list: [Developer, Sys Admin, Logistics Lead]
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SCHEDULER & JOB QUEUE */}
          {activeTab === "jobs" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Cpu className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Background Scheduler & Job Queue</h3>
                    <p className="text-[11px] text-slate-400">Trigger, monitor, and configure cron queues and delayed jobs</p>
                  </div>
                </div>
                <div className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                  Scheduler Daemon: ONLINE
                </div>
              </div>

              {/* QUICK ADD JOB FORM */}
              <form onSubmit={handleSubmitJob} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="md:col-span-1">
                  <label className="text-[9px] font-bold text-slate-400 block mb-1">New Job Name</label>
                  <input
                    type="text"
                    className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                    placeholder="Sync Purchase Catalog"
                    value={newJobName}
                    onChange={(e) => setNewJobName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 block mb-1">Target Queue</label>
                  <select
                    className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                    value={newJobQueue}
                    onChange={(e) => setNewJobQueue(e.target.value as any)}
                  >
                    <option value="default">Default Sync Queue</option>
                    <option value="email">Email Sender Queue</option>
                    <option value="sms">SMS Text Dispatcher</option>
                    <option value="report">Heavy Report Compiler</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 block mb-1">Schedule Type</label>
                  <select
                    className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                    value={newJobType}
                    onChange={(e) => setNewJobType(e.target.value as any)}
                  >
                    <option value="one_time">Instant Queue</option>
                    <option value="delayed">Delayed Queue (45s)</option>
                    <option value="cron">Hourly/Daily Cron</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={!checkPermission("platform:jobs:manage")}
                    className="w-full px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition disabled:opacity-50"
                  >
                    Register Job
                  </button>
                </div>
              </form>

              {/* JOBS LISTING TABLE */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800">Operational Scheduler Jobs ({platformSdk.schedulerJobs.length})</h4>
                <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
                        <th className="p-3">Job / Queue</th>
                        <th className="p-3">Type / Spec</th>
                        <th className="p-3">Attempts / Run Next</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {platformSdk.schedulerJobs.map((job) => (
                        <tr key={job.id} className="hover:bg-slate-50/50 text-xs">
                          <td className="p-3">
                            <div className="font-bold text-slate-800">{job.jobName}</div>
                            <div className="text-[10px] font-mono text-slate-400">Queue: {job.queueName}</div>
                          </td>
                          <td className="p-3">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[9px] uppercase font-bold mr-1.5">
                              {job.jobType}
                            </span>
                            {job.cronExpression && <span className="text-[10px] text-slate-500 font-mono">{job.cronExpression}</span>}
                          </td>
                          <td className="p-3">
                            <div className="text-[11px] font-mono">Retries: {job.attemptsMade} / {job.maxRetries}</div>
                            <div className="text-[9px] text-slate-400">Next: {new Date(job.runAfter).toLocaleTimeString()}</div>
                          </td>
                          <td className="p-3 text-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                              job.status === "completed"
                                ? "bg-emerald-100 text-emerald-800"
                                : job.status === "processing"
                                ? "bg-amber-100 text-amber-800"
                                : job.status === "failed"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-blue-100 text-blue-800"
                            }`}>
                              {job.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              disabled={jobLoadingMap[job.id]}
                              onClick={() => handleManualRunJob(job.id)}
                              className="px-2.5 py-1.5 bg-slate-900 text-white hover:bg-slate-800 text-[10px] font-bold rounded-lg transition inline-flex items-center gap-1 disabled:opacity-50"
                            >
                              {jobLoadingMap[job.id] ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Play className="h-3 w-3" />
                              )}
                              Force Run
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: NOTIFICATION TEMPLATES */}
          {activeTab === "templates" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Dynamic Notification Templates</h3>
                    <p className="text-[11px] text-slate-400">Configure content variables for Emails, SMS, WhatsApp, and PDF Invoices</p>
                  </div>
                </div>
              </div>

              {/* TEMPLATE PICKER */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* LIST */}
                <div className="md:col-span-1 space-y-2">
                  <h4 className="text-xs font-bold text-slate-800">Template Directory</h4>
                  {platformSdk.templates.map((tmpl) => (
                    <div
                      key={tmpl.id}
                      onClick={() => {
                        setSelectedTemplateCode(tmpl.templateCode);
                        setTemplateEditBody(tmpl.bodyTemplate);
                      }}
                      className={`p-3 rounded-2xl border transition cursor-pointer text-left ${
                        selectedTemplateCode === tmpl.templateCode
                          ? "bg-indigo-50/50 border-indigo-200"
                          : "bg-white border-slate-100 hover:border-slate-200"
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-800">{tmpl.name}</div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[9px] font-bold rounded uppercase">
                          {tmpl.channel}
                        </span>
                        <span className="text-[10px] font-mono text-indigo-600">{tmpl.templateCode}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* EDITOR & PREVIEW */}
                <div className="md:col-span-2 space-y-4">
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
                    <h4 className="text-xs font-bold text-slate-800">Template Context Variables (JSON payload)</h4>
                    <textarea
                      rows={4}
                      className="w-full text-[11px] font-mono bg-white border border-slate-200 rounded-xl p-3 focus:outline-none"
                      value={templatePreviewContext}
                      onChange={(e) => {
                        setTemplatePreviewContext(e.target.value);
                        handleRenderTemplate();
                      }}
                    />
                  </div>

                  <div className="p-4 bg-slate-900 text-indigo-300 rounded-3xl border border-slate-800 space-y-2">
                    <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Code className="h-3.5 w-3.5" />
                      Dynamic Render Sandbox
                    </h4>
                    <p className="text-[10px] text-slate-400">
                      Real-time compiled template with context payload:
                    </p>
                    <div className="p-3 bg-slate-950 text-emerald-400 font-mono text-xs rounded-xl border border-slate-800 whitespace-pre-wrap leading-relaxed select-all">
                      {renderedOutput}
                    </div>
                  </div>

                  {/* UPDATE TEMPLATE FORM */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 block">Edit Body Template Source</label>
                    <textarea
                      rows={3}
                      className="w-full text-xs border border-slate-200 rounded-xl p-3 focus:outline-none"
                      value={templateEditBody}
                      placeholder="Use {{variableName}} syntax to inject parameters"
                      onChange={(e) => setTemplateEditBody(e.target.value)}
                    />
                    <div className="flex justify-end">
                      <button
                        onClick={handleUpdateTemplate}
                        disabled={!checkPermission("platform:templates:manage")}
                        className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800 transition disabled:opacity-50"
                      >
                        Save Template Body
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 7: FILES STORAGE */}
          {activeTab === "files" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <FileUp className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Media & File Repository</h3>
                    <p className="text-[11px] text-slate-400">Secure object bucket registers for product attachments, templates, and PDFs</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-500">Storage Provider:</span>
                  <select
                    className="text-[10px] font-bold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700"
                    value={platformSdk.activeStoragePlugin}
                    onChange={(e) => {
                      platformSdk.activeStoragePlugin = e.target.value as any;
                      forceUpdate();
                    }}
                  >
                    <option value="local_fs">Local FS Simulator</option>
                    <option value="aws_s3">Amazon S3 Adapter</option>
                    <option value="cloudflare_r2">Cloudflare R2 Bucket</option>
                  </select>
                </div>
              </div>

              {/* UPLOAD FORM */}
              <form onSubmit={handleMockUpload} className="p-4 bg-indigo-50/40 rounded-2xl border border-indigo-100/50 space-y-4">
                <h4 className="text-xs font-bold text-slate-800">Upload Attachment to Storage Bucket</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">File Name</label>
                    <input
                      type="text"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                      placeholder="shipping_receipt_bom.pdf"
                      value={uploadFileName}
                      onChange={(e) => setUploadFileName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Mime Type</label>
                    <select
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                      value={uploadMime}
                      onChange={(e) => setUploadMime(e.target.value)}
                    >
                      <option value="image/png">image/png</option>
                      <option value="image/jpeg">image/jpeg</option>
                      <option value="application/pdf">application/pdf</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Mock File Size (Bytes)</label>
                    <input
                      type="number"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                      value={uploadFileSize}
                      onChange={(e) => setUploadFileSize(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={isUploading || !checkPermission("platform:files:manage")}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Uploading to S3...
                      </>
                    ) : (
                      <>
                        <FileUp className="h-3.5 w-3.5" />
                        Upload & Index
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* STORED FILES */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800">Files Registered on Object Bucket ({platformSdk.files.length})</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {platformSdk.files.map((file) => (
                    <div key={file.id} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center">
                      <div className="space-y-1 max-w-[80%]">
                        <div className="text-xs font-bold text-slate-800 truncate">{file.fileName}</div>
                        <div className="text-[9px] font-mono text-indigo-600 truncate">S3: {file.fileKey}</div>
                        <div className="text-[9px] text-slate-400">
                          Size: {(file.fileSizeBytes / 1024).toFixed(1)} KB | {file.mimeType}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <a
                          href={file.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
                          title="View file"
                        >
                          <Search className="h-3.5 w-3.5 text-slate-500" />
                        </a>
                        <button
                          disabled={!checkPermission("platform:files:manage")}
                          onClick={() => handleDeleteFile(file.id)}
                          className="p-1.5 bg-rose-50 border border-rose-100 rounded-lg hover:bg-rose-100 transition text-rose-600 disabled:opacity-50"
                          title="Delete file"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 8: SECRETS VAULT */}
          {activeTab === "secrets" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Key className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Secret Key Vault</h3>
                    <p className="text-[11px] text-slate-400">Encrypted configuration stores for third-party API Keys and SMTP tokens</p>
                  </div>
                </div>
              </div>

              {/* ROTATE SECRETS FORM */}
              <form onSubmit={handleRotateSecret} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                <h4 className="text-xs font-bold text-slate-800">Rotate and Store Encrypted Credentials</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Target Key Name</label>
                    <select
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                      value={secretKeyToRotate}
                      onChange={(e) => setSecretKeyToRotate(e.target.value)}
                    >
                      <option value="GOOGLE_MAPS_SERVER_KEY">GOOGLE_MAPS_SERVER_KEY</option>
                      <option value="AWS_S3_SECRET_KEY">AWS_S3_SECRET_KEY</option>
                      <option value="STRIPE_API_PRIVATE_TOKEN">STRIPE_API_PRIVATE_TOKEN</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1">Raw Secret Token Value</label>
                    <input
                      type="password"
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                      placeholder="●●●●●●●●●●●●●"
                      value={secretNewRaw}
                      onChange={(e) => setSecretNewRaw(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-between items-center pt-1">
                  <span className="text-[9px] text-slate-400">
                    SaaS Engine uses AES-256-GCM with localized crypt IV values automatically.
                  </span>
                  <button
                    type="submit"
                    disabled={!checkPermission("platform:secrets:manage")}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition disabled:opacity-50"
                  >
                    Commit & Encrypt key
                  </button>
                </div>
              </form>

              {/* SECRETS DIRECTORY */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800">Encrypted Keys & Rotation Audit Log</h4>
                <div className="space-y-2">
                  {platformSdk.secretVault.map((sec) => (
                    <div key={sec.id} className="p-4 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 font-mono text-[11px] space-y-2">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                        <span className="text-amber-400 font-bold">{sec.secretKey}</span>
                        <span className="text-[10px] text-slate-500">Rotated: {new Date(sec.lastRotatedAt).toLocaleString()}</span>
                      </div>
                      <div className="bg-slate-950 p-2 rounded-xl text-indigo-300 break-all select-all">
                        {sec.encryptedValue}
                      </div>
                      <div className="text-[9px] text-slate-500">Decryption IV Node Reference: {sec.decryptionIv}</div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 9: API HUB & WEBHOOK GATEWAYS */}
          {activeTab === "api" && (
            <div className="space-y-6" id="api-hub-panel">
              <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-5 w-5 text-indigo-600" />
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">API Gateway & Webhook Hub</h3>
                      <p className="text-[11px] text-slate-400">Generate developer API tokens, register outbound webhook clients, and inspect live trace logs</p>
                    </div>
                  </div>
                </div>

                {/* API KEYS GENERATOR & LIST */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* GENERATOR FORM */}
                  <div className="md:col-span-1 p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5 text-indigo-600" />
                      Provision API Key
                    </h4>
                    <div className="space-y-2.5">
                      <div>
                        <label className="text-[9px] font-bold text-slate-400 block mb-1">Key Name / Client ID</label>
                        <input
                          type="text"
                          className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-800 focus:outline-none"
                          placeholder="e.g. ERP Integration"
                          value={newApiKeyName}
                          onChange={(e) => setNewApiKeyName(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold text-slate-400 block mb-1">Rate Limit per min</label>
                        <input
                          type="number"
                          className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-slate-800 focus:outline-none"
                          value={newApiKeyRateLimit}
                          onChange={(e) => setNewApiKeyRateLimit(Number(e.target.value))}
                          min="10"
                        />
                      </div>
                      <button
                        onClick={handleCreateApiKey}
                        disabled={!checkPermission("platform:api:manage")}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition disabled:opacity-50"
                      >
                        Generate API Key
                      </button>
                    </div>
                  </div>

                  {/* API KEYS LIST */}
                  <div className="md:col-span-2 space-y-3">
                    <h4 className="text-xs font-bold text-slate-800">Active Access Tokens ({platformSdk.apiKeys.length})</h4>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {platformSdk.apiKeys.map((key) => (
                        <div key={key.id} className="p-3 bg-white border border-slate-100 rounded-2xl shadow-2xs flex justify-between items-center text-xs">
                          <div className="space-y-1">
                            <div className="font-bold text-slate-800 flex items-center gap-2">
                              {key.name}
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${key.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                                {key.isActive ? "Active" : "Revoked"}
                              </span>
                            </div>
                            <div className="font-mono text-[10px] text-indigo-600 break-all select-all font-semibold bg-indigo-50/50 px-2 py-0.5 rounded">
                              {key.keyString}
                            </div>
                            <div className="text-[9px] text-slate-400">
                              Limit: {key.rateLimitRpm} req/m | Created: {new Date(key.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          {key.isActive && (
                            <button
                              disabled={!checkPermission("platform:api:manage")}
                              onClick={() => {
                                platformSdk.revokeApiKey(key.id);
                                forceUpdate();
                              }}
                              className="px-2.5 py-1 text-rose-600 hover:bg-rose-50 border border-rose-100 rounded-lg text-[10px] font-bold transition disabled:opacity-50"
                            >
                              Revoke
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* OUTGOING WEBHOOK HUB REGISTER */}
                <div className="p-4 bg-slate-50 border border-slate-200/50 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Radio className="h-4 w-4 text-indigo-600 animate-pulse" />
                    Register Outbound Webhook Subscriptions
                  </h4>
                  <form onSubmit={handleWebhookSubscribe} className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Target Endpoint URL (HTTPS Only)</label>
                      <input
                        type="url"
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                        placeholder="https://my-erp.enterprise.com/webhooks/lajo"
                        value={whUrl}
                        onChange={(e) => setWhUrl(e.target.value)}
                        required
                      />
                    </div>
                    <div className="flex gap-2 items-center">
                      <div className="flex-1">
                        <label className="text-[9px] font-bold text-slate-400 block mb-1">Topics Subscribed</label>
                        <div className="flex flex-wrap gap-1">
                          {["ConfigUpdated", "FeatureFlagUpdated", "ServiceZoneCreated", "SecretRotated"].map((topic) => (
                            <button
                              type="button"
                              key={topic}
                              onClick={() => {
                                if (whTopics.includes(topic)) {
                                  setWhTopics(whTopics.filter((t) => t !== topic));
                                } else {
                                  setWhTopics([...whTopics, topic]);
                                }
                              }}
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition ${
                                whTopics.includes(topic)
                                  ? "bg-indigo-600 text-white border-indigo-600"
                                  : "bg-white text-slate-600 border-slate-200"
                              }`}
                            >
                              {topic}
                            </button>
                          ))}
                        </div>
                      </div>
                      <button
                        type="submit"
                        disabled={!checkPermission("platform:webhooks:manage")}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition disabled:opacity-50 shrink-0 self-end"
                      >
                        Subscribe
                      </button>
                    </div>
                  </form>

                  {/* ACTIVE WEBHOOK CLIENTS */}
                  <div className="space-y-2 border-t border-slate-200/50 pt-3">
                    <h5 className="text-[10px] font-bold text-slate-500 uppercase">Subscribed Enterprise Webhooks ({platformSdk.webhookSubscriptions.length})</h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto">
                      {platformSdk.webhookSubscriptions.map((sub) => (
                        <div key={sub.id} className="p-3 bg-white border border-slate-100 rounded-xl flex justify-between items-start text-xs">
                          <div className="space-y-0.5 max-w-[80%]">
                            <div className="font-bold text-slate-800 truncate" title={sub.endpointUrl}>{sub.endpointUrl}</div>
                            <div className="text-[9px] text-indigo-600 font-semibold truncate">Topics: {sub.eventTopics.join(", ")}</div>
                            <div className="text-[8px] font-mono text-slate-400 truncate">Signing Secret: {sub.signingSecret}</div>
                          </div>
                          <button
                            disabled={!checkPermission("platform:webhooks:manage")}
                            onClick={() => handleDeleteWebhookSub(sub.id)}
                            className="p-1 bg-rose-50 hover:bg-rose-100 rounded text-rose-600 transition border border-rose-100 disabled:opacity-50"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* REAL-TIME WEBHOOKS DISPATCH DELIVERY LOGS */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-800">Real-Time Outgoing Webhook Dispatch Delivery Logs ({platformSdk.webhookLogs.length})</h4>
                  {platformSdk.webhookLogs.length === 0 ? (
                    <div className="p-4 bg-slate-50 rounded-2xl text-[11px] text-center italic text-slate-400">
                      No webhooks have been triggered yet. Commit a configuration change, add a service zone, or rotate a secret to fire webhooks!
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {platformSdk.webhookLogs.map((log) => (
                        <div key={log.id} className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] flex justify-between items-center gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-emerald-400 font-bold">{log.eventTopic}</span>
                              <span className="text-[10px] text-slate-500 font-bold">{new Date(log.createdAt).toLocaleTimeString()}</span>
                            </div>
                            <div className="text-[10px] text-indigo-300 mt-0.5 truncate max-w-lg">
                              Payload: {JSON.stringify(log.payload)}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.status === "success" ? "bg-emerald-950 text-emerald-400" : "bg-rose-950 text-rose-400"
                            }`}>
                              HTTP {log.httpStatusCode}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* REAL-TIME API REQUEST TRACE LOGS */}
                <div className="p-4 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 space-y-2 font-mono text-[10px]">
                  <div className="flex justify-between items-center text-slate-400 pb-1 border-b border-slate-800">
                    <span className="font-bold flex items-center gap-1.5 text-indigo-400">
                      <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                      Live API Access & Gateway Trace logs
                    </span>
                    <span className="text-[8px] text-emerald-400 font-bold animate-pulse">● LOGS_STREAMING</span>
                  </div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {platformSdk.apiLogs.map((log) => (
                      <div key={log.id} className="flex justify-between items-start gap-4 hover:bg-slate-800/30 p-1 rounded text-xs">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-200 font-semibold font-mono">{log.endpoint}</span>
                            <span className={`px-1 py-0.2 rounded text-[8px] font-bold ${
                              log.statusCode >= 400 ? "bg-rose-900 text-rose-200" : "bg-slate-800 text-emerald-400"
                            }`}>{log.statusCode}</span>
                          </div>
                          <div className="text-slate-500 text-[8px]">
                            IP: 10.240.0.1 | Token: {log.apiKeyName} | Time: {new Date(log.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                        <span className="text-slate-400 font-semibold font-mono">{log.latencyMs}ms</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 10: SEARCH INDEX & SEARCH ENGINE */}
          {activeTab === "search" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Search className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Elastic / FTS Global Search Engine</h3>
                    <p className="text-[11px] text-slate-400">Search configurations, service zones, templates, files, and jobs across tenants</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-500">Search Plugin:</span>
                  <select
                    className="text-[10px] font-bold bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700"
                    value={platformSdk.activeSearchPlugin}
                    onChange={(e) => {
                      platformSdk.activeSearchPlugin = e.target.value as any;
                      forceUpdate();
                    }}
                  >
                    <option value="postgres_fts">Postgres Full-Text Index</option>
                    <option value="elasticsearch">Elasticsearch Plugin</option>
                    <option value="opensearch">OpenSearch DB Adapter</option>
                  </select>
                </div>
              </div>

              {/* SEARCH INPUT BAR */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition font-medium"
                  placeholder="Query index... (e.g. Mumbai, summer, standard_layout, INR)"
                  value={globalSearchQuery}
                  onChange={(e) => handleSearchIndex(e.target.value)}
                />
              </div>

              {/* RESULTS SEARCH CONTAINER */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800">
                  Search Results {searchResults.length > 0 && `(${searchResults.length})`}
                </h4>
                {searchResults.length === 0 ? (
                  <div className="p-8 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center">
                    <Search className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-medium">Type a search query above to query index.</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Returns weighted result scores computed via {platformSdk.activeSearchPlugin}.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {searchResults.map((item) => (
                      <div key={item.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] font-bold rounded uppercase">
                            {item.type}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 font-semibold">Match Score: {item.score}</span>
                        </div>
                        <h5 className="text-xs font-bold text-slate-800">{item.title}</h5>
                        <p className="text-[11px] text-slate-500 font-mono">{item.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* TAB 5: NOTIFICATIONS DISPATCHER & LOGS */}
          {activeTab === "notifications" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6" id="notifications-panel">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-indigo-600 animate-swing" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Enterprise Notification Centre</h3>
                    <p className="text-[11px] text-slate-400">Compose and dispatch transactional messages, trace channel queues, and manage failover retries</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      platformSdk.processNotificationQueue();
                      forceUpdate();
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-bold transition flex items-center gap-1"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Process Queue Now
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* COMPOSER FORM */}
                <div className="md:col-span-1 p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                    Compose Outbound Dispatcher
                  </h4>
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Target Channel</label>
                      <select
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                        value={notifChannel}
                        onChange={(e) => setNotifChannel(e.target.value as any)}
                      >
                        <option value="EMAIL">EMAIL</option>
                        <option value="SMS">SMS (Text message)</option>
                        <option value="WHATSAPP">WHATSAPP Business</option>
                        <option value="PUSH">PUSH Notification</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Recipient Identifier</label>
                      <input
                        type="text"
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                        value={notifRecipient}
                        onChange={(e) => setNotifRecipient(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Template Code</label>
                      <select
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                        value={notifTemplateCode}
                        onChange={(e) => setNotifTemplateCode(e.target.value)}
                      >
                        {platformSdk.notificationTemplates.map((t) => (
                          <option key={t.id} value={t.templateCode}>
                            {t.templateCode} ({t.name})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Schedule Delay</label>
                      <select
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                        value={notifDelaySeconds}
                        onChange={(e) => setNotifDelaySeconds(Number(e.target.value))}
                      >
                        <option value="0">Instant Dispatch</option>
                        <option value="30">30 Seconds Delay</option>
                        <option value="120">2 Minutes Hold</option>
                      </select>
                    </div>

                    <button
                      onClick={handleSendNotification}
                      disabled={!checkPermission("platform:notifications:send")}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex justify-center items-center gap-1.5 disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Queue Message
                    </button>
                  </div>
                </div>

                {/* NOTIFICATION QUEUE MONITOR */}
                <div className="md:col-span-2 space-y-3">
                  <h4 className="text-xs font-bold text-slate-800">Outbound Messages Queue ({platformSdk.notificationQueue.length})</h4>
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {platformSdk.notificationQueue.map((item) => (
                      <div key={item.id} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col gap-2 text-xs">
                        <div className="flex justify-between items-start flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 truncate max-w-xs">{item.recipient}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                              item.channel === "EMAIL" ? "bg-blue-50 text-blue-700" : (item.channel === "SMS" ? "bg-amber-50 text-amber-700" : "bg-purple-50 text-purple-700")
                            }`}>
                              {item.channel}
                            </span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            item.status === "sent" ? "bg-emerald-100 text-emerald-800" : (item.status === "failed" ? "bg-rose-100 text-rose-800 animate-pulse" : "bg-amber-100 text-amber-800")
                          }`}>
                            {item.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 italic bg-white p-2 rounded-xl border border-slate-100 font-serif leading-relaxed">
                          "{item.body}"
                        </p>
                        <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono">
                          <span>Attempts: {item.attempts} / 3</span>
                          <span>Scheduled: {new Date(item.scheduledAt).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 11: LANGUAGES & MULTI-LINGUAL PREVIEW */}
          {activeTab === "languages" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6" id="languages-panel">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Languages className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Languages & Dynamic Localizer</h3>
                    <p className="text-[11px] text-slate-400">Configure multi-lingual locales, currency symbols, and text reading direction settings</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-[10px] font-semibold text-slate-400 font-sans">Directionality:</label>
                  <button
                    onClick={() => {
                      const container = document.getElementById("localizer-testbed");
                      if (container) {
                        const currentDir = container.getAttribute("dir") || "ltr";
                        container.setAttribute("dir", currentDir === "rtl" ? "ltr" : "rtl");
                      }
                      forceUpdate();
                    }}
                    className="px-2 py-1 bg-slate-100 text-slate-700 rounded-lg text-[10px] font-bold hover:bg-slate-200 transition"
                  >
                    Flip LTR / RTL
                  </button>
                </div>
              </div>

              {/* LOCALE CONTEXT SELECTION & FORMATTER PREVIEW */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3.5">
                  <h4 className="text-xs font-bold text-slate-800">Dynamic Formatting Tester</h4>
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[9px] font-bold text-slate-400 block mb-1">Switch Active Language</label>
                      <select
                        className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none"
                        value={platformSdk.activeLanguageLocale}
                        onChange={(e) => {
                          platformSdk.activeLanguageLocale = e.target.value;
                          forceUpdate();
                        }}
                      >
                        <option value="en-US">English (US Locale) [LTR]</option>
                        <option value="es-ES">Spanish (Spain Locale) [LTR]</option>
                        <option value="ar-AE">Arabic (UAE Locale) [RTL]</option>
                        <option value="hi-IN">Hindi (India Locale) [LTR]</option>
                      </select>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-100 space-y-2">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Formatted Currency Symbols</span>
                      <div className="text-lg font-bold text-slate-800 font-mono">
                        {platformSdk.activeLanguageLocale === "en-US" && platformSdk.formatValueAsCurrency(125000.5, "USD", "en-US")}
                        {platformSdk.activeLanguageLocale === "es-ES" && platformSdk.formatValueAsCurrency(125000.5, "EUR", "es-ES")}
                        {platformSdk.activeLanguageLocale === "ar-AE" && platformSdk.formatValueAsCurrency(125000.5, "AED", "ar-AE")}
                        {platformSdk.activeLanguageLocale === "hi-IN" && platformSdk.formatValueAsCurrency(125000.5, "INR", "hi-IN")}
                      </div>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-100 space-y-2">
                      <span className="text-[9px] font-bold text-slate-400 block uppercase font-sans">Dynamic Date Time Formatting</span>
                      <div className="text-xs font-semibold text-slate-700 font-mono">
                        {platformSdk.formatValueAsDate(new Date(), platformSdk.activeLanguageLocale)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-indigo-950 text-slate-100 p-5 rounded-3xl flex flex-col justify-between border border-indigo-900" id="localizer-testbed" dir="ltr">
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5" />
                      Dynamic Translations Sandbox
                    </h4>
                    <p className="text-[10px] text-indigo-200 leading-relaxed font-sans">
                      Lajo Store OS serves translatable bundles directly from database cache, minimizing page load times for international customers.
                    </p>

                    <div className="p-3.5 bg-indigo-900/60 rounded-2xl border border-indigo-800 space-y-2">
                      <label className="text-[8px] font-bold text-indigo-400 uppercase tracking-wider block font-sans">Translation Key: [welcome_greeting]</label>
                      <div className="text-sm font-bold text-emerald-400">
                        {platformSdk.activeLanguageLocale === "en-US" && "Welcome to Lajo Retail Store OS - Enterprise Cloud!"}
                        {platformSdk.activeLanguageLocale === "es-ES" && "¡Bienvenido a Lajo Retail Store OS - Enterprise Cloud!"}
                        {platformSdk.activeLanguageLocale === "ar-AE" && "مرحباً بكم في نظام تشغيل متجر لاجو - السحابة المؤسسية!"}
                        {platformSdk.activeLanguageLocale === "hi-IN" && "लाजो रिटेल स्टोर ओएस - एंटरप्राइज क्लाउड में आपका स्वागत है!"}
                      </div>
                    </div>

                    <div className="p-3.5 bg-indigo-900/60 rounded-2xl border border-indigo-800 space-y-2">
                      <label className="text-[8px] font-bold text-indigo-400 uppercase tracking-wider block font-sans">Translation Key: [checkout_payment]</label>
                      <div className="text-xs font-semibold text-slate-200">
                        {platformSdk.activeLanguageLocale === "en-US" && "Proceed to payment of standard freight items."}
                        {platformSdk.activeLanguageLocale === "es-ES" && "Proceda al pago de los artículos estándar de flete."}
                        {platformSdk.activeLanguageLocale === "ar-AE" && "المتابعة لدفع ثمن بنود الشحن القياسية."}
                        {platformSdk.activeLanguageLocale === "hi-IN" && "मानक माल ढुलाई वस्तुओं के भुगतान के लिए आगे बढ़ें।"}
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] text-indigo-400 border-t border-indigo-900/40 pt-3 mt-4 font-mono">
                    Auto-Language Detection Cookie: <span className="font-mono text-indigo-200">lajo_locale={platformSdk.activeLanguageLocale}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 12: EVENTS OUTBOX STREAM MONITOR */}
          {activeTab === "events" && (
            <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-6" id="events-panel">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-indigo-600 animate-pulse" />
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Transactional Outbox Event Bus</h3>
                    <p className="text-[11px] text-slate-400">Monitor distributed published domain events, simulated outbox triggers, and Dead Letter Queue (DLQ) redriving</p>
                  </div>
                </div>
              </div>

              {/* DOMAIN EVENT SIMULATOR CARD */}
              <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 space-y-3">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                  Simulate Live Domain Event Publishers
                </h4>
                <p className="text-[10px] text-slate-500 font-sans">
                  Emit custom transaction events to trace webhook dispatcher rules and outbound event queue processing in real-time.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      platformSdk.publishEvent("ConfigUpdated", { updatedKey: "tax_default_percentage", newValue: 18, modifiedBy: "Admin UI Simulator" });
                      forceUpdate();
                    }}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition"
                  >
                    Emit ConfigUpdated Event
                  </button>
                  <button
                    onClick={() => {
                      platformSdk.publishEvent("FeatureFlagUpdated", { flagKey: "multitenant_scope_isolation", enabled: true, auditRef: "BETA_01" });
                      forceUpdate();
                    }}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
                  >
                    Emit FlagUpdated Event
                  </button>
                </div>
              </div>

              {/* EVENT BUS OUTBOX STREAM TABLE */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800">Transactional Events Stream ({platformSdk.outboxEvents.length})</h4>
                <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
                        <th className="p-3">Event ID</th>
                        <th className="p-3">Event Topic</th>
                        <th className="p-3">Dynamic Payload</th>
                        <th className="p-3 text-right font-sans">Published At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {platformSdk.outboxEvents.map((evt) => (
                        <tr key={evt.eventId} className="hover:bg-slate-50/50 text-xs">
                          <td className="p-3 font-mono text-[10px] text-indigo-600 font-bold select-all">
                            {evt.eventId.substring(0, 18)}...
                          </td>
                          <td className="p-3 font-semibold text-slate-800">{evt.eventType}</td>
                          <td className="p-3 text-[10px] text-slate-500 font-mono max-w-xs truncate" title={JSON.stringify(evt.data)}>
                            {JSON.stringify(evt.data)}
                          </td>
                          <td className="p-3 text-right text-[10px] text-slate-400">
                            {new Date(evt.timestamp).toLocaleTimeString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* DEAD LETTER QUEUE STATION */}
              <div className="p-4 bg-rose-50/50 border border-rose-100/50 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                  <XCircle className="h-4 w-4 text-rose-600 animate-pulse" />
                  Dead Letter Queue (DLQ) Failover Station
                </h4>
                <p className="text-[10px] text-slate-500 font-sans">
                  Poison-pill webhooks or notifications which repeatedly failed to process after exhausting standard backoff rules are held here for manual redriving.
                </p>

                <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-2xl font-mono text-[10px] text-slate-200 flex justify-between items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-rose-400 font-bold">CRITICAL_WEBHOOK_DELIVERY_FAILED</span>
                      <span className="text-slate-500">[Attempts: 5/5]</span>
                    </div>
                    <p className="text-slate-400 text-[9px] mt-0.5 font-sans">
                      Target: https://broken-partner.io/webhooks - Endpoint rejected handshake with status code 503 Service Unavailable
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      platformSdk.publishEvent("ConfigUpdated", { redriveSource: "DLQ_Re-drive", timestamp: Date.now() });
                      alert("DLQ Redriving succeeded: Payload successfully re-routed and resolved via outbox stream!");
                      forceUpdate();
                    }}
                    className="px-3 py-1.5 bg-rose-600 text-white rounded-xl text-[10px] font-bold hover:bg-rose-700 transition shrink-0"
                  >
                    Re-drive Event
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN / SUMMARY & STATS SIDEBAR (1 COLUMN IN DESKTOP) */}
        <div className="space-y-6">

          {/* LOCALIZATION & MULTI-CURRENCY PREVIEW */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Globe className="h-4.5 w-4.5 text-indigo-600" />
              Localization & Currencies
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Global multi-tenant formatting settings configured for: <strong>en-IN</strong>
            </p>

            <div className="space-y-3 pt-1">
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Formatted Currency</span>
                  <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                    {platformSdk.formatValueAsCurrency(42819.5, "INR", "en-IN")}
                  </span>
                </div>
                <span className="px-1.5 py-0.5 bg-slate-200 text-slate-600 text-[8px] font-bold rounded">INR (₹)</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Formatted DateTime</span>
                  <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                    {platformSdk.formatDateTime(new Date().toISOString(), "en-IN")}
                  </span>
                </div>
                <span className="px-1.5 py-0.5 bg-slate-200 text-slate-600 text-[8px] font-bold rounded">IST</span>
              </div>
            </div>
          </div>

          {/* GIS DISTANCE MATRIX SOLVER */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <MapPin className="h-4.5 w-4.5 text-indigo-600" />
              GIS Distance & ETA matrix
            </h3>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Calculate Haversine matrix routes between dark stores and customer locations.
            </p>

            <div className="space-y-3 pt-1">
              <div>
                <label className="text-[9px] font-bold text-slate-400 block mb-1">Start Lat/Lng</label>
                <input
                  type="text"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                  value={startCoords}
                  onChange={(e) => setStartCoords(e.target.value)}
                />
              </div>

              <div>
                <label className="text-[9px] font-bold text-slate-400 block mb-1">Destination Lat/Lng</label>
                <input
                  type="text"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none font-mono"
                  value={endCoords}
                  onChange={(e) => setEndCoords(e.target.value)}
                />
              </div>

              <button
                onClick={handleCalculateGIS}
                className="w-full px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition"
              >
                Estimate ETA Matrix
              </button>

              {matrixResult && (
                <div className="p-3 bg-indigo-50 text-indigo-950 rounded-xl border border-indigo-100 space-y-1 text-xs">
                  <div>Distance: <strong>{matrixResult.distanceKm} km</strong></div>
                  <div>Simulated Travel ETA: <strong>{matrixResult.etaMinutes} minutes</strong></div>
                  <div className="text-[9px] text-slate-500">Provider: {matrixResult.mapProviderUsed}</div>
                </div>
              )}
            </div>
          </div>

          {/* TRANSACTIONAL OUTBOX MONITOR */}
          <div className="bg-slate-950 text-slate-100 rounded-3xl p-6 space-y-4 border border-slate-900">
            <h3 className="font-bold text-indigo-400 text-sm flex items-center gap-2">
              <Code className="h-4.5 w-4.5" />
              Transactional Outbox ({platformSdk.outboxEvents.length})
            </h3>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Core Service Publishers use a transactional outbox table in PostgreSQL to record events inside the same relational transaction as state changes, providing 100% reliable downstream pub/sub delivery.
            </p>

            {platformSdk.outboxEvents.length === 0 ? (
              <div className="p-4 bg-slate-900/40 rounded-2xl text-[10px] text-center italic text-slate-500 border border-slate-900">
                Outbox is clean. No state changes triggered.
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {platformSdk.outboxEvents.map((evt) => (
                  <div key={evt.eventId} className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl font-mono text-[10px] space-y-1">
                    <div className="flex justify-between text-amber-400 font-bold">
                      <span>{evt.eventType}</span>
                      <span className="text-slate-500 text-[9px]">{evt.eventId}</span>
                    </div>
                    <div className="text-[9px] text-indigo-200">
                      Payload: {JSON.stringify(evt.data)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
