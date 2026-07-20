/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Category, Brand, Attribute, Product, DemoUser, DemoOrder, PluginSeedPackage, AnalyticsReport } from "../types/store";

// ==========================================
// 1. DEMO CATEGORIES & SUBCATEGORIES
// ==========================================
export const DEMO_CATEGORIES: Category[] = [
  // Top Level Categories
  {
    id: "cat_grocery",
    name: "Grocery",
    slug: "grocery",
    description: "Daily essentials, fresh produce, dairy, bakery, and pantry items.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80",
    icon: "ShoppingCart",
    displayOrder: 1,
    status: "active",
    seoTitle: "Online Grocery Shopping | Lajo Store OS",
    seoDescription: "Shop fresh groceries online. Best prices on dairy, bakery, and daily staples.",
    seoKeywords: "grocery, fresh fruits, vegetables, dairy, milk, bread"
  },
  {
    id: "cat_electronics",
    name: "Electronics",
    slug: "electronics",
    description: "Premium smartphones, tablets, smart wearables, and audio accessories.",
    image: "https://images.unsplash.com/photo-1468495244123-6c6c332eeece?auto=format&fit=crop&w=600&q=80",
    icon: "Cpu",
    displayOrder: 2,
    status: "active",
    seoTitle: "Premium Electronics & Smart Gadgets",
    seoDescription: "Explore the latest smartphones, smartwatches, and headphones at Lajo Store.",
    seoKeywords: "smartphones, smart watches, headphones, speakers, apple, samsung"
  },
  {
    id: "cat_fashion",
    name: "Fashion",
    slug: "fashion",
    description: "Trendy men's, women's, and kids' apparel, footwear, and accessories.",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
    icon: "Shirt",
    displayOrder: 3,
    status: "active",
    seoTitle: "Latest Fashion Trends & Apparel",
    seoDescription: "Upgrade your wardrobe with the latest styles in clothing, bags, and shoes.",
    seoKeywords: "fashion, clothing, shoes, apparel, men's clothing, women's dress"
  },
  {
    id: "cat_home_kitchen",
    name: "Home & Kitchen",
    slug: "home-kitchen",
    description: "Modern furniture, elegant decor, kitchen appliances, and dining essentials.",
    image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80",
    icon: "Home",
    displayOrder: 4,
    status: "active",
    seoTitle: "Home Decor & Kitchen Utilities",
    seoDescription: "Beautiful home furnishings, appliances, and space-saving furniture.",
    seoKeywords: "home, kitchen, furniture, decor, appliances"
  },
  {
    id: "cat_pharmacy",
    name: "Pharmacy",
    slug: "pharmacy",
    description: "Future-ready healthcare, wellness products, and over-the-counter medicines.",
    image: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=600&q=80",
    icon: "Activity",
    displayOrder: 5,
    status: "active",
    seoTitle: "Pharmacy and Wellness Essentials",
    seoDescription: "Medicines, wellness supplements, and first aid delivered to your doorstep.",
    seoKeywords: "pharmacy, medicine, health, vitamins, first-aid"
  },
  {
    id: "cat_agriculture",
    name: "Agriculture",
    slug: "agriculture",
    description: "Future-ready farming supplies, high-quality seeds, organic soils, and tools.",
    image: "https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=600&q=80",
    icon: "Sprout",
    displayOrder: 6,
    status: "active",
    seoTitle: "Agriculture Tools & Seeds | Lajo Store OS",
    seoDescription: "Shop high-yield seeds, farming equipment, and bio-fertilizers.",
    seoKeywords: "agriculture, seeds, organic fertilizer, farming tools"
  },

  // Grocery Subcategories
  {
    id: "sub_grocery_fruits_veg",
    parentId: "cat_grocery",
    name: "Fruits & Vegetables",
    slug: "fruits-vegetables",
    description: "Farm-fresh organic fruits and crisp local vegetables.",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80",
    icon: "Apple",
    displayOrder: 1,
    status: "active"
  },
  {
    id: "sub_grocery_dairy",
    parentId: "cat_grocery",
    name: "Dairy",
    slug: "dairy",
    description: "Fresh milk, rich butter, cheese, yogurt, and paneer.",
    image: "https://images.unsplash.com/photo-1528750994873-110bc0e972c6?auto=format&fit=crop&w=600&q=80",
    icon: "Milk",
    displayOrder: 2,
    status: "active"
  },
  {
    id: "sub_grocery_bakery",
    parentId: "cat_grocery",
    name: "Bakery",
    slug: "bakery",
    description: "Artisanal breads, fresh buns, cookies, and gourmet cakes.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
    icon: "Cookie",
    displayOrder: 3,
    status: "active"
  },
  {
    id: "sub_grocery_beverages",
    parentId: "cat_grocery",
    name: "Beverages",
    slug: "beverages",
    description: "Rejuvenating juices, soft drinks, fine teas, and premium coffee.",
    image: "https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=600&q=80",
    icon: "Coffee",
    displayOrder: 4,
    status: "active"
  },
  {
    id: "sub_grocery_snacks",
    parentId: "cat_grocery",
    name: "Snacks",
    slug: "snacks",
    description: "Savory chips, roasted nuts, healthy bars, and standard munchies.",
    image: "https://images.unsplash.com/photo-1599490659213-e2b9527b0876?auto=format&fit=crop&w=600&q=80",
    icon: "Candy",
    displayOrder: 5,
    status: "active"
  },

  // Electronics Subcategories
  {
    id: "sub_elec_phones",
    parentId: "cat_electronics",
    name: "Mobile Phones",
    slug: "mobile-phones",
    description: "Flagship and budget-friendly smartphones from top brands.",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80",
    icon: "Smartphone",
    displayOrder: 1,
    status: "active"
  },
  {
    id: "sub_elec_tablets",
    parentId: "cat_electronics",
    name: "Tablets",
    slug: "tablets",
    description: "Powerhouse tablets for productivity, creativity, and streaming.",
    image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80",
    icon: "Tablet",
    displayOrder: 2,
    status: "active"
  },
  {
    id: "sub_elec_watches",
    parentId: "cat_electronics",
    name: "Smart Watches",
    slug: "smart-watches",
    description: "Stay connected and track your vitals with advanced smartwatches.",
    image: "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=600&q=80",
    icon: "Watch",
    displayOrder: 3,
    status: "active"
  },
  {
    id: "sub_elec_headphones",
    parentId: "cat_electronics",
    name: "Headphones",
    slug: "headphones",
    description: "True wireless earbuds and over-ear active noise cancellation headphones.",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
    icon: "Headphones",
    displayOrder: 4,
    status: "active"
  },

  // Fashion Subcategories
  {
    id: "sub_fashion_mens",
    parentId: "cat_fashion",
    name: "Men's Wear",
    slug: "mens-wear",
    description: "Premium shirts, t-shirts, denim, jackets, and smart formals.",
    image: "https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?auto=format&fit=crop&w=600&q=80",
    icon: "Shirt",
    displayOrder: 1,
    status: "active"
  },
  {
    id: "sub_fashion_womens",
    parentId: "cat_fashion",
    name: "Women's Wear",
    slug: "womens-wear",
    description: "Designer dresses, casual tops, traditional wear, and stylish outerwear.",
    image: "https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=600&q=80",
    icon: "Sparkles",
    displayOrder: 2,
    status: "active"
  },
  {
    id: "sub_fashion_shoes",
    parentId: "cat_fashion",
    name: "Shoes",
    slug: "shoes",
    description: "Athletic sneakers, running shoes, elegant heels, and formal leather shoes.",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
    icon: "Footprints",
    displayOrder: 3,
    status: "active"
  }
];

