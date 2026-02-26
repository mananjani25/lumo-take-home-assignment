// Core data types for Lumo indoor tracking system

export interface Actor {
  actor_id: string;
  name: string;
  x: number;
  y: number;
  floor_id: string;
  last_seen: string; // ISO timestamp
  current_zone_id: string | null;
  current_zone_name: string | null;
}

export interface Zone {
  zone_id: string;
  floor_id: string;
  name: string;
  type: 'common' | 'work' | 'restricted';
  polygon: [number, number][]; // Array of [x, y] coordinates
}

export interface Alert {
  alert_id: string;
  type: 'restricted_zone_breach' | 'sla_risk' | 'missing_signal';
  title: string;
  actor_id?: string;
  actor_name?: string;
  zone_id?: string;
  zone_name?: string;
  work_order_id?: string;
  last_seen?: string;
  occurred_at: string;
  acknowledged: boolean;
}

export interface Asset {
  asset_id: string;
  floor_id: string;
  x: number;
  y: number;
  name: string;
}

export interface Visit {
  actor_id: string;
  actor_name: string;
  start_ts: string;
  end_ts: string;
  duration_seconds: number;
  min_distance_m: number;
}

export interface AssetVisit {
  asset_id: string;
  asset_name: string;
  visits: Visit[];
}

export interface WorkOrder {
  work_order_id: string;
  title: string;
  status: 'in_progress' | 'pending';
  assigned_to: string; // actor_id
  due_at: string;
  created_at: string;
}
