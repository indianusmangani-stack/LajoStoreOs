/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DbColumnDefinition {
  name: string;
  type: string;
  constraints: string;
  description: string;
}

export interface DbTableDefinition {
  tableName: string;
  module: string;
  purpose: string;
  columns: DbColumnDefinition[];
  indexes: string[];
}

export const DATABASE_NAMING_STANDARDS = `
LAJO STORE OS — ENTERPRISE DATABASE NAMING STANDARDS
=====================================================
1. CASE STYLE:
   - All schema elements (tables, views, columns, indexes, constraints) MUST use lowercase snake_case.
2. PREFIXING STYLE:
   - Module prefix identifiers are mandatory to prevent collisions across plugin namespaces:
     - lajo_identity_    : Identity, authentication, and security modules
     - lajo_org_         : Tenant, branches, and multi-tenant structures
     - lajo_cat_         : Catalog, categories, products, and variants
     - lajo_inv_         : Stock levels, warehouses, and material movements
     - lajo_price_       : Pricing structures, B2B, B2C, and wholesale rules
     - lajo_ord_         : Shopping carts, sales orders, items, and return logs
     - lajo_bill_        : Invoices, payment records, and customer Khata books
     - lajo_reward_      : Reward funds, budgets, transfers, and final settlements
     - lajo_sub_         : Subscription plans, features, and billing cycles
     - lajo_log_         : Delivery zones, assignments, and driver routes
     - lajo_crm_         : Prospecting leads, opportunities, cases, and feedback
     - lajo_comm_        : Communications, templates, and broadcast dispatch queues
     - lajo_acc_         : Light business ledger, profit summaries, and operating margins
     - lajo_rep_         : Aggregated custom dashboards and analytics exports
     - lajo_aud_         : Comprehensive system audit logs
     - lajo_set_         : Global and branch level configurations
     - lajo_plg_         : Core plugins, extension hooks, and webhook registers
3. SINGULAR / PLURAL CONVENTION:
   - Table names MUST use plural form (e.g., lajo_identity_users, lajo_org_branches).
4. ID FIELDS:
   - Primary Keys MUST be declared as UUID.
   - Column name MUST be strictly 'id' for the primary identifier.
   - Foreign key relations MUST use singular table prefix + '_id' suffix (e.g., tenant_id, product_id).
5. DEFAULT MANDATORY AUDIT COLUMNS:
   - id UUID PRIMARY KEY DEFAULT uuid_generate_v4()
   - tenant_id VARCHAR(50) NOT NULL
   - branch_id VARCHAR(50) (where applicable)
   - created_by VARCHAR(100) NOT NULL DEFAULT 'system'
   - updated_by VARCHAR(100) NOT NULL DEFAULT 'system'
   - created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   - updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   - deleted_at TIMESTAMP WITH TIME ZONE (Soft Delete)
   - version INT NOT NULL DEFAULT 1 (Optimistic Concurrency Control)
   - status VARCHAR(50) NOT NULL DEFAULT 'Active'
   - metadata JSONB NOT NULL DEFAULT '{}'::jsonb
`;

export const DATABASE_INDEX_STRATEGY = `
LAJO STORE OS — ADVANCED INDEXING STRATEGY
===========================================
1. MULTI-TENANCY COMPOSITE INDEXES:
   - Since every query is isolated by Tenant ID, most high-frequency reads utilize composite keys:
     - (tenant_id, status) WHERE deleted_at IS NULL
     - (tenant_id, branch_id, status) WHERE deleted_at IS NULL
2. PARTIAL INDEXES FOR SOFT DELETES:
   - Index lookup overhead is minimized by building partial indexes excluding soft-deleted rows:
     - CREATE INDEX idx_users_active ON lajo_identity_users(tenant_id, email) WHERE deleted_at IS NULL;
3. FOREIGN KEY INDEXES:
   - Every foreign key constraint MUST be backed by a corresponding B-Tree index to expedite join queries and cascaded referential checks:
     - CREATE INDEX idx_variants_product ON lajo_cat_product_variants(product_id) WHERE deleted_at IS NULL;
4. FULL TEXT SEARCH INDEXES:
   - Product catalogs and customer searches utilize GIN (Generalized Inverted Index) for fast full-text matching:
     - CREATE INDEX idx_products_search ON lajo_cat_products USING GIN (to_tsvector('english', name || ' ' || description));
5. JSONB INDEXING:
   - Metadata and dynamic attribute values in JSONB are indexed using GIN index paths:
     - CREATE INDEX idx_variants_attrs ON lajo_cat_product_variants USING GIN (metadata);
`;

