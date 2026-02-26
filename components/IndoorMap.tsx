'use client';

import { MapContainer, TileLayer, Marker, Popup, Polygon, Tooltip, useMap } from 'react-leaflet';
import { Icon, CRS, LatLngBounds } from 'leaflet';
import { useEffect, useMemo } from 'react';
import { Actor, Zone, Asset } from '@/lib/types';
import { localToLatLng, formatTimestamp, getZoneColor, getZoneOpacity, FLOOR_BOUNDS } from '@/lib/utils';

interface IndoorMapProps {
  actors: Actor[];
  zones: Zone[];
  assets?: Asset[];
  floorId: string;
  selectedActorId?: string | null;
  onActorClick?: (actorId: string) => void;
  editMode?: boolean;
  onZoneClick?: (zone: Zone) => void;
  editingZoneId?: string | null;
}

// Component to fit bounds
function FitBounds() {
  const map = useMap();
  
  useEffect(() => {
    const bounds = new LatLngBounds(
      [FLOOR_BOUNDS.minY, FLOOR_BOUNDS.minX],
      [FLOOR_BOUNDS.maxY, FLOOR_BOUNDS.maxX]
    );
    map.fitBounds(bounds);
  }, [map]);
  
  return null;
}

export default function IndoorMap({
  actors,
  zones,
  assets = [],
  floorId,
  selectedActorId,
  onActorClick,
  editMode = false,
  onZoneClick,
  editingZoneId,
}: IndoorMapProps) {
  // Filter actors and zones for the current floor
  const floorActors = actors.filter(a => a.floor_id === floorId);
  const floorZones = zones.filter(z => z.floor_id === floorId);
  const floorAssets = assets.filter(a => a.floor_id === floorId);

  // Create custom icons
  const actorIcon = useMemo(() => new Icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
        <defs>
          <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
            <feOffset dx="0" dy="2" result="offsetblur"/>
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.3"/>
            </feComponentTransfer>
            <feMerge>
              <feMergeNode/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx="18" cy="18" r="14" fill="#3b82f6" stroke="white" stroke-width="3" filter="url(#shadow)"/>
        <circle cx="18" cy="18" r="5" fill="white">
          <animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite"/>
        </circle>
      </svg>
    `),
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  }), []);

  const selectedActorIcon = useMemo(() => new Icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle cx="22" cy="22" r="18" fill="#ef4444" stroke="white" stroke-width="4" filter="url(#glow)">
          <animate attributeName="r" values="17;19;17" dur="1.5s" repeatCount="indefinite"/>
        </circle>
        <circle cx="22" cy="22" r="6" fill="white">
          <animate attributeName="opacity" values="1;0.5;1" dur="1.5s" repeatCount="indefinite"/>
        </circle>
      </svg>
    `),
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  }), []);

  const assetIcon = useMemo(() => new Icon({
    iconUrl: 'data:image/svg+xml;base64,' + btoa(`
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
        <defs>
          <linearGradient id="assetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#8b5cf6;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#6366f1;stop-opacity:1" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="20" height="20" fill="url(#assetGrad)" stroke="white" stroke-width="2" rx="3"/>
        <rect x="12" y="12" width="8" height="8" fill="white" opacity="0.8"/>
      </svg>
    `),
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  }), []);

  return (
    <div className="h-full w-full relative">
      {/* Live Indicator */}
      <div className="absolute top-4 left-4 z-[1000] bg-green-500 text-white px-4 py-2 rounded-full shadow-lg font-bold text-xs flex items-center gap-2 animate-pulse">
        <div className="w-2 h-2 bg-white rounded-full"></div>
        LIVE
      </div>

      {/* Floor Indicator */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-blue-600 text-white px-6 py-3 rounded-xl shadow-2xl font-bold text-sm border-2 border-white">
        🏢 {floorId === 'floor-1' ? 'Floor 1' : 'Floor 2'}
        <div className="text-xs font-normal text-blue-100 mt-0.5">
          {floorActors.length} technician{floorActors.length !== 1 ? 's' : ''} • {floorZones.length} zones
        </div>
      </div>

      {/* Map Legend */}
      <div className="absolute top-4 right-4 z-[1000] bg-white/95 backdrop-blur-sm rounded-xl shadow-2xl p-4 border-2 border-gray-200">
        <h3 className="font-bold text-sm text-gray-800 mb-3 border-b-2 border-gray-200 pb-2">🗺️ Map Legend</h3>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md"></div>
            <span className="font-semibold text-gray-700">Technician</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-purple-600 border-2 border-white shadow-md"></div>
            <span className="font-semibold text-gray-700">Asset</span>
          </div>
          <div className="border-t border-gray-200 my-2"></div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-500 border border-green-600"></div>
            <span className="font-semibold text-gray-700">Common Zone</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-500 border border-blue-600"></div>
            <span className="font-semibold text-gray-700">Work Zone</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-500 border border-red-600"></div>
            <span className="font-semibold text-gray-700">Restricted Zone</span>
          </div>
        </div>
      </div>

      <MapContainer
        center={[30, 40]}
        zoom={2}
        style={{ height: '100%', width: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
        crs={CRS.Simple}
        minZoom={1}
        maxZoom={4}
        attributionControl={false}
      >
        <FitBounds />
        
        {/* Render zones */}
        {floorZones.map((zone) => {
          const positions = zone.polygon.map(([x, y]) => localToLatLng(x, y));
          const color = getZoneColor(zone.type);
          const opacity = getZoneOpacity(zone.type);
          const isEditing = editingZoneId === zone.zone_id;
          
          return (
            <Polygon
              key={zone.zone_id}
              positions={positions}
              pathOptions={{
                color: color,
                fillColor: color,
                fillOpacity: isEditing ? opacity + 0.3 : opacity,
                weight: isEditing ? 4 : 2.5,
                dashArray: isEditing ? '10, 5' : undefined,
              }}
              eventHandlers={{
                click: () => {
                  if (editMode && onZoneClick) {
                    onZoneClick(zone);
                  }
                },
                mouseover: (e) => {
                  if (!isEditing) {
                    e.target.setStyle({ weight: 4, fillOpacity: opacity + 0.1 });
                  }
                },
                mouseout: (e) => {
                  if (!isEditing) {
                    e.target.setStyle({ weight: 2.5, fillOpacity: opacity });
                  }
                },
              }}
            >
              <Tooltip
                permanent
                direction="center"
                className="zone-label"
              >
                <div className="font-bold text-sm text-gray-900 bg-white/90 px-2 py-1 rounded shadow-md border border-gray-300">
                  {zone.name}
                </div>
              </Tooltip>
              <Popup>
                <div className="text-sm min-w-[140px]">
                  <div className="font-bold text-base mb-1 text-purple-700">{zone.name}</div>
                  <div className="text-gray-600 capitalize bg-purple-50 px-2 py-1 rounded inline-block">
                    {zone.type}
                  </div>
                </div>
              </Popup>
            </Polygon>
          );
        })}

        {/* Render assets */}
        {floorAssets.map((asset) => {
          const position = localToLatLng(asset.x, asset.y);
          
          return (
            <Marker
              key={asset.asset_id}
              position={position}
              icon={assetIcon}
            >
              <Popup>
                <div className="text-sm min-w-[140px]">
                  <div className="font-bold text-base text-purple-700 mb-1">{asset.name}</div>
                  <div className="text-gray-600 bg-purple-50 px-2 py-1 rounded inline-block">
                    📦 Asset
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Render actors */}
        {floorActors.map((actor) => {
          const position = localToLatLng(actor.x, actor.y);
          const isSelected = actor.actor_id === selectedActorId;
          
          return (
            <Marker
              key={actor.actor_id}
              position={position}
              icon={isSelected ? selectedActorIcon : actorIcon}
              eventHandlers={{
                click: () => {
                  if (onActorClick) {
                    onActorClick(actor.actor_id);
                  }
                },
              }}
            >
              <Popup>
                <div className="text-sm min-w-[200px]">
                  <div className="font-bold text-lg mb-2 text-blue-700 border-b-2 border-blue-200 pb-1">
                    {actor.name}
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 font-semibold">🕒 Last seen:</span>
                      <span className="font-bold text-gray-900 bg-blue-50 px-2 py-1 rounded">
                        {formatTimestamp(actor.last_seen)}
                      </span>
                    </div>
                    {actor.current_zone_name && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 font-semibold">📍 Zone:</span>
                        <span className="font-bold text-gray-900 bg-green-50 px-2 py-1 rounded">
                          {actor.current_zone_name}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-xs text-gray-500 pt-1 border-t border-gray-200">
                      <span className="font-semibold">Position:</span>
                      <span className="font-mono">({actor.x.toFixed(1)}, {actor.y.toFixed(1)})</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
