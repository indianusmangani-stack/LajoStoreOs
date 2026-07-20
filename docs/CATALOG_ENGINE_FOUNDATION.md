# Lajo Store OS — Catalog Engine Foundation
## Enterprise Architecture & Technical Specification (Phase 10)

This architectural specification defines the **Catalog Engine Foundation** for Lajo Store OS. The Catalog Engine is designed to serve as the high-performance, highly scalable **Single Source of Truth** for all product information management. 

To maintain strict architectural boundaries, the Catalog Engine is fully decoupled and isolated from inventory stock, final pricing calculations, checkout carts, order dispatch, deliveries, and billing. It exposes clean contracts, asynchronous domain events, and modular plugin extension points.

---

## 1. Catalog Domain Architecture

The Catalog Engine follows **Domain-Driven Design (DDD)** and **Clean Architecture (Hexagonal)**. By separating core business logic (Domain & Use Cases) from outer details (Databases, HTTP APIs, and search engines), the system remains modular, testable, and microservices-ready.

### 1.1 Core Domain Engine Modules

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             LAJO CATALOG ENGINE CORE                             │
├─────────────────────────┬───────────────────────────┬────────────────────────────┤
│ 📦 Product Engine       │ 🗂️ Category Engine        │ 🏷️ Brand Engine            │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ ⚙️ Attribute Engine      │ 📐 Attribute Set Engine   │ 🧬 Variant Engine          │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🗃️ Collection Engine    │ 🏷️ Tag Engine             │ 🖼️ Media Adapter           │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 🔍 SEO Adapter          │ 👁️ Product Visibility     │ 🚦 Product Approval        │
└─────────────────────────┴───────────────────────────┴────────────────────────────┘
```

1. **Product Engine**: Governs product identity, core configurations, metadata, and handles the distinction between simple and variable types.
2. **Category Engine**: Manages nested infinite parent/child hierarchical taxonomies.
3. **Brand Engine**: Manages manufacturing and brand profiles, logos, SEO, and manufacturer details.
4. **Attribute Engine**: Manages runtime, dynamic attributes (e.g., color, sizing) without database table structural modification.
5. **Attribute Set Engine**: Bundles groups of attributes into reusable sets (e.g., "Electronics Set" includes Storage, RAM, Voltage).
6. **Variant Engine**: Drives matrix permutations of attribute options to auto-generate or manually link variants for variable products.
7. **Collection Engine**: Manages custom product groups. Supports manual assignment as well as rule-based dynamic grouping.
8. **Tag Engine**: Fast flat-index tags for quick catalog categorization.
9. **Media Adapter**: Connects catalog assets to the Core File Engine. Stores only media reference keys or clean CDN URIs.
10. **SEO Adapter**: Unified value object embedding meta-titles, meta-descriptions, canonical links, URL slugs, and structured schema tags.
11. **Product Visibility Engine**: Runs fine-grained catalog visibility states (`Draft`, `Active`, `Hidden`, `Archived`, `Scheduled`).
12. **Product Approval Engine**: Implements transition workflows supporting both "Auto-Publish" (Single Store) and "Review-Verify" (Multi-Seller Marketplace).

---

### 1.2 Separation of Concerns & Boundary Mapping

The Catalog Engine holds **only static descriptive data, base costs, and core structural rules**. It strictly delegates runtime, dynamic, and transactional state evaluation to their respective core engines:

```
┌─────────────────────────┐         (Domain Events)         ┌─────────────────────────┐
│  PRICING ENGINE         │ ◄───────────────────────────────┤  CATALOG ENGINE         │
│  - Calculates final     │                                 │  - Master Product Data  │
│    B2B contract prices  │         (Query SKU Info)        │  - Base Cost & Price    │
│  - Tax rules resolution │ ◄───────────────────────────────┤  - Structured Attributes│
└─────────────────────────┘                                 └────────────┬────────────┘
                                                                         │
