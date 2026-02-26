# Lumo - Feature Overview

## 🗺️ Live Indoor Map

### Floor 1 Features
- **North Corridor** (Common zone) - Maria Chen currently present
- **MRI Room A** (Work zone) - James Wilson working, MRI-1 asset
- **CT Suite** (Work zone) - Sarah Kim present, CT-1 asset  
- **Supply Closet** (Restricted zone) - Empty

### Floor 2 Features
- **Imaging Lab** (Work zone) - David Brown present
- **Equipment Room** (Restricted zone) - Restricted zone breach alert active

### Map Interactions
1. **Click on Actor Markers** - View detailed popup with:
   - Technician name
   - Last seen time (relative, e.g., "5m ago")
   - Current zone name
   - Exact position coordinates

2. **Click on Zone Polygons** - View zone information:
   - Zone name
   - Zone type (Common/Work/Restricted)

3. **Switch Floors** - Use the Floor 1/Floor 2 buttons in the header
   - Map instantly updates to show that floor's actors, zones, and assets
   - Each floor maintains independent data

4. **Asset Markers** - Purple square markers showing equipment:
   - MRI-1, CT-1 on Floor 1
   - MRI-2 on Floor 2

---

## ✏️ Zone Editor

### Creating a New Zone

**Step-by-step:**
1. Click the "Zone Editor" tab
2. Click on the map to add polygon vertices
   - Each click adds a point
   - Points connect automatically
   - Need at least 3 points to form a zone
3. Click "Finish Drawing" when done
4. Enter zone properties:
   - **Name**: Enter a descriptive name
   - **Type**: Choose Common, Work, or Restricted
5. Click "Save Zone"
   
**Visual Feedback:**
- Drawing polygon shows as dashed blue outline
- Point count displayed in helper text
- Existing zones visible in background (grayed out)

### Editing an Existing Zone

1. Click on any zone on the editor map
2. Update the name or type in the form
3. Click "Save Zone" to confirm
4. Or click "Delete" to remove the zone (with confirmation)

### Zone Color Coding
- **Red** = Restricted zones (higher opacity for visibility)
- **Blue** = Work zones  
- **Green** = Common zones

---

## 🚨 Alerts Dashboard

### Real-World Scenario in Mock Data

**Active Alerts (5 total, 4 unacknowledged):**

1. **Restricted Zone Breach** (Critical)
   - David Brown entered Equipment Room without authorization
   - Status: Unacknowledged
   - Time: 14:18:45 (recent)

2. **SLA Risk** (Warning)
   - Maria Chen's work order approaching deadline
   - Work Order: wo-123 (MRI-1 Calibration)
   - Status: Unacknowledged

3. **Missing Signal** (Info)
   - James Wilson's signal lost for extended period
   - Last seen: 13:45:12
   - Status: ✓ Acknowledged

4. **Restricted Zone Breach** (Critical)
   - Sarah Kim multiple entries to Supply Closet
   - Status: Unacknowledged

5. **SLA Risk** (Warning)
   - James Wilson overdue maintenance task
   - Work Order: wo-087 (CT-1 Routine Maintenance)
   - Status: Unacknowledged

### Dashboard Features

**Stats Overview:**
- **Total**: 5 alerts
- **Pending**: 4 unacknowledged alerts
- **Critical**: 2 restricted zone breaches

**Filters Available:**
1. **Status Filter:**
   - All Alerts (shows everything)
   - Unacknowledged Only (default, shows 4)

2. **Type Filter:**
   - All Types (default)
   - Restricted Zone Breach (2 alerts)
   - SLA Risk (2 alerts)
   - Missing Signal (1 alert)

3. **Time Window:**
   - Last 1 hour
   - Last 6 hours
   - **Last 24 hours** (default, shows all 5)
   - Last 7 days

**Actions Per Alert:**
1. **"View on Map"** (Blue button)
   - Switches to Live Map tab
   - Changes to correct floor (if needed)
   - Highlights the actor with red marker
   - Centers map on actor position

2. **"Acknowledge"** (Gray button, only on unacknowledged)
   - Marks alert as reviewed
   - Adds green checkmark badge
   - Grays out alert card
   - Updates stats in real-time

### Try This User Flow:
1. Open Alerts Dashboard
2. Find "David Brown - Equipment Room" breach
3. Click "View on Map"
4. **Result:** Switches to Floor 2, David Brown highlighted in Imaging Lab
5. Return to Alerts tab
6. Click "Acknowledge" on the same alert
7. **Result:** Alert grays out, Pending count drops to 3

---

## 🎨 UI/UX Design Highlights

