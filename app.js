import { normalizeAsset, filterAssets, getDashboardStats, assetsToCsv } from './domain.js';

const STORAGE_KEY = 'openbuilding.assets.v1';
const elements = Object.fromEntries([
  'asset-form', 'asset-name', 'asset-category', 'asset-status', 'asset-location', 'asset-notes',
  'form-message', 'asset-list', 'empty-state', 'search-input', 'category-filter', 'status-filter',
  'visible-count', 'export-button', 'stat-total', 'stat-fire', 'stat-attention', 'stat-locations'
].map((id) => [id, document.getElementById(id)]));

function loadAssets() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(stored) ? stored.map((asset) => normalizeAsset(asset, asset.id)) : [];
  } catch (error) {
    console.warn('Could not load saved equipment data:', error);
    return [];
  }
}

let assets = loadAssets();

function saveAssets() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
    return true;
  } catch (error) {
    console.error('Could not save equipment data:', error);
    elements['form-message'].textContent = 'Could not save data. Check browser storage settings.';
    return false;
  }
}

function makeCell(text, className = '') {
  const cell = document.createElement('td');
  if (className) cell.className = className;
  cell.textContent = text;
  return cell;
}

function render() {
  const visible = filterAssets(assets, {
    query: elements['search-input'].value,
    category: elements['category-filter'].value,
    status: elements['status-filter'].value
  });
  const stats = getDashboardStats(assets);
  elements['stat-total'].textContent = stats.total;
  elements['stat-fire'].textContent = stats.fireSafety;
  elements['stat-attention'].textContent = stats.needsAttention;
  elements['stat-locations'].textContent = stats.locations;
  elements['visible-count'].textContent = `${visible.length} ${visible.length === 1 ? 'item' : 'items'}`;
  elements['asset-list'].replaceChildren();
  elements['empty-state'].hidden = visible.length > 0;

  for (const asset of visible) {
    const row = document.createElement('tr');
    const nameCell = makeCell(asset.name, 'asset-name-cell');
    if (asset.notes) {
      const notes = document.createElement('small');
      notes.textContent = asset.notes;
      nameCell.append(document.createElement('br'), notes);
    }
    row.append(nameCell, makeCell(`${asset.category} · ${asset.location}`));
    const statusCell = document.createElement('td');
    const status = document.createElement('span');
    status.className = `status status-${asset.status.toLowerCase().replaceAll(' ', '-')}`;
    status.textContent = asset.status;
    statusCell.append(status);
    row.append(statusCell);

    const actionCell = document.createElement('td');
    actionCell.className = 'actions-cell';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'text-button';
    remove.textContent = 'Delete';
    remove.setAttribute('aria-label', `Delete ${asset.name}`);
    remove.addEventListener('click', () => {
      if (!window.confirm(`Delete “${asset.name}” from the register?`)) return;
      assets = assets.filter((item) => item.id !== asset.id);
      saveAssets();
      render();
    });
    actionCell.append(remove);
    row.append(actionCell);
    elements['asset-list'].append(row);
  }
}

elements['asset-form'].addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    const asset = normalizeAsset({
      name: elements['asset-name'].value,
      category: elements['asset-category'].value,
      status: elements['asset-status'].value,
      location: elements['asset-location'].value,
      notes: elements['asset-notes'].value
    });
    assets.unshift(asset);
    if (!saveAssets()) {
      assets = assets.filter((item) => item.id !== asset.id);
      return;
    }
    elements['asset-form'].reset();
    elements['form-message'].textContent = 'Equipment added successfully.';
    render();
    elements['asset-name'].focus();
  } catch (error) {
    elements['form-message'].textContent = error.message;
  }
});

for (const id of ['search-input', 'category-filter', 'status-filter']) {
  elements[id].addEventListener('input', render);
  elements[id].addEventListener('change', render);
}

elements['export-button'].addEventListener('click', () => {
  const csv = assetsToCsv(assets);
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'openbuilding-equipment.csv';
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
});

render();