export const ENTERPRISE_DATABASE_DDL = `-- =============================================================================
-- LAJO COMMERCE OS — ENTERPRISE DATABASE FOUNDATION (POSTGRESQL DDL)
-- Version: v2.0.0 (Production-Ready)
-- Principles: Multi-Tenant Isolated, Highly Optimized, Concurrency Safe
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- 1. IDENTITY MODULE (Users, Roles, Permissions, Sessions, Devices, Auth)
-- =============================================================================

-- Table: Roles
CREATE TABLE lajo_identity_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_roles_tenant_code UNIQUE (tenant_id, code)
);

CREATE INDEX idx_roles_tenant ON lajo_identity_roles (tenant_id) WHERE deleted_at IS NULL;

-- Table: Permissions
CREATE TABLE lajo_identity_permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    module VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL,
    code VARCHAR(150) NOT NULL,
    description TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_permissions_tenant_code UNIQUE (tenant_id, code)
);

CREATE INDEX idx_permissions_tenant ON lajo_identity_permissions (tenant_id) WHERE deleted_at IS NULL;

-- Table: Role Permissions Mapping
CREATE TABLE lajo_identity_role_permissions (
    role_id UUID NOT NULL REFERENCES lajo_identity_roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES lajo_identity_permissions(id) ON DELETE CASCADE,
    tenant_id VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (role_id, permission_id)
);

-- Table: Users
CREATE TABLE lajo_identity_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(15) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    is_super_admin BOOLEAN NOT NULL DEFAULT FALSE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_users_tenant_phone UNIQUE (tenant_id, phone),
    CONSTRAINT uq_users_tenant_email UNIQUE (tenant_id, email)
);

CREATE INDEX idx_users_tenant_phone ON lajo_identity_users (tenant_id, phone) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_tenant_email ON lajo_identity_users (tenant_id, email) WHERE deleted_at IS NULL;

-- Table: User Roles Mapping
CREATE TABLE lajo_identity_user_roles (
    user_id UUID NOT NULL REFERENCES lajo_identity_users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES lajo_identity_roles(id) ON DELETE CASCADE,
    tenant_id VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id)
);

-- Table: Sessions (User authentications track)
CREATE TABLE lajo_identity_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    user_id UUID NOT NULL REFERENCES lajo_identity_users(id) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_sessions_token ON lajo_identity_sessions (token);
CREATE INDEX idx_sessions_user ON lajo_identity_sessions (user_id) WHERE deleted_at IS NULL;

-- Table: Devices
CREATE TABLE lajo_identity_devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    user_id UUID NOT NULL REFERENCES lajo_identity_users(id) ON DELETE CASCADE,
    device_type VARCHAR(50) NOT NULL, -- Mobile, POS Terminal, Web
    push_token TEXT,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_devices_user ON lajo_identity_devices (user_id) WHERE deleted_at IS NULL;

-- =============================================================================
-- 2. ORGANIZATION MODULE (Tenants, Branches, Store Profiles)
-- =============================================================================

-- Table: Tenants (Subscription accounts)
CREATE TABLE lajo_org_tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_code VARCHAR(50) NOT NULL UNIQUE,
    company_name VARCHAR(255) NOT NULL,
    domain VARCHAR(255),
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Kolkata',
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Table: Branches (Physical store locations)
CREATE TABLE lajo_org_branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    branch_code VARCHAR(50) NOT NULL,
    address TEXT NOT NULL,
    contact_phone VARCHAR(15) NOT NULL,
    gstin VARCHAR(15),
    is_warehouse BOOLEAN NOT NULL DEFAULT FALSE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_branches_tenant_code UNIQUE (tenant_id, branch_code)
);

CREATE INDEX idx_branches_tenant ON lajo_org_branches (tenant_id) WHERE deleted_at IS NULL;

-- Table: Stores (Virtual or physical brand representation)
CREATE TABLE lajo_org_stores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id UUID NOT NULL REFERENCES lajo_org_branches(id),
    name VARCHAR(255) NOT NULL,
    store_code VARCHAR(50) NOT NULL,
    store_type VARCHAR(50) NOT NULL DEFAULT 'B2C', -- B2B, B2C, POS
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_stores_tenant_code UNIQUE (tenant_id, store_code)
);

CREATE INDEX idx_stores_branch ON lajo_org_stores (branch_id) WHERE deleted_at IS NULL;

-- =============================================================================
-- 3. CATALOG MODULE (Categories, Brands, Products, Variants, Units, Tax)
-- =============================================================================

-- Table: Categories
CREATE TABLE lajo_cat_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) NOT NULL,
    parent_id UUID REFERENCES lajo_cat_categories(id),
    image_url VARCHAR(500),
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_categories_tenant_slug UNIQUE (tenant_id, slug)
);

CREATE INDEX idx_categories_tenant_parent ON lajo_cat_categories (tenant_id, parent_id) WHERE deleted_at IS NULL;

-- Table: Brands
CREATE TABLE lajo_cat_brands (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    slug VARCHAR(150) NOT NULL,
    logo_url VARCHAR(500),
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_brands_tenant_slug UNIQUE (tenant_id, slug)
);

CREATE INDEX idx_brands_tenant ON lajo_cat_brands (tenant_id) WHERE deleted_at IS NULL;

-- Table: Tax Classes
CREATE TABLE lajo_cat_tax_classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    rate DECIMAL(5,2) NOT NULL DEFAULT 0.00, -- e.g. 18.00 for GST 18%
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Table: Units (UOM - Unit of Measurement)
CREATE TABLE lajo_cat_units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    code VARCHAR(20) NOT NULL, -- kg, pcs, box, ltr
    name VARCHAR(100) NOT NULL,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Table: Products
CREATE TABLE lajo_cat_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    category_id UUID NOT NULL REFERENCES lajo_cat_categories(id),
    brand_id UUID REFERENCES lajo_cat_brands(id),
    tax_class_id UUID REFERENCES lajo_cat_tax_classes(id),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    sku_prefix VARCHAR(50),
    description TEXT,
    hsn_code VARCHAR(30),
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_products_tenant_slug UNIQUE (tenant_id, slug)
);

CREATE INDEX idx_products_cat ON lajo_cat_products (category_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_tenant_name ON lajo_cat_products (tenant_id, name) WHERE deleted_at IS NULL;

-- Table: Product Variants
CREATE TABLE lajo_cat_product_variants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    product_id UUID NOT NULL REFERENCES lajo_cat_products(id) ON DELETE CASCADE,
    sku VARCHAR(100) NOT NULL,
    barcode VARCHAR(100),
    unit_id UUID NOT NULL REFERENCES lajo_cat_units(id),
    weight DECIMAL(10,3),
    image_urls JSONB DEFAULT '[]'::jsonb,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb, -- dynamic attributes: {color: 'Red', size: '5kg'}
    CONSTRAINT uq_variants_tenant_sku UNIQUE (tenant_id, sku)
);

CREATE INDEX idx_variants_product ON lajo_cat_product_variants (product_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_variants_barcode ON lajo_cat_product_variants (tenant_id, barcode) WHERE deleted_at IS NULL;

-- =============================================================================
-- 4. INVENTORY MODULE (Warehouses, Stock levels, Stock Ledger, Material movements)
-- =============================================================================

-- Table: Warehouses
CREATE TABLE lajo_inv_warehouses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id UUID NOT NULL REFERENCES lajo_org_branches(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    location_address TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_warehouses_tenant_code UNIQUE (tenant_id, code)
);

CREATE INDEX idx_warehouses_branch ON lajo_inv_warehouses (branch_id) WHERE deleted_at IS NULL;

-- Table: Stock levels (Authoritative live count per variant per warehouse)
CREATE TABLE lajo_inv_stock (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    warehouse_id UUID NOT NULL REFERENCES lajo_inv_warehouses(id),
    variant_id UUID NOT NULL REFERENCES lajo_cat_product_variants(id),
    quantity_on_hand DECIMAL(15,3) NOT NULL DEFAULT 0.000,
    quantity_allocated DECIMAL(15,3) NOT NULL DEFAULT 0.000, -- committed to unfulfilled orders
    quantity_reserved DECIMAL(15,3) NOT NULL DEFAULT 0.000,  -- shopping cart locks
    reorder_level DECIMAL(15,3) NOT NULL DEFAULT 5.000,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_stock_warehouse_variant UNIQUE (warehouse_id, variant_id)
);

CREATE INDEX idx_stock_variant ON lajo_inv_stock (variant_id) WHERE deleted_at IS NULL;

-- Table: Stock Ledger (Double entry stock balance audit logs)
CREATE TABLE lajo_inv_stock_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    warehouse_id UUID NOT NULL REFERENCES lajo_inv_warehouses(id),
    variant_id UUID NOT NULL REFERENCES lajo_cat_product_variants(id),
    change_quantity DECIMAL(15,3) NOT NULL, -- negative for sales/returns-out, positive for buy/returns-in
    resulting_quantity DECIMAL(15,3) NOT NULL,
    transaction_type VARCHAR(100) NOT NULL, -- SALE, PURCHASE_RECEIPT, ADJUSTMENT, RMA_RETURN, RECONCILIATION
    reference_id VARCHAR(100), -- order_id, purchase_id
    notes TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stock_ledger_variant ON lajo_inv_stock_ledger (tenant_id, variant_id, created_at DESC);

-- =============================================================================
-- 5. PRICING MODULE (B2B, B2C, Wholesale, Dynamic Rules)
-- =============================================================================

-- Table: Pricing Rules (Configuration-driven matrix)
CREATE TABLE lajo_price_pricing_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    variant_id UUID NOT NULL REFERENCES lajo_cat_product_variants(id),
    channel VARCHAR(50) NOT NULL, -- 'B2C_RETAIL', 'B2B_WHOLESALE', 'POS_COUNTER', 'AGENT_APP'
    min_quantity DECIMAL(12,3) NOT NULL DEFAULT 1.000,
    base_price DECIMAL(15,4) NOT NULL DEFAULT 0.0000, -- MRP or catalog price
    selling_price DECIMAL(15,4) NOT NULL DEFAULT 0.0000, -- final selling price before taxes
    valid_from TIMESTAMP WITH TIME ZONE,
    valid_to TIMESTAMP WITH TIME ZONE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb -- pricing policy info
);

CREATE INDEX idx_pricing_lookup ON lajo_price_pricing_rules (tenant_id, variant_id, channel) WHERE deleted_at IS NULL;

-- =============================================================================
-- 6. ORDER ENGINE MODULE (Carts, Orders, Order Items, Timelines, RMA)
-- =============================================================================

-- Table: Orders (Authority sales record)
CREATE TABLE lajo_ord_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id UUID NOT NULL REFERENCES lajo_org_branches(id),
    customer_id VARCHAR(100) NOT NULL, -- References lajo_identity_users(id) or guest
    order_number VARCHAR(100) NOT NULL,
    order_type VARCHAR(50) NOT NULL DEFAULT 'B2C', -- B2B, B2C, POS
    subtotal DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    tax_total DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    discount_total DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    shipping_total DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    grand_total DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Unpaid', -- Unpaid, Partially_Paid, Paid, Refunded
    fulfillment_status VARCHAR(50) NOT NULL DEFAULT 'Pending', -- Pending, Packed, Shipped, Delivered, Returned
    shipping_address JSONB,
    billing_address JSONB,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active', -- Open, Completed, Cancelled
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_orders_tenant_number UNIQUE (tenant_id, order_number)
);

CREATE INDEX idx_orders_customer ON lajo_ord_orders (tenant_id, customer_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_orders_status ON lajo_ord_orders (tenant_id, fulfillment_status, payment_status) WHERE deleted_at IS NULL;

-- Table: Order Items
CREATE TABLE lajo_ord_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    order_id UUID NOT NULL REFERENCES lajo_ord_orders(id) ON DELETE CASCADE,
    variant_id UUID NOT NULL REFERENCES lajo_cat_product_variants(id),
    sku VARCHAR(100) NOT NULL,
    quantity DECIMAL(12,3) NOT NULL,
    unit_price DECIMAL(15,2) NOT NULL,
    tax_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    subtotal DECIMAL(15,2) NOT NULL,
    grand_total DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ord_items_order ON lajo_ord_items (order_id);

-- Table: Order Timeline (Events tracking history)
CREATE TABLE lajo_ord_timeline (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    order_id UUID NOT NULL REFERENCES lajo_ord_orders(id) ON DELETE CASCADE,
    stage VARCHAR(100) NOT NULL, -- PLACED, PAID, PACKED, DISPATCHED, COMPLETED, RMA_CLAIMED
    message TEXT NOT NULL,
    agent_name VARCHAR(150),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ord_timeline_order ON lajo_ord_timeline (order_id, created_at);

-- Table: RMA Returns
CREATE TABLE lajo_ord_returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    order_id UUID NOT NULL REFERENCES lajo_ord_orders(id),
    return_number VARCHAR(100) NOT NULL,
    reason TEXT NOT NULL,
    estimated_refund_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending', -- Pending, Inspected, Approved, Rejected
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- =============================================================================
-- 7. BILLING & FINANCIALS (Invoices, Credits, Khata ledger, Payments)
-- =============================================================================

-- Table: Invoices
CREATE TABLE lajo_bill_invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    order_id UUID NOT NULL REFERENCES lajo_ord_orders(id),
    invoice_number VARCHAR(100) NOT NULL,
    due_date DATE NOT NULL,
    tax_summary JSONB, -- list of taxes paid: {CGST: 120.00, SGST: 120.00}
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Draft', -- Draft, Issued, Paid, Overdue, Cancelled
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_invoices_tenant_num UNIQUE (tenant_id, invoice_number)
);

CREATE INDEX idx_invoices_order ON lajo_bill_invoices (order_id);

-- Table: Credit Sales (Khata Register for B2B/Wholesale accounts)
CREATE TABLE lajo_bill_credit_sales_khata (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    customer_id VARCHAR(100) NOT NULL, -- references identity user (B2B buyer)
    credit_limit DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    outstanding_balance DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active', -- Active, Blocked, Exceeded
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_khata_customer ON lajo_bill_credit_sales_khata (tenant_id, customer_id);

-- =============================================================================
-- 8. REWARD FUND ENGINE MODULE (Budgets, Wallets, Ledgers, Transfers, Settlements)
-- =============================================================================
-- REWARD FUND CONSTRAINTS RULES:
-- 1) Reward Fund is strictly internal marketing promotional budget.
-- 2) Allocating/transferring reward credits is NOT an operational expense.
-- 3) Operational and Marketing Expenses are recorded ONLY on final admin approved settlements.

-- Table: Reward Budgets (Allocated by Admin to store branches for campaigns)
CREATE TABLE lajo_reward_budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id UUID NOT NULL REFERENCES lajo_org_branches(id),
    allocated_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    distributed_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00, -- transferred to customer wallets
    settled_amount_expense DECIMAL(15,2) NOT NULL DEFAULT 0.00, -- actual recorded marketing expense
    campaign_name VARCHAR(255) NOT NULL,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_reward_budgets_branch ON lajo_reward_budgets (branch_id) WHERE deleted_at IS NULL;

-- Table: Reward Wallets (Loyalty credit limits held by customers)
CREATE TABLE lajo_reward_wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    customer_id VARCHAR(100) NOT NULL UNIQUE,
    current_balance DECIMAL(15,2) NOT NULL DEFAULT 0.00, -- non-cash digital reward fund
    accumulated_lifetime DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_reward_wallets_customer ON lajo_reward_wallets (tenant_id, customer_id);

-- Table: Reward Ledger (History of reward credit mutations)
CREATE TABLE lajo_reward_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    wallet_id UUID NOT NULL REFERENCES lajo_reward_wallets(id),
    budget_id UUID REFERENCES lajo_reward_budgets(id), -- backing promotional pool
    amount DECIMAL(15,2) NOT NULL, -- positive for credits (referral, review reward), negative for discount utilization
    resulting_balance DECIMAL(15,2) NOT NULL,
    transaction_type VARCHAR(100) NOT NULL, -- REFERRAL_ALLOCATION, BIRTHDAY_RECONCILIATION, REVENUE_CASHBACK, ORDER_REDEMPTION, SYSTEM_REVERSAL
    reference_order_id UUID, -- order identifier if used as discount
    notes TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reward_ledger_wallet ON lajo_reward_ledger (wallet_id, created_at DESC);

-- Table: Reward Settlements (Admin audits and commits marketing expenses)
CREATE TABLE lajo_reward_settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    budget_id UUID NOT NULL REFERENCES lajo_reward_budgets(id),
    settlement_reference VARCHAR(150) NOT NULL,
    settled_amount DECIMAL(15,2) NOT NULL, -- This is the actual marketing expense amount cleared
    auditor_id VARCHAR(100) NOT NULL,
    audit_notes TEXT NOT NULL,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Completed', -- Completed, Processing, Rejected
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- =============================================================================
-- 9. SUBSCRIPTION ENGINE MODULE (Plans, Dynamic Mappings, Billing)
-- =============================================================================

-- Table: Subscription Plans
CREATE TABLE lajo_sub_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    plan_code VARCHAR(50) NOT NULL,
    pricing DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    billing_period_days INT NOT NULL DEFAULT 30, -- 30 days monthly, 365 yearly
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_sub_plans_tenant_code UNIQUE (tenant_id, plan_code)
);

-- Table: Subscription Customer Enrollments
CREATE TABLE lajo_sub_enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    customer_id VARCHAR(100) NOT NULL,
    plan_id UUID NOT NULL REFERENCES lajo_sub_plans(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    auto_renew BOOLEAN NOT NULL DEFAULT TRUE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active', -- Active, Expired, Suspended
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_sub_enroll_customer ON lajo_sub_enrollments (tenant_id, customer_id);

-- =============================================================================
-- 10. LOGISTICS & FULFILLMENT (Delivery Zones, Driver assignment, COD Settlements)
-- =============================================================================

-- Table: Delivery Zones
CREATE TABLE lajo_log_delivery_zones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(50) NOT NULL,
    pincodes JSONB NOT NULL DEFAULT '[]'::jsonb, -- list of covered postal codes
    base_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_zones_tenant_code UNIQUE (tenant_id, code)
);

-- Table: Drivers
CREATE TABLE lajo_log_drivers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id UUID NOT NULL REFERENCES lajo_org_branches(id),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    vehicle_number VARCHAR(50),
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Idle', -- Idle, Delivering, Off_Duty
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_drivers_branch ON lajo_log_drivers (branch_id) WHERE deleted_at IS NULL;

-- Table: Delivery Assignments
CREATE TABLE lajo_log_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    order_id UUID NOT NULL REFERENCES lajo_ord_orders(id),
    driver_id UUID REFERENCES lajo_log_drivers(id),
    zone_id UUID REFERENCES lajo_log_delivery_zones(id),
    cod_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00, -- collect on delivery constraint
    cod_collected DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    dispatched_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending_Assignment', -- Pending_Assignment, Dispatched, Delivered, Failed, Returned
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_delivery_order ON lajo_log_assignments (order_id);
CREATE INDEX idx_delivery_driver ON lajo_log_assignments (driver_id) WHERE deleted_at IS NULL;

-- Table: COD Settlements (Reconciling collected money from delivery fleet)
CREATE TABLE lajo_log_cod_settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    driver_id UUID NOT NULL REFERENCES lajo_log_drivers(id),
    total_cod_collected DECIMAL(15,2) NOT NULL,
    settled_at TIMESTAMP WITH TIME ZONE,
    cashier_agent_id VARCHAR(100) NOT NULL,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Settled', -- Settled, Disputed, Pending
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- =============================================================================
-- 11. CRM & ENGAGEMENT MODULE (Leads, Opportunities, Support, Feedback)
-- =============================================================================

-- Table: CRM Leads
CREATE TABLE lajo_crm_leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id UUID REFERENCES lajo_org_branches(id),
    name VARCHAR(255) NOT NULL,
    business_name VARCHAR(255),
    mobile VARCHAR(15) NOT NULL,
    email VARCHAR(255),
    source VARCHAR(50) NOT NULL DEFAULT 'Website',
    status VARCHAR(50) NOT NULL DEFAULT 'New', -- New, Contacted, Proposal, Won, Lost
    priority VARCHAR(50) NOT NULL DEFAULT 'Medium',
    assigned_to_user_id VARCHAR(100),
    notes TEXT,
    follow_up_scheduled_at TIMESTAMP WITH TIME ZONE,
    converted_customer_id VARCHAR(100),
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_leads_tenant ON lajo_crm_leads (tenant_id) WHERE deleted_at IS NULL;

-- Table: CRM Opportunities
CREATE TABLE lajo_crm_opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    lead_id UUID NOT NULL REFERENCES lajo_crm_leads(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    deal_size DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'Discovery', -- Discovery, Proposal, Negotiation, Won, Lost
    closing_date DATE,
    description TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Table: Support Tickets
CREATE TABLE lajo_crm_support_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    customer_id VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL, -- Billing, Inventory, Technical, RMA
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(50) NOT NULL DEFAULT 'Medium',
    status VARCHAR(50) NOT NULL DEFAULT 'Open', -- Open, In_Progress, Resolved, Closed
    assigned_agent VARCHAR(100),
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_tickets_customer ON lajo_crm_support_tickets (tenant_id, customer_id) WHERE deleted_at IS NULL;

-- Table: Feedbacks
CREATE TABLE lajo_crm_feedbacks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    customer_id VARCHAR(100) NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    feedback_text TEXT NOT NULL,
    nps_score INT NOT NULL CHECK (nps_score >= 0 AND nps_score <= 10),
    category VARCHAR(50) NOT NULL DEFAULT 'General',
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    reviewer_name VARCHAR(255),
    reviewer_notes TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- 12. COMMUNICATION & TEMPLATE ENGINE (Broadcasting queues, templates)
-- =============================================================================

-- Table: Templates
CREATE TABLE lajo_comm_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    template_code VARCHAR(100) NOT NULL,
    channel VARCHAR(50) NOT NULL, -- SMS, WHATSAPP, EMAIL, PUSH
    subject VARCHAR(255),
    body_content TEXT NOT NULL,
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_templates_tenant_code UNIQUE (tenant_id, template_code)
);

-- Table: Broadcast Queue (Outbox for delayed bulk messaging dispatches)
CREATE TABLE lajo_comm_broadcast_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    template_id UUID REFERENCES lajo_comm_templates(id),
    recipient VARCHAR(100) NOT NULL, -- phone number or email
    rendered_subject VARCHAR(255),
    rendered_body TEXT NOT NULL,
    channel VARCHAR(50) NOT NULL, -- SMS, WHATSAPP, EMAIL, PUSH
    scheduled_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    sent_at TIMESTAMP WITH TIME ZONE,
    retry_count INT NOT NULL DEFAULT 0,
    error_log TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending' -- Pending, Sent, Failed
);

CREATE INDEX idx_broadcast_pending ON lajo_comm_broadcast_queue (status, scheduled_at) WHERE status = 'Pending';

-- =============================================================================
-- 13. LIGHT BUSINESS ACCOUNTING (Income, Operating Expenses, Profit margin logs)
-- =============================================================================
-- Operational expense records are clearly decoupled from promotional reward transactions.
-- Realized marketing costs only register upon cash settlement of reward budgets.

-- Table: Income Summaries (Automated daily totals realized from billing invoicing)
CREATE TABLE lajo_acc_income_summaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id UUID NOT NULL REFERENCES lajo_org_branches(id),
    record_date DATE NOT NULL,
    pos_sales_cash DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    pos_sales_upi DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    b2b_wholesale_received DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    online_pwa_received DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    total_income DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_income_branch_date UNIQUE (branch_id, record_date)
);

-- Table: Expense Records (Direct procurement, rent, wages, or settled marketing costs)
CREATE TABLE lajo_acc_expense_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id UUID NOT NULL REFERENCES lajo_org_branches(id),
    category VARCHAR(100) NOT NULL, -- PROCUREMENT, RENT, UTILITIES, WAGES, SETTLED_MARKETING_EXPENSE
    amount DECIMAL(15,2) NOT NULL,
    reference_id VARCHAR(100), -- reference to reward settlement, invoice, or supplier receipt
    description TEXT NOT NULL,
    spent_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_expenses_lookup ON lajo_acc_expense_records (branch_id, category, spent_at);

-- =============================================================================
-- 14. REPORTS MODULE (Aggregated Custom Dashboards)
-- =============================================================================

CREATE TABLE lajo_rep_custom_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    report_type VARCHAR(100) NOT NULL, -- SALES_FUNNEL, INVENTORY_TURNOVER, LOYALTY_NPS_INDEX, LEDGER_RECON
    query_parameters JSONB NOT NULL DEFAULT '{}'::jsonb,
    last_generated_at TIMESTAMP WITH TIME ZONE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) NOT NULL DEFAULT 'Active'
);

-- =============================================================================
-- 15. AUDIT ENGINE MODULE (Comprehensive system compliance tracking)
-- =============================================================================

CREATE TABLE lajo_aud_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(100) NOT NULL DEFAULT 'system',
    action VARCHAR(100) NOT NULL, -- CREATE, UPDATE, DELETE, SECURITY_ALERT, CONFIG_OVERRIDE
    entity_name VARCHAR(100) NOT NULL, -- lajo_identity_users, lajo_reward_budgets
    entity_id VARCHAR(100),
    old_state JSONB,
    new_state JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_lookup ON lajo_aud_audit_logs (tenant_id, entity_name, created_at DESC);

-- =============================================================================
-- 16. SYSTEM CONFIGURATIONS (Global, tenant, and branch values overrides)
-- =============================================================================

CREATE TABLE lajo_set_configurations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    branch_id UUID, -- NULL means global tenant fallback setting
    config_key VARCHAR(100) NOT NULL,
    config_value TEXT NOT NULL,
    value_type VARCHAR(30) NOT NULL DEFAULT 'String', -- String, Number, Boolean, JSON
    description TEXT,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    CONSTRAINT uq_config_tenant_branch_key UNIQUE (tenant_id, branch_id, config_key)
);

CREATE INDEX idx_config_lookup ON lajo_set_configurations (tenant_id, branch_id, config_key) WHERE deleted_at IS NULL;

-- =============================================================================
-- 17. PLUGIN REGISTRY ENGINE MODULE (Apps hooks and webhook configurations)
-- =============================================================================

-- Table: Plugins
CREATE TABLE lajo_plg_plugins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    plugin_name VARCHAR(150) NOT NULL,
    plugin_code VARCHAR(100) NOT NULL, -- twilio_sms, sendgrid, gupshup_whatsapp
    version_tag VARCHAR(30) NOT NULL DEFAULT '1.0.0',
    developer_name VARCHAR(150) NOT NULL,
    is_registered BOOLEAN NOT NULL DEFAULT TRUE,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active',
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb, -- active credentials keys and gateway webhooks URL
    CONSTRAINT uq_plugins_tenant_code UNIQUE (tenant_id, plugin_code)
);

-- Table: Extension Hooks
CREATE TABLE lajo_plg_hooks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id VARCHAR(50) NOT NULL,
    plugin_id UUID NOT NULL REFERENCES lajo_plg_plugins(id) ON DELETE CASCADE,
    hook_point VARCHAR(100) NOT NULL, -- crm.lead.before_create, crm.campaign.on_send
    callback_url TEXT NOT NULL,
    timeout_ms INT NOT NULL DEFAULT 3000,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    updated_by VARCHAR(100) NOT NULL DEFAULT 'system',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE,
    version INT NOT NULL DEFAULT 1,
    status VARCHAR(50) NOT NULL DEFAULT 'Active'
);

CREATE INDEX idx_hooks_lookup ON lajo_plg_hooks (tenant_id, hook_point) WHERE status = 'Active';
`;

