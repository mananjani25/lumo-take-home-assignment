'use client';

import { useState, useEffect } from 'react';
import { MapContainer, Polygon, useMapEvents, useMap } from 'react-leaflet';
import { LatLngBounds, CRS } from 'leaflet';
import { Zone } from '@/lib/types';
import { localToLatLng, getZoneColor, getZoneOpacity, FLOOR_BOUNDS } from '@/lib/utils';

interface ZoneEditorProps {
  floorId: string;
  zones: Zone[];
  onSave: (zone: Partial<Zone>) => void;
  onUpdate: (zone: Zone) => void;
  onDelete: (zoneId: string) => void;
  onCancel: () => void;
  editingZone?: Zone | null;
  onZoneSelect?: (zone: Zone) => void;
}

function DrawingLayer({
  points,
  onAddPoint,
}: {
  points: [number, number][];
  onAddPoint: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click: (e) => {
      onAddPoint(e.latlng.lat, e.latlng.lng);
    },
  });

  if (points.length === 0) return null;

  return (
    <Polygon
      positions={points}
      pathOptions={{
        color: '#3b82f6',
        fillColor: '#3b82f6',
        fillOpacity: 0.3,
        weight: 3,
        dashArray: '10, 5',
      }}
    />
  );
}

// Component to fit bounds on editing zone
function FitToZone({ zone }: { zone: Zone | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (zone && zone.polygon.length > 0) {
      const positions = zone.polygon.map(([x, y]) => localToLatLng(x, y));
      const bounds = new LatLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [zone, map]);
  
  return null;
}

export default function ZoneEditor({
  floorId,
  zones,
  onSave,
  onUpdate,
  onDelete,
  onCancel,
  editingZone,
  onZoneSelect,
}: ZoneEditorProps) {
  const [drawingPoints, setDrawingPoints] = useState<[number, number][]>([]);
  const [zoneName, setZoneName] = useState(editingZone?.name || '');
  const [zoneType, setZoneType] = useState<'common' | 'work' | 'restricted'>(
    editingZone?.type || 'common'
  );
  const [isDrawing, setIsDrawing] = useState(!editingZone);

  // Update state when editingZone changes
  useEffect(() => {
    if (editingZone) {
      setZoneName(editingZone.name);
      setZoneType(editingZone.type);
      setIsDrawing(false);
    }
  }, [editingZone]);

  const handleAddPoint = (lat: number, lng: number) => {
    if (!isDrawing) return;
    
    // Convert Leaflet coordinates back to local coordinates
    const x = lng;
    const y = lat;
    
    setDrawingPoints([...drawingPoints, [y, x]]);
  };

  const handleFinishDrawing = () => {
    if (drawingPoints.length < 3) {
      alert('A zone must have at least 3 points');
      return;
    }
    setIsDrawing(false);
  };

  const handleSave = () => {
    if (!zoneName.trim()) {
      alert('Please enter a zone name');
      return;
    }

    if (editingZone) {
      // Update existing zone
      onUpdate({
        ...editingZone,
        name: zoneName,
        type: zoneType,
      });
    } else {
      // Create new zone
      if (drawingPoints.length < 3) {
        alert('Please draw a zone with at least 3 points');
        return;
      }

      const newZone: Partial<Zone> = {
        zone_id: `zone-${Date.now()}`,
        floor_id: floorId,
        name: zoneName,
        type: zoneType,
        polygon: drawingPoints.map(([y, x]) => [x, y]),
      };

      onSave(newZone);
    }

    handleReset();
  };

  const handleReset = () => {
    setDrawingPoints([]);
    setZoneName('');
    setZoneType('common');
    setIsDrawing(true);
  };

  const handleDeleteZone = () => {
    if (editingZone && confirm(`Are you sure you want to delete "${editingZone.name}"?`)) {
      onDelete(editingZone.zone_id);
      handleReset();
    }
  };

  return (
    <div className="h-full flex flex-row">
      {/* Left Panel - Editor Controls */}
      <div className="w-1/2 bg-gradient-to-br from-white to-gray-50 border-r-2 border-gray-200 p-6 space-y-4 shadow-lg overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <span className="text-2xl">{editingZone ? '✏️' : '➕'}</span>
            {editingZone ? 'Edit Zone' : 'Create New Zone'}
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-red-600 text-2xl font-bold transition-colors"
          >
            ✕
          </button>
        </div>

        {isDrawing && !editingZone && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-xl p-4 text-sm text-blue-900 shadow-md">
            <div className="flex items-start gap-3">
              <span className="text-2xl">👆</span>
              <div>
                <p className="font-bold mb-1">Click on the map to add points</p>
                <p className="text-blue-700">Add at least 3 points to create a zone polygon</p>
                <div className="mt-3 inline-block bg-blue-200 px-3 py-1 rounded-lg">
                  <strong className="text-blue-900">Points added: {drawingPoints.length}</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {!isDrawing && !editingZone && (
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-300 rounded-xl p-4 text-sm text-purple-900 shadow-md">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🖱️</span>
              <div>
                <p className="font-bold mb-1">Click on any zone to edit it</p>
                <p className="text-purple-700">You can modify the name, type, or delete the zone</p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
              <span>🏷️</span>
              Zone Name
            </label>
            <input
              type="text"
              value={zoneName}
              onChange={(e) => setZoneName(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold shadow-sm transition-all"
              placeholder="Enter zone name"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
              <span>🎨</span>
              Zone Type
            </label>
            <select
              value={zoneType}
              onChange={(e) => setZoneType(e.target.value as 'common' | 'work' | 'restricted')}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-bold shadow-sm transition-all"
            >
              <option value="common">🟢 Common Area</option>
              <option value="work">🔵 Work Zone</option>
              <option value="restricted">🔴 Restricted Zone</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          {!editingZone && isDrawing && drawingPoints.length >= 3 && (
            <button
              onClick={handleFinishDrawing}
              className="flex-1 px-5 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-bold shadow-lg transform hover:scale-105"
            >
              ✓ Finish Drawing
            </button>
          )}
          
          {!isDrawing && (
            <>
              <button
                onClick={handleSave}
                className="flex-1 px-5 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all font-bold shadow-lg transform hover:scale-105"
              >
                💾 Save Zone
              </button>
              
              {!editingZone && (
                <button
                  onClick={handleReset}
                  className="px-5 py-3 bg-gradient-to-r from-gray-300 to-gray-400 text-gray-800 rounded-lg hover:from-gray-400 hover:to-gray-500 transition-all font-bold shadow-md transform hover:scale-105"
                >
                  🔄 Reset
                </button>
              )}
            </>
          )}

          {editingZone && (
            <button
              onClick={handleDeleteZone}
              className="px-5 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-all font-bold shadow-lg transform hover:scale-105"
            >
              🗑️ Delete
            </button>
          )}
        </div>
      </div>

      {/* Right Panel - Map Preview */}
      <div className="w-1/2 relative">
        {editingZone && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-[1000] bg-yellow-500 text-white px-6 py-3 rounded-xl shadow-2xl font-bold text-sm border-2 border-yellow-600 animate-pulse">
            ✏️ Editing: {editingZone.name}
          </div>
        )}
        <MapContainer
          center={[30, 40]}
          zoom={2}
          style={{ height: '100%', width: '100%', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
          crs={CRS.Simple}
          minZoom={1}
          maxZoom={4}
          attributionControl={false}
        >
          {/* Fit to editing zone */}
          <FitToZone zone={editingZone || null} />
          
          {/* Existing zones */}
          {zones
            .filter(z => z.floor_id === floorId)
            .map((zone) => {
              const positions = zone.polygon.map(([x, y]) => localToLatLng(x, y));
              const color = getZoneColor(zone.type);
              const opacity = getZoneOpacity(zone.type);
              const isEditing = editingZone?.zone_id === zone.zone_id;
              
              return (
                <Polygon
                  key={zone.zone_id}
                  positions={positions}
                  pathOptions={{
                    color: isEditing ? '#fbbf24' : color,
                    fillColor: isEditing ? '#fbbf24' : color,
                    fillOpacity: isEditing ? 0.5 : opacity,
                    weight: isEditing ? 5 : 2,
                    dashArray: isEditing ? '10, 5' : undefined,
                  }}
                  eventHandlers={{
                    click: () => {
                      if (!isDrawing && onZoneSelect) {
                        onZoneSelect(zone);
                      }
                    },
                  }}
                />
              );
            })}

          {/* Drawing layer */}
          {isDrawing && !editingZone && (
            <DrawingLayer points={drawingPoints} onAddPoint={handleAddPoint} />
          )}
        </MapContainer>
      </div>
    </div>
  );
}