┌─────────────────────────┐         (Asynchronous / Outbox)              │ (Query Stock)
│  INVENTORY ENGINE       │ ◄────────────────────────────────────────────┘
│  - Active stock counts  │
│  - Warehouses allocation│
│  - Reservations         │
└─────────────────────────┘
```

* **No Stock Inside Catalog**: The Catalog Engine does not store stock counts. It stores only references (SKU code) which the Inventory Engine uses to expose active stock levels, multi-warehouse reserves, and availability flags.
* **No Dynamic Pricing Inside Catalog**: The Catalog Engine holds only the MSRP/Base Price and Cost Price. Dynamic business customer pricing, multi-tier volume discounts, and seasonal campaign logic reside exclusively in the **Pricing Engine**.
* **Order Separation**: Order line items store point-in-time product names and pricing captured from the checkout state. They reference Catalog Engine product UUIDs purely for structural reporting.

---

## 2. Folder Structure

The following directories implement a Clean Architecture layout to separate business rules from technical protocols.

```
lajo-catalog-engine/
├── src/
│   ├── domain/                         # Pure Business Logic (No frameworks or external dependencies)
│   │   ├── aggregates/                 # Core domain aggregates (e.g., ProductAggregate)
│   │   ├── entities/                   # Domain entities (Product, Category, Brand, Attribute, Variant)
│   │   ├── value-objects/              # Immutable value objects (SEO, MediaItem, Money)
│   │   ├── exceptions/                 # Domain-specific error exception classes
│   │   ├── events/                     # Typed domain events declarations (ProductPublishedEvent, etc.)
│   │   └── repositories/               # Repository interfaces (contracts for data-access layers)
│   │
│   ├── application/                    # Application Use-Cases & Co-ordination
│   │   ├── use-cases/                  # Individual application handlers (CreateProduct, MoveCategory, etc.)
│   │   ├── dtos/                       # Data Transfer Objects (Request/Response contracts)
│   │   ├── services/                   # Application level business services & orchestrations
│   │   ├── validators/                 # Validator interface specifications & loop preventers
│   │   └── event-handlers/             # Responders to both internal and external events
│   │
│   ├── infrastructure/                 # Frameworks, Database, and Driver Adaptations
│   │   ├── persistence/                # Database configurations & ORM/Drizzle Schemas
│   │   │   └── drizzle/
│   │   │       ├── schema.ts           # Core SQL schema setup in TypeScript
│   │   │       └── migrations/         # Database migrations scripts
│   │   ├── repositories/               # Concrete database implementations of domain interfaces
│   │   ├── adapters/                   # Integrations with Media Engine, SEO engines, and Cache clients
│   │   └── search/                     # Elasticsearch/Meilisearch synchronization & queries
│   │
│   └── presentation/                   # External API interfaces
│       ├── controllers/                # Versioned REST Controllers (v1)
│       ├── middlewares/                # Auth guards, permission validators, tenant checks
│       └── serializers/                # JSON output formatters
```

---

## 3. Database Schema

The database design uses strict relational schemas designed for **PostgreSQL** with modern performance optimizations (UUIDv4 keys, high-coverage indexing, soft deletes, JSONB metadata representation, and hierarchical tree path indexes).

```sql
-- -----------------------------------------------------
-- DATABASE SCHEMA: LAJO STORE OS CATALOG ENGINE
-- -----------------------------------------------------

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. BRANDS TABLE
CREATE TABLE brands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    logo_url TEXT,
    banner_url TEXT,
    description TEXT,
    website_url TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, inactive
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    seo_meta_title VARCHAR(255),
    seo_meta_description TEXT,
    seo_url_slug VARCHAR(255) UNIQUE NOT NULL,
    seo_canonical_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1
);
CREATE INDEX idx_brands_slug ON brands(seo_url_slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_brands_status ON brands(status) WHERE deleted_at IS NULL;

-- 2. CATEGORIES TABLE (Hierarchical structure)
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    icon VARCHAR(100),
    image_url TEXT,
    description TEXT,
    display_order INT NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, inactive
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    seo_meta_title VARCHAR(255),
    seo_meta_description TEXT,
    seo_url_slug VARCHAR(255) UNIQUE NOT NULL,
    seo_canonical_url TEXT,
    materialized_path VARCHAR(1000), -- Optimized tree traversal (e.g. "electronics/phones/mobile")
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1
);
CREATE INDEX idx_categories_slug ON categories(seo_url_slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_categories_parent ON categories(parent_id);
CREATE INDEX idx_categories_path ON categories(materialized_path);

-- 3. ATTRIBUTES TABLE (Flexible fields definition)
CREATE TABLE attributes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(100) UNIQUE NOT NULL, -- e.g., 'clothing_size', 'laptop_storage'
    name VARCHAR(255) NOT NULL,
    input_type VARCHAR(50) NOT NULL, -- select, multi_select, text, number, color
    is_required BOOLEAN NOT NULL DEFAULT FALSE,
    is_filterable BOOLEAN NOT NULL DEFAULT TRUE,
    validation_regex TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_attributes_code ON attributes(code);

-- 4. ATTRIBUTE OPTIONS TABLE (Dropdown list values)
CREATE TABLE attribute_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attribute_id UUID NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
    value VARCHAR(255) NOT NULL, -- e.g., 'XL', 'Red', '256GB'
    display_order INT NOT NULL DEFAULT 0,
    hex_code VARCHAR(50), -- Option color hex code
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_attribute_options_parent ON attribute_options(attribute_id);

-- 5. ATTRIBUTE SETS TABLE (Reusable templates)
CREATE TABLE attribute_sets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL, -- e.g., 'Clothing', 'Mobile Devices'
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- 6. ATTRIBUTE SET RELATIONS (Many-To-Many Attributes in Set)
CREATE TABLE attribute_set_relations (
    attribute_set_id UUID NOT NULL REFERENCES attribute_sets(id) ON DELETE CASCADE,
    attribute_id UUID NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (attribute_set_id, attribute_id)
);

-- 7. PRODUCTS TABLE
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku VARCHAR(100) UNIQUE NOT NULL,
    barcode VARCHAR(100) UNIQUE,
    name VARCHAR(255) NOT NULL,
    short_description TEXT,
    description TEXT,
    type VARCHAR(50) NOT NULL DEFAULT 'simple', -- 'simple' or 'variable'
    brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    base_price DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    cost_price DECIMAL(15, 4) NOT NULL DEFAULT 0.0000,
    tax_profile_reference VARCHAR(100) NOT NULL, -- Link to External Tax Engine configurations
    unit VARCHAR(50) NOT NULL DEFAULT 'pcs',
    thumbnail_url TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'draft', -- draft, active, archived
    visibility VARCHAR(50) NOT NULL DEFAULT 'hidden', -- visible, hidden, search_only, catalog_only
    approval_status VARCHAR(50) NOT NULL DEFAULT 'pending_review', -- pending_review, approved, rejected
    rejection_reason TEXT,
    custom_fields JSONB, -- Schemaless flexibility for custom extensions
    seo_meta_title VARCHAR(255),
    seo_meta_description TEXT,
    seo_url_slug VARCHAR(255) UNIQUE NOT NULL,
    seo_canonical_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1
);
CREATE INDEX idx_products_sku ON products(sku) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_brand ON products(brand_id);
CREATE INDEX idx_products_slug ON products(seo_url_slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_visibility_status ON products(visibility, status, approval_status) WHERE deleted_at IS NULL;

-- 8. PRODUCT ATTRIBUTE VALUES (Values for non-variable unique traits)
CREATE TABLE product_attribute_values (
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    attribute_id UUID NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
    attribute_option_id UUID REFERENCES attribute_options(id) ON DELETE SET NULL,
    text_value TEXT, -- fallback for free text attributes
    PRIMARY KEY (product_id, attribute_id)
);

-- 9. PRODUCT ATTRIBUTE SET RELATIONS
CREATE TABLE product_attribute_sets (
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    attribute_set_id UUID NOT NULL REFERENCES attribute_sets(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, attribute_set_id)
);

-- 10. PRODUCT VARIANTS TABLE (For 'variable' products only)
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku VARCHAR(100) UNIQUE NOT NULL,
    barcode VARCHAR(100) UNIQUE,
    base_price DECIMAL(15, 4), -- Optional overrides for base pricing
    cost_price DECIMAL(15, 4),
    weight_kg DECIMAL(10, 4) NOT NULL DEFAULT 0.0000,
    length_cm DECIMAL(10, 2),
    width_cm DECIMAL(10, 2),
    height_cm DECIMAL(10, 2),
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, inactive
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_variants_parent ON product_variants(product_id);
CREATE INDEX idx_variants_sku ON product_variants(sku) WHERE deleted_at IS NULL;

-- 11. VARIANT ATTRIBUTE OPTIONS (Mapping variants back to chosen options)
CREATE TABLE variant_attribute_options (
    variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    attribute_id UUID NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
    attribute_option_id UUID NOT NULL REFERENCES attribute_options(id) ON DELETE RESTRICT,
    PRIMARY KEY (variant_id, attribute_id)
);

-- 12. COLLECTIONS TABLE
CREATE TABLE collections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    image_url TEXT,
    type VARCHAR(50) NOT NULL DEFAULT 'manual', -- manual, dynamic (rule-based)
    rules_definition JSONB, -- Store JSON expressions of filters
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    seo_meta_title VARCHAR(255),
    seo_meta_description TEXT,
    seo_url_slug VARCHAR(255) UNIQUE NOT NULL,
    seo_canonical_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_collections_slug ON collections(seo_url_slug) WHERE deleted_at IS NULL;

-- 13. COLLECTION PRODUCTS TABLE
CREATE TABLE collection_products (
    collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sort_order INT NOT NULL DEFAULT 0,
    PRIMARY KEY (collection_id, product_id)
);

-- 14. TAGS TABLE
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    seo_url_slug VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_tags_slug ON tags(seo_url_slug);

-- 15. PRODUCT TAGS MAP
CREATE TABLE product_tags_map (
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, tag_id)
);

