# Lumo Indoor Location Intelligence Platform

A full-stack web application for indoor location tracking, zone management, and operational dashboards. Built for the Lumo Product Engineer take-home assignment.

![Tech Stack](https://img.shields.io/badge/Next.js-16-black)
![Tech Stack](https://img.shields.io/badge/React-19-blue)
![Tech Stack](https://img.shields.io/badge/TypeScript-5-blue)
![Tech Stack](https://img.shields.io/badge/Leaflet-Map%20Library-green)

## 🎯 Project Overview

This application demonstrates a complete product surface for Lumo's indoor location intelligence platform, featuring:

1. **Live Indoor Map** - Real-time visualization of technician positions, zones, and assets
2. **Zone Editor** - Interactive polygon drawing and editing with persistence
3. **Alerts Dashboard** - Operational view of system alerts with filtering and actions
4. **API Design** - RESTful API contracts for real-world integration

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ 
- npm or yarn

### Installation & Running

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open browser to http://localhost:3000
```

The application will load with mock data and be immediately interactive.

## 📁 Project Structure

```
my-nextjs-app/
├── app/
│   ├── api/              # API routes serving mock data
│   │   ├── actors/       # Actor positions endpoint
│   │   ├── zones/        # Zone CRUD endpoints
│   │   ├── alerts/       # Alerts with acknowledgment
│   │   ├── assets/       # Asset positions
│   │   └── work-orders/  # Work order data
│   ├── layout.tsx        # Root layout with metadata
│   └── page.tsx          # Main entry point
├── components/
│   ├── LumoApp.tsx       # Main application orchestrator
│   ├── IndoorMap.tsx     # Leaflet-based map component
│   ├── ZoneEditor.tsx    # Polygon drawing & editing
│   └── AlertsDashboard.tsx # Alerts view with filters
├── lib/
│   ├── types.ts          # TypeScript interfaces
│   └── utils.ts          # Coordinate transforms & helpers
├── data/                 # Mock JSON data files
│   ├── actors.json
│   ├── zones.json
│   ├── alerts.json
│   ├── assets.json
│   └── work_orders.json
└── API_SPEC.md           # API contract documentation
```

## 🗺️ Part 1: Indoor Map + Live Positions

### Implementation

The `IndoorMap.tsx` component renders a 2D floor plan using **Leaflet** with a Simple CRS (Coordinate Reference System) for local meter coordinates (0-80 x, 0-60 y).

**Features:**
- ✅ Real-time actor positions with custom SVG markers
- ✅ Floor switching (Floor 1 / Floor 2)
- ✅ Actor selection with highlighted markers
- ✅ Popups showing name, last seen, and current zone
- ✅ Zone overlays with color-coding by type
- ✅ Asset markers (MRI, CT equipment)

**Coordinate System:**
- Local coordinates → Leaflet LatLng via `localToLatLng(x, y)`
- Bounds: `[0-80, 0-60]` mapped to Leaflet's Simple CRS
- No external tile server required

**Next Steps for Extension:**
1. **Add Zone Polygons:** Already implemented - zones render as colored overlays
2. **Add Assets:** Already implemented - assets render as purple square markers
3. **Pathfinding:** Could add actor movement trails by storing position history
4. **Heatmaps:** Aggregate dwell time data into density overlays using Leaflet.heat plugin

## ✏️ Part 2: Zone Editor

### Implementation

The `ZoneEditor.tsx` component provides a complete zone lifecycle:

**Create Flow:**
1. Click "Zone Editor" tab
2. Click on map to add polygon vertices (minimum 3 points)
3. Click "Finish Drawing"
4. Enter zone name and select type (Common / Work / Restricted)
5. Click "Save Zone" → persists to API

**Edit Flow:**
1. Click on existing zone
2. Modify name or type in the form
3. Click "Save Zone" → updates via API

**Delete Flow:**
1. Select zone
2. Click "Delete" → confirms and removes

**Persistence:**
- New zones: `POST /api/zones`
- Updates: `PUT /api/zones/:id`
- Deletes: `DELETE /api/zones/:id`
- Currently uses localStorage simulation (API endpoints return success)

**Zone Versioning (Future Enhancement):**

To support zone versioning for audit trails and rollback:

```typescript
interface Zone {
  zone_id: string;
  version: number;          // Incremented on each edit
  valid_from: string;       // ISO timestamp
  valid_to: string | null;  // Null for current version
  previous_version_id?: string;
  // ... existing fields
}
```

**Implementation Strategy:**
- On edit, copy current zone to history table with `valid_to = now()`
- Create new zone record with `version++` and `valid_from = now()`
- UI shows "View History" button to display temporal timeline
- Enables "Show map as of [timestamp]" feature for investigations

## 📊 Part 3: Operational Dashboard

### Chosen Option: **B - Alerts View**

The `AlertsDashboard.tsx` component provides real-time alert monitoring and management.

**Features:**

1. **Alert List with Rich Detail:**
   - Color-coded type badges (red for breaches, yellow for SLA risks)
   - Actor name, zone name, work order ID (contextual)
   - Timestamp with relative time ("5m ago")
   - Acknowledged status indicator

2. **Filtering & Time Controls:**
   - **Status Filter:** All / Unacknowledged only
   - **Type Filter:** All types / specific alert types
   - **Time Window:** Last 1h / 6h / 24h / 7 days
   - Real-time result count

3. **Actions:**
   - **"View on Map"**: Switches to map tab and highlights the actor
   - **"Acknowledge"**: Marks alert as reviewed (PATCH to API)

4. **Stats Dashboard:**
   - Total alerts
   - Unacknowledged count (yellow badge)
   - Critical alerts (red badge)

**Mock Data:**
- `alerts.json` contains 5 sample alerts with varied types
- Mix of acknowledged/unacknowledged states

### Connecting to Real APIs

**Current State:**
```typescript
// Frontend fetches from local API routes
const response = await fetch('/api/alerts');
```

**Production Integration:**
```typescript
// 1. Update API base URL via environment variable
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

// 2. Add authentication headers
const response = await fetch(`${API_BASE}/api/alerts`, {
  headers: {
    'Authorization': `Bearer ${session.accessToken}`,
    'Content-Type': 'application/json'
  }
});

// 3. Implement polling or WebSocket subscription
useEffect(() => {
  const interval = setInterval(() => {
    fetchAlerts(); // Poll every 15 seconds
  }, 15000);
  return () => clearInterval(interval);
}, []);

// OR use WebSocket for real-time updates
const ws = new WebSocket(`${WS_BASE}/stream/alerts`);
ws.onmessage = (event) => {
  const newAlert = JSON.parse(event.data);
  setAlerts(prev => [newAlert, ...prev]);
};
```

### Adding a Second Dashboard (e.g., Technician View - Option A)

**Steps:**
1. **Create Component:** `components/TechnicianDashboard.tsx`
2. **Define Data Needs:** Fetch `/api/actors` and `/api/work-orders`
3. **Add Tab:** Extend `LumoApp.tsx` navigation with "Technicians" tab
4. **Implement Filters:** Search by name, filter by status, sort by last seen
5. **Add Actions:** "View on Map", "Assign Work Order"

**Component Structure:**
```typescript
export default function TechnicianDashboard({
  actors,
  workOrders,
  onViewOnMap
}: TechnicianDashboardProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  
  // Merge actors with assigned work orders
  const enrichedActors = actors.map(actor => ({
    ...actor,
    workOrder: workOrders.find(wo => wo.assigned_to === actor.actor_id)
  }));
  
  return (
    <div>
      {/* Search, filters, technician cards */}
    </div>
  );
}
```

The modular architecture allows independent dashboard development without affecting existing features.

## 🔌 Part 4: API Contract

See **[API_SPEC.md](./API_SPEC.md)** for the complete API documentation.

**Key Endpoints Defined:**

1. **Live Positions:**
   - `GET /api/actors` - All actors with positions
   - `GET /api/actors/:id/position` - Single actor detail
   - `GET /api/floors/:id/positions` - Floor-specific view

2. **Zone Events:**
   - `GET /api/actors/:id/zone-events` - Actor movement history
   - `GET /api/zones/:id/events` - Zone access log

3. **Alerts:**
   - `GET /api/alerts` - List with filtering
   - `PATCH /api/alerts/:id/acknowledge` - Acknowledge alert

The API spec includes:
- Request/response examples in JSON
- Query parameter documentation
- HTTP status codes
- UI usage patterns for each endpoint
- Future WebSocket enhancement path

## 🎨 UI/UX Highlights

### Spatial UX Decisions

1. **Coordinate Mapping:**
   - Used Leaflet's Simple CRS to avoid dealing with real-world geo projections
   - Local coordinates (0-80, 0-60) map directly to visual space
   - Bounds automatically fit to screen on mount

2. **Zone Visual Hierarchy:**
   - Restricted zones: Red with 30% opacity
   - Work zones: Blue with 20% opacity
   - Common zones: Green with 20% opacity
   - Clear labels in popups on hover

3. **Actor Markers:**
   - Custom SVG icons with pulsing center dot
   - Selected actor gets larger red marker
   - Popups show "last seen" in human-readable format ("5m ago")

4. **Floor Navigation:**
   - Prominent floor switcher in header (always visible)
   - Instant filtering of actors/zones on switch
   - Future: Add floor plan overlay images

### Operational Dashboard Design

- **Information Hierarchy:** Alert type → Title → Details → Actions
- **Visual Urgency:** Critical alerts use red borders + badges
- **Action Clarity:** Each alert has 1-2 primary actions (no clutter)
- **Filter Persistence:** Filters stay applied during navigation
- **Responsive Stats:** Live counts update on filter changes

## 🏗️ Code Quality & Patterns

### TypeScript
- Strict types for all data models (`lib/types.ts`)
- No `any` types
- Proper interface definitions for component props

### Component Architecture
- **Container/Presenter Pattern:** `LumoApp.tsx` orchestrates data, presentational components render UI
- **Client Components:** Map components use `'use client'` directive (Leaflet needs browser APIs)
- **Dynamic Imports:** Map components loaded dynamically to avoid SSR issues

### State Management
- React `useState` for local UI state (filters, selections)
- API data cached in parent component state
- Future: Migrate to React Query for caching & optimistic updates

### Utilities
- Coordinate transformations centralized in `lib/utils.ts`
- Date formatting with relative time ("5m ago")
- Zone color logic abstracted for consistency

## 🚧 Production Readiness Considerations

### What's Implemented (MVP)
- ✅ Core map rendering with live positions
- ✅ Zone creation, editing, deletion
- ✅ Alerts dashboard with filtering
- ✅ API contracts defined
- ✅ TypeScript strict mode
- ✅ Responsive layouts
- ✅ Mock data API routes

### Production Gaps (Noted for Next Phase)
- ⚠️ **Authentication:** No login system (would use NextAuth.js + JWT)
- ⚠️ **Real Data Persistence:** Currently uses mock APIs (needs PostgreSQL + Prisma)
- ⚠️ **WebSockets:** Polling instead of real-time streams (would add Socket.io)
- ⚠️ **Error Handling:** Basic try/catch (needs global error boundary + toast notifications)
- ⚠️ **Testing:** No automated tests (would add Vitest + Testing Library)
- ⚠️ **Zone Versioning:** Designed but not implemented
- ⚠️ **Performance:** No virtualization for large lists (would add react-window)

## 📝 Development Notes

### Why Leaflet?
- **No API Key Required:** Works offline, no vendor lock-in
- **Simple CRS Support:** Perfect for indoor maps (no need for Web Mercator projection)
- **Lightweight:** Small bundle size vs. Mapbox GL JS
- **Mature Ecosystem:** React-Leaflet provides clean React bindings

### Why Not Canvas/SVG?
- **Zooming/Panning:** Leaflet provides built-in pan/zoom controls
- **Marker Management:** Automatic clustering available via plugins
- **Event Handling:** Simplified click/hover events
- **Future Scalability:** Can add tile layers for high-res floor plans

### Mock Data Design
- **Realistic Coordinates:** Points placed within zone polygons
- **Temporal Coherence:** Timestamps within last few hours
- **Cross-References:** Actors reference zones, alerts reference actors/zones
- **Edge Cases:** Mix of acknowledged/unacknowledged, different alert types

## 🔮 Future Enhancements

### Short-Term (Next Sprint)
1. **Real-time Updates:** Replace polling with WebSocket subscriptions
2. **Work Order Integration:** Add technician dashboard (Option A)
3. **Asset Visit History:** Add asset dashboard (Option C)
4. **Mobile Responsive:** Optimize for tablet/phone views
5. **Zone History:** Implement versioning timeline

### Medium-Term (Next Quarter)
1. **Floor Plan Overlays:** Upload PNG/SVG floor plans as base layer
2. **Geofencing Alerts:** Set up automatic alerts on zone entry/exit
3. **Analytics Dashboard:** Aggregate dwell time, zone utilization
4. **Export Reports:** PDF/CSV export for compliance audits
5. **Multi-Facility:** Support multiple buildings with facility switcher

### Long-Term (Product Vision)
1. **3D View:** Three.js integration for multi-floor visualization
2. **Predictive Analytics:** ML models for anomaly detection
3. **Mobile App:** React Native app for technician self-service
4. **Integration Hub:** Zapier/webhooks for third-party CMMS integration

## 📦 Deployment

### Build for Production
```bash
npm run build
npm start
```

### Environment Variables
Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=https://api.lumo.example.com
NEXT_PUBLIC_WS_URL=wss://api.lumo.example.com
```

### Recommended Stack
- **Hosting:** Vercel (zero-config Next.js deployment)
- **Database:** Supabase (Postgres + real-time subscriptions)
- **Auth:** Clerk or NextAuth.js
- **Monitoring:** Sentry (error tracking)
- **Analytics:** PostHog (product analytics)

## 🤝 Contributing

This is a take-home assignment submission. For production collaboration:
1. Follow conventional commits
2. Add tests for new features
3. Update API_SPEC.md for endpoint changes
4. Run `npm run lint` before committing

## 📄 License

MIT (for demonstration purposes)

---

**Built with ❤️ for Lumo's Product Engineer take-home assignment**

Total development time: ~6 hours (as per guidelines)
