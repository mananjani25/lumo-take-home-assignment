# Lumo API Contract Specification

This document defines the REST API endpoints required for the Lumo indoor location intelligence platform, including live position tracking, zone event management, and operational dashboards.

## Base URL
```
https://api.lumo.example.com/v1
```

---

## 1. Live Position & Actor Tracking

### GET /api/actors
Get all actors with their current positions and zone information.

**Request:**
```http
GET /api/actors
```

**Response:** `200 OK`
```json
[
  {
    "actor_id": "tech-001",
    "name": "Maria Chen",
    "x": 15.2,
    "y": 25.8,
    "floor_id": "floor-1",
    "last_seen": "2026-02-26T14:23:15Z",
    "current_zone_id": "zone-001",
    "current_zone_name": "North Corridor"
  }
]
```

**UI Usage:**  
The frontend calls this endpoint on initial load and polls it every 5-10 seconds to update actor positions on the live map. When new data arrives, markers are smoothly repositioned using CSS transitions.

---

### GET /api/actors/:id/position
Get the current position of a specific actor.

**Request:**
```http
GET /api/actors/tech-001/position
```

**Response:** `200 OK`
```json
{
  "actor_id": "tech-001",
  "name": "Maria Chen",
  "x": 15.2,
  "y": 25.8,
  "floor_id": "floor-1",
  "last_seen": "2026-02-26T14:23:15Z",
  "current_zone_id": "zone-001",
  "current_zone_name": "North Corridor",
  "status": "active"
}
```

**UI Usage:**  
When a supervisor clicks on a specific technician from a list or search result, the UI fetches detailed position data and centers the map on that actor with a highlighted marker.

---

### GET /api/floors/:id/positions
Get all positions for a specific floor (actors and assets).

**Request:**
```http
GET /api/floors/floor-1/positions
```

**Query Parameters:**
- `include_assets` (boolean, optional): Include asset positions
- `active_only` (boolean, optional): Only return actors seen in last N minutes

**Response:** `200 OK`
```json
{
  "floor_id": "floor-1",
  "actors": [
    {
      "actor_id": "tech-001",
      "name": "Maria Chen",
      "x": 15.2,
      "y": 25.8,
      "last_seen": "2026-02-26T14:23:15Z",
      "current_zone_id": "zone-001",
      "current_zone_name": "North Corridor"
    }
  ],
  "assets": [
    {
      "asset_id": "asset-001",
      "name": "MRI-1",
      "x": 45.0,
      "y": 35.0,
      "status": "operational"
    }
  ]
}
```

**UI Usage:**  
When switching between floors in the map view, the UI fetches all positions for that floor to render actors and assets efficiently without redundant global queries.

---

## 2. Zone Events & History

### GET /api/actors/:id/zone-events
Retrieve zone entry/exit events for a specific actor.

**Request:**
```http
GET /api/actors/tech-001/zone-events?from=2026-02-26T08:00:00Z&to=2026-02-26T16:00:00Z&limit=100
```

**Query Parameters:**
- `from` (ISO timestamp, required): Start time
- `to` (ISO timestamp, required): End time
- `limit` (integer, optional): Max results (default: 100)
- `zone_id` (string, optional): Filter by specific zone

**Response:** `200 OK`
```json
{
  "actor_id": "tech-001",
  "actor_name": "Maria Chen",
  "events": [
    {
      "event_id": "evt-12345",
      "event_type": "zone_enter",
      "zone_id": "zone-002",
      "zone_name": "MRI Room A",
      "timestamp": "2026-02-26T14:15:30Z",
      "duration_seconds": null
    },
    {
      "event_id": "evt-12344",
      "event_type": "zone_exit",
      "zone_id": "zone-001",
      "zone_name": "North Corridor",
      "timestamp": "2026-02-26T14:15:25Z",
      "duration_seconds": 1800
    }
  ],
  "total_count": 45,
  "page": 1
}
```

**UI Usage:**  
Powers the "Activity Timeline" view in technician detail panels. When a supervisor clicks on a technician, a side panel shows their zone movement history as a timeline visualization with color-coded zones.

---

### GET /api/zones/:id/events
Get all events for a specific zone (all actors).

**Request:**
```http
GET /api/zones/zone-004/events?from=2026-02-26T00:00:00Z&to=2026-02-26T23:59:59Z
```