### Color System
- **Primary Blue** (#3b82f6): Active tabs, actor markers, buttons
- **Success Green** (#10b981): Common zones, acknowledged badges
- **Warning Yellow** (#fbbf24): SLA risk alerts, pending counts
- **Danger Red** (#ef4444): Restricted zones, critical alerts, selected actors
- **Info Gray** (#6b7280): Secondary text, acknowledged alerts

### Responsive Stats
All counters update in real-time:
- Acknowledging an alert immediately updates "Pending" count
- Changing filters updates "Showing X alerts" counter
- Floor switching shows actor count per floor

### Spatial Awareness
- **Relative Time:** "5m ago" instead of "14:23:15"
- **Human-Readable Positions:** Shown in popups but not prominent
- **Zone Names:** Always displayed instead of IDs
- **Visual Hierarchy:** Larger markers for selected actors

---

## 🔧 Technical Implementation

### Architecture Decisions

**1. Why Leaflet Over Mapbox?**
- No API key required → works offline
- Simple CRS perfect for indoor maps (no geo projection math)
- Lightweight (~40KB vs 200KB for Mapbox GL)
- Easy polygon drawing/editing

**2. Component Structure**
```
LumoApp (orchestrator)
├── IndoorMap (client component, dynamic import)
├── ZoneEditor (client component, dynamic import) 
└── AlertsDashboard (client component, simple)
```

**3. Data Flow**
```
API Routes (mock JSON)
    ↓
LumoApp (fetch on mount)
    ↓
Child Components (props)
    ↓
User Actions
    ↓
API Calls (optimistic updates)
    ↓
State Updates
```

### Performance Optimizations

1. **Dynamic Imports:** Map components only load client-side
2. **useMemo for Icons:** SVG icons created once, not re-rendered
3. **Filtered Data:** Only render actors/zones for current floor
4. **Optimistic UI:** Alert acknowledgment updates UI immediately

### Coordinate System

**Local Meters to Leaflet:**
```typescript
// Input: x=45.0, y=35.0 (meters from origin)
// Output: [35.0, 45.0] (LatLng for Leaflet)
localToLatLng(45.0, 35.0) // → [35, 45]
```

**Why it works:**
- Leaflet's Simple CRS doesn't apply projection
- [lat, lng] = [y, x] in our coordinate space
- Bounds fit to screen automatically

---

## 📊 Mock Data Realism

### Cross-Referenced Data
- Actors reference zones they're in
- Alerts reference actors and zones
- Work orders assigned to specific actors
- Assets placed within work zones

### Temporal Consistency
- All timestamps within last few hours (Feb 26, 2026)
- "Last seen" times vary (some recent, some older)
- Alert times logically sequenced

### Spatial Consistency
- Actor positions fall within their current zone polygons
- Assets positioned in center of work zones
- Zone polygons don't overlap (mostly)

---

## 🚀 Running Demo Scenarios

### Scenario 1: Zone Breach Investigation
1. Go to **Alerts Dashboard**
2. Filter: "Unacknowledged Only"
3. Find: "David Brown - Equipment Room breach"
4. Click: "View on Map"
5. Observe: Floor 2, David Brown location (near Equipment Room)
6. Return to Alerts
7. Click: "Acknowledge"
8. Observe: Alert marked as reviewed, critical count drops

### Scenario 2: Create Safety Zone
1. Go to **Zone Editor**
2. Select: Floor 1
3. Draw: Polygon around an empty area (e.g., bottom-left)
4. Name: "Quarantine Area"
5. Type: Restricted
6. Save: Zone appears in red
7. Go to **Live Map**
8. Observe: New red zone rendered on Floor 1

### Scenario 3: Multi-Floor Monitoring
1. Go to **Live Map**
2. Floor 1: Observe 3 actors (Maria, James, Sarah)
3. Switch: Floor 2
4. Observe: 1 actor (David)
5. Click: David's marker
6. Popup: Shows "Imaging Lab", last seen time
7. Switch: Back to Floor 1
8. Click: Maria's marker
9. Popup: Shows "North Corridor"

---

## 📝 Production Readiness

### What Works Today
✅ Full CRUD for zones  
✅ Real-time alert acknowledgment  
✅ Multi-floor navigation  
✅ Type-safe TypeScript  
✅ Responsive layouts  
✅ API contracts defined  

### Next Steps for Production
- [ ] Connect to real PostgreSQL database
- [ ] Add user authentication (NextAuth.js)
- [ ] Implement WebSocket for live updates
- [ ] Add automated tests (Vitest)
- [ ] Set up CI/CD pipeline
- [ ] Add error boundaries and logging
- [ ] Optimize for mobile devices

---

**Explore the app at [http://localhost:3000](http://localhost:3000)** 🚀