// ==========================================
// 2. DEMO BRANDS
// ==========================================
export const DEMO_BRANDS: Brand[] = [
  {
    id: "brand_apple",
    name: "Apple",
    logo: "",
    description: "Designed by Apple in California. Innovative smartphones, laptops, and wearables.",
    status: "active",
    productCount: 42
  },
  {
    id: "brand_samsung",
    name: "Samsung",
    logo: "SAMSUNG",
    description: "Inspire the world, create the future. Pioneer in screen tech, mobile hardware, and chips.",
    status: "active",
    productCount: 68
  },
  {
    id: "brand_xiaomi",
    name: "Xiaomi",
    logo: "Xiaomi",
    description: "Smart technology for everyone. High quality products built with cutting-edge tech at fair prices.",
    status: "active",
    productCount: 35
  },
  {
    id: "brand_boat",
    name: "boAt",
    logo: "boAt",
    description: "Plug into Nirvana. High-fidelity audio gadgets, trendy headphones, and smart devices.",
    status: "active",
    productCount: 18
  },
  {
    id: "brand_amul",
    name: "Amul",
    logo: "Amul",
    description: "The Taste of India. Pure and delicious milk, cheese, butter, and chocolates.",
    status: "active",
    productCount: 54
  },
  {
    id: "brand_tata",
    name: "Tata",
    logo: "TATA",
    description: "Leadership with trust. Pure iodized salt, select tea, premium lentils, and basic grains.",
    status: "active",
    productCount: 22
  },
  {
    id: "brand_britannia",
    name: "Britannia",
    logo: "BRITANNIA",
    description: "Eat Healthy, Think Better. Master bakers of biscuits, fresh breads, rusk, and cakes.",
    status: "active",
    productCount: 15
  },
  {
    id: "brand_nike",
    name: "Nike",
    logo: "NIKE",
    description: "Just Do It. Superior performance shoes, athletic clothing, and active accessories.",
    status: "active",
    productCount: 29
  },
  {
    id: "brand_puma",
    name: "Puma",
    logo: "PUMA",
    description: "Forever Faster. Trendy lifestyle sneakers, fitness gear, and modern street style apparel.",
    status: "active",
    productCount: 21
  }
];

