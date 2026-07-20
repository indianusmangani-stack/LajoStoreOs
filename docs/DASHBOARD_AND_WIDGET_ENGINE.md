# Lajo Store OS — Dashboard & Widget Engine
## Enterprise Architecture & Technical Specification (Phase 9)

This architectural specification defines the **Dashboard & Widget Engine** for Lajo Store OS. The Dashboard & Widget Engine is a highly decoupled, reusable core platform service responsible for layout management, rendering, widget state coordination, KPI card normalization, activity aggregation, and quick action execution.

To preserve strict architectural boundaries, the engine **never contains business logic**. Functional modules (Pricing, CRM, Sales, Catalog) register their widgets, KPI providers, and activity streams with the core engine through the **Dashboard SDK** using standardized, strongly-typed contracts.

---

## 1. Dashboard & Widget Engine Architecture

The Dashboard & Widget Engine follows **Domain-Driven Design (DDD)** principles and a **Hexagonal (Ports & Adapters)** pattern, isolating dashboard layouts and user personalization preferences from specific visualization libraries and backing relational databases.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             LAJO DASHBOARD ENGINE CORE                           │
├─────────────────────────┬───────────────────────────┬────────────────────────────┤
│ 📋 Dashboard Registry   │ 📐 Layout Coordinator      │ 👤 Personalization Service │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ ⚙️ Widget Engine         │ 🧬 Widget Lifecycle       │ 🔒 Permission Guard        │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ 📈 KPI Engine            │ 📊 Chart Normalizer       │ ⚡ Cache Coordinator       │
├─────────────────────────┼───────────────────────────┼────────────────────────────┤
│ ⏱️ Activity Streamer     │ ⚡ Quick Action Registry  │ 🔌 SDK Extension Pipeline  │
└─────────────────────────┴───────────────────────────┴────────────────────────────┘
```

### 1.1 Core Components

1. **Dashboard Registry**: Manages templates and active instances of dashboard systems based on the user's role and authorization scope.
2. **Layout Coordinator**: Maps complex bento-grid and drag-and-drop coordinates for viewport responsiveness across Desktop, Tablet, and Mobile screens.
3. **Personalization Service**: Tracks individual user custom lay-ups (hidden widgets, custom widget parameter overrides, resized panels) on top of default tenant-wide layouts.
4. **Widget Engine**: Standardizes visual frame sandboxes, loading sequences, runtime error boundaries, and refresh triggers.
5. **KPI Engine**: Normalizes metric card displays, trend directionality, color status indicators, and permission logic.
6. **Chart Engine**: Converts heterogeneous dataset structures from business plugins into clean data arrays for visualization runtimes (such as `D3` and `Recharts`).
7. **Activity Streamer**: Aggregates decoupled audit logs, workflow traces, and business updates into a real-time, queryable timeline.
8. **Quick Action Registry**: Coordinates context-sensitive action overlays (e.g. "Add Product", "Issue Credit Refund") verifying permissions before invocation.
9. **Dashboard SDK**: Standardizes types, schemas, and event hooks for third-party plug-and-play extensions.

---

## 2. Folder Structure

```
lajo-dashboard-engine/
├── src/
│   ├── domain/                         # Pure Domain Rules (Framework agnostic)
│   │   ├── aggregates/                 # Aggregate roots (DashboardAggregate)
│   │   ├── entities/                   # Domain entities (Widget, Layout, Action)
│   │   ├── value-objects/              # Immutable value objects (KPI, Coordinate, GridDimension)
│   │   ├── exceptions/                 # Domain-specific dashboard validation exceptions
│   │   ├── events/                     # System-wide events (WidgetRegisteredEvent)
│   │   └── repositories/               # Repository interfaces (contracts for data-access layers)
│   │
│   ├── application/                    # Use Cases and Orchestration
│   │   ├── use-cases/                  # Commands/Queries (RenderDashboard, SavePersonalPreferences)
│   │   ├── dtos/                       # Versioned Request/Response DTOs
│   │   ├── services/                   # Internal orchestration layers (WidgetLifecycleManager)
│   │   └── sdk/                        # Dashboard SDK (Interface exposed to plugins)
│   │       ├── contracts/              # Shared widget registries and chart schemas
│   │       ├── registry.ts             # Global extension point registrations
│   │       └── sdk-service.ts          # Core SDK orchestrator
│   │
│   ├── infrastructure/                 # DB, frameworks, external drivers
│   │   ├── persistence/                # Drizzle schemas and migrations
│   │   │   └── drizzle/
│   │   │       ├── schema.ts           # PostgreSQL relational tables
│   │   │       └── migrations/         # SQL migration files
│   │   ├── cache/                      # Redis-based widget query caching
│   │   └── repositories/               # Concrete database data access handlers
│   │
│   └── presentation/                   # Public Interfaces (REST & Real-time gateways)
│       ├── controllers/                # REST Controllers (v1) for layout edits and preferences
│       ├── gateways/                   # WebSocket handlers for real-time activity timeline streaming
│       └── middlewares/                # Role, Tenant, and Widget permission interceptors
```

---

## 3. Database Schema

The schema is optimized for **PostgreSQL**, enforcing strict multi-tenant constraints, soft deletes, nested JSON columns for layout configurations, and indexing for fast metadata fetches.

```sql
-- -----------------------------------------------------
-- DATABASE SCHEMA: LAJO STORE OS DASHBOARD ENGINE
-- -----------------------------------------------------

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. DASHBOARDS MASTER TABLE
CREATE TABLE dashboards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(100) NOT NULL, -- super_admin, business, branch, warehouse, seller, customer, etc.
    owner_id VARCHAR(255) NOT NULL, -- User ID owner
    role VARCHAR(100) NOT NULL, -- Target role visibility
    theme_config JSONB DEFAULT '{}'::jsonb, -- custom color presets/white-label parameters
    status VARCHAR(50) NOT NULL DEFAULT 'active', -- active, inactive, draft
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX idx_dashboards_tenant_type ON dashboards(tenant_id, type) WHERE deleted_at IS NULL;
CREATE INDEX idx_dashboards_role ON dashboards(role);