-- 16. PRODUCT MEDIA TABLE
CREATE TABLE product_media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE, -- Optional relation specifically for a variant
    media_ref_id VARCHAR(255) NOT NULL, -- Foreign key reference to Core Storage Systems
    media_url TEXT NOT NULL, -- Cached direct URL access
    type VARCHAR(50) NOT NULL DEFAULT 'image', -- image, video, document, three_sixty
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_product_media_parent ON product_media(product_id);
```

---

## 4. Entity Relationship Diagram (ERD)

The visual relationship structures mapping out SQL keys, dependencies, and multiplicity constraints:

```
                  ┌─────────────────┐
                  │      TAGS       │
                  └────────┬────────┘
                           │ 1
                           │
                           │ *
                ┌──────────┴──────────┐
                │  PRODUCT_TAGS_MAP   │
                └──────────┬──────────┘
                           │ *
                           │
                           │ 1
 ┌────────────────┐ 1      │      1 ┌──────────────────┐
 │   CATEGORIES   ├────────┼───────►│     PRODUCTS     │◄───────────────────┐
 └────────┬───────┘        │        └───────┬──────────┘                    │
          │ 1              │                │ 1                             │ 1
          │                │                │                               │
          │ *              │                │ *                             │
 ┌────────┴───────┐        │       ┌────────┴──────────┐          ┌─────────┴─────────┐
 │   CATEGORIES   │        │       │  PRODUCT_MEDIA    │          │  PRODUCT_ATTR_VAL │
 │ (Nested Child) │        │       └────────┬──────────┘          └─────────┬─────────┘
 └────────────────┘        │                │ *                             │ *
                           │                │                               │
                           │                │ 0..1                          │ 1
 ┌────────────────┐ 1      │                │                      ┌────────┴─────────┐
 │     BRANDS     ├────────┼────────────────┼─────────────────────►│    ATTRIBUTES    │
 └────────────────┘        │                │                      └────────┬─────────┘
                           │                │                               │ 1
                           │                │                               │
                           │ *              │                               │ *
                ┌──────────┴──────────┐     │                      ┌────────┴─────────┐
                │ COLLECTION_PRODUCTS │     │                      │  ATTR_OPTIONS    │
                └──────────┬──────────┘     │                      └────────┬─────────┘
                           │ *              │                               │ 1
                           │                │                               │
                           │ 1              │                               │ *
 ┌────────────────┐        │                │                      ┌────────┴─────────┐
 │  COLLECTIONS   ├────────┘                │                      │  VARIANT_OPTION  │
 └────────────────┘                         │                      └────────┬─────────┘
                                            │ *                             │ *
                                   ┌────────┴──────────┐                    │
                                   │ PRODUCT_VARIANTS  │◄───────────────────┘
                                   └───────────────────┘ 1