// ==========================================
// 3. PRODUCT ATTRIBUTES
// ==========================================
export const DEMO_ATTRIBUTES: Attribute[] = [
  {
    id: "attr_color",
    name: "Color",
    values: ["Red", "Blue", "Black", "White", "Green", "Midnight Grey"],
    status: "active"
  },
  {
    id: "attr_size",
    name: "Size",
    values: ["S", "M", "L", "XL", "XXL"],
    status: "active"
  },
  {
    id: "attr_weight",
    name: "Weight",
    values: ["250g", "500g", "1kg", "5kg", "10kg"],
    status: "active"
  },
  {
    id: "attr_storage",
    name: "Storage",
    values: ["64GB", "128GB", "256GB", "512GB", "1TB"],
    status: "active"
  },
  {
    id: "attr_material",
    name: "Material",
    values: ["Cotton", "Polyester", "Plastic", "Steel", "Wood", "Silicon", "Leather"],
    status: "active"
  }
];

// ==========================================
// 4. DEMO PRODUCTS
// ==========================================
export const DEMO_PRODUCTS: Product[] = [
  // A. SIMPLE PRODUCTS
  {
    id: "prod_apple_fresh",
    name: "Fresh Red Apple (Himachal Premium)",
    description: "Farm-fresh crisp apples handpicked from premium orchards in Himachal Pradesh. High in fiber, vitamin C, and packed with sweetness.",
    type: "simple",
    images: ["https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80"],
    gallery: [
      "https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=600&q=80"
    ],
    categoryId: "cat_grocery",
    subcategoryId: "sub_grocery_fruits_veg",
    sku: "GROC-FRUT-APL-HMC",
    barcode: "8901234005012",
    price: 180,
    salePrice: 159,
    costPrice: 110,
    gst: 5,
    unit: "kg",
    stock: 250,
    thumbnail: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=150&q=80",
    status: "active",
    lowStockAlert: 20,
    reservedStock: 15,
    availableStock: 235
  },
  {
    id: "prod_amul_butter",
    name: "Amul Butter (Salted)",
    description: "The classic salted Amul butter made from pure milk fat. A kitchen staple across Indian homes, perfect for toast, baking, and rich gravies.",
    type: "simple",
    images: ["https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=600&q=80"],
    gallery: [],
    brandId: "brand_amul",
    categoryId: "cat_grocery",
    subcategoryId: "sub_grocery_dairy",
    sku: "GROC-DAIR-BUTR-500",
    barcode: "8901262010125",
    price: 275,
    costPrice: 240,
    gst: 12,
    unit: "500g Pack",
    stock: 120,
    thumbnail: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=150&q=80",
    status: "active",
    lowStockAlert: 15,
    reservedStock: 5,
    availableStock: 115
  },
  {
    id: "prod_boat_rockerz",
    name: "boAt Rockerz 450 Over-Ear Wireless Headphones",
    description: "Experience immersive high-fidelity audio with extra bass, 15 hours playback, comfortable plush earcups, and dual connectivity modes (Bluetooth + AUX).",
    type: "simple",
    images: ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80"],
    gallery: [
      "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=600&q=80"
    ],
    brandId: "brand_boat",
    categoryId: "cat_electronics",
    subcategoryId: "sub_elec_headphones",
    sku: "ELEC-AUD-ROCK-450",
    barcode: "8904130836542",
    price: 1990,
    salePrice: 1299,
    costPrice: 850,
    gst: 18,
    unit: "Piece",
    stock: 85,
    thumbnail: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=150&q=80",
    status: "active",
    lowStockAlert: 10,
    reservedStock: 8,
    availableStock: 77
  },

  // B. VARIABLE PRODUCTS
  {
    id: "prod_lajo_tshirt",
    name: "Lajo Store OS Signature Organic Cotton T-Shirt",
    description: "Crafted from ultra-soft 100% organic long-staple cotton. Breathable, durable, features a classic crew neck, elegant stitching, and comfortable fit.",
    type: "variable",
    images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80"],
    gallery: [
      "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=600&q=80"
    ],
    brandId: "brand_nike",
    categoryId: "cat_fashion",
    subcategoryId: "sub_fashion_mens",
    sku: "FASH-TSHR-OS-VAR",
    barcode: "8905201010203",
    price: 999, // Base price
    salePrice: 799,
    costPrice: 400,
    gst: 5,
    unit: "Piece",
    stock: 450, // Cumulative stock across variations
    thumbnail: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=150&q=80",
    status: "active",
    lowStockAlert: 30,
    reservedStock: 12,
    availableStock: 438,
    attributes: ["attr_color", "attr_size"],
    variations: [
      {
        id: "var_tshirt_blk_m",
        sku: "FASH-TSHR-OS-BLK-M",
        barcode: "8905201010210",
        price: 999,
        salePrice: 799,
        costPrice: 400,
        stock: 120,
        images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80"],
        weight: "180g",
        status: "active",
        attributes: { "Color": "Black", "Size": "M" }
      },
      {
        id: "var_tshirt_blk_l",
        sku: "FASH-TSHR-OS-BLK-L",
        barcode: "8905201010227",
        price: 999,
        salePrice: 799,
        costPrice: 400,
        stock: 150,
        images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80"],
        weight: "190g",
        status: "active",
        attributes: { "Color": "Black", "Size": "L" }
      },
      {
        id: "var_tshirt_blu_m",
        sku: "FASH-TSHR-OS-BLU-M",
        barcode: "8905201010234",
        price: 999,
        salePrice: 799,
        costPrice: 400,
        stock: 80,
        images: ["https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=600&q=80"],
        weight: "180g",
        status: "active",
        attributes: { "Color": "Blue", "Size": "M" }
      },
      {
        id: "var_tshirt_blu_l",
        sku: "FASH-TSHR-OS-BLU-L",
        barcode: "8905201010241",
        price: 1049, // Slightly higher price for blue L
        salePrice: 849,
        costPrice: 420,
        stock: 100,
        images: ["https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=600&q=80"],
        weight: "195g",
        status: "active",
        attributes: { "Color": "Blue", "Size": "L" }
      }
    ]
  },
  {
    id: "prod_galaxy_watch",
    name: "Samsung Galaxy Active Smartwatch",
    description: "Premium fitness tracking smartwatch with vibrant AMOLED display, customizable straps, health monitoring sensors, active GPS, and fast wireless charging.",
    type: "variable",
    images: ["https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=600&q=80"],
    gallery: [
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80"
    ],
    brandId: "brand_samsung",
    categoryId: "cat_electronics",
    subcategoryId: "sub_elec_watches",
    sku: "ELEC-WTCH-GAL-VAR",
    barcode: "8806090123456",
    price: 18999,
    salePrice: 14999,
    costPrice: 9500,
    gst: 18,
    unit: "Piece",
    stock: 50,
    thumbnail: "https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=150&q=80",
    status: "active",
    lowStockAlert: 5,
    reservedStock: 2,
    availableStock: 48,
    attributes: ["attr_color", "attr_material"],
    variations: [
      {
        id: "var_watch_blk_silicon",
        sku: "ELEC-WTCH-GAL-BLK-SIL",
        barcode: "8806090123463",
        price: 18999,
        salePrice: 14999,
        costPrice: 9500,
        stock: 30,
        images: ["https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?auto=format&fit=crop&w=600&q=80"],
        weight: "45g",
        status: "active",
        attributes: { "Color": "Black", "Material": "Silicon" }
      },
      {
        id: "var_watch_wht_leather",
        sku: "ELEC-WTCH-GAL-WHT-LTH",
        barcode: "8806090123470",
        price: 20999, // Premium price for leather strap
        salePrice: 16999,
        costPrice: 10500,
        stock: 20,
        images: ["https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80"],
        weight: "52g",
        status: "active",
        attributes: { "Color": "White", "Material": "Leather" }
      }
    ]
  },

  // C. DIGITAL-READY PRODUCTS (FUTURE/SaaS DEMO)
  {
    id: "prod_theme_license",
    name: "Lajo Store OS - Premium Admin Theme License",
    description: "An elegant, highly customizable, and fluid administrator dashboard template. This digital package unlocks premium analytical panels, specialized charts, and full responsive support.",
    type: "digital",
    images: ["https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80"],
    gallery: [],
    categoryId: "cat_electronics",
    sku: "DSFT-LAJO-THME-LIC",
    barcode: "N/A - DIGITAL",
    price: 4999,
    salePrice: 3999,
    costPrice: 0,
    gst: 18,
    unit: "Downloadable ZIP + License Key",
    stock: 99999, // Unlimited digital product
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=150&q=80",
    status: "active",
    lowStockAlert: 0,
    reservedStock: 0,
    availableStock: 99999
  },

  // D. SERVICE-READY PRODUCTS (FUTURE/CONSULTING DEMO)
  {
    id: "prod_setup_service",
    name: "On-site E-commerce Architecture & SEO Setup Session",
    description: "Professional structural mapping, POS terminal integration, custom branding setup, and catalog design consultation. Conducted by a certified Lajo solutions engineer.",
    type: "service",
    images: ["https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80"],
    gallery: [],
    categoryId: "cat_home_kitchen",
    sku: "SRVC-LAJO-ARCH-SET",
    barcode: "N/A - SERVICE",
    price: 15000,
    costPrice: 5000,
    gst: 18,
    unit: "8-Hour Consulting Block",
    stock: 50, // Availability slots
    thumbnail: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=150&q=80",
    status: "active",
    lowStockAlert: 2,
    reservedStock: 0,
    availableStock: 50
  }
];