export const ENTERPRISE_DATABASE_ROLLBACK_SQL = `-- =============================================================================
-- LAJO COMMERCE OS — ENTERPRISE DATABASE FOUNDATION ROLLBACK SCRIPTS
-- Dropping tables in safe reverse-dependency order
-- =============================================================================

DROP TABLE IF EXISTS lajo_plg_hooks CASCADE;
DROP TABLE IF EXISTS lajo_plg_plugins CASCADE;
DROP TABLE IF EXISTS lajo_set_configurations CASCADE;
DROP TABLE IF EXISTS lajo_aud_audit_logs CASCADE;
DROP TABLE IF EXISTS lajo_rep_custom_reports CASCADE;
DROP TABLE IF EXISTS lajo_acc_expense_records CASCADE;
DROP TABLE IF EXISTS lajo_acc_income_summaries CASCADE;
DROP TABLE IF EXISTS lajo_comm_broadcast_queue CASCADE;
DROP TABLE IF EXISTS lajo_comm_templates CASCADE;
DROP TABLE IF EXISTS lajo_crm_feedbacks CASCADE;
DROP TABLE IF EXISTS lajo_crm_support_tickets CASCADE;
DROP TABLE IF EXISTS lajo_crm_opportunities CASCADE;
DROP TABLE IF EXISTS lajo_crm_leads CASCADE;
DROP TABLE IF EXISTS lajo_log_cod_settlements CASCADE;
DROP TABLE IF EXISTS lajo_log_assignments CASCADE;
DROP TABLE IF EXISTS lajo_log_drivers CASCADE;
DROP TABLE IF EXISTS lajo_log_delivery_zones CASCADE;
DROP TABLE IF EXISTS lajo_sub_enrollments CASCADE;
DROP TABLE IF EXISTS lajo_sub_plans CASCADE;
DROP TABLE IF EXISTS lajo_reward_settlements CASCADE;
DROP TABLE IF EXISTS lajo_reward_ledger CASCADE;
DROP TABLE IF EXISTS lajo_reward_wallets CASCADE;
DROP TABLE IF EXISTS lajo_reward_budgets CASCADE;
DROP TABLE IF EXISTS lajo_bill_credit_sales_khata CASCADE;
DROP TABLE IF EXISTS lajo_bill_invoices CASCADE;
DROP TABLE IF EXISTS lajo_ord_returns CASCADE;
DROP TABLE IF EXISTS lajo_ord_timeline CASCADE;
DROP TABLE IF EXISTS lajo_ord_items CASCADE;
DROP TABLE IF EXISTS lajo_ord_orders CASCADE;
DROP TABLE IF EXISTS lajo_price_pricing_rules CASCADE;
DROP TABLE IF EXISTS lajo_inv_stock_ledger CASCADE;
DROP TABLE IF EXISTS lajo_inv_stock CASCADE;
DROP TABLE IF EXISTS lajo_inv_warehouses CASCADE;
DROP TABLE IF EXISTS lajo_cat_product_variants CASCADE;
DROP TABLE IF EXISTS lajo_cat_products CASCADE;
DROP TABLE IF EXISTS lajo_cat_units CASCADE;
DROP TABLE IF EXISTS lajo_cat_tax_classes CASCADE;
DROP TABLE IF EXISTS lajo_cat_brands CASCADE;
DROP TABLE IF EXISTS lajo_cat_categories CASCADE;
DROP TABLE IF EXISTS lajo_org_stores CASCADE;
DROP TABLE IF EXISTS lajo_org_branches CASCADE;
DROP TABLE IF EXISTS lajo_org_tenants CASCADE;
DROP TABLE IF EXISTS lajo_identity_devices CASCADE;
DROP TABLE IF EXISTS lajo_identity_sessions CASCADE;
DROP TABLE IF EXISTS lajo_identity_user_roles CASCADE;
DROP TABLE IF EXISTS lajo_identity_users CASCADE;
DROP TABLE IF EXISTS lajo_identity_role_permissions CASCADE;
DROP TABLE IF EXISTS lajo_identity_permissions CASCADE;
DROP TABLE IF EXISTS lajo_identity_roles CASCADE;
`;