```

---

## 5. API Contracts

Versioned, RESTful JSON contracts for key micro-operations. All listings enforce default paginations, limit controls, standard response bodies, and validation formats.

### 5.1 GET `/api/v1/catalog/products` (Paginated, filtered, searchable with faceted counts)

#### Query Parameters:
* `page`: `number` (Default: `1`)
* `limit`: `number` (Default: `20`, Max: `100`)
* `search`: `string` (Fuzzy text search parameter)
* `categoryId`: `string` (Filter by Category UUID)
* `brandId`: `string` (Filter by Brand UUID)
* `status`: `string` (`active` | `draft` | `archived`)
* `attributes`: `string` (Formatted as comma-separated key-value pairs, e.g., `color:Red,size:XL`)
* `sortBy`: `string` (`name` | `created_at` | `base_price`)
* `sortOrder`: `string` (`asc` | `desc`)

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "e98fa6a8-3619-4809-b68e-5999adabff67",
        "sku": "LAJO-PREM-WRB-01",
        "barcode": "8901234567890",
        "name": "Premium Wearable Tracker",
        "shortDescription": "Advanced fitness monitoring smartwatch.",
        "type": "simple",
        "brand": {
          "id": "b328aef8-9f12-4214-996c-b26a111a12e1",
          "name": "FitCore Technologies"
        },
        "category": {
          "id": "c129e9f9-e31a-4c22-b6ab-d2f1a30f4021",
          "name": "Electronics"
        },
        "basePrice": 4999.0000,
        "costPrice": 3200.0000,
        "taxProfileReference": "TAX_GST_18",
        "unit": "pcs",
        "thumbnailUrl": "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=400",
        "status": "active",
        "visibility": "visible",
        "approvalStatus": "approved",
        "seo": {
          "urlSlug": "premium-wearable-tracker",
          "metaTitle": "Premium Wearable Health Tracker Smartwatch",
          "metaDescription": "Track your fitness metrics elegantly with FitCore tracker."
        },
        "createdAt": "2026-07-15T18:30:00.000Z",
        "updatedAt": "2026-07-16T02:00:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 42,
      "totalRecords": 834,
      "limit": 20
    },
    "facets": {
      "categories": [
        { "id": "c129e9f9-e31a-4c22-b6ab-d2f1a30f4021", "name": "Electronics", "count": 215 },
        { "id": "d130f1a2-e42b-5d33-c7bc-e3f2b41f5032", "name": "Wearables", "count": 89 }
      ],
      "brands": [
        { "id": "b328aef8-9f12-4214-996c-b26a111a12e1", "name": "FitCore Technologies", "count": 23 }
      ]
    }
  }
}
```