// ==========================================
// 5. DEMO USERS
// ==========================================
export const DEMO_USERS: DemoUser[] = [
  {
    id: "user_cust_1",
    name: "Aman Sharma",
    email: "aman.sharma@gmail.com",
    role: "Customer",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    status: "active",
    accountType: "B2C",
    walletBalance: 1500,
    rewardsPoints: 450,
    wishlist: ["Premium Wearable Tracker", "Eco Grocery Staples Pack"],
    personalAddress: "Flat 402, Royal Residency, Sector 45, Gurgaon, Haryana, 122003",
    priceListType: "Retail"
  },
  {
    id: "user_bus_1",
    name: "Global Trade Inc. (Rajiv)",
    email: "rajiv@globaltrade.in",
    role: "Business User",
    avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80",
    status: "active",
    accountType: "B2B",
    companyName: "Global Trade Logistics Pvt Ltd",
    gstin: "07AAAAA1111A1Z1",
    businessAddress: "C-56, Phase-2, Industrial Area, Noida, Uttar Pradesh, 201305",
    branches: [
      { id: "br_noida", name: "Noida HQ / Central Warehouse", address: "C-56, Phase-2, Noida" },
      { id: "br_gurgaon", name: "Gurgaon Distribution Center", address: "Sector 34, Hero Honda Chowk, Gurgaon" },
      { id: "br_mumbai", name: "West Depot - Mumbai", address: "Gala 12, Sanjay Gandhi Ind. Estate, Kandivali East" }
    ],
    businessUsers: [
      { id: "bu_rajiv", name: "Rajiv Sharma", email: "rajiv@globaltrade.in", role: "Owner" },
      { id: "bu_suresh", name: "Suresh Gupta", email: "suresh.g@globaltrade.in", role: "Manager" },
      { id: "bu_vijay", name: "Vijay Kumar", email: "vijay.k@globaltrade.in", role: "Sales Staff" },
      { id: "bu_anil", name: "Anil Goel", email: "anil.goel@globaltrade.in", role: "Purchase Staff" },
      { id: "bu_ramesh", name: "Ramesh Sen", email: "ramesh.sen@globaltrade.in", role: "Accountant" }
    ],
    creditLimit: 150000,
    paymentTerms: "Net 30",
    walletBalance: 42000,
    priceListType: "Wholesale"
  },
  {
    id: "user_vend_1",
    name: "Saras Dairy Distributors",
    email: "saras.dist@sarasdairy.org",
    role: "Vendor",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80",
    status: "active",
    accountType: "B2B",
    companyName: "Saras Dairy Co-operative Federation",
    gstin: "08BBBBB2222B2Z2",
    businessAddress: "Saras Complex, JLN Marg, Jaipur, Rajasthan, 302017",
    branches: [
      { id: "br_jaipur", name: "Jaipur Central Plant", address: "JLN Marg, Jaipur" },
      { id: "br_alwar", name: "Alwar Milk Depot", address: "Industrial Area, Alwar" }
    ],
    businessUsers: [
      { id: "bu_saras_owner", name: "Ram Swaroop", email: "owner@sarasdairy.org", role: "Owner" },
      { id: "bu_saras_mgr", name: "Neha Sharma", email: "neha.s@sarasdairy.org", role: "Manager" }
    ],
    creditLimit: 500000,
    paymentTerms: "Net 15",
    walletBalance: 89000,
    priceListType: "Contract"
  },
  {
    id: "user_partner_1",
    name: "FlyFast Marketing Group",
    email: "leads@flyfastmarketing.com",
    role: "Marketing Partner",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
    status: "active",
    accountType: "B2B",
    companyName: "FlyFast Advertising Agencies Inc",
    gstin: "27CCCCC3333C3Z3",
    businessAddress: "402, Maker Chambers V, Nariman Point, Mumbai, 400021",
    businessUsers: [
      { id: "bu_fly_owner", name: "Vikram Malhotra", email: "leads@flyfastmarketing.com", role: "Owner" }
    ],
    creditLimit: 50000,
    paymentTerms: "Net 45",
    walletBalance: 12000,
    priceListType: "Custom"
  },
  {
    id: "user_delivery_1",
    name: "Ramesh Kumar (Logistics)",
    email: "ramesh.deliv@lajo-logistics.com",
    role: "Delivery Partner",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80",
    status: "active",
    accountType: "B2C",
    walletBalance: 2400,
    personalAddress: "Pocket A, Sector 12, Dwarka, Delhi, 110075",
    priceListType: "Retail"
  },
  {
    id: "user_staff_1",
    name: "Neha Patel (Catalog Admin)",
    email: "neha.patel@lajostore.com",
    role: "Staff User",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    status: "active",
    accountType: "B2C",
    walletBalance: 4500,
    personalAddress: "Pocket D, Shalimar Bagh, Delhi, 110088",
    priceListType: "Retail"
  },
  {
    id: "user_resell_1",
    name: "Priya Verma (Store Agent)",
    email: "priya.verma@resellnetwork.net",
    role: "Reselling Agent",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    status: "active",
    accountType: "B2C",
    walletBalance: 9800,
    rewardsPoints: 1200,
    personalAddress: "Sector 11, Noida, Uttar Pradesh, 201301",
    priceListType: "Retail"
  }
];

