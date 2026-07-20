/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  MapPin, 
  Truck, 
  Box, 
  Settings, 
  AlertTriangle, 
  RefreshCw, 
  TrendingUp, 
  Plus, 
  Search, 
  Lock, 
  CheckCircle, 
  Clock, 
  User, 
  FileText, 
  Database, 
  Code, 
  Layers, 
  Send, 
  Calendar, 
  Shield, 
  Info, 
  QrCode, 
  Camera, 
  ChevronRight,
  Activity
} from "lucide-react";

import { 
  LajoDeliveryFulfillmentSDK, 
  SEED_FULFILLMENT_SOURCES 
} from "../application/deliverySdk";

import { 
  ShipmentEntity, 
  DynamicCourierPlugin, 
  MilestoneEntity, 
  PickupBookingEntity, 
  ProofOfDeliveryEntity, 
  DeliveryExceptionEntity, 
  ReversePickupEntity, 
  ShipmentStatus 
} from "../domain/deliveryTypes";

import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";

// Initialize SDK
const sdk = new LajoDeliveryFulfillmentSDK();

interface DeliveryFulfillmentManagerProps {
  orders: any[];
}

export default function DeliveryFulfillmentManager({ orders }: DeliveryFulfillmentManagerProps) {
  // Current tab sub-sections
  const [activeSubTab, setActiveSubTab] = useState<
    "overview" | "shipments" | "tracking" | "couriers" | "pickups" | "pod" | "exceptions" | "reverse" | "settings"
  >("overview");

  // State
  const [shipments, setShipments] = useState<ShipmentEntity[]>([]);
  const [couriers, setCouriers] = useState<DynamicCourierPlugin[]>([]);
  const [milestones, setMilestones] = useState<MilestoneEntity[]>([]);
  const [pickups, setPickups] = useState<PickupBookingEntity[]>([]);
  const [exceptions, setExceptions] = useState<DeliveryExceptionEntity[]>([]);
  const [reversePickups, setReversePickups] = useState<ReversePickupEntity[]>([]);
  const [outboxEvents, setOutboxEvents] = useState<any[]>([]);

  // Search/Filters
  const [searchShipment, setSearchShipment] = useState("");
  const [selectedShipmentId, setSelectedShipmentId] = useState<string>("");

  // Create Shipment Form states
  const [newShipmentOrder, setNewShipmentOrder] = useState("");
  const [newShipmentOrderNum, setNewShipmentOrderNum] = useState("");
  const [newFulfillmentStrategy, setNewFulfillmentStrategy] = useState<
    "single_source" | "nearest_split" | "branch_dark_store" | "vendor_direct"
  >("single_source");
  const [newSourceLocation, setNewSourceLocation] = useState("src_mumbai_hub");
  const [newPriority, setNewPriority] = useState<ShipmentEntity["shippingPriority"]>("standard");
  const [newDestName, setNewDestName] = useState("Jane Doe");
  const [newDestPhone, setNewDestPhone] = useState("+91 99887 76655");
  const [newDestAddress, setNewDestAddress] = useState("45 Green Meadows, Sector 4");
  const [newDestCity, setNewDestCity] = useState("Bengaluru");
  const [newDestState, setNewDestState] = useState("Karnataka");
  const [newDestPincode, setNewDestPincode] = useState("560001");
  const [newWeight, setNewWeight] = useState(1.5);
  const [newLength, setNewLength] = useState(25);
  const [newWidth, setNewWidth] = useState(15);
  const [newHeight, setNewHeight] = useState(10);
  const [newItemSku, setNewItemSku] = useState("SKU-CHIP-990-XM");
  const [newItemName, setNewItemName] = useState("NextGen Core IoT Microchip");
  const [newItemQty, setNewItemQty] = useState(1);

  // New Milestone Form states
  const [mStatus, setMStatus] = useState<ShipmentStatus>("in_transit");
  const [mLocation, setMLocation] = useState("Mumbai Central Transit Hub");
  const [mNotes, setMNotes] = useState("In-transit to next delivery hub.");

  // POD Form states
  const [podShipmentId, setPodShipmentId] = useState("");
  const [podOtp, setPodOtp] = useState("123456");
  const [podGps, setPodGps] = useState("19.0760° N, 72.8777° E");
  const [podReceiver, setPodReceiver] = useState("Usman Gani");
  const [podRelation, setPodRelation] = useState("Self (Primary Customer)");
  const [podPhone, setPodPhone] = useState("+91 98765 43210");
  const [podSignature, setPodSignature] = useState("Signed digitally by Usman Gani");

  // New Pickup Booking Form states
  const [pickupCourierId, setPickupCourierId] = useState("");
  const [pickupType, setPickupType] = useState<"warehouse" | "store" | "vendor" | "return">("warehouse");
  const [pickupDate, setPickupDate] = useState("2026-07-20");
  const [pickupTimeSlot, setPickupTimeSlot] = useState("10:00 AM - 01:00 PM");
  const [pickupShipmentIds, setPickupShipmentIds] = useState("");

  // Exception Form states
  const [excShipmentId, setExcShipmentId] = useState("");
  const [excCode, setExcCode] = useState<DeliveryExceptionEntity["exceptionCode"]>("CUSTOMER_UNAVAILABLE");
  const [excDesc, setExcDesc] = useState("Customer requested rescheduling to tomorrow afternoon.");

  // Reverse Form states
  const [revOrderId, setRevOrderId] = useState("ord_manual_773");
  const [revType, setRevType] = useState<"refund_return" | "exchange" | "replacement" | "repair">("refund_return");
  const [revCourier, setRevCourier] = useState("");

  // Status banners
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error">("success");

  // Load state on mount and update
  useEffect(() => {
    refreshAllData();
  }, []);

  const refreshAllData = () => {
    const s = sdk.getShipments();
    const c = sdk.getCouriers();
    const m = sdk.getMilestones();
    const p = sdk.getPickups();
    const e = sdk.getExceptions();
    const r = sdk.getReversePickups();
    const ev = localStorage.getItem("lajo_delivery_outbox_events");

    setShipments(s);
    setCouriers(c);
    setMilestones(m);
    setPickups(p);
    setExceptions(e);
    setReversePickups(r);
    setOutboxEvents(ev ? JSON.parse(ev) : []);

    if (s.length > 0 && !selectedShipmentId) {
      setSelectedShipmentId(s[0].id);
    }
    if (c.length > 0 && !pickupCourierId) {
      setPickupCourierId(c[0].id);
    }
    if (c.length > 0 && !revCourier) {
      setRevCourier(c[0].id);
    }
  };

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // HANDLERS

  const handleCreateShipment = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const targetOrder = newShipmentOrder || `ord_manual_${Math.floor(1000 + Math.random() * 9000)}`;
      const targetOrderNum = newShipmentOrderNum || `LJO-2026-${Math.floor(10000 + Math.random() * 90000)}`;

      const plan = sdk.evaluateFulfillmentPlan({
        orderId: targetOrder,
        items: [{ productId: "prod_custom_IoT", sku: newItemSku, name: newItemName, quantity: newItemQty }],
        destinationPincode: newDestPincode,
        strategy: newFulfillmentStrategy
      });

      // Split or single-source creation
      plan.allocations.forEach((alloc) => {
        sdk.createShipment({
          orderId: targetOrder,
          orderNumber: targetOrderNum,
          fulfillmentStrategy: newFulfillmentStrategy,
          sourceLocationId: alloc.sourceLocationId,
          destinationAddress: {
            fullName: newDestName,
            phone: newDestPhone,
            addressLine1: newDestAddress,
            city: newDestCity,
            state: newDestState,
            country: "India",
            pincode: newDestPincode
          },
          shippingPriority: newPriority,
          items: alloc.allocatedItems,
          packageSpecs: {
            weightKg: newWeight,
            lengthCm: newLength,
            widthCm: newWidth,
            heightCm: newHeight,
            volumetricWeightKg: 0, // calculated automatically by SDK
            packagingType: "corrugated_box"
          }
        });
      });

      refreshAllData();
      showToast("Fulfillment Shipment record scheduled, dynamic carrier routing auto-allocated cost & tracking successfully.");
      // Reset fields
      setNewShipmentOrder("");
      setNewShipmentOrderNum("");
    } catch (err: any) {
      showToast(err.message || "Fulfillment creation error", "error");
    }
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipmentId) {
      showToast("Please select a target shipment first.", "error");
      return;
    }
    try {
      sdk.addMilestone(selectedShipmentId, mStatus, mLocation, mNotes);
      refreshAllData();
      showToast(`Milestone path advanced successfully to state '${mStatus}'.`);
    } catch (err: any) {
      showToast(err.message || "State transition blocked", "error");
    }
  };

  const handleHoldToggle = (shpId: string, isHeld: boolean) => {
    try {
      if (isHeld) {
        sdk.releaseHoldShipment(shpId);
        showToast("Fulfillment hold status released.");
      } else {
        sdk.holdShipment(shpId, "Fraud inspection trigger");
        showToast("Logistics stream held for verification.");
      }
      refreshAllData();
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleCancelShipment = (shpId: string) => {
    if (confirm("Are you sure you want to cancel this shipment?")) {
      try {
        sdk.cancelShipment(shpId, "CSR Manager", "Customer requested cancellation");
        refreshAllData();
        showToast("Shipment cancellation successfully finalized.");
      } catch (err: any) {
        showToast(err.message, "error");
      }
    }
  };

  const handleToggleCourier = (id: string) => {
    const list = sdk.getCouriers();
    const c = list.find(item => item.id === id);
    if (c) {
      c.isEnabled = !c.isEnabled;
      sdk.saveCouriers(list);
      refreshAllData();
      showToast(`Plugin '${c.name}' state toggled.`);
    }
  };

  const handleUpdateCourierRates = (id: string, base: number, perKg: number, priority: number) => {
    const list = sdk.getCouriers();
    const c = list.find(item => item.id === id);
    if (c) {
      c.baseChargeINR = base;
      c.chargePerKgINR = perKg;
      c.priority = priority;
      sdk.saveCouriers(list);
      refreshAllData();
      showToast(`Plugin rates & routing priority for '${c.name}' updated.`);
    }
  };

  const handleSchedulePickup = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const listIds = pickupShipmentIds ? pickupShipmentIds.split(",").map(i => i.trim()) : [];
      sdk.schedulePickup({
        courierId: pickupCourierId,
        pickupType,
        address: {
          fullName: "Lajo Warehouse Hub A",
          phone: "+91 91111 22222",
          addressLine1: "Industrial Zone Gate 2, Apex Warehouse",
          city: "Mumbai",
          state: "Maharashtra",
          country: "India",
          pincode: "400001"
        },
        scheduledDate: pickupDate,
        timeSlot: pickupTimeSlot,
        shipmentIds: listIds
      });
      refreshAllData();
      showToast("Courier booking confirmation generated successfully.");
      setPickupShipmentIds("");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleCapturePod = (e: React.FormEvent) => {
    e.preventDefault();
    const targetShp = podShipmentId || selectedShipmentId;
    if (!targetShp) {
      showToast("No active shipment selected for POD capture.", "error");
      return;
    }
    try {
      sdk.captureProofOfDelivery({
        shipmentId: targetShp,
        otpCodeEntered: podOtp,
        gpsCoordinates: podGps,
        receiverName: podReceiver,
        relationToCustomer: podRelation,
        contactNumber: podPhone,
        signatureBase64: podSignature
      });
      refreshAllData();
      showToast("Proof of Delivery verified. Package status transition: DELIVERED.");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleLogException = (e: React.FormEvent) => {
    e.preventDefault();
    const targetShp = excShipmentId || selectedShipmentId;
    if (!targetShp) {
      showToast("Please specify a shipment for the exception log.", "error");
      return;
    }
    try {
      sdk.logDeliveryException({
        shipmentId: targetShp,
        exceptionCode: excCode,
        description: excDesc
      });
      refreshAllData();
      showToast("Delivery failure logged. Escalation trigger computed.", "success");
      setExcDesc("");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleResolveException = (excId: string) => {
    try {
      sdk.resolveException(excId, "Manual override by Supervisor: Pincode correction applied.");
      refreshAllData();
      showToast("Exception resolved and package re-allocated to active dispatch queues.");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleInitiateReverse = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      sdk.initiateReversePickup({
        orderId: revOrderId,
        returnType: revType,
        pickupAddress: {
          fullName: "Customer Returnee",
          phone: "+91 90000 80000",
          addressLine1: "12 Crescent Row, Phase 2",
          city: "Bengaluru",
          state: "Karnataka",
          country: "India",
          pincode: "560001"
        },
        courierId: revCourier
      });
      refreshAllData();
      showToast("Reverse logistics pickup generated. Reverse Tracking Code dispatched to customer.");
      setRevOrderId("");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  const handleProcessReturnInspection = (revId: string, refurb: any) => {
    try {
      sdk.processReturnInspection(revId, refurb);
      refreshAllData();
      showToast(`Return receipt validated. Stock classified as: ${refurb}.`);
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // Compute stats/analytics
  const report = sdk.generateAnalyticsReport();

  const filteredShipments = shipments.filter(
    s => 
      s.orderNumber.toLowerCase().includes(searchShipment.toLowerCase()) || 
      (s.trackingCode && s.trackingCode.toLowerCase().includes(searchShipment.toLowerCase())) ||
      s.id.toLowerCase().includes(searchShipment.toLowerCase())
  );

  const selectedShipment = shipments.find(s => s.id === selectedShipmentId);
  const selectedMilestones = milestones.filter(m => m.shipmentId === selectedShipmentId);

  // Volumetric weight instant computation helper
  const liveVolumetricWeight = sdk.calculateVolumetricWeight(newLength, newWidth, newHeight);

  // Recharts colors
  const COLORS = ["#4f46e5", "#06b6d4", "#f59e0b", "#ec4899", "#10b981", "#8b5cf6"];

  return (
    <div id="delivery-fulfillment-engine-root" className="bg-slate-50 min-h-screen pb-16">
      
      {/* Toast Banner notification */}
      {toastMessage && (
        <div 
          id="delivery-toast" 
          className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg border text-sm font-medium animate-bounce transition-all ${
            toastType === "success" 
              ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          <CheckCircle className={`h-4 w-4 ${toastType === "success" ? "text-emerald-600" : "text-rose-600"}`} />
          {toastMessage}
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-violet-600 text-xs font-bold uppercase tracking-widest">
              <Truck className="h-4 w-4" />
              Lajo Logistics Cloud
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">
              Fulfillment & Delivery OS Console
            </h1>
            <p className="text-slate-500 text-xs mt-1">
              Enterprise Fulfillment Allocation, Multi-Tenant Routing Engine, Proof-of-Delivery, and Courier Plugins.
            </p>
          </div>
          <div className="flex gap-2">
            <button 
              id="refresh-data-btn"
              onClick={refreshAllData} 
              className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition"
            >
              <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
              Sync Sync
            </button>
            <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-xl text-indigo-700 text-xs font-semibold">
              <Shield className="h-3.5 w-3.5 text-indigo-500" />
              Active Node: Central Hub
            </div>
          </div>
        </div>

        {/* Sub-Tabs Selector */}
        <div className="flex flex-wrap items-center gap-1 mt-6 border-t border-slate-100 pt-4">
          {[
            { id: "overview", label: "Overview Insights", icon: TrendingUp },
            { id: "shipments", label: "Orchestrate Shipments", icon: Box },
            { id: "tracking", label: "State Machine Tracking", icon: Activity },
            { id: "couriers", label: "Courier Registry Plugins", icon: Code },
            { id: "pickups", label: "Pickup Scheduler", icon: Calendar },
            { id: "pod", label: "POD Handover App", icon: QrCode },
            { id: "exceptions", label: "Exception Supervisor", icon: AlertTriangle },
            { id: "reverse", label: "Reverse Logistics", icon: RefreshCw },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                id={`subtab-${tab.id}`}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition ${
                  activeSubTab === tab.id
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-Tab Body */}
      <div className="px-8 mt-6">

        {/* 1. OVERVIEW INSIGHTS */}
        {activeSubTab === "overview" && (
          <div id="overview-tab-panel" className="space-y-6">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">On-Time SLA Rate</p>
                <h3 className="text-3xl font-extrabold text-indigo-600 mt-2">{report.onTimeRate}%</h3>
                <div className="text-emerald-600 text-xs mt-1.5 font-medium flex items-center gap-1">
                  <span>SLA Met Target (+2.1%)</span>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Success Rate</p>
                <h3 className="text-3xl font-extrabold text-emerald-600 mt-2">{report.successRate}%</h3>
                <p className="text-slate-500 text-xs mt-1.5">Delivered / Active Ratio</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Avg Transit Time</p>
                <h3 className="text-3xl font-extrabold text-slate-800 mt-2">{report.averageDays} days</h3>
                <p className="text-slate-500 text-xs mt-1.5">Dispatch to customer door</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Exception Ratio</p>
                <h3 className="text-3xl font-extrabold text-amber-600 mt-2">{report.exceptionRatio}%</h3>
                <p className="text-slate-500 text-xs mt-1.5">{exceptions.length} failure events tracked</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Reverse Pickups</p>
                <h3 className="text-3xl font-extrabold text-violet-600 mt-2">{report.totalReverse} Returns</h3>
                <p className="text-slate-500 text-xs mt-1.5">Inspected & processed</p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Courier contribution chart */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-1">
                <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Carrier Allocation Splits</h3>
                <div className="h-64">
                  {report.courierContribution.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                      No active carrier data registered.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={report.courierContribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {report.courierContribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => `${value} shipments`} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Delivery Speed chart */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-2">
                <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Transit Speed performance (SLA Analysis)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: "Delhivery", avgDays: 3, costPerKg: 20 },
                        { name: "Blue Dart", avgDays: 1, costPerKg: 35 },
                        { name: "DTDC", avgDays: 4, costPerKg: 18 },
                        { name: "XpressBees", avgDays: 5, costPerKg: 15 },
                        { name: "DHL Express", avgDays: 2, costPerKg: 80 }
                      ]}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="avgDays" name="Avg Transit (Days)" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="costPerKg" name="Cost Per Kg (INR)" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Warehouse Nodes & Event Stream Monitor */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Active Nodes */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
                <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Fulfillment Nodes</h3>
                <div className="space-y-3">
                  {SEED_FULFILLMENT_SOURCES.map((source) => (
                    <div key={source.id} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                          {source.name[0]}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-800">{source.name}</p>
                          <p className="text-[10px] text-slate-400">{source.city} • Zone: {source.pincodeZone}</p>
                        </div>
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {source.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Event Monitor */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    <Database className="h-4 w-4 text-violet-600" />
                    Lajo Event Stream Outbox Monitor
                  </h3>
                  <span className="text-[10px] bg-violet-50 text-violet-700 px-2 py-0.5 rounded-lg font-bold">
                    Transactional Outbox Ready
                  </span>
                </div>
                <div className="bg-slate-900 rounded-xl p-4 font-mono text-[11px] text-slate-300 h-64 overflow-y-auto space-y-3">
                  {outboxEvents.length === 0 ? (
                    <div className="text-slate-500 italic text-center pt-24">
                      Waiting for Delivery domain triggers to capture transactional events...
                    </div>
                  ) : (
                    outboxEvents.map((evt) => (
                      <div key={evt.eventId} className="border-b border-slate-800 pb-2.5 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between text-indigo-400">
                          <span>[EVENT_PUBLISHED] {evt.eventName}</span>
                          <span className="text-slate-500 text-[9px]">{new Date(evt.occurredOn).toLocaleTimeString()}</span>
                        </div>
                        <div className="text-slate-400 mt-1">ID: <span className="text-yellow-400">{evt.eventId}</span></div>
                        <pre className="text-slate-400 text-[10px] mt-1 overflow-x-auto bg-slate-950/60 p-2 rounded-lg">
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

        {/* 2. ORCHESTRATE SHIPMENTS */}
        {activeSubTab === "shipments" && (
          <div id="shipments-tab-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Creation Form */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider flex items-center gap-2">
                <Plus className="h-4 w-4 text-indigo-600" />
                Initialize Fulfillment Request
              </h3>
              <form onSubmit={handleCreateShipment} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Order ID</label>
                    <input 
                      type="text" 
                      placeholder="e.g. ord_8812"
                      value={newShipmentOrder} 
                      onChange={(e) => setNewShipmentOrder(e.target.value)}
                      className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Order Number</label>
                    <input 
                      type="text" 
                      placeholder="e.g. LJO-2026-92"
                      value={newShipmentOrderNum} 
                      onChange={(e) => setNewShipmentOrderNum(e.target.value)}
                      className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Strategy</label>
                    <select 
                      value={newFulfillmentStrategy} 
                      onChange={(e: any) => setNewFulfillmentStrategy(e.target.value)}
                      className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                    >
                      <option value="single_source">Single Optimal Source</option>
                      <option value="nearest_split">Nearest Warehouse Split</option>
                      <option value="branch_dark_store">Branch / Dark Store Allocation</option>
                      <option value="vendor_direct">Vendor Direct Direct-Ship</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Priority Rating</label>
                    <select 
                      value={newPriority} 
                      onChange={(e: any) => setNewPriority(e.target.value)}
                      className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                    >
                      <option value="standard">Standard Domestic Road</option>
                      <option value="express">Premium Air Express</option>
                      <option value="economy">Economy Freight</option>
                      <option value="same_day">Hyperlocal Same-day</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Source Depot/Warehouse</label>
                  <select 
                    value={newSourceLocation} 
                    onChange={(e) => setNewSourceLocation(e.target.value)}
                    className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                  >
                    {SEED_FULFILLMENT_SOURCES.map(source => (
                      <option key={source.id} value={source.id}>{source.name} ({source.city})</option>
                    ))}
                  </select>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-3">
                  <h4 className="text-[11px] font-bold text-slate-700 uppercase">Destination Customer Address</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <input 
                        type="text" 
                        placeholder="Full Name"
                        value={newDestName} 
                        onChange={(e) => setNewDestName(e.target.value)}
                        required
                        className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1"
                      />
                    </div>
                    <div>
                      <input 
                        type="text" 
                        placeholder="Contact Phone"
                        value={newDestPhone} 
                        onChange={(e) => setNewDestPhone(e.target.value)}
                        required
                        className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1"
                      />
                    </div>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Address Line"
                    value={newDestAddress} 
                    onChange={(e) => setNewDestAddress(e.target.value)}
                    required
                    className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input 
                      type="text" 
                      placeholder="City"
                      value={newDestCity} 
                      onChange={(e) => setNewDestCity(e.target.value)}
                      required
                      className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs"
                    />
                    <input 
                      type="text" 
                      placeholder="State"
                      value={newDestState} 
                      onChange={(e) => setNewDestState(e.target.value)}
                      required
                      className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs"
                    />
                    <input 
                      type="text" 
                      placeholder="Pincode"
                      value={newDestPincode} 
                      onChange={(e) => setNewDestPincode(e.target.value)}
                      required
                      className="w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[11px] font-bold text-slate-700 uppercase">Package Dimension (Specs)</h4>
                    <span className="text-[10px] font-semibold text-slate-400 italic">
                      Volumetric: {liveVolumetricWeight} kg
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <label className="block text-[9px] text-slate-400 uppercase">Weight (kg)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        value={newWeight} 
                        onChange={(e) => setNewWeight(parseFloat(e.target.value) || 0)}
                        className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 uppercase">Len (cm)</label>
                      <input 
                        type="number" 
                        value={newLength} 
                        onChange={(e) => setNewLength(parseInt(e.target.value) || 0)}
                        className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 uppercase">Wid (cm)</label>
                      <input 
                        type="number" 
                        value={newWidth} 
                        onChange={(e) => setNewWidth(parseInt(e.target.value) || 0)}
                        className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-400 uppercase">Hgt (cm)</label>
                      <input 
                        type="number" 
                        value={newHeight} 
                        onChange={(e) => setNewHeight(parseInt(e.target.value) || 0)}
                        className="w-full border border-slate-200 rounded-lg px-2 py-1 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <input 
                        type="text" 
                        placeholder="Item SKU"
                        value={newItemSku} 
                        onChange={(e) => setNewItemSku(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <input 
                        type="text" 
                        placeholder="Product Name"
                        value={newItemName} 
                        onChange={(e) => setNewItemName(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs shadow-xs transition"
                >
                  Confirm & Orchestrate Shipping
                </button>
              </form>
            </div>

            {/* Shipments List */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  Fulfillment Shipments ({filteredShipments.length})
                </h3>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by Order # or Tracking Code"
                    value={searchShipment}
                    onChange={(e) => setSearchShipment(e.target.value)}
                    className="border border-slate-200 rounded-xl pl-8 pr-4 py-1.5 text-xs w-64 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 font-bold uppercase border-b border-slate-100">
                      <th className="py-2.5 px-3">Shipment / ID</th>
                      <th className="py-2.5 px-3">Order #</th>
                      <th className="py-2.5 px-3">Dynamic Courier</th>
                      <th className="py-2.5 px-3">Fulfillment strategy</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredShipments.map((shp) => {
                      const isHeld = shp.metadata?.hold_flag;
                      return (
                        <tr 
                          key={shp.id} 
                          onClick={() => setSelectedShipmentId(shp.id)}
                          className={`hover:bg-slate-50/80 cursor-pointer transition ${
                            selectedShipmentId === shp.id ? "bg-slate-50/90 font-medium" : ""
                          }`}
                        >
                          <td className="py-3 px-3">
                            <div className="text-slate-800 font-semibold">{shp.id}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              Weight: {shp.packages[0]?.specs.weightKg} kg (Vol: {shp.packages[0]?.specs.volumetricWeightKg} kg)
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-slate-800">{shp.orderNumber}</div>
                            <div className="text-[10px] text-slate-400">Pincode: {shp.destinationAddress.pincode}</div>
                          </td>
                          <td className="py-3 px-3">
                            {shp.courierName ? (
                              <div>
                                <span className="font-semibold text-slate-700">{shp.courierName}</span>
                                <span className="block text-[9px] text-violet-500 font-mono bg-violet-50 px-1 py-0.5 rounded-sm inline-block">
                                  {shp.trackingCode}
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">No Courier allocated</span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-slate-600">{shp.fulfillmentStrategy}</div>
                            <div className="text-[10px] text-slate-400 uppercase">From: {shp.sourceLocationId}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-1.5">
                              <span className={`h-2 w-2 rounded-full ${
                                shp.status === "delivered" ? "bg-emerald-500" :
                                shp.status === "cancelled" ? "bg-rose-500" :
                                shp.status === "failed" ? "bg-amber-500" :
                                shp.status === "in_transit" ? "bg-blue-500" : "bg-slate-400"
                              }`} />
                              <span className="capitalize">{shp.status}</span>
                              {isHeld && (
                                <span className="bg-rose-100 text-rose-700 text-[8px] font-bold px-1.5 py-0.5 rounded-sm">
                                  HELD
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right space-x-1.5" onClick={(e) => e.stopPropagation()}>
                            <button
                              id={`hold-btn-${shp.id}`}
                              onClick={() => handleHoldToggle(shp.id, !!isHeld)}
                              className={`px-2 py-1 rounded text-[10px] font-semibold transition ${
                                isHeld ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                              }`}
                            >
                              {isHeld ? "Release" : "Hold"}
                            </button>
                            <button
                              id={`cancel-btn-${shp.id}`}
                              onClick={() => handleCancelShipment(shp.id)}
                              disabled={shp.status === "delivered"}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded text-[10px] font-semibold disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {selectedShipment && (
                <div className="mt-4 p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between items-center font-bold">
                    <span>Address & Package details: {selectedShipment.id}</span>
                    <a 
                      href={selectedShipment.labelsUrl} 
                      target="_blank" 
                      referrerPolicy="no-referrer"
                      className="text-indigo-600 hover:underline flex items-center gap-1 text-[10px]"
                    >
                      <FileText className="h-3 w-3" />
                      View Commercial Invoice & Label
                    </a>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-[11px]">
                    <div>
                      <p className="font-semibold text-slate-500">Destination address</p>
                      <p className="text-slate-700 font-medium">{selectedShipment.destinationAddress.fullName}</p>
                      <p className="text-slate-600">{selectedShipment.destinationAddress.addressLine1}, {selectedShipment.destinationAddress.city}, {selectedShipment.destinationAddress.pincode}</p>
                      <p className="text-slate-500">Phone: {selectedShipment.destinationAddress.phone}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-500">Package items list</p>
                      {selectedShipment.packages.map(pkg => (
                        <div key={pkg.id}>
                          {pkg.items.map((item, idx) => (
                            <p key={idx} className="text-slate-700">
                              • <span className="font-semibold">{item.sku}</span>: {item.name} (Qty: {item.quantity})
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. STATE MACHINE TRACKING */}
        {activeSubTab === "tracking" && (
          <div id="tracking-tab-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Transition Controls */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider flex items-center gap-2">
                <Activity className="h-4 w-4 text-violet-600" />
                State Machine Transition Guard
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                The tracking milestones engine enforces transition state rules. For example, a package must be dispatched before going into transit.
              </p>

              {selectedShipment ? (
                <form onSubmit={handleAddMilestone} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Target Shipment</label>
                    <div className="mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <p className="text-xs font-bold text-slate-800">{selectedShipment.id}</p>
                      <p className="text-[10px] text-slate-400">Order: {selectedShipment.orderNumber} • Courier: {selectedShipment.courierName}</p>
                      <p className="text-[10px] font-semibold text-indigo-600">Current Status: <span className="uppercase">{selectedShipment.status}</span></p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Trigger New Status</label>
                    <select 
                      value={mStatus} 
                      onChange={(e: any) => setMStatus(e.target.value)}
                      className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                    >
                      <option value="allocated">allocated</option>
                      <option value="dispatched">dispatched</option>
                      <option value="in_transit">in_transit</option>
                      <option value="out_for_delivery">out_for_delivery</option>
                      <option value="delivered">delivered</option>
                      <option value="failed">failed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Log Location</label>
                    <input 
                      type="text" 
                      value={mLocation} 
                      onChange={(e) => setMLocation(e.target.value)}
                      required
                      className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Status updates / Notes</label>
                    <textarea 
                      value={mNotes} 
                      onChange={(e) => setMNotes(e.target.value)}
                      rows={2}
                      className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1"
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs transition shadow-xs"
                  >
                    Transition State Machine & Add Milestone
                  </button>
                </form>
              ) : (
                <div className="text-slate-400 text-xs italic text-center py-12">
                  Select a shipment from the tracking list to trigger state transitions.
                </div>
              )}
            </div>

            {/* Tracking Milestones Path timeline */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Live Milestones Trail: {selectedShipmentId || "No Shipment selected"}
              </h3>

              {selectedShipment ? (
                <div className="space-y-6">
                  {/* Current Summary Banner */}
                  <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex justify-between items-center">
                    <div>
                      <p className="text-xs text-indigo-700 font-bold">Estimated Delivery: {selectedShipment.estimatedDeliveryAt ? new Date(selectedShipment.estimatedDeliveryAt).toLocaleDateString() : "Pending"}</p>
                      <p className="text-[10px] text-slate-400">Tracking Code: {selectedShipment.trackingCode}</p>
                    </div>
                    <span className="bg-indigo-600 text-white font-bold px-3 py-1 rounded-full text-[11px] uppercase tracking-wider">
                      {selectedShipment.status}
                    </span>
                  </div>

                  {/* Vertical Timeline */}
                  <div className="relative border-l-2 border-slate-100 ml-4 pl-6 space-y-6">
                    {selectedMilestones.length === 0 ? (
                      <div className="text-slate-400 italic text-xs">No milestone logs recorded yet for this shipment.</div>
                    ) : (
                      selectedMilestones.map((mil, idx) => (
                        <div key={mil.id} className="relative">
                          {/* Indicator node */}
                          <span className={`absolute -left-[31px] top-0 h-4.5 w-4.5 rounded-full border-2 border-white flex items-center justify-center shadow-xs ${
                            idx === 0 ? "bg-indigo-600 text-white animate-ping" : "bg-slate-300"
                          }`} />
                          
                          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-xs uppercase text-slate-700 tracking-wider">
                                {mil.status}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {new Date(mil.occurredAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-semibold mt-1">Location: {mil.locationString}</p>
                            {mil.notes && (
                              <p className="text-xs text-slate-600 mt-1 italic font-serif">"{mil.notes}"</p>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-slate-400 text-xs italic text-center py-24">
                  Please select a shipment to display the full timeline and progress updates.
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4. COURIER REGISTRY PLUGINS */}
        {activeSubTab === "couriers" && (
          <div id="couriers-tab-panel" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  Active Courier Plugin Registry
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Plugins are dynamically loaded and processed in isolation. The core engine never contains carrier-specific logic.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {couriers.map((courier) => (
                <div key={courier.id} className="border border-slate-200 rounded-2xl p-5 shadow-xs bg-slate-50/50 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-800">{courier.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">ID: {courier.id}</p>
                    </div>
                    <button
                      id={`courier-toggle-${courier.id}`}
                      onClick={() => handleToggleCourier(courier.id)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider transition ${
                        courier.isEnabled 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {courier.isEnabled ? "ACTIVE" : "DISABLED"}
                    </button>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Priority rank</span>
                      <span className="text-slate-700 font-bold">{courier.priority}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Base cost</span>
                      <span className="text-slate-700 font-bold">₹{courier.baseChargeINR}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Cost per additional kg</span>
                      <span className="text-slate-700 font-bold">₹{courier.chargePerKgINR}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Average delivery days</span>
                      <span className="text-slate-700 font-bold">{courier.avgDeliveryDays} Days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-semibold">Zones supported</span>
                      <span className="text-slate-700 font-bold">{courier.routingZones.join(", ")}</span>
                    </div>
                  </div>

                  {/* Plugin Custom config fields */}
                  <div className="bg-white border border-slate-100 p-3 rounded-xl space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">PLUGIN CONFIG SECRETS</p>
                    <p className="text-[10px] text-slate-500 font-mono">Endpoint: {courier.apiEndpoint}</p>
                    {Object.entries(courier.configKeys).map(([k, v]) => (
                      <p key={k} className="text-[10px] text-slate-500 font-mono">
                        {k}: <span className="text-slate-800">{v}</span>
                      </p>
                    ))}
                  </div>

                  {/* Quick Edit cost rates */}
                  <div className="pt-2 border-t border-slate-100 flex gap-2">
                    <button
                      id={`edit-courier-${courier.id}`}
                      onClick={() => {
                        const newBase = prompt("Enter new Base charge in INR:", courier.baseChargeINR.toString());
                        const newKg = prompt("Enter new Cost Per Kg in INR:", courier.chargePerKgINR.toString());
                        const newPri = prompt("Enter new Priority (1-10):", courier.priority.toString());
                        if (newBase && newKg && newPri) {
                          handleUpdateCourierRates(
                            courier.id, 
                            parseFloat(newBase), 
                            parseFloat(newKg), 
                            parseInt(newPri)
                          );
                        }
                      }}
                      className="w-full text-center bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs py-1.5 rounded-xl transition"
                    >
                      Configure pricing & priority settings
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. PICKUP SCHEDULER */}
        {activeSubTab === "pickups" && (
          <div id="pickups-tab-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Form */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-600" />
                Schedule Depot Pickup booking
              </h3>
              <form onSubmit={handleSchedulePickup} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Courier Service</label>
                  <select 
                    value={pickupCourierId} 
                    onChange={(e) => setPickupCourierId(e.target.value)}
                    className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                  >
                    {couriers.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Pickup Location Source</label>
                  <select 
                    value={pickupType} 
                    onChange={(e: any) => setPickupType(e.target.value)}
                    className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                  >
                    <option value="warehouse">Primary Warehouse Hub</option>
                    <option value="store">Physical Retail Store</option>
                    <option value="vendor">Vendor Depot Warehouse</option>
                    <option value="return">Customer Return Pickup</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Scheduled Date</label>
                    <input 
                      type="date" 
                      value={pickupDate} 
                      onChange={(e) => setPickupDate(e.target.value)}
                      required
                      className="mt-1 w-full border border-slate-200 rounded-lg px-2 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Time Slot</label>
                    <select 
                      value={pickupTimeSlot} 
                      onChange={(e) => setPickupTimeSlot(e.target.value)}
                      className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                    >
                      <option value="10:00 AM - 01:00 PM">10:00 AM - 01:00 PM</option>
                      <option value="01:00 PM - 04:00 PM">01:00 PM - 04:00 PM</option>
                      <option value="04:00 PM - 07:00 PM">04:00 PM - 07:00 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Assign Shipment IDs (comma separated)</label>
                  <input 
                    type="text" 
                    placeholder="e.g. shp_apex_101, shp_kolkata_9"
                    value={pickupShipmentIds} 
                    onChange={(e) => setPickupShipmentIds(e.target.value)}
                    className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Leave empty to auto-schedule all pending shipments ready for handover.</p>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs shadow-xs transition"
                >
                  Book Courier Handoff Pickup
                </button>
              </form>
            </div>

            {/* Existing List */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Scheduled Courier Handover Bookings ({pickups.length})
              </h3>

              {pickups.length === 0 ? (
                <div className="text-slate-400 text-xs italic text-center py-24 border border-dashed border-slate-100 rounded-2xl">
                  No active courier pickup handovers scheduled yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {pickups.map((pick) => (
                    <div key={pick.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">{pick.courierName}</span>
                          <span className="text-[10px] text-slate-400">ID: {pick.id}</span>
                        </div>
                        <p className="text-xs text-slate-500 font-semibold mt-1">Type: {pick.pickupType} • Address: {pick.address.city}, {pick.address.pincode}</p>
                        <p className="text-xs text-slate-600 mt-1 font-mono">Scheduled: {pick.scheduledDate} ({pick.timeSlot})</p>
                      </div>
                      <div className="text-right">
                        <span className="bg-indigo-100 text-indigo-700 font-bold px-2.5 py-1 rounded-full text-[10px] tracking-wider uppercase">
                          {pick.status}
                        </span>
                        <div className="text-[10px] text-slate-400 mt-1.5">Packages: {pick.shipmentIds.join(", ") || "Auto-allocated pool"}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6. PROOF OF DELIVERY HANDOVER */}
        {activeSubTab === "pod" && (
          <div id="pod-tab-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Courier Mobile Simulator Frame */}
            <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-3xl p-6 shadow-2xl max-w-sm mx-auto relative lg:col-span-1">
              <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-slate-800 h-5 w-24 rounded-full flex items-center justify-center border border-slate-700">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-600 mr-2" />
                <span className="h-1 w-6 rounded bg-slate-700" />
              </div>

              <div className="mt-8 space-y-4">
                <div className="flex justify-between items-center text-[10px] text-slate-400">
                  <span>9:41 AM</span>
                  <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 rounded-sm">GPS ON</span>
                </div>

                <div className="border-b border-slate-800 pb-3">
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-violet-500" />
                    Lajo Courier Agent App
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Terminal ID: LJO-MUM-99</p>
                </div>

                <form onSubmit={handleCapturePod} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase">Select Target Shipment ID</label>
                    <select
                      value={podShipmentId}
                      onChange={(e) => setPodShipmentId(e.target.value)}
                      className="mt-1 w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-2 py-1.5 focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="">-- Choose Shipment package --</option>
                      {shipments.filter(s => s.status !== "delivered" && s.status !== "cancelled").map(s => (
                        <option key={s.id} value={s.id}>{s.id} ({s.orderNumber})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase">Customer OTP Verification</label>
                    <input 
                      type="text" 
                      placeholder="Enter 6-digit OTP code"
                      value={podOtp} 
                      onChange={(e) => setPodOtp(e.target.value)}
                      className="mt-1 w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500"
                    />
                    <p className="text-[9px] text-slate-500 mt-0.5">Demo Bypass Code: <span className="text-slate-300">123456</span> or <span className="text-slate-300">000000</span></p>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase">Digital Signature Capture</label>
                    <input 
                      type="text" 
                      value={podSignature} 
                      onChange={(e) => setPodSignature(e.target.value)}
                      className="mt-1 w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase">Receiver Name</label>
                      <input 
                        type="text" 
                        value={podReceiver} 
                        onChange={(e) => setPodReceiver(e.target.value)}
                        className="mt-1 w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase">Relation</label>
                      <input 
                        type="text" 
                        value={podRelation} 
                        onChange={(e) => setPodRelation(e.target.value)}
                        className="mt-1 w-full bg-slate-800 border border-slate-700 text-slate-100 rounded-lg px-2 py-1 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase">GPS geo Coordinates (auto stamped)</label>
                    <input 
                      type="text" 
                      value={podGps} 
                      readOnly
                      className="mt-1 w-full bg-slate-800/50 border border-slate-700 text-slate-400 rounded-lg px-3 py-1 text-[10px] font-mono"
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-2 rounded-xl text-xs transition mt-2 shadow-md"
                  >
                    Verify OTP & Complete Delivery Handover
                  </button>
                </form>
              </div>
            </div>

            {/* Guidance Text */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Proof of Delivery (POD) Terminal Guide
              </h3>
              <p className="text-xs text-slate-500">
                Lajo Store OS enforces double-factor delivery validation to prevent last-mile shrinkage and delivery disputes:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded-xl space-y-1">
                  <h4 className="font-bold text-slate-800 flex items-center gap-1">
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                    Double-Factor OTP Gate
                  </h4>
                  <p className="text-slate-500 text-[11px]">
                    Every package requires a unique OTP sent directly to the customer’s WhatsApp/SMS via the Notification Engine. Handover is blocked until verified.
                  </p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl space-y-1">
                  <h4 className="font-bold text-slate-800 flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-violet-600" />
                    GPS Geofencing Stamp
                  </h4>
                  <p className="text-slate-500 text-[11px]">
                    Coordinates are captured from the agent's device upon verification and cross-referenced with the destination address pincode coordinate matrix.
                  </p>
                </div>
              </div>

              {/* View Delivered PODs */}
              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-xs font-bold text-slate-700 uppercase mb-3">Recently Captured POD Audits</h4>
                <div className="bg-slate-50 rounded-xl p-4 font-mono text-[10px] text-slate-600 h-36 overflow-y-auto">
                  {/* Pull recently closed */}
                  {shipments.filter(s => s.status === "delivered").length === 0 ? (
                    <span className="italic text-slate-400">No delivered packages on record. Perform a POD capture inside the simulator!</span>
                  ) : (
                    shipments.filter(s => s.status === "delivered").map(s => (
                      <div key={s.id} className="border-b border-slate-200 pb-2 mb-2 last:border-0 last:pb-0">
                        <p className="text-emerald-700 font-bold">[POD_VERIFIED] Shipment: {s.id} ({s.orderNumber})</p>
                        <p>Delivered: {s.actualDeliveryAt ? new Date(s.actualDeliveryAt).toLocaleString() : "Unknown"} • GPS Match: True</p>
                        <p>Receiver: {s.destinationAddress.fullName} • Signed: Yes</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7. EXCEPTION SUPERVISOR */}
        {activeSubTab === "exceptions" && (
          <div id="exceptions-tab-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Create failure log */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Log Delivery Exception
              </h3>
              <form onSubmit={handleLogException} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Target Shipment ID</label>
                  <select
                    value={excShipmentId}
                    onChange={(e) => setExcShipmentId(e.target.value)}
                    className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                  >
                    <option value="">-- Choose active shipment --</option>
                    {shipments.filter(s => s.status !== "delivered" && s.status !== "cancelled").map(s => (
                      <option key={s.id} value={s.id}>{s.id} ({s.orderNumber})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Exception Code</label>
                  <select 
                    value={excCode} 
                    onChange={(e: any) => setExcCode(e.target.value)}
                    className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                  >
                    <option value="CUSTOMER_UNAVAILABLE">CUSTOMER_UNAVAILABLE</option>
                    <option value="INCORRECT_ADDRESS">INCORRECT_ADDRESS</option>
                    <option value="PACKAGE_DAMAGED">PACKAGE_DAMAGED</option>
                    <option value="FORCE_MAJEURE">FORCE_MAJEURE</option>
                    <option value="LOST_IN_TRANSIT">LOST_IN_TRANSIT</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Failure Description</label>
                  <textarea 
                    value={excDesc} 
                    onChange={(e) => setExcDesc(e.target.value)}
                    required
                    rows={3}
                    className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-hidden focus:ring-1"
                  />
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 rounded-xl text-xs shadow-xs transition"
                >
                  Log Exception & Trigger Escalation Workflow
                </button>
              </form>
            </div>

            {/* List Exceptions */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Exception Log Audit & Supervisor Resolution HQ ({exceptions.length})
              </h3>

              {exceptions.length === 0 ? (
                <div className="text-slate-400 text-xs italic text-center py-24 border border-dashed border-slate-100 rounded-2xl">
                  Prisinte track record: No logistics exceptions active or logged.
                </div>
              ) : (
                <div className="space-y-4">
                  {exceptions.map((exc) => (
                    <div key={exc.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 uppercase tracking-wider text-xs">
                              {exc.exceptionCode}
                            </span>
                            <span className="text-[10px] text-slate-400">Exc ID: {exc.id}</span>
                          </div>
                          <p className="text-[10px] text-indigo-600 font-semibold mt-0.5">Shipment Target: {exc.shipmentId}</p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase ${
                          exc.status === "resolved" ? "bg-emerald-100 text-emerald-800" :
                          exc.status === "escalated" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {exc.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 mt-1">{exc.description}</p>

                      <div className="bg-white border border-slate-100 p-2.5 rounded-lg text-[10px] text-slate-500 space-y-1">
                        <p className="font-bold uppercase text-slate-400 text-[8px]">AUTO-ESCALATION LOG</p>
                        <p>Assigned Level: Level {exc.escalationWorkflow.currentEscalationLevel} ({exc.escalationWorkflow.assignedTo})</p>
                        {exc.escalationWorkflow.logs.map((log, lIdx) => (
                          <p key={lIdx} className="italic">• {log}</p>
                        ))}
                      </div>

                      {exc.status !== "resolved" && (
                        <div className="pt-2 border-t border-slate-100 flex justify-end">
                          <button
                            id={`resolve-btn-${exc.id}`}
                            onClick={() => handleResolveException(exc.id)}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1 rounded-xl text-[10px] font-bold transition"
                          >
                            Apply Supervisor Resolution Overrides
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 8. REVERSE LOGISTICS */}
        {activeSubTab === "reverse" && (
          <div id="reverse-tab-panel" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Create Return Form */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
              <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-indigo-600" />
                Book Return Courier Pickup
              </h3>
              <form onSubmit={handleInitiateReverse} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Original Order ID</label>
                  <input 
                    type="text" 
                    value={revOrderId} 
                    onChange={(e) => setRevOrderId(e.target.value)}
                    required
                    className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:ring-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Return Reason Type</label>
                    <select 
                      value={revType} 
                      onChange={(e: any) => setRevType(e.target.value)}
                      className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                    >
                      <option value="refund_return">Refund return</option>
                      <option value="exchange">Exchange swap</option>
                      <option value="replacement">Replacement product</option>
                      <option value="repair">Product repair</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Return Carrier</label>
                    <select 
                      value={revCourier} 
                      onChange={(e) => setRevCourier(e.target.value)}
                      className="mt-1 w-full border border-slate-200 bg-white rounded-lg px-2 py-1.5 text-xs"
                    >
                      {couriers.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button 
                  type="submit" 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-xl text-xs shadow-xs transition"
                >
                  Generate Reverse Return Tracking
                </button>
              </form>
            </div>

            {/* Return Pickups list */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs lg:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Reverse Pickups & Warehouse Receipt Refurbishments ({reversePickups.length})
              </h3>

              {reversePickups.length === 0 ? (
                <div className="text-slate-400 text-xs italic text-center py-24 border border-dashed border-slate-100 rounded-2xl">
                  No return pickups active in logistics streams.
                </div>
              ) : (
                <div className="space-y-4">
                  {reversePickups.map((rev) => (
                    <div key={rev.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 text-xs">Return: {rev.trackingCode}</span>
                            <span className="text-[10px] text-slate-400">ID: {rev.id}</span>
                          </div>
                          <p className="text-[10px] text-slate-400">Order: {rev.orderId} • Courier: {rev.courierName} • Type: {rev.returnType}</p>
                        </div>
                        <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase">
                          {rev.status}
                        </span>
                      </div>

                      {rev.refurbishmentStatus ? (
                        <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl flex items-center justify-between text-xs text-emerald-800">
                          <span className="font-semibold">Receipt Confirmed</span>
                          <span className="font-mono uppercase font-bold text-[10px]">{rev.refurbishmentStatus}</span>
                        </div>
                      ) : (
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 italic">Waiting for physical receipt at Warehouse Depot...</span>
                          <div className="flex gap-1.5">
                            <button
                              id={`relist-btn-${rev.id}`}
                              onClick={() => handleProcessReturnInspection(rev.id, "inspected_relist")}
                              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-[10px] font-bold transition"
                            >
                              Restock Relist
                            </button>
                            <button
                              id={`refurb-btn-${rev.id}`}
                              onClick={() => handleProcessReturnInspection(rev.id, "refurbished_grade_a")}
                              className="bg-amber-50 hover:bg-amber-100 text-amber-700 px-2 py-1 rounded text-[10px] font-bold transition"
                            >
                              Grade-A Refurbish
                            </button>
                            <button
                              id={`scrap-btn-${rev.id}`}
                              onClick={() => handleProcessReturnInspection(rev.id, "scrapped")}
                              className="bg-rose-50 hover:bg-rose-100 text-rose-700 px-2 py-1 rounded text-[10px] font-bold transition"
                            >
                              Scrap
                            </button>
                          </div>
                        </div>
                      )}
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
