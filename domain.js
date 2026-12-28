/** Pure data helpers used by the OpenBuilding equipment register. */
export const CATEGORIES = Object.freeze([
  'Fire safety', 'Electrical', 'HVAC', 'Plumbing', 'Security', 'General'
]);

export const STATUSES = Object.freeze([
  'Operational', 'Inspection due', 'Out of service'
]);

export function normalizeAsset(input, id = globalThis.crypto?.randomUUID?.() ?? String(Date.now())) {
  if (!input || typeof input !== 'object') throw new TypeError('Asset data must be an object.');
  const name = String(input.name ?? '').trim();
  const location = String(input.location ?? '').trim();
  if (!name) throw new Error('Equipment name is required.');
  if (!location) throw new Error('Location is required.');
  const category = CATEGORIES.includes(input.category) ? input.category : 'General';
  const status = STATUSES.includes(input.status) ? input.status : 'Operational';
  return {
    id: String(id),
    name: name.slice(0, 100),
    category,
    status,
    location: location.slice(0, 100),
    notes: String(input.notes ?? '').trim().slice(0, 500),
    createdAt: input.createdAt || new Date().toISOString()
  };
}

export function filterAssets(assets, { query = '', category = '', status = '' } = {}) {
  const needle = String(query).trim().toLocaleLowerCase();
  return assets.filter((asset) => {
    const searchable = [asset.name, asset.category, asset.location, asset.notes]
      .join(' ').toLocaleLowerCase();
    return (!needle || searchable.includes(needle))
      && (!category || asset.category === category)
      && (!status || asset.status === status);
  });
}

export function getDashboardStats(assets) {
  return {
    total: assets.length,
    fireSafety: assets.filter((asset) => asset.category === 'Fire safety').length,
    needsAttention: assets.filter((asset) => asset.status !== 'Operational').length,
    locations: new Set(assets.map((asset) => asset.location.trim().toLocaleLowerCase()).filter(Boolean)).size
  };
}

function csvCell(value) {
  const text = String(value ?? '');
  return `"${text.replaceAll('"', '""')}"`;
}

export function assetsToCsv(assets) {
  const headers = ['Name', 'System', 'Condition', 'Location', 'Notes', 'Created at'];
  const rows = assets.map((asset) => [
    asset.name, asset.category, asset.status, asset.location, asset.notes, asset.createdAt
  ]);
  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
}