// ==========================================
// 6. DEMO ORDERS
// ==========================================
export const DEMO_ORDERS: DemoOrder[] = [
  {
    id: "ORD-2026-9481",
    customerName: "Aman Sharma",
    customerEmail: "aman.sharma@gmail.com",
    total: 1590,
    itemsCount: 3,
    date: "2026-07-14T15:30:00-07:00",
    status: "Delivered",
    paymentStatus: "Paid",
    type: "Sales"
  },
  {
    id: "ORD-2026-9482",
    customerName: "Global Trade Inc.",
    customerEmail: "rajiv@globaltrade.in",
    total: 29998,
    itemsCount: 2,
    date: "2026-07-15T09:15:00-07:00",
    status: "Processing",
    paymentStatus: "Paid",
    type: "Sales"
  },
  {
    id: "ORD-2026-9483",
    customerName: "Priya Verma",
    customerEmail: "priya.verma@resellnetwork.net",
    total: 799,
    itemsCount: 1,
    date: "2026-07-15T11:45:00-07:00",
    status: "Shipped",
    paymentStatus: "Paid",
    type: "Sales"
  },
  {
    id: "PUR-2026-0102",
    customerName: "Saras Dairy Distributors",
    customerEmail: "saras.dist@sarasdairy.org",
    total: 12000,
    itemsCount: 50,
    date: "2026-07-12T10:00:00-07:00",
    status: "Delivered",
    paymentStatus: "Paid",
    type: "Purchase"
  },
  {
    id: "ORD-2026-9484",
    customerName: "Sneha Rao",
    customerEmail: "sneha.rao@gmail.com",
    total: 1299,
    itemsCount: 1,
    date: "2026-07-15T16:20:00-07:00",
    status: "Pending",
    paymentStatus: "Unpaid",
    type: "Sales"
  },
  {
    id: "BIL-2026-3021",
    customerName: "FlyFast Marketing Group",
    customerEmail: "leads@flyfastmarketing.com",
    total: 4500,
    itemsCount: 1,
    date: "2026-07-10T14:00:00-07:00",
    status: "Delivered",
    paymentStatus: "Paid",
    type: "Billing"
  },
  {
    id: "DEL-2026-7740",
    customerName: "Ramesh Kumar Logistics",
    customerEmail: "ramesh.deliv@lajo-logistics.com",
    total: 350,
    itemsCount: 4,
    date: "2026-07-14T18:00:00-07:00",
    status: "Delivered",
    paymentStatus: "Paid",
    type: "Delivery"
  }
];

