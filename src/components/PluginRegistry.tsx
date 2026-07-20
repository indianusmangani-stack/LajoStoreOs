/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Monitor, Boxes, HeartHandshake, Truck, ShieldCheck, ToggleLeft, ToggleRight, Layers, Package, FileText, BadgeAlert } from "lucide-react";
import { PluginSeedPackage } from "../types/store";

interface PluginRegistryProps {
  plugins: PluginSeedPackage[];
  onTogglePlugin: (pluginId: string) => void;
  isSeeded: boolean;
}

export default function PluginRegistry({ plugins, onTogglePlugin, isSeeded }: PluginRegistryProps) {
  // Mapping of plugin icons to Lucide icons
  const getPluginIcon = (iconName: string) => {
    switch (iconName) {
      case "Monitor":
        return <Monitor className="h-6 w-6 text-indigo-600" />;
      case "Boxes":
        return <Boxes className="h-6 w-6 text-indigo-600" />;
      case "HeartHandshake":
        return <HeartHandshake className="h-6 w-6 text-indigo-600" />;
      case "Truck":
        return <Truck className="h-6 w-6 text-indigo-600" />;
      default:
        return <Boxes className="h-6 w-6 text-indigo-600" />;
    }
  };

  return (
    <div id="plugin-registry" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header Info */}
      <div className="border-b border-slate-200 bg-slate-50/50 p-6">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
            <Boxes className="h-5 w-5" />
          </span>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">App Store</h2>
          <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-800 rounded">
            Installed Apps
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
          Lajo Store OS supports modular apps. Individual apps can provide their own <strong>Demo Packs</strong> independently. You can activate or deactivate specific app features without breaking your main product catalog.
        </p>
      </div>

      <div className="p-6 space-y-6">
        {!isSeeded && (
          <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-2.5">
            <BadgeAlert className="h-5 w-5 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-800">
              <strong>Store is empty</strong>: To see how apps load demo data and work together, please first click <strong>&quot;Install Demo Pack&quot;</strong> in the Demo Data manager.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plugins.map((plugin) => (
            <div
               key={plugin.pluginId}
              className={`border rounded-2xl p-5 flex flex-col justify-between transition-all ${
                plugin.isRegistered && isSeeded
                  ? "border-indigo-200 bg-indigo-50/10 shadow-sm"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="space-y-4">
                {/* Plugin Brand Line */}
                <div className="flex justify-between items-start">
                  <div className="flex gap-3.5 items-center">
                    <span className="p-3 bg-white border border-slate-200 rounded-xl shadow-xs shrink-0">
                      {getPluginIcon(plugin.icon)}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{plugin.pluginName}</h4>
                      <div className="flex gap-2 items-center mt-0.5">
                        <span className="font-mono text-[10px] text-slate-400">{plugin.version}</span>
                        <span className="h-1 w-1 bg-slate-350 rounded-full" />
                        <span className="text-[10px] text-indigo-600 font-semibold uppercase">Installed</span>
                      </div>
                    </div>
                  </div>

                  {/* Switch Toggle */}
                  <button
                    id={`toggle-plugin-${plugin.pluginId}`}
                    onClick={() => onTogglePlugin(plugin.pluginId)}
                    disabled={!isSeeded}
                    className={`transition-opacity ${!isSeeded ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                    title={isSeeded ? "Toggle Demo Pack" : "Load main demo data first"}
                  >
                    {plugin.isRegistered && isSeeded ? (
                      <ToggleRight className="h-8 w-8 text-indigo-600" />
                    ) : (
                      <ToggleLeft className="h-8 w-8 text-slate-400" />
                    )}
                  </button>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-500 leading-relaxed">
                  {plugin.description}
                </p>

                {/* Seed Package Contents */}
                <div className="p-3 bg-white/70 border border-slate-200 rounded-xl space-y-2">
                  <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block">Demo Pack Contents</span>
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-1.5 bg-slate-50 rounded-lg">
                      <span className="block text-xs font-bold text-slate-800">{plugin.categoriesCount}</span>
                      <span className="text-[9px] text-slate-400 uppercase font-bold">Categories</span>
                    </div>
                    <div className="p-1.5 bg-slate-50 rounded-lg">
                      <span className="block text-xs font-bold text-slate-800">{plugin.productsCount}</span>
                      <span className="text-[9px] text-slate-400 uppercase font-bold">Products</span>
                    </div>
                    <div className="p-1.5 bg-slate-50 rounded-lg">
                      <span className="block text-xs font-bold text-slate-800">{plugin.ordersCount}</span>
                      <span className="text-[9px] text-slate-400 uppercase font-bold">Orders</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status footer bar */}
              <div className="pt-4 border-t border-slate-100 mt-4 flex justify-between items-center text-[10px]">
                <div className="flex items-center gap-1.5">
                  <div className={`h-1.5 w-1.5 rounded-full ${plugin.isRegistered && isSeeded ? "bg-emerald-500" : "bg-slate-400"}`} />
                  <span className="font-semibold text-slate-500">
                    {plugin.isRegistered && isSeeded ? "Active" : "Inactive"}
                  </span>
                </div>
                <span className="text-slate-400 font-mono">App Code: {plugin.pluginId}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Developer Sandbox Note */}
        <div className="p-4 bg-indigo-50/30 rounded-xl border border-indigo-100 flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
          <div>
            <h5 className="text-xs font-semibold text-indigo-800">Safe Workspace Protection</h5>
            <p className="text-[11px] text-indigo-700/80 leading-relaxed mt-0.5">
              Activating or deactivating demo packs will safely update your temporary workspace. Your main store settings, live payments, and account configurations will remain untouched.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