---

### 5.2 POST `/api/v1/catalog/products` (Create Simple or Variable Product)

#### Request Payload:
```json
{
  "name": "Lajo Pro Running Shoes",
  "shortDescription": "High-elastic responsive running footwear.",
  "description": "Engineered for elite marathons, with impact protection and carbon fiber stability inserts.",
  "type": "variable",
  "brandId": "b11a5111-e121-42ab-88ff-c111a121d222",
  "categoryId": "c22b6222-f232-43bc-99ee-d222b232e333",
  "basePrice": 6999.00,
  "costPrice": 4200.00,
  "taxProfileReference": "TAX_GST_12",
  "unit": "pair",
  "thumbnailUrl": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format",
  "status": "draft",
  "visibility": "visible",
  "seo": {
    "urlSlug": "lajo-pro-running-shoes",
    "metaTitle": "Lajo Pro Performance Running Shoes",
    "metaDescription": "Elite running footwear designed for maximum energy return."
  },
  "attributeSetIds": ["a999bb99-aa99-99aa-aaaa-999999999999"],
  "variants": [
    {
      "sku": "LAJO-RUN-PRO-RED-08",
      "barcode": "8908871234081",
      "basePrice": 6999.00,
      "costPrice": 4200.00,
      "weightKg": 0.3100,
      "attributes": [
        { "code": "color", "value": "Red" },
        { "code": "size", "value": "8" }
      ]
    },
    {
      "sku": "LAJO-RUN-PRO-RED-09",
      "barcode": "8908871234098",
      "basePrice": 6999.00,
      "costPrice": 4200.00,
      "weightKg": 0.3250,
      "attributes": [
        { "code": "color", "value": "Red" },
        { "code": "size", "value": "9" }
      ]
    }
  ]
}
```