// ==========================================
// 7. CORE PLUGINS & THEIR REGISTERED SEED PACKAGES
// ==========================================
export const PLUGINS_SEED_REGISTRY: PluginSeedPackage[] = [
  {
    pluginId: "plugin_pos",
    pluginName: "POS Terminal & Billing Plugin",
    description: "Extends Lajo Store with point-of-sale functionality. Registers retail counters, quick billing items, barcode lookup catalogs, and counter-sales history.",
    icon: "Monitor",
    version: "v2.1.4",
    isRegistered: true,
    categoriesCount: 1,
    productsCount: 2,
    ordersCount: 3,
    sampleData: {
      categories: [
        {
          id: "cat_pos_retail",
          name: "POS Counter Items",
          slug: "pos-counter-items",
          description: "Items configured for speedy barcode checkouts at brick-and-mortar stores.",
          image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80",
          icon: "Barcode",
          displayOrder: 10,
          status: "active"
        }
      ],
      products: [
        {
          id: "prod_pos_bag",
          name: "Lajo Eco-Friendly Shopping Bag",
          description: "Sturdy reusable shopping bag for point-of-sale customers.",
          type: "simple",
          images: ["https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80"],
          gallery: [],
          categoryId: "cat_pos_retail",
          sku: "POS-ECO-BAG-01",
          barcode: "8902525121200",
          price: 20,
          costPrice: 5,
          gst: 18,
          unit: "Piece",
          stock: 1500,
          thumbnail: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=150&q=80",
          status: "active",
          lowStockAlert: 200,
          reservedStock: 0,
          availableStock: 1500
        },
        {
          id: "prod_pos_gift_wrap",
          name: "Premium Store Gift Wrapping Service",
          description: "Polished gloss paper wrapping with satin ribbons, configured as a quick POS line item.",
          type: "service",
          images: ["https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80"],
          gallery: [],
          categoryId: "cat_pos_retail",
          sku: "POS-SRVC-GFTP-01",
          barcode: "N/A - POS SERVICE",
          price: 50,
          costPrice: 15,
          gst: 18,
          unit: "Service Unit",
          stock: 9999,
          thumbnail: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=150&q=80",
          status: "active",
          lowStockAlert: 0,
          reservedStock: 0,
          availableStock: 9999
        }
      ],
      orders: [
        {
          id: "POS-2026-0001",
          customerName: "Walk-in Retail Customer",
          customerEmail: "walkin@lajostore.com",
          total: 120,
          itemsCount: 4,
          date: "2026-07-15T10:30:00-07:00",
          status: "Delivered",
          paymentStatus: "Paid",
          type: "Sales"
        },
        {
          id: "POS-2026-0002",
          customerName: "Walk-in Retail Customer",
          customerEmail: "walkin@lajostore.com",
          total: 250,
          itemsCount: 5,
          date: "2026-07-15T12:00:00-07:00",
          status: "Delivered",
          paymentStatus: "Paid",
          type: "Sales"
        }
      ]
    }
  },
  {
    pluginId: "plugin_inventory",
    pluginName: "Advanced Warehouse & Inventory Planner",
    description: "Unlocks multiple warehouse structures and logistics trackers. Injects stock transfer templates, supplier details, warehouse layout definitions, and low-stock logs.",
    icon: "Boxes",
    version: "v3.0.1",
    isRegistered: true,
    categoriesCount: 0,
    productsCount: 0,
    ordersCount: 1,
    sampleData: {
      categories: [],
      products: [],
      orders: [
        {
          id: "STK-TRNF-2026-1",
          customerName: "Central Warehouse -> Mumbai Depot",
          customerEmail: "warehouse@lajostore.com",
          total: 0,
          itemsCount: 120,
          date: "2026-07-11T14:30:00-07:00",
          status: "Delivered",
          paymentStatus: "Paid",
          type: "Purchase"
        }
      ]
    }
  },
  {
    pluginId: "plugin_crm",
    pluginName: "Customer Loyalty & Reward CRM",
    description: "Manages tier structures (Silver, Gold, Platinum), referral campaigns, loyalty point redemption ledgers, and VIP newsletters.",
    icon: "HeartHandshake",
    version: "v1.8.0",
    isRegistered: true,
    categoriesCount: 0,
    productsCount: 0,
    ordersCount: 1,
    sampleData: {
      categories: [],
      products: [],
      orders: [
        {
          id: "VIP-REWR-9920",
          customerName: "Aman Sharma (Silver Reward Redeem)",
          customerEmail: "aman.sharma@gmail.com",
          total: 0,
          itemsCount: 1,
          date: "2026-07-14T19:15:00-07:00",
          status: "Delivered",
          paymentStatus: "Paid",
          type: "Billing"
        }
      ]
    }
  },
  {
    pluginId: "plugin_delivery",
    pluginName: "Hyperlocal Express Delivery Hub",
    description: "Hyperlocal delivery companion app. Seeds dynamic coordinate grids, shipping zone definitions, rider dispatch reports, and active real-time tracking routes.",
    icon: "Truck",
    version: "v1.2.9",
    isRegistered: true,
    categoriesCount: 0,
    productsCount: 0,
    ordersCount: 1,
    sampleData: {
      categories: [],
      products: [],
      orders: [
        {
          id: "DLV-DISP-8840",
          customerName: "Rider Delivery Dispatch Team",
          customerEmail: "dispatch@lajo-logistics.com",
          total: 120,
          itemsCount: 2,
          date: "2026-07-15T08:00:00-07:00",
          status: "Delivered",
          paymentStatus: "Paid",
          type: "Delivery"
        }
      ]
    }
  }
];