export const ENTERPRISE_DATABASE_MERMAID = `erDiagram
    lajo_org_tenants ||--o{ lajo_org_branches : "hosts"
    lajo_org_branches ||--o{ lajo_org_stores : "hosts"
    lajo_org_branches ||--o{ lajo_inv_warehouses : "owns"

    lajo_identity_roles ||--o{ lajo_identity_role_permissions : "granted"
    lajo_identity_permissions ||--o{ lajo_identity_role_permissions : "linked"
    lajo_identity_users ||--o{ lajo_identity_user_roles : "occupies"
    lajo_identity_roles ||--o{ lajo_identity_user_roles : "defines"
    lajo_identity_users ||--o{ lajo_identity_sessions : "authenticates"
    lajo_identity_users ||--o{ lajo_identity_devices : "registers"

    lajo_cat_categories ||--o{ lajo_cat_products : "classifies"
    lajo_cat_brands ||--o{ lajo_cat_products : "produces"
    lajo_cat_products ||--o{ lajo_cat_product_variants : "has"
    lajo_cat_product_variants ||--o{ lajo_inv_stock : "tracks"
    lajo_inv_warehouses ||--o{ lajo_inv_stock : "contains"
    lajo_cat_product_variants ||--o{ lajo_price_pricing_rules : "priced_by"

    lajo_ord_orders ||--o{ lajo_ord_items : "contains"
    lajo_cat_product_variants ||--o{ lajo_ord_items : "ordered_by"
    lajo_ord_orders ||--o{ lajo_ord_timeline : "logs"
    lajo_ord_orders ||--o{ lajo_bill_invoices : "bills"
    lajo_ord_orders ||--o{ lajo_ord_returns : "refunded"

    lajo_reward_budgets ||--o{ lajo_reward_ledger : "provisions"
    lajo_reward_wallets ||--o{ lajo_reward_ledger : "mutates"
    lajo_reward_budgets ||--o{ lajo_reward_settlements : "clears_marketing_expense"

    lajo_sub_plans ||--o{ lajo_sub_enrollments : "subscribes_to"
    lajo_log_drivers ||--o{ lajo_log_assignments : "delivers"
    lajo_ord_orders ||--o{ lajo_log_assignments : "dispatched_by"
    lajo_log_drivers ||--o{ lajo_log_cod_settlements : "reconciles"

    lajo_crm_leads ||--o{ lajo_crm_opportunities : "qualified_to"
    lajo_plg_plugins ||--o{ lajo_plg_hooks : "triggers"
`;

