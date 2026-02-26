'use client';

import { useState, useMemo } from 'react';
import { Alert } from '@/lib/types';
import { formatTimestamp, formatTime, getAlertTypeColor, formatAlertType } from '@/lib/utils';

interface AlertsDashboardProps {
  alerts: Alert[];
  onViewOnMap: (alert: Alert) => void;
  onAcknowledge: (alertId: string) => void;
}

export default function AlertsDashboard({
  alerts,
  onViewOnMap,
  onAcknowledge,
}: AlertsDashboardProps) {
  const [filter, setFilter] = useState<'all' | 'unacknowledged'>('unacknowledged');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [timeWindow, setTimeWindow] = useState<number>(24); // hours

  // Filter alerts
  const filteredAlerts = useMemo(() => {
    let filtered = alerts;

    // Filter by acknowledgment status
    if (filter === 'unacknowledged') {
      filtered = filtered.filter(a => !a.acknowledged);
    }

    // Filter by type
    if (typeFilter !== 'all') {
      filtered = filtered.filter(a => a.type === typeFilter);
    }

    // Filter by time window
    const now = new Date();
    const cutoff = new Date(now.getTime() - timeWindow * 60 * 60 * 1000);
    filtered = filtered.filter(a => new Date(a.occurred_at) > cutoff);

    // Sort by most recent first
    return filtered.sort((a, b) => 
      new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime()
    );
  }, [alerts, filter, typeFilter, timeWindow]);

  // Get unique alert types
  const alertTypes = useMemo(() => {
    return Array.from(new Set(alerts.map(a => a.type)));
  }, [alerts]);

  // Stats
  const stats = useMemo(() => {
    const total = alerts.length;
    const unacknowledged = alerts.filter(a => !a.acknowledged).length;
    const critical = alerts.filter(a => 
      a.type === 'restricted_zone_breach' && !a.acknowledged
    ).length;

    return { total, unacknowledged, critical };
  }, [alerts]);

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header with Stats */}
      <div className="bg-white border-b-2 border-gray-200 p-6 shadow-md">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-2">
              🚨 Alerts Dashboard
            </h2>
            <p className="text-gray-600 text-sm">Monitor and manage system alerts in real-time</p>
          </div>
          <div className="flex gap-4">
            <div className="text-center px-6 py-3 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl shadow-md border-2 border-gray-300">
              <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-xs text-gray-600 font-semibold">Total</div>
            </div>
            <div className="text-center px-6 py-3 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-xl shadow-md border-2 border-yellow-300">
              <div className="text-3xl font-bold text-yellow-900">{stats.unacknowledged}</div>
              <div className="text-xs text-yellow-700 font-semibold">Pending</div>
            </div>
            <div className="text-center px-6 py-3 bg-gradient-to-br from-red-100 to-red-200 rounded-xl shadow-md border-2 border-red-300 animate-pulse">
              <div className="text-3xl font-bold text-red-900">{stats.critical}</div>
              <div className="text-xs text-red-700 font-semibold">Critical</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-4 items-center flex-wrap">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 transform hover:scale-105 shadow-md ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border-2 border-gray-200'
              }`}
            >
              📋 All Alerts
            </button>
            <button
              onClick={() => setFilter('unacknowledged')}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 transform hover:scale-105 shadow-md ${
                filter === 'unacknowledged'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border-2 border-gray-200'
              }`}
            >
              ⚠️ Unacknowledged Only
            </button>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2.5 border-2 border-gray-300 rounded-lg text-sm font-semibold bg-white shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition-all"
          >
            <option value="all">All Types</option>
            {alertTypes.map(type => (
              <option key={type} value={type}>
                {formatAlertType(type)}
              </option>
            ))}
          </select>

          <select
            value={timeWindow}
            onChange={(e) => setTimeWindow(Number(e.target.value))}
            className="px-4 py-2.5 border-2 border-gray-300 rounded-lg text-sm font-semibold bg-white shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition-all"
          >
            <option value={1}>Last 1 hour</option>
            <option value={6}>Last 6 hours</option>
            <option value={24}>Last 24 hours</option>
            <option value={168}>Last 7 days</option>
          </select>

          <div className="ml-auto text-sm font-bold text-gray-700 bg-white px-4 py-2 rounded-lg shadow-md border-2 border-gray-200">
            📊 Showing {filteredAlerts.length} alert{filteredAlerts.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-7xl mb-4">✅</div>
            <div className="text-gray-500 text-2xl font-bold mb-2">No alerts found</div>
            <div className="text-gray-400 text-base">
              Try adjusting your filters or time window
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAlerts.map((alert) => (
              <div
                key={alert.alert_id}
                className={`bg-white rounded-xl border-2 p-5 transition-all duration-300 transform hover:scale-[1.01] ${
                  alert.acknowledged
                    ? 'border-gray-200 opacity-75 shadow-md'
                    : 'border-yellow-400 shadow-lg hover:shadow-xl'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    {/* Alert Type Badge */}
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`inline-block px-2 py-1 text-xs font-medium border rounded ${getAlertTypeColor(
                          alert.type
                        )}`}
                      >
                        {formatAlertType(alert.type)}
                      </span>
                      {alert.acknowledged && (
                        <span className="inline-block px-2 py-1 text-xs font-medium bg-green-100 text-green-800 border border-green-200 rounded">
                          ✓ Acknowledged
                        </span>
                      )}
                    </div>

                    {/* Alert Title */}
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {alert.title}
                    </h3>

                    {/* Alert Details */}
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                      {alert.actor_name && (
                        <div className="flex gap-2">
                          <span className="text-gray-600">Technician:</span>
                          <span className="font-medium text-gray-900">
                            {alert.actor_name}
                          </span>
                        </div>
                      )}
                      {alert.zone_name && (
                        <div className="flex gap-2">
                          <span className="text-gray-600">Zone:</span>
                          <span className="font-medium text-gray-900">
                            {alert.zone_name}
                          </span>
                        </div>
                      )}
                      {alert.work_order_id && (
                        <div className="flex gap-2">
                          <span className="text-gray-600">Work Order:</span>
                          <span className="font-medium text-gray-900">
                            {alert.work_order_id}
                          </span>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <span className="text-gray-600">Time:</span>
                        <span className="font-medium text-gray-900">
                          {formatTime(alert.occurred_at)} ({formatTimestamp(alert.occurred_at)})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => onViewOnMap(alert)}
                      className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-sm font-bold rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105 shadow-md whitespace-nowrap"
                    >
                      🗺️ View on Map
                    </button>
                    {!alert.acknowledged && (
                      <button
                        onClick={() => onAcknowledge(alert.alert_id)}
                        className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-bold rounded-lg hover:from-green-600 hover:to-green-700 transition-all transform hover:scale-105 shadow-md whitespace-nowrap"
                      >
                        ✓ Acknowledge
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