**Response:** `200 OK`
```json
{
  "zone_id": "zone-004",
  "zone_name": "Supply Closet",
  "zone_type": "restricted",
  "events": [
    {
      "event_id": "evt-56789",
      "event_type": "zone_enter",
      "actor_id": "tech-003",
      "actor_name": "Sarah Kim",
      "timestamp": "2026-02-26T14:20:05Z",
      "authorized": false
    }
  ]
}
```

**UI Usage:**  
Used in the "Zone Audit" dashboard to investigate who entered restricted zones. Clicking on a zone from the zone editor opens a detailed access log.

---

## 3. Alerts & Notifications

### GET /api/alerts
Get all active alerts with filtering.

**Request:**
```http
GET /api/alerts?status=unacknowledged&type=restricted_zone_breach&limit=50
```

**Query Parameters:**
- `status` (string, optional): `all`, `unacknowledged`, `acknowledged`
- `type` (string, optional): Filter by alert type
- `from` (ISO timestamp, optional): Start time
- `to` (ISO timestamp, optional): End time
- `limit` (integer, optional): Max results

**Response:** `200 OK`
```json
[
  {
    "alert_id": "alert-001",
    "type": "restricted_zone_breach",
    "severity": "high",
    "title": "Unauthorized access to Equipment Room",
    "actor_id": "tech-004",
    "actor_name": "David Brown",
    "zone_id": "zone-006",
    "zone_name": "Equipment Room",
    "occurred_at": "2026-02-26T14:18:45Z",
    "acknowledged": false,
    "acknowledged_by": null,
    "acknowledged_at": null
  }
]
```

**UI Usage:**  
The Alerts Dashboard calls this endpoint on mount and polls every 15 seconds for new alerts. Unacknowledged alerts trigger browser notifications. The "View on Map" button switches tabs and highlights the actor/zone.

---

### PATCH /api/alerts/:id/acknowledge
Acknowledge an alert.

**Request:**
```http
PATCH /api/alerts/alert-001/acknowledge
Content-Type: application/json

{
  "acknowledged_by": "supervisor-001",
  "notes": "Reviewed and authorized"
}
```

**Response:** `200 OK`
```json
{
  "alert_id": "alert-001",
  "acknowledged": true,
  "acknowledged_by": "supervisor-001",
  "acknowledged_at": "2026-02-26T14:25:00Z"
}
```

**UI Usage:**  
When a supervisor clicks "Acknowledge" on an alert, the UI immediately grays out the alert card for optimistic feedback, then confirms via this endpoint. Failed requests revert the UI state.

---

## 4. Asset Visit History (Dashboard Option C)

### GET /api/assets/:id/visits
Get visit history for a specific asset.

**Request:**
```http
GET /api/assets/asset-001/visits?from=2026-02-26T00:00:00Z&to=2026-02-26T23:59:59Z&proximity=2.0
```

**Query Parameters:**
- `from` (ISO timestamp, required): Start time
- `to` (ISO timestamp, required): End time
- `proximity` (float, optional): Max distance in meters (default: 2.0)

**Response:** `200 OK`
```json
{
  "asset_id": "asset-001",
  "asset_name": "MRI-1",
  "visits": [
    {
      "visit_id": "visit-123",
      "actor_id": "tech-001",
      "actor_name": "Maria Chen",
      "start_ts": "2026-02-26T14:00:00Z",
      "end_ts": "2026-02-26T14:45:00Z",
      "duration_seconds": 2700,
      "min_distance_m": 0.8,
      "work_order_id": "wo-123"
    }
  ],
  "total_visits": 5,
  "total_duration_seconds": 12600
}
```

**UI Usage:**  
Powers the "Asset Visit History" dashboard. Supervisors select an asset from a dropdown, choose a date range, and see a chronological list of who worked on/near it with duration and associated work orders.

---

## 5. Zones (CRUD)

### GET /api/zones
Get all zones with optional floor filtering.

**Request:**
```http
GET /api/zones?floor_id=floor-1
```

**Response:** `200 OK`
```json
[
  {
    "zone_id": "zone-001",
    "floor_id": "floor-1",
    "name": "North Corridor",
    "type": "common",
    "polygon": [[5, 15], [25, 15], [25, 35], [5, 35]],
    "created_at": "2026-01-15T10:00:00Z",
    "updated_at": "2026-01-15T10:00:00Z"
  }
]
```