#### Success Response (`201 Created`):
```json
{
  "success": true,
  "data": {
    "productId": "8a8f23bf-f311-477d-8951-bdf0cdbcde81",
    "sku": "LAJO-RUN-PRO-V",
    "status": "draft",
    "approvalStatus": "pending_review",
    "variantsCreated": 2
  }
}
```

---

### 5.3 POST `/api/v1/catalog/products/bulk` (High-Performance Bulk operations)

Allows multiple catalog modifications in a single transactions boundary.

#### Request Payload:
```json
{
  "action": "bulk_status_update", // bulk_status_update | bulk_category_move | bulk_delete
  "targetProductIds": [
    "e98fa6a8-3619-4809-b68e-5999adabff67",
    "c89bdf11-21e1-45ab-bc11-e888cdbfee32"
  ],
  "params": {
    "status": "archived"
  }
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "action": "bulk_status_update",
    "affectedRows": 2,
    "unprocessedProductIds": []
  }
}
```

---

## 6. Service Layer Design

The Core Catalog Service contracts implement the application's transactional use-cases. They leverage dependency injection to orchestrate repositories and trigger domain events.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, ProductVariation, Category, Brand, Attribute } from "../../types/store";

export interface CreateProductDTO {
  name: string;
  shortDescription?: string;
  description: string;
  type: "simple" | "variable";
  brandId?: string;
  categoryId: string;
  sku: string;
  barcode?: string;
  basePrice: number;
  costPrice: number;
  taxProfileReference: string;
  unit: string;
  thumbnailUrl?: string;
  gallery?: string[];
  attributeSetIds?: string[];
  variants?: Array<{
    sku: string;
    barcode?: string;
    basePrice?: number;
    costPrice?: number;
    weightKg: number;
    attributes: { code: string; value: string }[];
  }>;
}

export interface UpdateProductDTO extends Partial<CreateProductDTO> {
  id: string;
}

export interface BulkOperationDTO {
  action: "bulk_status_update" | "bulk_category_move" | "bulk_delete";
  targetProductIds: string[];
  params: {
    status?: "draft" | "active" | "archived";
    categoryId?: string;
  };
}

/**
 * Service Layer Interfaces orchestrating Catalog Entities
 */
export interface IProductService {
  getProductById(id: string): Promise<Product | null>;
  getProductBySku(sku: string): Promise<Product | null>;
  listProducts(filters: any, page: number, limit: number): Promise<{ products: Product[]; total: number }>;
  createProduct(dto: CreateProductDTO): Promise<string>;
  updateProduct(dto: UpdateProductDTO): Promise<boolean>;
  deleteProduct(id: string): Promise<boolean>;
  executeBulk(dto: BulkOperationDTO): Promise<{ affectedRows: number }>;
}

export interface ICategoryService {
  getCategoryTree(): Promise<Category[]>;
  createCategory(category: Partial<Category>): Promise<string>;
  moveCategory(categoryId: string, newParentId: string | null): Promise<boolean>;
  deleteCategory(categoryId: string): Promise<boolean>;
}