// ==========================================
// 8. DEFAULT ANALYTICS REPORTS
// ==========================================
export const DEFAULT_ANALYTICS: AnalyticsReport = {
  salesTotal: 34328,
  purchasesTotal: 12000,
  inventoryValue: 245000,
  activeCustomers: 4,
  salesData: [
    { month: "Jan", amount: 15000, cost: 9000, profit: 6000 },
    { month: "Feb", amount: 18500, cost: 11000, profit: 7500 },
    { month: "Mar", amount: 22000, cost: 13000, profit: 9000 },
    { month: "Apr", amount: 28000, cost: 16500, profit: 11500 },
    { month: "May", amount: 24000, cost: 14000, profit: 10000 },
    { month: "Jun", amount: 31000, cost: 18500, profit: 12500 },
    { month: "Jul", amount: 34328, cost: 20400, profit: 13928 }
  ],
  purchaseData: [
    { month: "Jan", amount: 8000 },
    { month: "Feb", amount: 9500 },
    { month: "Mar", amount: 11000 },
    { month: "Apr", amount: 14000 },
    { month: "May", amount: 10500 },
    { month: "Jun", amount: 15000 },
    { month: "Jul", amount: 12000 }
  ],
  categoryDistribution: [
    { name: "Grocery", value: 35 },
    { name: "Electronics", value: 45 },
    { name: "Fashion", value: 20 }
  ],
  orderStatusDistribution: [
    { name: "Delivered", value: 5 },
    { name: "Processing", value: 2 },
    { name: "Shipped", value: 1 },
    { name: "Pending", value: 1 }
  ]
};