-- 2. WIDGET REGISTRY TABLE (Central catalogue of loaded plugin widgets)
CREATE TABLE widget_registry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    plugin_id VARCHAR(255) NOT NULL, -- ID of registerer plugin
    widget_key VARCHAR(255) UNIQUE NOT NULL, -- unique namespace e.g. "lajo.crm.widgets.user_growth"
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(100), -- Lucide identifier reference
    category VARCHAR(100) NOT NULL, -- sales, customer, inventory, financial, marketing
    data_source_url TEXT NOT NULL, -- Internal API path used for widget query dispatching
    refresh_interval_sec INT NOT NULL DEFAULT 300, -- Default cache TTL
    required_permissions TEXT[] DEFAULT '{}'::text[], -- Array of scopes required
    default_settings JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_widget_registry_plugin ON widget_registry(plugin_id);
CREATE INDEX idx_widget_registry_key ON widget_registry(widget_key);

-- 3. DEFAULT DASHBOARD LAYOUTS
CREATE TABLE dashboard_layouts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dashboard_id UUID NOT NULL REFERENCES dashboards(id) ON DELETE CASCADE,
    widget_key VARCHAR(255) NOT NULL,
    grid_x INT NOT NULL, -- Grid coordinates
    grid_y INT NOT NULL,
    grid_w INT NOT NULL, -- Grid dimensions (width)
    grid_h INT NOT NULL, -- Grid dimensions (height)
    min_w INT DEFAULT 1,
    min_h INT DEFAULT 1,
    max_w INT,
    max_h INT,
    custom_widget_settings JSONB DEFAULT '{}'::jsonb, -- Static adjustments configured by landlord
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_layouts_dashboard ON dashboard_layouts(dashboard_id);

-- 4. USER DASHBOARD PREFERENCES (Personalization overrides)
CREATE TABLE dashboard_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    dashboard_id UUID NOT NULL REFERENCES dashboards(id) ON DELETE CASCADE,
    is_collapsed BOOLEAN DEFAULT FALSE,
    hidden_widgets TEXT[] DEFAULT '{}'::text[], -- Array of widget keys the user has hidden
    custom_layout JSONB NOT NULL, -- Overrides coordinates mapping array of widget locations
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_tenant_user_dashboard UNIQUE (tenant_id, user_id, dashboard_id)
);
CREATE INDEX idx_preferences_lookup ON dashboard_preferences(tenant_id, user_id, dashboard_id);