export const DATABASE_DICTIONARY: DbTableDefinition[] = [
  {
    tableName: "lajo_identity_users",
    module: "1. Identity Management",
    purpose: "Houses profiles for tenant employees, retail customers, delivery executives, and wholesale agents.",
    columns: [
      { name: "id", type: "UUID (Primary Key)", constraints: "DEFAULT uuid_generate_v4()", description: "Globally unique user ID." },
      { name: "tenant_id", type: "VARCHAR(50)", constraints: "NOT NULL", description: "Tenant isolation code." },
      { name: "phone", type: "VARCHAR(15)", constraints: "NOT NULL, UNIQUE", description: "User primary communication number." },
      { name: "email", type: "VARCHAR(255)", constraints: "UNIQUE", description: "User email address." },
      { name: "password_hash", type: "VARCHAR(255)", constraints: "NOT NULL", description: "Securely salted password digest." },
      { name: "first_name", type: "VARCHAR(100)", constraints: "NOT NULL", description: "User personal name." },
      { name: "is_super_admin", type: "BOOLEAN", constraints: "NOT NULL DEFAULT FALSE", description: "Bypasses RBAC verification if true." },
      { name: "status", type: "VARCHAR(50)", constraints: "NOT NULL DEFAULT 'Active'", description: "Active, Blocked, Pending_OTP." },
      { name: "metadata", type: "JSONB", constraints: "NOT NULL DEFAULT '{}'::jsonb", description: "Holds dynamic custom attributes like KYC state." }
    ],
    indexes: [
      "idx_users_tenant_phone (tenant_id, phone) WHERE deleted_at IS NULL",
      "idx_users_tenant_email (tenant_id, email) WHERE deleted_at IS NULL"
    ]
  },
  {
    tableName: "lajo_org_tenants",
    module: "2. Organization & Structure",
    purpose: "Stores top-level enterprise subscriber parameters for SaaS tenant accounts.",
    columns: [
      { name: "id", type: "UUID (Primary Key)", constraints: "DEFAULT uuid_generate_v4()", description: "Globally unique tenant physical ID." },
      { name: "tenant_code", type: "VARCHAR(50)", constraints: "NOT NULL, UNIQUE", description: "The human-readable domain prefix slug." },
      { name: "company_name", type: "VARCHAR(255)", constraints: "NOT NULL", description: "Official corporate legal registration title." },
      { name: "currency", type: "VARCHAR(10)", constraints: "NOT NULL DEFAULT 'INR'", description: "Default store financial ledger currency." },
      { name: "timezone", type: "VARCHAR(50)", constraints: "NOT NULL DEFAULT 'Asia/Kolkata'", description: "Default operations clock baseline." }
    ],
    indexes: []
  },
  {
    tableName: "lajo_cat_products",
    module: "3. Catalog Management",
    purpose: "Represents top-level sellable product definitions grouping variants.",
    columns: [
      { name: "id", type: "UUID (Primary Key)", constraints: "DEFAULT uuid_generate_v4()", description: "Globally unique product ID." },
      { name: "category_id", type: "UUID", constraints: "NOT NULL, FK to lajo_cat_categories", description: "Primary grouping parent category." },
      { name: "brand_id", type: "UUID", constraints: "FK to lajo_cat_brands", description: "Manufacturer or brand." },
      { name: "tax_class_id", type: "UUID", constraints: "FK to lajo_cat_tax_classes", description: "Tax computation parameters rate." },
      { name: "name", type: "VARCHAR(255)", constraints: "NOT NULL", description: "Display name of the product catalog." },
      { name: "slug", type: "VARCHAR(255)", constraints: "NOT NULL, UNIQUE with tenant", description: "SEO safe and PWA URL identifier." }
    ],
    indexes: [
      "idx_products_cat (category_id)",
      "idx_products_tenant_name (tenant_id, name)"
    ]
  },
  {
    tableName: "lajo_inv_stock",
    module: "4. Inventory & Stock Controls",
    purpose: "Maintains absolute inventory ledger balance records per variant per warehouse for full-state auditing.",
    columns: [
      { name: "id", type: "UUID (Primary Key)", constraints: "DEFAULT uuid_generate_v4()", description: "Globally unique stock registry row." },
      { name: "warehouse_id", type: "UUID", constraints: "NOT NULL, FK to lajo_inv_warehouses", description: "Physical warehouse housing the product variant." },
      { name: "variant_id", type: "UUID", constraints: "NOT NULL, FK to lajo_cat_product_variants", description: "Specific product variant SKU item." },
      { name: "quantity_on_hand", type: "DECIMAL(15,3)", constraints: "NOT NULL DEFAULT 0.000", description: "Absolute material volume on hand." },
      { name: "quantity_allocated", type: "DECIMAL(15,3)", constraints: "NOT NULL DEFAULT 0.000", description: "Stock quantities bound to active non-shipped orders." },
      { name: "reorder_level", type: "DECIMAL(15,3)", constraints: "NOT NULL DEFAULT 5.000", description: "Triggers low stock warnings for replenishment when on_hand drops." }
    ],
    indexes: [
      "uq_stock_warehouse_variant UNIQUE(warehouse_id, variant_id)",
      "idx_stock_variant (variant_id)"
    ]
  },
  {
    tableName: "lajo_reward_budgets",
    module: "8. Reward Fund Engine",
    purpose: "Governs marketing promotional funding lines allocated to branches. Allocation is strictly NOT an operational expense.",
    columns: [
      { name: "id", type: "UUID (Primary Key)", constraints: "DEFAULT uuid_generate_v4()", description: "Globally unique budget ID." },
      { name: "branch_id", type: "UUID", constraints: "NOT NULL, FK to lajo_org_branches", description: "Branch containing promotional mandate." },
      { name: "allocated_amount", type: "DECIMAL(15,2)", constraints: "NOT NULL DEFAULT 0.00", description: "Marketing capital allocated (Internal credit line)." },
      { name: "distributed_amount", type: "DECIMAL(15,2)", constraints: "NOT NULL DEFAULT 0.00", description: "Total digital credit distributed to customer reward wallets." },
      { name: "settled_amount_expense", type: "DECIMAL(15,2)", constraints: "NOT NULL DEFAULT 0.00", description: "Total cleared as realized marketing expense after Admin Settlement." },
      { name: "campaign_name", type: "VARCHAR(255)", constraints: "NOT NULL", description: "The campaign code backing this distribution." }
    ],
    indexes: [
      "idx_reward_budgets_branch (branch_id) WHERE deleted_at IS NULL"
    ]
  }
];