export interface IAttributeService {
  createAttribute(attribute: Partial<Attribute>): Promise<string>;
  addAttributeOption(attributeId: string, value: string, hexCode?: string): Promise<string>;
  getAttributeSetWithAttributes(setId: string): Promise<any>;
}
```

---

## 7. Repository Interfaces

Following SOLID principles, the data store implementation details are isolated using abstractions. Databases can be migrated from SQL to NoSQL without modifying core business rules.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Category, Brand } from "../entities";

export interface IBaseRepository<T> {
  findById(id: string): Promise<T | null>;
  findAll(spec: any): Promise<T[]>;
  save(entity: T): Promise<void>;
  delete(id: string): Promise<boolean>;
}

export interface IProductRepository extends IBaseRepository<Product> {
  findBySku(sku: string): Promise<Product | null>;
  checkSkuExists(sku: string, excludeId?: string): Promise<boolean>;
  checkBarcodeExists(barcode: string, excludeId?: string): Promise<boolean>;
  saveWithVariants(product: Product, variants: any[]): Promise<void>;
  updateBulkStatus(ids: string[], status: string): Promise<number>;
  updateBulkCategory(ids: string[], categoryId: string): Promise<number>;
}

export interface ICategoryRepository extends IBaseRepository<Category> {
  findChildren(parentId: string): Promise<Category[]>;
  findBySlug(slug: string): Promise<Category | null>;
  hasCircularDependency(id: string, potentialParentId: string): Promise<boolean>;
}

export interface IBrandRepository extends IBaseRepository<Brand> {
  findBySlug(slug: string): Promise<Brand | null>;
}
```

---

## 8. Domain Events

Domain Events signal transactions boundary completions. This enables plugin execution, search indexing updates, and cache invalidation while preventing core modules from coupling.

### 8.1 Domain Event Types

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: Date;
  tenantId?: string;
}

export interface ProductCreatedEvent extends IDomainEvent {
  eventName: "ProductCreated";
  productId: string;
  sku: string;
  type: "simple" | "variable";
  categoryId: string;
}

export interface ProductPublishedEvent extends IDomainEvent {
  eventName: "ProductPublished";
  productId: string;
  sku: string;
  price: number;
}

export interface ProductArchivedEvent extends IDomainEvent {
  eventName: "ProductArchived";
  productId: string;
  sku: string;
}

export interface VariantCreatedEvent extends IDomainEvent {
  eventName: "VariantCreated";
  variantId: string;
  parentProductId: string;
  sku: string;
}

