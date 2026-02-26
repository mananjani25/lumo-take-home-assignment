'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Actor, Zone, Alert, Asset } from '@/lib/types';
import AlertsDashboard from '@/components/AlertsDashboard';

// Import map components dynamically to avoid SSR issues with Leaflet
const IndoorMap = dynamic(() => import('@/components/IndoorMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-gray-100">
      <div className="text-gray-500">Loading map...</div>
    </div>
  ),
});

const ZoneEditor = dynamic(() => import('@/components/ZoneEditor'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-gray-100">
      <div className="text-gray-500">Loading editor...</div>
    </div>
  ),
});

type Tab = 'map' | 'zones' | 'alerts';

export default function LumoApp() {
  const [activeTab, setActiveTab] = useState<Tab>('map');
  const [currentFloor, setCurrentFloor] = useState('floor-1');
  const [selectedActorId, setSelectedActorId] = useState<string | null>(null);
  const [editingZone, setEditingZone] = useState<Zone | null>(null);
  
  // Data state
  const [actors, setActors] = useState<Actor[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  
  const [loading, setLoading] = useState(true);

  // Load data from API
  useEffect(() => {
    const loadData = async () => {
      try {
        const [actorsRes, zonesRes, alertsRes, assetsRes] = await Promise.all([
          fetch('/api/actors'),
          fetch('/api/zones'),
          fetch('/api/alerts'),
          fetch('/api/assets'),
        ]);

        const [actorsData, zonesData, alertsData, assetsData] = await Promise.all([
          actorsRes.json(),
          zonesRes.json(),
          alertsRes.json(),
          assetsRes.json(),
        ]);

        setActors(actorsData);
        setZones(zonesData);
        setAlerts(alertsData);
        setAssets(assetsData);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Handle zone operations
  const handleSaveZone = async (zone: Partial<Zone>) => {
    try {
      const response = await fetch('/api/zones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zone),
      });

      if (response.ok) {
        // In a real app, this would return the saved zone
        // For now, add it to local state
        setZones([...zones, zone as Zone]);
        setEditingZone(null);
        alert('Zone saved successfully!');
      }
    } catch (error) {
      console.error('Failed to save zone:', error);
      alert('Failed to save zone');
    }
  };

  const handleUpdateZone = async (zone: Zone) => {
    try {
      const response = await fetch('/api/zones', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zone),
      });

      if (response.ok) {
        setZones(zones.map(z => z.zone_id === zone.zone_id ? zone : z));
        setEditingZone(null);
        alert('Zone updated successfully!');
      }
    } catch (error) {
      console.error('Failed to update zone:', error);
      alert('Failed to update zone');
    }
  };

  const handleDeleteZone = async (zoneId: string) => {
    try {
      const response = await fetch(`/api/zones?id=${zoneId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setZones(zones.filter(z => z.zone_id !== zoneId));
        setEditingZone(null);
        alert('Zone deleted successfully!');
      }
    } catch (error) {
      console.error('Failed to delete zone:', error);
      alert('Failed to delete zone');
    }
  };

  // Handle alert acknowledgment
  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      const response = await fetch('/api/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alert_id: alertId, acknowledged: true }),
      });

      if (response.ok) {
        setAlerts(
          alerts.map(a => (a.alert_id === alertId ? { ...a, acknowledged: true } : a))
        );
      }
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  // Handle view on map from alerts
  const handleViewOnMap = (alert: Alert) => {
    // Find the actor's floor
    const actor = actors.find(a => a.actor_id === alert.actor_id);
    if (actor) {
      setCurrentFloor(actor.floor_id);
      setSelectedActorId(actor.actor_id);
      setActiveTab('map');
    }
  };

  // Available floors
  const floors = ['floor-1', 'floor-2'];

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">📍</div>
          <div className="text-2xl font-bold text-gray-800 mb-2">Loading Lumo...</div>
          <div className="text-gray-600">Indoor Location Intelligence</div>
          <div className="mt-6 flex gap-2 justify-center">
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse"></div>
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white shadow-2xl border-b-4 border-blue-800">
        <div className="px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center text-2xl">
                📍
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Lumo</h1>
                <p className="text-blue-100 text-sm font-medium">Indoor Location Intelligence Platform</p>
              </div>
            </div>
            {(activeTab === 'map' || activeTab === 'zones') && (
              <div className="flex gap-3 items-center bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg">
                <span className="text-blue-100 text-sm font-semibold">📐 Floor:</span>
                {floors.map(floor => (
                  <button
                    key={floor}
                    onClick={() => setCurrentFloor(floor)}
                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 transform hover:scale-105 ${
                      currentFloor === floor
                        ? 'bg-white text-blue-700 shadow-lg'
                        : 'bg-blue-500/80 text-white hover:bg-blue-400 shadow-md'
                    }`}
                  >
                    {floor === 'floor-1' ? '🏢 Floor 1' : '🏢 Floor 2'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-t border-blue-500/50">
          <button
            onClick={() => setActiveTab('map')}
            className={`px-8 py-3.5 text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'map'
                ? 'bg-gradient-to-br from-gray-50 to-gray-100 text-blue-700 border-b-4 border-blue-600 shadow-lg'
                : 'text-blue-50 hover:bg-blue-600/50 hover:text-white'
            }`}
          >
            <span className="text-base">🗺️</span>
            Live Map
          </button>
          <button
            onClick={() => setActiveTab('zones')}
            className={`px-8 py-3.5 text-sm font-bold transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'zones'
                ? 'bg-gradient-to-br from-gray-50 to-gray-100 text-blue-700 border-b-4 border-blue-600 shadow-lg'
                : 'text-blue-50 hover:bg-blue-600/50 hover:text-white'
            }`}
          >
            <span className="text-base">✏️</span>
            Zone Editor
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-8 py-3.5 text-sm font-bold transition-all duration-200 relative flex items-center gap-2 ${
              activeTab === 'alerts'
                ? 'bg-gradient-to-br from-gray-50 to-gray-100 text-blue-700 border-b-4 border-blue-600 shadow-lg'
                : 'text-blue-50 hover:bg-blue-600/50 hover:text-white'
            }`}
          >
            <span className="text-base">🚨</span>
            Alerts
            {alerts.filter(a => !a.acknowledged).length > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center shadow-lg animate-pulse">
                {alerts.filter(a => !a.acknowledged).length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'map' && (
          <IndoorMap
            actors={actors}
            zones={zones}
            assets={assets}
            floorId={currentFloor}
            selectedActorId={selectedActorId}
            onActorClick={setSelectedActorId}
            editingZoneId={editingZone?.zone_id ?? null}
          />
        )}

        {activeTab === 'zones' && (
          <ZoneEditor
            floorId={currentFloor}
            zones={zones}
            onSave={handleSaveZone}
            onUpdate={handleUpdateZone}
            onDelete={handleDeleteZone}
            onCancel={() => setEditingZone(null)}
            editingZone={editingZone}
            onZoneSelect={setEditingZone}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsDashboard
            alerts={alerts}
            onViewOnMap={handleViewOnMap}
            onAcknowledge={handleAcknowledgeAlert}
          />
        )}
      </main>
    </div>
  );
}
