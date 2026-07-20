/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Tag,
  FolderOpen,
  Layers,
  ChevronRight,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Package,
  Sparkles,
  DollarSign,
  Boxes,
  Maximize2,
  FileText,
  Badge,
} from "lucide-react";
import { Category, Brand, Attribute, Product, ProductVariation } from "../types/store";
import LucideIcon from "./LucideIcon";

interface CatalogExplorerProps {
  categories: Category[];
  products: Product[];
  brands: Brand[];
  attributes: Attribute[];
  setCategories: (cats: Category[]) => void;
  setProducts: (prods: Product[]) => void;
  setBrands: (brands: Brand[]) => void;
  setAttributes: (attrs: Attribute[]) => void;
  isSeeded: boolean;
}

export default function CatalogExplorer({
  categories,
  products,
  brands,
  attributes,
  setCategories,
  setProducts,
  setBrands,
  setAttributes,
  isSeeded,
}: CatalogExplorerProps) {
  const [activeSubTab, setActiveSubTab] = useState<"products" | "categories" | "brands" | "attributes">("products");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("all");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
  
  // Inspect single product details modal
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);

  // Quick Inline Add/Edit States
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  
  // Simple form state for adding a Product
  const [newProdName, setNewProdName] = useState("");
  const [newProdType, setNewProdType] = useState<"simple" | "variable">("simple");
  const [newProdPrice, setNewProdPrice] = useState(499);
  const [newProdCost, setNewProdCost] = useState(250);
  const [newProdStock, setNewProdStock] = useState(50);
  const [newProdCategory, setNewProdCategory] = useState("cat_grocery");

  // Simple form state for adding a Category
  const [newCatName, setNewCatName] = useState("");
  const [newCatParent, setNewCatParent] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;

    const newProduct: Product = {
      id: `prod_${Date.now()}`,
      name: newProdName,
      description: `A custom added ${newProdType} product for testing and demo catalog simulation.`,
      type: newProdType,
      images: ["https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"],
      gallery: [],
      categoryId: newProdCategory,
      sku: `PROD-CUST-${Math.floor(Math.random() * 9000 + 1000)}`,
      barcode: `${Math.floor(Math.random() * 900000000 + 8900000000000)}`,
      price: Number(newProdPrice),
      costPrice: Number(newProdCost),
      gst: 18,
      unit: "Piece",
      stock: Number(newProdStock),
      thumbnail: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=150&q=80",
      status: "active",
      lowStockAlert: 10,
      reservedStock: 0,
      availableStock: Number(newProdStock),
      ...(newProdType === "variable" && {
        attributes: ["attr_color", "attr_size"],
        variations: [
          {
            id: `var_${Date.now()}_1`,
            sku: `PROD-CUST-VAR-1`,
            barcode: "8905201019912",
            price: Number(newProdPrice),
            costPrice: Number(newProdCost),
            stock: Math.floor(Number(newProdStock) / 2),
            images: [],
            status: "active",
            attributes: { "Color": "Black", "Size": "M" }
          },
          {
            id: `var_${Date.now()}_2`,
            sku: `PROD-CUST-VAR-2`,
            barcode: "8905201019929",
            price: Number(newProdPrice) + 50,
            costPrice: Number(newProdCost) + 20,
            stock: Math.floor(Number(newProdStock) / 2),
            images: [],
            status: "active",
            attributes: { "Color": "Blue", "Size": "L" }
          }
        ]
      })
    };

    setProducts([newProduct, ...products]);
    setShowAddProductModal(false);
    
    // Reset forms
    setNewProdName("");
    setNewProdType("simple");
    setNewProdPrice(499);
    setNewProdCost(250);
    setNewProdStock(50);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCategory: Category = {
      id: `cat_${Date.now()}`,
      name: newCatName,
      parentId: newCatParent || undefined,
      slug: newCatName.toLowerCase().replace(/\s+/g, "-"),
      description: newCatDesc || "Custom configured Lajo OS Category.",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80",
      icon: "Tag",
      displayOrder: categories.length + 1,
      status: "active"
    };

    setCategories([...categories, newCategory]);
    setShowAddCategoryModal(false);
    setNewCatName("");
    setNewCatParent("");
    setNewCatDesc("");
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(products.filter((p) => p.id !== productId));
    if (viewingProduct?.id === productId) {
      setViewingProduct(null);
    }
  };

  const handleDeleteCategory = (categoryId: string) => {
    setCategories(categories.filter((c) => c.id !== categoryId));
  };

  // Filters logic
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedTypeFilter === "all" || p.type === selectedTypeFilter;
    const matchesCategory = selectedCategoryFilter === "all" || p.categoryId === selectedCategoryFilter || p.subcategoryId === selectedCategoryFilter;
    return matchesSearch && matchesType && matchesCategory;
  });

  const topLevelCategories = categories.filter((c) => !c.parentId);

  const getSubcategories = (parentId: string) => {
    return categories.filter((c) => c.parentId === parentId);
  };

  return (
    <div id="catalog-explorer" className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Sub Tabs Header */}
      <div className="border-b border-slate-200 bg-slate-50/50 p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {/* Nav Tabs */}
        <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl self-stretch md:self-auto">
          <button
            id="tab-products"
            onClick={() => { setActiveSubTab("products"); setSearchQuery(""); }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeSubTab === "products" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-950"
            }`}
          >
            <Package className="h-4 w-4" />
            Products ({products.length})
          </button>
          <button
            id="tab-categories"
            onClick={() => { setActiveSubTab("categories"); setSearchQuery(""); }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeSubTab === "categories" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-950"
            }`}
          >
            <FolderOpen className="h-4 w-4" />
            Categories ({categories.length})
          </button>
          <button
            id="tab-brands"
            onClick={() => { setActiveSubTab("brands"); setSearchQuery(""); }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeSubTab === "brands" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-950"
            }`}
          >
            <Tag className="h-4 w-4" />
            Brands ({brands.length})
          </button>
          <button
            id="tab-attributes"
            onClick={() => { setActiveSubTab("attributes"); setSearchQuery(""); }}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeSubTab === "attributes" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-950"
            }`}
          >
            <Layers className="h-4 w-4" />
            Attributes ({attributes.length})
          </button>
        </div>

        {/* Global Catalog Controls */}
        <div className="flex gap-2.5 self-stretch md:self-auto w-full md:w-auto justify-end">
          {activeSubTab === "products" && (
            <button
              id="btn-add-product"
              onClick={() => setShowAddProductModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </button>
          )}
          {activeSubTab === "categories" && (
            <button
              id="btn-add-category"
              onClick={() => setShowAddCategoryModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Category
            </button>
          )}
        </div>
      </div>

      {/* Catalog Search & Filters (Only Products SubTab) */}
      {activeSubTab === "products" && (
        <div className="p-4 bg-slate-50/30 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="catalog-search"
              type="text"
              placeholder="Search catalog products by name or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-slate-800"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              id="filter-type"
              value={selectedTypeFilter}
              onChange={(e) => setSelectedTypeFilter(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            >
              <option value="all">All Types</option>
              <option value="simple">Simple Products</option>
              <option value="variable">Variable Products</option>
              <option value="digital">Digital Products</option>
              <option value="service">Services</option>
            </select>
          </div>
          <div className="sm:col-span-3">
            <select
              id="filter-category"
              value={selectedCategoryFilter}
              onChange={(e) => setSelectedCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.parentId ? "↳ " : ""}{cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="p-6">
        {!isSeeded && products.length === 0 && (
          <div className="text-center py-12 animate-fadeIn">
            <AlertCircle className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-gray-700">Empty Store</h4>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto leading-relaxed">
              Please install the Demo Pack in the Demo Data settings above to view sample categories, products, customized attributes, and orders.
            </p>
          </div>
        )}

        {/* 1. PRODUCTS SUB-TAB */}
        {activeSubTab === "products" && products.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProducts.map((p) => {
              const category = categories.find((c) => c.id === p.categoryId);
              return (
                <div
                  key={p.id}
                  className="group relative bg-white border border-gray-150 hover:border-indigo-200 hover:shadow-md rounded-2xl overflow-hidden transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Top image bar */}
                    <div className="relative h-44 bg-gray-100 overflow-hidden shrink-0">
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                      />
                      <span className={`absolute top-3 left-3 px-2 py-1 text-[10px] font-bold rounded-lg uppercase shadow-sm ${
                        p.type === "variable"
                          ? "bg-purple-600 text-white"
                          : p.type === "digital"
                          ? "bg-cyan-600 text-white"
                          : p.type === "service"
                          ? "bg-amber-600 text-white"
                          : "bg-indigo-600 text-white"
                      }`}>
                        {p.type}
                      </span>
                      {p.stock === 0 ? (
                        <span className="absolute top-3 right-3 px-2 py-1 text-[10px] font-bold bg-rose-600 text-white rounded-lg shadow-sm">
                          OUT OF STOCK
                        </span>
                      ) : p.stock <= p.lowStockAlert ? (
                        <span className="absolute top-3 right-3 px-2 py-1 text-[10px] font-bold bg-amber-500 text-white rounded-lg shadow-sm animate-pulse">
                          LOW STOCK
                        </span>
                      ) : null}
                    </div>

                    {/* Meta info */}
                    <div className="p-4 space-y-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                        {category ? category.name : "Uncategorized"}
                      </span>
                      <h4 className="text-sm font-semibold text-gray-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                        {p.name}
                      </h4>
                      <p className="text-xs text-gray-400 line-clamp-2 h-8 leading-relaxed">
                        {p.description}
                      </p>

                      <div className="font-mono text-[11px] text-gray-400 flex justify-between pt-1">
                        <span>SKU: {p.sku}</span>
                        <span>Unit: {p.unit}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing and bottom bars */}
                  <div className="px-4 pb-4 pt-2 border-t border-gray-50 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-400 block font-medium">Pricing</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-extrabold text-gray-900">
                          ₹{p.salePrice || p.price}
                        </span>
                        {p.salePrice && (
                          <span className="text-xs text-gray-400 line-through">
                            ₹{p.price}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-gray-400 block font-medium">Available</span>
                      <span className="text-xs font-bold text-gray-700">
                        {p.type === "digital" ? "∞ (SaaS)" : `${p.stock} units`}
                      </span>
                    </div>
                  </div>

                  {/* Actions overlay panel */}
                  <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100 flex justify-between items-center shrink-0">
                    <button
                      id={`btn-view-${p.id}`}
                      onClick={() => setViewingProduct(p)}
                      className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-all"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Inspect Variations
                    </button>
                    <button
                      id={`btn-del-${p.id}`}
                      onClick={() => handleDeleteProduct(p.id)}
                      className="text-gray-400 hover:text-rose-600 transition-all"
                      title="Delete Product"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 2. CATEGORIES SUB-TAB */}
        {activeSubTab === "categories" && categories.length > 0 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {topLevelCategories.map((cat) => {
                const subcats = getSubcategories(cat.id);
                return (
                  <div
                    key={cat.id}
                    className="border border-gray-150 hover:border-indigo-100 rounded-2xl p-5 bg-white space-y-4 shadow-sm"
                  >
                    {/* Category info */}
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3 items-center">
                        <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                          <LucideIcon name={cat.icon} className="h-5 w-5" />
                        </span>
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900">{cat.name}</h4>
                          <span className="text-[10px] text-gray-400 font-mono">ID: {cat.id}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-gray-100 text-gray-600">
                          Order: {cat.displayOrder}
                        </span>
                        <button
                          id={`btn-del-cat-${cat.id}`}
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="text-gray-400 hover:text-rose-600 transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-gray-400 leading-relaxed min-h-[32px]">
                      {cat.description}
                    </p>

                    {/* SEO Fields Expand */}
                    <div className="p-2.5 bg-gray-50/50 rounded-xl border border-gray-100 space-y-1">
                      <span className="text-[10px] font-bold text-indigo-600 tracking-wide uppercase block">SEO Payload</span>
                      <div className="text-[10px] text-gray-500 leading-relaxed">
                        <div><strong>Title:</strong> {cat.seoTitle || cat.name}</div>
                        <div className="line-clamp-1"><strong>Desc:</strong> {cat.seoDescription || "Default Category Meta"}</div>
                      </div>
                    </div>

                    {/* Nested Subcategories */}
                    <div className="pt-3 border-t border-gray-100 space-y-2">
                      <span className="text-xs font-bold text-gray-500 block">Subcategories ({subcats.length})</span>
                      {subcats.length === 0 ? (
                        <span className="text-xs text-gray-400 italic">No subcategories linked</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {subcats.map((sub) => (
                            <span
                              key={sub.id}
                              className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium border border-gray-200 inline-flex items-center gap-1"
                            >
                              <LucideIcon name={sub.icon || "FolderOpen"} className="h-3 w-3 text-gray-500" />
                              {sub.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. BRANDS SUB-TAB */}
        {activeSubTab === "brands" && brands.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {brands.map((b) => (
              <div
                key={b.id}
                className="border border-gray-150 rounded-2xl p-5 bg-white flex flex-col justify-between hover:shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-gray-900 flex items-center justify-center text-white font-black rounded-xl text-xs font-mono shadow-inner tracking-tight">
                        {b.logo}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900">{b.name}</h4>
                        <span className="text-[10px] text-gray-400 font-mono">ID: {b.id}</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150 rounded">
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {b.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-gray-100 mt-4 flex justify-between text-xs text-gray-500 font-medium">
                  <span>Registered Catalog items:</span>
                  <span className="font-bold text-gray-800">{b.productCount} SKUs</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 4. ATTRIBUTES SUB-TAB */}
        {activeSubTab === "attributes" && attributes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {attributes.map((a) => (
              <div
                key={a.id}
                className="border border-gray-150 rounded-2xl p-5 bg-white space-y-4 shadow-sm hover:border-indigo-100 transition-all"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                      <Layers className="h-4 w-4" />
                    </span>
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">{a.name}</h4>
                      <span className="text-[10px] text-gray-400 font-mono">Key: {a.id}</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-150 rounded">
                    ACTIVE
                  </span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-gray-500 block">Seeded Value Terms:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {a.values.map((val) => (
                      <span
                        key={val}
                        className="px-2 py-0.5 bg-indigo-50/50 text-indigo-700 border border-indigo-100 rounded text-xs font-medium"
                      >
                        {val}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-[10px] text-gray-400 italic leading-relaxed pt-2 border-t border-gray-50">
                  Used automatically to generate complex Variable Products. Fully configurable by administrator.
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* DETAILED INSPECT MODAL FOR VARIABLE PRODUCTS */}
      {viewingProduct && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-150 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Package className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-gray-900">{viewingProduct.name}</h3>
                  <span className="text-xs text-gray-400 font-mono">SKU: {viewingProduct.sku}</span>
                </div>
              </div>
              <button
                id="btn-close-inspect"
                onClick={() => setViewingProduct(null)}
                className="p-1.5 hover:bg-gray-100 text-gray-400 hover:text-gray-600 rounded-lg transition-all"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Product Info Block */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="sm:col-span-1 h-36 rounded-xl bg-gray-100 overflow-hidden">
                  <img
                    src={viewingProduct.images[0]}
                    alt={viewingProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="sm:col-span-2 space-y-2">
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-600 rounded uppercase">
                    Type: {viewingProduct.type}
                  </span>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {viewingProduct.description}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 pt-1.5 text-xs text-gray-600">
                    <div><strong>Base Price:</strong> ₹{viewingProduct.price}</div>
                    <div><strong>Cost Price:</strong> ₹{viewingProduct.costPrice}</div>
                    <div><strong>Stock Cumulative:</strong> {viewingProduct.stock}</div>
                    <div><strong>GST Rate:</strong> {viewingProduct.gst}%</div>
                  </div>
                </div>
              </div>

              {/* Variations Table (Variable Products only) */}
              {viewingProduct.type === "variable" && viewingProduct.variations && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                      Generated Variant Combinations
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 bg-purple-50 text-purple-700 font-bold border border-purple-150 rounded">
                      Attribute Bound
                    </span>
                  </div>

                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 text-[10px] font-bold text-gray-500 uppercase border-b border-gray-200">
                          <th className="p-3">Variation Name / Attributes</th>
                          <th className="p-3">SKU / Barcode</th>
                          <th className="p-3 text-right">Price</th>
                          <th className="p-3 text-right">Cost Price</th>
                          <th className="p-3 text-right">Stock</th>
                          <th className="p-3 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-xs text-gray-700">
                        {viewingProduct.variations.map((v) => (
                          <tr key={v.id} className="hover:bg-gray-50/50">
                            {/* Variant Attributes mapping */}
                            <td className="p-3">
                              <div className="font-semibold text-gray-900">
                                {Object.entries(v.attributes)
                                  .map(([key, val]) => `${key}: ${val}`)
                                  .join(", ")}
                              </div>
                              <div className="text-[10px] text-gray-400 mt-0.5">Weight: {v.weight || "N/A"}</div>
                            </td>
                            {/* SKU / Barcode */}
                            <td className="p-3 font-mono text-[10px] space-y-0.5 text-gray-500">
                              <div>{v.sku}</div>
                              <div>{v.barcode}</div>
                            </td>
                            {/* Prices */}
                            <td className="p-3 text-right font-semibold text-gray-900">
                              <div>₹{v.salePrice || v.price}</div>
                              {v.salePrice && <div className="text-[10px] text-gray-400 line-through">₹{v.price}</div>}
                            </td>
                            {/* Cost Price */}
                            <td className="p-3 text-right text-gray-500">₹{v.costPrice}</td>
                            {/* Stock */}
                            <td className="p-3 text-right font-bold text-gray-800">{v.stock}</td>
                            {/* Status */}
                            <td className="p-3 text-center">
                              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-600 rounded">
                                ACTIVE
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Digital-Ready Spec Display */}
              {viewingProduct.type === "digital" && (
                <div className="p-4 bg-cyan-50/50 rounded-xl border border-cyan-150 space-y-2">
                  <div className="flex gap-2 items-center text-cyan-800 font-bold text-xs">
                    <Sparkles className="h-4 w-4" />
                    <span>Digital License & Delivery Asset Simulator</span>
                  </div>
                  <p className="text-xs text-cyan-700 leading-relaxed">
                    SaaS licensing is pre-configured. Purchases will automatically trigger license keys emails and provide downloadable ZIP archives inside the Customer Hub without occupying warehouse shelf slots.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-100 flex justify-end bg-gray-50">
              <button
                id="btn-close-inspect-bottom"
                onClick={() => setViewingProduct(null)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {showAddProductModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <form
            id="form-add-product"
            onSubmit={handleAddProduct}
            className="bg-white rounded-2xl border border-gray-150 max-w-md w-full shadow-2xl overflow-hidden"
          >
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-sm font-bold text-gray-900">Add Demo Product</h3>
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="p-1 hover:bg-gray-100 text-gray-400 rounded"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Product Name</label>
                <input
                  id="new-prod-name"
                  type="text"
                  required
                  placeholder="e.g. Organic Chia Seeds"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Product Type</label>
                  <select
                    id="new-prod-type"
                    value={newProdType}
                    onChange={(e) => setNewProdType(e.target.value as "simple" | "variable")}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="simple">Simple</option>
                    <option value="variable">Variable</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Store Category</label>
                  <select
                    id="new-prod-category"
                    value={newProdCategory}
                    onChange={(e) => setNewProdCategory(e.target.value)}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Selling Price (₹)</label>
                  <input
                    id="new-prod-price"
                    type="number"
                    required
                    min={0}
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Cost (₹)</label>
                  <input
                    id="new-prod-cost"
                    type="number"
                    required
                    min={0}
                    value={newProdCost}
                    onChange={(e) => setNewProdCost(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 block mb-1">Stock</label>
                  <input
                    id="new-prod-stock"
                    type="number"
                    required
                    min={0}
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {newProdType === "variable" && (
                <p className="text-[10px] text-purple-600 italic bg-purple-50 p-2.5 rounded border border-purple-150">
                  Adding a variable product will auto-generate variations for Color (Black/Blue) and Size (M/L) as a demonstration!
                </p>
              )}
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="px-3.5 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                id="btn-save-new-product"
                type="submit"
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-all"
              >
                Save to Catalog
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD CATEGORY MODAL */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <form
            id="form-add-category"
            onSubmit={handleAddCategory}
            className="bg-white rounded-2xl border border-gray-150 max-w-sm w-full shadow-2xl overflow-hidden"
          >
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-sm font-bold text-gray-900">Add Demo Category</h3>
              <button
                type="button"
                onClick={() => setShowAddCategoryModal(false)}
                className="p-1 hover:bg-gray-100 text-gray-400 rounded"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Category Name</label>
                <input
                  id="new-cat-name"
                  type="text"
                  required
                  placeholder="e.g. Bakery Goods"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Parent Category (Optional)</label>
                <select
                  id="new-cat-parent"
                  value={newCatParent}
                  onChange={(e) => setNewCatParent(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">None (Top Level)</option>
                  {topLevelCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Description</label>
                <textarea
                  id="new-cat-desc"
                  rows={2}
                  placeholder="Provide brief SEO-friendly category summary..."
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddCategoryModal(false)}
                className="px-3.5 py-1.5 bg-white border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                id="btn-save-new-category"
                type="submit"
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-all"
              >
                Create Category
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