export interface CategoryMovedEvent extends IDomainEvent {
  eventName: "CategoryMoved";
  categoryId: string;
  oldParentId: string | null;
  newParentId: string | null;
}
```

### 8.2 Event Dispatch Pipeline

```typescript
export interface IEventDispatcher {
  dispatch(event: IDomainEvent): Promise<void>;
  subscribe(eventName: string, handler: (event: any) => Promise<void>): void;
}
```

---

## 9. Validation Rules

To preserve master catalog data integrity, the foundation enforces strict validation rules at the domain entry boundary.

### 9.1 SKU Syntax Rules
* **Regex Standard Constraint**: `^[A-Z0-9]{3,10}-[A-Z0-9]{3,10}-[A-Z0-9-]{3,20}$` (e.g., `LAJO-RUN-M9-RED`).
* Must be capitalized, alphanumeric, split by single hyphens, with no trailing special characters.
* Must be verified unique globally across all non-deleted catalog entities.

### 9.2 Nested Parent-Child Hierarchy Circular Loop Prevention
Categories cannot have parent relations that form an infinite reference loop. Circular validation runs prior to moving any category:

```
❌ Circular Loop Formation Detected:
Mobile (Parent) ──► Accessories ──► Screen Protectors ──► [Mobile (Attempted Parent)]
```

#### Verification Algorithm:
Before changing Category `A`'s parent to `B`, recursively check `B`'s ancestors up to the root. If `A` is found among `B`'s ancestors, reject with a validation error: `CircularDependencyException: Moving category would result in an infinite parent loop.`

### 9.3 Variable Variant Conformance
Every variant generated or linked inside a `variable` product must map back to an attribute option defined inside the product's assigned `AttributeSets`. No floating variations are allowed.

---

## 10. Permission Matrix

Strict Role-Based Access Controls (RBAC) govern all catalog interactions to protect production and seller profiles.

| Action / Operation | Catalog Manager | Seller / Vendor | Store Staff | System API Integrator |
| :--- | :---: | :---: | :---: | :---: |
| **View Catalog / Search** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **Create Product Draft** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| **Modify Active Product Specs**| ✅ Yes | ⚠️ Draft Mode Only | ❌ No | ⚠️ Scope Limited |
| **Publish to Public Storefront**|✅ Yes | ❌ No (Requires review)| ❌ No | ❌ No |
| **Create/Move Category Tree**| ✅ Yes | ❌ No | ❌ No | ❌ No |
| **Configure Attributes / Sets**| ✅ Yes | ❌ No | ❌ No | ❌ No |
| **Bulk Catalog Purge / Delete**| ✅ Yes | ❌ No | ❌ No | ❌ No |

---

## 11. Plugin Extension Points

The core platform must remain unmodified as downstream capabilities grow. The Catalog Engine supports plugin registration via dynamic hooks and extensible structures.

### 11.1 Dynamic Product Type Registry
Allows third-party plugins (e.g., a "Ticketing Plugin" or "Gift Card Plugin") to register a custom product classifier without changing core tables:

```typescript
interface IProductTypeRegistry {
  registerType(typeName: string, validator: (data: any) => boolean): void;
}
```

### 11.2 Custom Fields (Schemaless Metadata Hooks)
Leverages PostgreSQL's `JSONB` `custom_fields` column. Plugins register a schema definition (e.g., custom serialization parameters for localized nutrition data), validating and rendering values dynamically in the Catalog.

### 11.3 Status Interceptor Chains (Workflow Interception)
Allows custom modules to insert gates into the publishing lifecycle (e.g., a "Carbon Emission Calculator Plugin" validates compliance before allowing a product's state to transition to `Published`).

---

## 12. Future Scalability Strategy

To scale efficiently to millions of products and thousands of tenants, the architecture incorporates high-concurrency patterns.

```
                  ┌─────────────────────────────────┐
                  │          WRITE COMMANDS         │
                  └────────────────┬────────────────┘
                                   │
                                   ▼
                       ┌───────────────────────┐
                       │   PostgreSQL Master   │  (Catalog Single Source of Truth)
                       └───────────┬───────────┘
                                   │
                       ┌───────────┴───────────┐ (Domain Event Dispatch)
                       │  Transactional Outbox │
                       └───────────┬───────────┘
                                   │
         ┌─────────────────────────┴─────────────────────────┐
         ▼                                                   ▼
┌─────────────────┐                                 ┌─────────────────┐
│   Redis Cache   │                                 │  Elasticsearch  │
│  - Product DTOs │                                 │  - Search &     │
│  - Active Trees │                                 │    Facets       │
└─────────────────┘                                 └─────────────────┘
```

1. **Transactional Outbox Pattern**: Catalog write events are persisted to an `outbox` table in the same transaction as the catalog update. A background worker streams these events to invalidate caches and index search documents, ensuring data consistency with high throughput.
2. **Read-Heavy Query Caching (Cache-Aside Strategy)**:
   * Paginated category trees and individual product details are cached in **Redis**.
   * Cache-invalidation runs on transactional outbox triggers (e.g., a `ProductPublishedEvent` invalidates the associated category cache key).
3. **CQRS Design (Search & Facet Offloading)**:
   * Complex faceted queries and full-text search are completely offloaded to **Elasticsearch** / **Meilisearch**.
   * The SQL database runs write transactions, simple primary key fetches, and relational constraints. It does not run high-volume search aggregations.
4. **Database Horizontal Partitioning (Tenancy Segregation)**:
   * The database tables support declarative partitioning (by client/tenant ID) to keep read indexes localized and performant as tenant counts grow.
