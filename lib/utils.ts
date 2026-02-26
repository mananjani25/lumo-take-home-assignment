// Transform local meter coordinates (0-80, 0-60) to Leaflet LatLng
// We use a simple coordinate system where the floor plan bounds are known
export const FLOOR_BOUNDS = {
  minX: 0,
  maxX: 80,
  minY: 0,
  maxY: 60,
};

// Convert local coordinates to Leaflet LatLng
export const localToLatLng = (x: number, y: number): [number, number] => {
  // In Leaflet, the first coordinate is latitude (y), second is longitude (x)
  return [y, x];
};

// Format timestamp for display
export const formatTimestamp = (isoString: string): string => {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
  return date.toLocaleString();
};

// Format time for display
export const formatTime = (isoString: string): string => {
  return new Date(isoString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Get zone color by type
export const getZoneColor = (type: string): string => {
  switch (type) {
    case 'restricted':
      return '#ef4444'; // red
    case 'work':
      return '#3b82f6'; // blue
    case 'common':
      return '#10b981'; // green
    default:
      return '#6b7280'; // gray
  }
};

// Get zone opacity
export const getZoneOpacity = (type: string): number => {
  return type === 'restricted' ? 0.3 : 0.2;
};

// Get alert type badge color
export const getAlertTypeColor = (type: string): string => {
  switch (type) {
    case 'restricted_zone_breach':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'sla_risk':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'missing_signal':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

// Format alert type for display
export const formatAlertType = (type: string): string => {
  return type
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};