---

### POST /api/zones
Create a new zone.

**Request:**
```http
POST /api/zones
Content-Type: application/json

{
  "floor_id": "floor-1",
  "name": "Storage Room B",
  "type": "restricted",
  "polygon": [[30, 10], [40, 10], [40, 20], [30, 20]]
}
```

**Response:** `201 Created`
```json
{
  "zone_id": "zone-007",
  "floor_id": "floor-1",
  "name": "Storage Room B",
  "type": "restricted",
  "polygon": [[30, 10], [40, 10], [40, 20], [30, 20]],
  "created_at": "2026-02-26T14:30:00Z",
  "updated_at": "2026-02-26T14:30:00Z"
}
```

**UI Usage:**  
When a user finishes drawing a zone polygon and clicks "Save Zone", the UI sends the polygon coordinates and metadata to this endpoint, then refreshes the zone layer on the map.

---

### PUT /api/zones/:id
Update an existing zone.

**Request:**
```http
PUT /api/zones/zone-007
Content-Type: application/json

{
  "name": "Storage Room B - Updated",
  "type": "work",
  "polygon": [[30, 10], [45, 10], [45, 22], [30, 22]]
}
```

**Response:** `200 OK`
```json
{
  "zone_id": "zone-007",
  "floor_id": "floor-1",
  "name": "Storage Room B - Updated",
  "type": "work",
  "polygon": [[30, 10], [45, 10], [45, 22], [30, 22]],
  "updated_at": "2026-02-26T14:35:00Z"
}
```

---

### DELETE /api/zones/:id
Delete a zone.

**Request:**
```http
DELETE /api/zones/zone-007
```

**Response:** `204 No Content`

---

## API Usage Patterns in the UI

### 1. Live Map View
- **On mount:** Fetch `/api/actors` and `/api/zones?floor_id={currentFloor}`
- **Polling:** Call `/api/floors/{currentFloor}/positions` every 10 seconds
- **On floor switch:** Fetch `/api/floors/{newFloor}/positions`
- **On actor click:** Optionally fetch `/api/actors/{id}/zone-events` for recent activity

### 2. Zone Editor
- **On mount:** Fetch `/api/zones?floor_id={currentFloor}`
- **On save:** POST `/api/zones` with polygon data
- **On edit:** PUT `/api/zones/{id}` with updated data
- **On delete:** DELETE `/api/zones/{id}` after confirmation

### 3. Alerts Dashboard
- **On mount:** Fetch `/api/alerts?status=unacknowledged`
- **Polling:** Refresh `/api/alerts` every 15 seconds
- **On acknowledge:** PATCH `/api/alerts/{id}/acknowledge`
- **On "View on Map":** Navigate to map view with actor_id in state

### 4. Adding Future Dashboards
When adding a second dashboard (e.g., Technician View - Option A):
1. Create a new React component (`TechnicianDashboard.tsx`)
2. Define required API endpoints (e.g., `GET /api/actors` + `GET /api/work-orders`)
3. Add a new tab in the main app navigation
4. Use the same polling/filtering patterns as the Alerts Dashboard

The modular component structure allows dashboards to be developed independently and composed into the main application without coupling.

---

## Error Responses

All endpoints follow consistent error response format:

```json
{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Actor with ID 'tech-999' not found",
    "details": {}
  }
}
```

**Common HTTP Status Codes:**
- `200 OK`: Successful GET/PUT/PATCH
- `201 Created`: Successful POST
- `204 No Content`: Successful DELETE
- `400 Bad Request`: Invalid input data
- `404 Not Found`: Resource doesn't exist
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `500 Internal Server Error`: Server-side error

---

## WebSocket Alternative (Future Enhancement)

For real-time position updates without polling:

```
ws://api.lumo.example.com/v1/stream/positions?floor_id=floor-1
```

**Message Format:**
```json
{
  "type": "position_update",
  "actor_id": "tech-001",
  "x": 15.5,
  "y": 26.1,
  "floor_id": "floor-1",
  "timestamp": "2026-02-26T14:23:20Z"
}
```

The UI would subscribe to the WebSocket on mount and update markers in real-time, eliminating polling overhead.