-- 5. DASHBOARD ACTIVITY TIMELINE TABLE (Aggregated central timeline)
CREATE TABLE dashboard_activity_timeline (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL,
    source_module VARCHAR(100) NOT NULL, -- CRM, Inventory, Billing, Deliveries, etc.
    event_type VARCHAR(255) NOT NULL, -- order.created, product.published, wallet.credited
    title VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(100),
    severity VARCHAR(50) NOT NULL DEFAULT 'info', -- info, success, warning, alert
    action_url TEXT, -- Link to deep navigation inside platform
    metadata JSONB DEFAULT '{}'::jsonb,
    initiator_id VARCHAR(255), -- ID of user triggering action
    initiator_name VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_activity_tenant_module ON dashboard_activity_timeline(tenant_id, source_module);
CREATE INDEX idx_activity_created_at ON dashboard_activity_timeline(created_at DESC);

-- 6. DASHBOARD CACHE TABLE (Maintains fast localized widgets rendering data)
CREATE TABLE dashboard_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cache_key VARCHAR(512) UNIQUE NOT NULL, -- generated via hash of user_id, role, filters
    cached_data JSONB NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX idx_cache_expiration ON dashboard_cache(expires_at);
```

---

## 4. Entity Relationship Diagram (ERD)

```
        ┌──────────────────────────────────────────────────────────────┐
        │                          TENANTS                             │
        └──────────────────────────────┬───────────────────────────────┘
                                       │
                                       │ 1
                                       │
                                       │ *
                        ┌──────────────┴──────────────┐
                        │        DASHBOARDS           │
                        └──────────────┬──────────────┘
                                       │
                                       ├───────────────────────────────┐
                                       │ 1                             │ 1
                                       │                               │
                                       │ *                             │ *
                        ┌──────────────┴──────────────┐     ┌──────────┴──────────┐
                        │      DASHBOARD_LAYOUTS      │     │  DASHBOARD_PREF.    │
                        └──────────────┬──────────────┘     └─────────────────────┘
                                       │ *
                                       │
                                       │ 1 (Ref Key)
                                       │
                        ┌──────────────┴──────────────┐
                        │       WIDGET_REGISTRY       │
                        └─────────────────────────────┘
```

---

## 5. API Contracts

REST endpoints governing Dashboard state manipulation, layouts management, personalization saving, and real-time operations.

### 5.1 GET `/api/v1/dashboards/render` (Render hydrated dashboard instance with active widgets)

#### Query Parameters:
* `type`: `string` (`super_admin` | `business` | `seller` | `customer` | `delivery` | etc.)
* `timezone`: `string` (For data synchronization alignment)

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "dashboard": {
      "id": "e42fa5aa-4309-4c12-a1b9-3829019abff6",
      "name": "B2B Business Executive Dashboard",
      "type": "business",
      "theme": "indigo_slate",
      "layout": [
        {
          "widgetKey": "lajo.sales.widgets.revenue_kpi",
          "grid": { "x": 0, "y": 0, "w": 4, "h": 2 },
          "minDimensions": { "w": 2, "h": 2 },
          "settings": {}
        },
        {
          "widgetKey": "lajo.inventory.widgets.stock_chart",
          "grid": { "x": 4, "y": 0, "w": 8, "h": 4 },
          "minDimensions": { "w": 4, "h": 4 },
          "settings": { "showGridLines": true }
        }
      ]
    },
    "userPreferences": {
      "hiddenWidgets": [],
      "collapsed": false,
      "customLayoutOverrides": []
    }
  }
}
```

---

### 5.2 PUT `/api/v1/dashboards/preferences` (Save User Personalized Layout overrides)

#### Request Payload:
```json
{
  "dashboardId": "e42fa5aa-4309-4c12-a1b9-3829019abff6",
  "hiddenWidgets": ["lajo.marketing.widgets.promos_banner"],
  "customLayout": [
    {
      "widgetKey": "lajo.sales.widgets.revenue_kpi",
      "grid": { "x": 0, "y": 2, "w": 4, "h": 2 }
    },
    {
      "widgetKey": "lajo.inventory.widgets.stock_chart",
      "grid": { "x": 4, "y": 0, "w": 8, "h": 6 }
    }
  ]
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "message": "User personalization preferences successfully synchronized."
}
```

---

### 5.3 GET `/api/v1/dashboards/widgets/data` (Bulk request to hydrate registered widget datasets)

Accepts multiple widget keys and handles fast, parallel queries or cache matches.

#### Request Payload:
```json
{
  "widgetKeys": [
    "lajo.sales.widgets.revenue_kpi",
    "lajo.inventory.widgets.stock_chart"
  ],
  "parameters": {
    "dateRange": "last_30_days",
    "currency": "INR"
  }
}
```

#### Success Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "lajo.sales.widgets.revenue_kpi": {
      "cached": true,
      "expiresAt": "2026-07-16T00:30:00.000Z",
      "payload": {
        "title": "Gross Sales Volume",
        "value": "₹4,12,500",
        "trendDirection": "up",
        "percentage": 14.2,
        "indicatorColor": "emerald"
      }
    },
    "lajo.inventory.widgets.stock_chart": {
      "cached": false,
      "payload": {
        "chartType": "bar",
        "series": [
          { "label": "Noida HQ", "value": 1450 },
          { "label": "Gurgaon Warehouse", "value": 850 },
          { "label": "Mumbai Depot", "value": 410 }
        ]
      }
    }
  }
}
```

---

## 6. Dashboard SDK Design

The Dashboard SDK is the unified pathway for plugins. It prevents direct dashboard HTML rendering, layout modifications, or custom CSS hacks by restricting widget creation to declarative structures.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type WidgetCategory = "sales" | "customer" | "inventory" | "financial" | "marketing";
export type KPIIndicatorColor = "emerald" | "amber" | "rose" | "indigo" | "slate";

export interface IWidgetDataProvider<T = any> {
  fetchData(context: { tenantId: string; userId: string; roles: string[]; params: any }): Promise<T>;
}

export interface SDKKpiPayload {
  title: string;
  value: string | number;
  trendDirection?: "up" | "down" | "neutral";
  percentage?: number;
  targetValue?: string | number;
  indicatorColor: KPIIndicatorColor;
  actionHook?: string; // Route reference or action key trigger
}

export interface SDKChartPayload {
  chartType: "line" | "bar" | "pie" | "donut" | "area" | "stacked_bar";
  xAxisKey: string;
  series: Array<{
    name: string;
    data: Array<{ [key: string]: any }>;
  }>;
}

export interface SDKQuickAction {
  actionKey: string; // e.g. "lajo.crm.actions.add_user"
  name: string;
  icon: string;
  targetRoute: string;
  requiredScope: string;
}

/**
 * Main SDK Facade that plugins use to hook metrics, actions, and feeds
 */
export interface ILajoDashboardSDK {
  /**
   * Register a dynamic KPI component
   */
  registerKpiWidget(options: {
    widgetKey: string;
    name: string;
    description: string;
    category: WidgetCategory;
    icon: string;
    requiredPermissions: string[];
    provider: IWidgetDataProvider<SDKKpiPayload>;
  }): void;

  /**
   * Register a Chart visualization provider
   */
  registerChartWidget(options: {
    widgetKey: string;
    name: string;
    description: string;
    category: WidgetCategory;
    icon: string;
    requiredPermissions: string[];
    provider: IWidgetDataProvider<SDKChartPayload>;
  }): void;

  /**
   * Register a global quick action context menu
   */
  registerQuickAction(action: SDKQuickAction): void;

  /**
   * Push an execution activity item directly to the live timeline aggregate
   */
  pushTimelineActivity(activity: {
    tenantId: string;
    sourceModule: string;
    eventType: string;
    title: string;
    description: string;
    icon: string;
    severity: "info" | "success" | "warning" | "alert";
    actionUrl?: string;
    metadata?: any;
    initiatorId?: string;
    initiatorName?: string;
  }): Promise<void>;
}
```

