/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Category {
  id: string;
  name: string;
  parentId?: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  displayOrder: number;
  status: "active" | "inactive";
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
}

export interface Brand {
  id: string;
  name: string;
  logo: string;
  description: string;
  status: "active" | "inactive";
  productCount: number;
}

export interface Attribute {
  id: string;
  name: string;
  values: string[];
  status: "active" | "inactive";
}

export interface ProductVariation {
  id: string;
  sku: string;
  barcode: string;
  price: number;
  salePrice?: number;
  costPrice: number;
  stock: number;
  images: string[];
  weight?: string;
  status: "active" | "inactive";
  attributes: { [key: string]: string }; // attributeName -> attributeValue mapping, e.g., { Color: "Black", Size: "M" }
}

export interface Product {
  id: string;
  name: string;
  description: string;
  type: "simple" | "variable" | "digital" | "service";
  images: string[];
  gallery: string[];
  brandId?: string;
  categoryId: string;
  subcategoryId?: string;
  sku: string;
  barcode: string;
  price: number;
  salePrice?: number;
  costPrice: number;
  gst: number;
  hsn?: string;
  unit: string;
  stock: number;
  thumbnail: string;
  status: "active" | "inactive";
  lowStockAlert: number;
  reservedStock: number;
  availableStock: number;
  wholesalePrice?: number;
  customBusinessPricing?: { [userId: string]: number };
  contractPricing?: { [userId: string]: { price: number; validUntil: string } };
  variations?: ProductVariation[];
  attributes?: string[]; // IDs of attributes used in variable products
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: "Customer" | "Business User" | "Vendor" | "Marketing Partner" | "Delivery Partner" | "Staff User" | "Reselling Agent";
  avatar: string;
  status: "active" | "inactive";
  accountType?: "B2C" | "B2B";
  companyName?: string;
  gstin?: string;
  businessAddress?: string;
  branches?: { id: string; name: string; address: string }[];
  businessUsers?: {
    id: string;
    name: string;
    email: string;
    role: "Owner" | "Manager" | "Sales Staff" | "Purchase Staff" | "Accountant";
  }[];
  creditLimit?: number;
  paymentTerms?: string;
  walletBalance?: number;
  rewardsPoints?: number;
  wishlist?: string[];
  personalAddress?: string;
  priceListType?: "Retail" | "Wholesale" | "Custom" | "Contract";
  customPricing?: { [productSku: string]: number };
}

export interface DemoOrder {
  id: string;
  customerName: string;
  customerEmail: string;
  total: number;
  itemsCount: number;
  date: string;
  status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled" | string;
  paymentStatus: "Paid" | "Unpaid" | "Refunded" | string;
  type: "Sales" | "Purchase" | "Billing" | "Delivery" | string;
  orderType?: "B2C" | "B2B" | "POS" | "Marketplace" | "Wholesale" | "Subscription" | "Service";
  poNumber?: string;
  creditTerms?: string;
  partialDispatch?: boolean;
  partialDelivery?: boolean;
  isSplitInvoice?: boolean;
  items?: { name: string; qty: number; price: number }[];
  currentWorkflowStep?: string;
}

export interface PluginSeedPackage {
  pluginId: string;
  pluginName: string;
  description: string;
  icon: string;
  version: string;
  isRegistered: boolean;
  categoriesCount: number;
  productsCount: number;
  ordersCount: number;
  sampleData: {
    categories: Category[];
    products: Product[];
    orders: DemoOrder[];
  };
}

export interface SeedOperationLog {
  id: string;
  timestamp: string;
  operation: string;
  status: "info" | "success" | "warning" | "error";
  message: string;
}

export interface AnalyticsReport {
  salesTotal: number;
  purchasesTotal: number;
  inventoryValue: number;
  activeCustomers: number;
  salesData: { month: string; amount: number; cost: number; profit: number }[];
  purchaseData: { month: string; amount: number }[];
  categoryDistribution: { name: string; value: number }[];
  orderStatusDistribution: { name: string; value: number }[];
}