---

## 7. Service Layer

Internal services coordinating operations, widget configurations, and user preferences syncing.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RenderDashboardCommand {
  tenantId: string;
  userId: string;
  userRole: string;
  dashboardType: string;
}

export interface SavePreferencesCommand {
  tenantId: string;
  userId: string;
  dashboardId: string;
  hiddenWidgets: string[];
  customLayout: Array<{
    widgetKey: string;
    grid: { x: number; y: number; w: number; h: number };
  }>;
}

export interface IDashboardService {
  /**
   * Hydrates layout tree based on database standards matched with individual user overrides.
   */
  renderDashboard(cmd: RenderDashboardCommand): Promise<any>;

  /**
   * Persists customized user grid configurations safely inside the repository.
   */
  saveUserPreferences(cmd: SavePreferencesCommand): Promise<boolean>;

  /**
   * Cleans cached JSON outputs and triggers dynamic widgets hydration sequence.
   */
  fetchWidgetData(widgetKey: string, context: any): Promise<any>;
}

export interface IActivityTimelineService {
  getTimeline(options: {
    tenantId: string;
    sourceModule?: string;
    severity?: string;
    page: number;
    limit: number;
  }): Promise<any>;
}
```

---

## 8. Repository Interfaces

Strict database access contracts isolating layouts, preferences, and activity tracking.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IDashboardRepository {
  findDashboardByTypeAndRole(tenantId: string, type: string, role: string): Promise<any | null>;
  getDefaultLayouts(dashboardId: string): Promise<any[]>;
  getUserPreferences(tenantId: string, userId: string, dashboardId: string): Promise<any | null>;
  saveUserPreferences(preferences: any): Promise<void>;
  resetUserPreferences(tenantId: string, userId: string, dashboardId: string): Promise<boolean>;
}

export interface IWidgetRegistryRepository {
  registerWidgetMetadata(metadata: any): Promise<void>;
  findWidgetByKey(widgetKey: string): Promise<any | null>;
  listRegisteredWidgets(category?: string): Promise<any[]>;
  toggleWidgetStatus(widgetKey: string, isActive: boolean): Promise<boolean>;
}

export interface IActivityTimelineRepository {
  appendActivity(activity: any): Promise<void>;
  queryActivities(tenantId: string, filters: any, offset: number, limit: number): Promise<any[]>;
}
```

---

## 9. Domain Events

Asynchronous notification hooks dispatched system-wide.

```typescript
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface IDashboardDomainEvent {
  eventId: string;
  eventName: string;
  occurredOn: Date;
  tenantId: string;
}

export interface WidgetRegisteredEvent extends IDashboardDomainEvent {
  eventName: "WidgetRegistered";
  pluginId: string;
  widgetKey: string;
  category: string;
}

export interface UserLayoutCustomizedEvent extends IDashboardDomainEvent {
  eventName: "UserLayoutCustomized";
  userId: string;
  dashboardId: string;
  overriddenWidgetsCount: number;
}

export interface HighAlertActivityLoggedEvent extends IDashboardDomainEvent {
  eventName: "HighAlertActivityLogged";
  sourceModule: string;
  title: string;
  severity: "alert";
}
```

---

## 10. Permission Matrix

Ensures users only see widgets and perform operations within their defined RBAC scope.

| Action / Operation | Super Admin | Tenant Business Owner | Branch/Warehouse Mgr | Customer | Third-party Plugin |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **View Global Admin KPIs** | ✅ Yes | ❌ No | ❌ No | ❌ No | ❌ No |
| **Customize Workspace Layout** | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes | ❌ No |
| **View Storewide Analytics Charts**|✅ Yes | ✅ Yes | ⚠️ Branch Scope Only | ❌ No | ❌ No |
| **Execute Quick Actions** | ✅ Yes | ✅ Yes | ⚠️ Scope Controlled | ⚠️ Customer Only | ❌ No |
| **Register New Widget Key** | ✅ Yes | ❌ No | ❌ No | ❌ No | ✅ Yes (SDK pipeline) |
| **Post Activity Event** | ✅ Yes | ❌ No | ❌ No | ❌ No | ✅ Yes (Timeline sink) |

---

## 11. Validation Rules

1. **Grid Coordinate Integrity**: Widgets coordinates must prevent negative values and overlapping overlaps. Grid calculations must enforce:
   * `x >= 0`, `y >= 0`.
   * `w >= min_w` and `h >= min_h`.
   * Maximum layout bounds must not exceed standard `12-column grid layout` restrictions.
2. **Infinite Widget Loop Protection**: To prevent faulty data sources from locking rendering pipelines, any widget exceeding `8000ms` processing time is instantly bypassed by the controller and rendered in a clean `TimeoutState` container frame.
3. **Data Source Schema Compliance**: Custom chart inputs registered by external plugins must be verified against the `SDKChartPayload` structure (requiring `chartType` checks and array verification) before parsing by Recharts modules.

---

## 12. Performance Strategy

* **Distributed Cache-Aside Mapping**: All serialized KPI payloads and consolidated widget queries are stored in **Redis**. The cache is automatically invalidated when associated domain database operations dispatch updates (e.g. `OrderCreatedEvent` invalidates `lajo.sales.widgets.revenue_kpi`).
* **Client-Side Progressive Hydration**: Dashboards are rendered immediately using layout skeletons. Individually registered widgets are lazy-loaded and request their data inputs asynchronously. A single slow widget data source will never block the master application frame.
* **WebSocket-Driven Pipeline Throttle**: Timeline updates are batched and flushed to active subscriber sockets every `3000ms` to prevent connection degradation under heavy operational loads.
