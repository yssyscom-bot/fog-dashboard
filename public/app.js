const RESOURCE_CONFIG = {
  hosts: {
    title: 'מארחים',
    subtitle: 'ניהול המחשבים הרשומים ב-FOG',
    endpoint: 'hosts',
    writable: true,
    tasking: true,
    cancelable: true,
    idKeys: ['hostID', 'id'],
    columns: [
      { label: 'שם', keys: ['hostName', 'name'] },
      { label: 'MAC', keys: ['mac', 'primac'] },
      { label: 'כתובת IP', keys: ['ip'] },
      { label: 'תמונה', keys: ['imageID', 'imageName'] },
      { label: 'סטטוס', keys: ['isActive', 'active'] },
    ],
    template: { hostName: '', mac: '00:11:22:33:44:55', imageID: 0 },
  },
  images: {
    title: 'תמונות',
    subtitle: 'תמונות המערכת הזמינות לפריסה',
    endpoint: 'images',
    writable: true,
    idKeys: ['imageID', 'id'],
    columns: [
      { label: 'שם', keys: ['name', 'imageName'] },
      { label: 'תיאור', keys: ['desc', 'description'] },
      { label: 'מסלול', keys: ['path', 'imagePath'] },
      { label: 'סוג', keys: ['imageTypeID', 'imageTypeName'] },
      { label: 'גודל', keys: ['sizeGB', 'sizeBytes'] },
    ],
    template: { name: '', desc: '', path: '', imageTypeID: 1, osID: 1, compress: 1 },
  },
  tasks: {
    title: 'משימות פעילות',
    subtitle: 'משימות ממתינות או בתהליך ביצוע',
    endpoint: 'tasks',
    writable: false,
    cancelable: true,
    idKeys: ['taskID', 'id'],
    columns: [
      { label: 'מזהה', keys: ['taskID', 'id'] },
      { label: 'מארח', keys: ['hostID', 'hostName'] },
      { label: 'סוג משימה', keys: ['taskTypeID', 'taskTypeName'] },
      { label: 'מצב', keys: ['stateID', 'stateName'] },
      { label: 'נוצר', keys: ['createdTime', 'createdAt'] },
    ],
  },
  groups: {
    title: 'קבוצות',
    subtitle: 'קבוצות מארחים ותמונות מקושרות',
    endpoint: 'groups',
    writable: true,
    tasking: true,
    cancelable: true,
    idKeys: ['groupID', 'id'],
    columns: [
      { label: 'שם', keys: ['name', 'groupName'] },
      { label: 'מארחים', keys: ['hostCount', 'hosts'] },
      { label: 'תמונה', keys: ['imageID'] },
      { label: 'סטטוס', keys: ['isActive', 'active'] },
    ],
    template: { name: '', imageID: 0, hosts: [] },
  },
  'storage-nodes': {
    title: 'צמתי אחסון',
    subtitle: 'צמתים השומרים את Images והקובצים',
    endpoint: 'storage-nodes',
    writable: true,
    idKeys: ['storageNodeID', 'id'],
    columns: [
      { label: 'שם', keys: ['name', 'nodeName'] },
      { label: 'כתובת IP', keys: ['ip'] },
      { label: 'קבוצת אחסון', keys: ['storageGroupID'] },
      { label: 'סטטוס', keys: ['isActive', 'active'] },
      { label: 'משקל', keys: ['weight'] },
    ],
    template: { name: '', ip: '', storageGroupID: 1, isActive: 1 },
  },
  'storage-groups': {
    title: 'קבוצות אחסון',
    subtitle: 'ניהול קבוצות הצמתים לאחסון',
    endpoint: 'storage-groups',
    writable: true,
    idKeys: ['storageGroupID', 'id'],
    columns: [
      { label: 'שם', keys: ['name', 'storageGroupName'] },
      { label: 'צומת ראשי', keys: ['masterNodeID'] },
      { label: 'סטטוס', keys: ['isActive', 'active'] },
    ],
    template: { name: '', isActive: 1 },
  },
  snapins: {
    title: 'Snapins',
    subtitle: 'חבילות תוכנה שניתן להתקין על מארחים',
    endpoint: 'snapins',
    writable: true,
    idKeys: ['snapinID', 'id'],
    columns: [
      { label: 'שם', keys: ['name', 'snapinName'] },
      { label: 'תיאור', keys: ['desc', 'description'] },
      { label: 'מצב', keys: ['isActive', 'active'] },
    ],
    template: { name: '', desc: '', parameters: '', priority: 0 },
  },
  printers: {
    title: 'מדפסות',
    subtitle: 'מדפסות רשת זמינות למארחים',
    endpoint: 'printers',
    writable: true,
    idKeys: ['printerID', 'id'],
    columns: [
      { label: 'שם', keys: ['name', 'printerName'] },
      { label: 'תיאור', keys: ['desc', 'description'] },
      { label: 'כתובת', keys: ['location', 'ip'] },
    ],
    template: { name: '', desc: '', location: '', flags: 0 },
  },
  'multicast-sessions': {
    title: 'Multicast',
    subtitle: 'פעילויות Multicast פעילות',
    endpoint: 'multicast-sessions',
    writable: false,
    cancelable: true,
    idKeys: ['multicastSessionID', 'sessionID', 'id'],
    columns: [
      { label: 'שם', keys: ['name', 'sessionName'] },
      { label: 'מזהה', keys: ['multicastSessionID', 'sessionID', 'id'] },
      { label: 'מארחים', keys: ['hostCount', 'hosts'] },
      { label: 'תמונה', keys: ['imageID'] },
    ],
  },
};

const COMMON_TASK_TYPES = [
  { id: 1, name: 'Deploy' },
  { id: 2, name: 'Capture' },
  { id: 10, name: 'Hardware Inventory' },
  { id: 14, name: 'Wake-Up' },
  { id: 17, name: 'Deploy - No Snapins' },
];

const state = {
  view: 'overview',
  resource: null,
  rows: [],
  editing: null,
  taskTarget: null,
  taskTypes: null,
  toastTimer: null,
  loadSequence: 0,
};

const byId = (id) => document.getElementById(id);

function makeElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeButton(label, className, onClick) {
  const button = makeElement('button', className, label);
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

function asArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

function field(row, keys) {
  for (const key of keys) {
    if (row?.[key] !== undefined && row?.[key] !== null) return row[key];
  }
  return undefined;
}

function rowId(row, config) {
  return field(row, config.idKeys || ['id']);
}

function formatValue(value) {
  if (value === undefined || value === null || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'כן' : 'לא';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    method: options.method || 'GET',
    headers: options.body ? { 'Content-Type': 'application/json' } : {},
    body: options.body,
  });
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!response.ok) {
    throw new Error(data?.error || `HTTP ${response.status}`);
  }
  return data;
}

function showToast(message, type = 'success') {
  const toast = byId('toast');
  clearTimeout(state.toastTimer);
  toast.textContent = message;
  toast.classList.remove('hidden', 'error');
  if (type === 'error') toast.classList.add('error');
  state.toastTimer = setTimeout(() => toast.classList.add('hidden'), 5000);
}

function setConnection(text, status = '') {
  const node = byId('connection-status');
  node.textContent = text;
  node.classList.remove('online', 'offline');
  if (status) node.classList.add(status);
}

function setPage(title, subtitle) {
  byId('page-title').textContent = title;
  byId('page-subtitle').textContent = subtitle;
}

function showView(name) {
  state.view = name;
  document.querySelectorAll('.nav-item').forEach((item) => {
    item.classList.toggle('active', item.dataset.view === name);
  });
  byId('view-overview').classList.toggle('hidden', name !== 'overview');
  byId('view-resource').classList.toggle('hidden', name === 'overview');
  if (name === 'overview') {
    setPage('סקירה כללית', 'מצב השרת והפעילות הנוכחית');
    loadOverview();
  } else {
    loadResource(name);
  }
}

function emptyRow(colspan, text) {
  const row = makeElement('tr');
  const cell = makeElement('td', 'empty-cell', text);
  cell.colSpan = colspan;
  row.append(cell);
  return row;
}

function renderOverviewTasks(tasks) {
  const body = byId('overview-tasks-body');
  body.replaceChildren();
  if (!tasks.length) {
    body.append(emptyRow(4, 'אין משימות פעילות כרגע.'));
    return;
  }

  for (const task of tasks) {
    const row = makeElement('tr');
    row.append(
      makeElement('td', '', formatValue(field(task, ['taskID', 'id']))),
      makeElement('td', '', formatValue(field(task, ['hostName', 'hostID']))),
      makeElement('td', '', formatValue(field(task, ['taskTypeName', 'taskTypeID']))),
      makeElement('td', '', formatValue(field(task, ['stateName', 'stateID'])))
    );
    body.append(row);
  }
}

async function loadOverview() {
  const sequence = ++state.loadSequence;
  setConnection('טוען נתוני FOG...');
  try {
    const data = await api('/api/overview');
    if (sequence !== state.loadSequence) return;
    const hosts = asArray(data.hosts);
    const images = asArray(data.images);
    const tasks = asArray(data.tasks);
    const multicast = asArray(data.multicastSessions);
    byId('stat-hosts').textContent = hosts.length;
    byId('stat-images').textContent = images.length;
    byId('stat-tasks').textContent = tasks.length;
    byId('stat-multicast').textContent = multicast.length;
    const system = data.system || {};
    const version = field(system, ['version', 'FOG_VERSION', 'fogVersion', 'versionString']);
    byId('server-version').textContent = version ? `גרסה ${formatValue(version)}` : 'FOG';
    byId('server-info').textContent = JSON.stringify(system, null, 2);
    renderOverviewTasks(tasks);
    setConnection('מחובר ל-FOG', 'online');
  } catch (error) {
    if (sequence !== state.loadSequence) return;
    setConnection('שגיאת חיבור ל-FOG', 'offline');
    byId('server-info').textContent = error.message;
    renderOverviewTasks([]);
    showToast(error.message, 'error');
  }
}

function filteredRows() {
  const query = byId('resource-search').value.trim().toLowerCase();
  if (!query) return state.rows;
  return state.rows.filter((row) => JSON.stringify(row).toLowerCase().includes(query));
}

function reloadCurrentView() {
  if (state.view === 'overview') loadOverview();
  else loadResource(state.view);
}

function cancelResource(resourceName, row) {
  const config = RESOURCE_CONFIG[resourceName];
  const id = rowId(row, config);
  if (!id || !window.confirm('לבטל את המשימה/פעילות הזו ב-FOG?')) return;
  api(`/api/resources/${config.endpoint}/${id}/cancel`, { method: 'DELETE' })
    .then(() => {
      showToast('הבקשה לביטול נשלחה.');
      reloadCurrentView();
    })
    .catch((error) => showToast(error.message, 'error'));
}

function deleteResource(resourceName, row) {
  const config = RESOURCE_CONFIG[resourceName];
  const id = rowId(row, config);
  if (!id || !window.confirm('למחוק את הפריט הזה ב-FOG? הפעולה בלתי הפיכה.')) return;
  api(`/api/resources/${config.endpoint}/${id}`, { method: 'DELETE' })
    .then(() => {
      showToast('הפריט נמחק.');
      reloadCurrentView();
    })
    .catch((error) => showToast(error.message, 'error'));
}

function openEditor(resourceName, row = null) {
  const config = RESOURCE_CONFIG[resourceName];
  state.editing = { resourceName, row };
  byId('editor-title').textContent = row ? `עריכת ${config.title}` : `הוספת ${config.title}`;
  byId('editor-json').value = JSON.stringify(row || config.template || {}, null, 2);
  byId('editor-dialog').showModal();
}

function renderResourceTable() {
  const config = RESOURCE_CONFIG[state.resource];
  const rows = filteredRows();
  byId('resource-count').textContent = state.rows.length
    ? `מציג ${rows.length} מתוך ${state.rows.length} פריטים`
    : 'אין פריטים להצגה';
  const head = byId('resource-table-head');
  const body = byId('resource-table-body');
  head.replaceChildren();
  body.replaceChildren();

  const headRow = makeElement('tr');
  for (const column of config.columns) headRow.append(makeElement('th', '', column.label));
  headRow.append(makeElement('th', '', 'פעולות'));
  head.append(headRow);

  if (!rows.length) {
    body.append(emptyRow(config.columns.length + 1, state.rows.length ? 'לא נמצאו תוצאות לחיפוש.' : 'אין פריטים להצגה.'));
    byId('resource-empty').classList.add('hidden');
    return;
  }

  byId('resource-empty').classList.add('hidden');
  for (const rowData of rows) {
    const row = makeElement('tr');
    for (const column of config.columns) {
      const value = field(rowData, column.keys);
      const cell = makeElement('td');
      const isStatus = column.keys.some((key) => key === 'isActive' || key === 'active');
      if (isStatus) {
        const active = value === true || value === 1 || value === '1';
        cell.append(makeElement('span', `status-badge${active ? ' success' : ''}`, formatValue(value)));
      } else {
        cell.append(makeElement('span', 'cell-title', formatValue(value)));
      }
      row.append(cell);
    }

    const actions = makeElement('div', 'row-actions');
    const id = rowId(rowData, config);
    if (config.tasking && id) {
      actions.append(makeButton('משימה', 'button secondary', () => openTaskDialog(state.resource, rowData)));
    }
    if (config.cancelable && id) {
      actions.append(makeButton('ביטול', 'button danger', () => cancelResource(state.resource, rowData)));
    }
    if (config.writable && id) {
      actions.append(makeButton('עריכה', 'button secondary', () => openEditor(state.resource, rowData)));
      actions.append(makeButton('מחיקה', 'button danger', () => deleteResource(state.resource, rowData)));
    }
    const actionCell = makeElement('td');
    actionCell.append(actions);
    row.append(actionCell);
    body.append(row);
  }
}

async function loadResource(name) {
  const config = RESOURCE_CONFIG[name];
  if (!config) return;
  const sequence = ++state.loadSequence;
  state.resource = name;
  state.rows = [];
  setPage(config.title, config.subtitle);
  byId('resource-search').value = '';
  byId('resource-count').textContent = 'טוען פריטים...';
  byId('add-resource-button').classList.toggle('hidden', !config.writable);
  byId('resource-table-head').replaceChildren();
  byId('resource-table-body').replaceChildren(emptyRow(1, 'טוען נתונים...'));
  setConnection('טוען נתונים מ-FOG...');

  try {
    const data = await api(`/api/resources/${config.endpoint}`);
    if (sequence !== state.loadSequence || state.resource !== name) return;
    state.rows = asArray(data);
    renderResourceTable();
    setConnection('מחובר ל-FOG', 'online');
  } catch (error) {
    if (sequence !== state.loadSequence) return;
    byId('resource-table-body').replaceChildren(emptyRow(1, error.message));
    setConnection('שגיאת חיבור ל-FOG', 'offline');
    showToast(error.message, 'error');
  }
}

async function loadTaskTypes() {
  if (state.taskTypes) return state.taskTypes;
  const data = await api('/api/resources/task-types');
  state.taskTypes = asArray(data)
    .map((item) => ({
      id: Number(field(item, ['taskTypeID', 'id'])),
      name: field(item, ['name', 'taskTypeName']) || 'Task type',
    }))
    .filter((item) => Number.isInteger(item.id) && item.id > 0);
  return state.taskTypes;
}

function populateTaskTypes(items) {
  const select = byId('task-type');
  select.replaceChildren();
  const seen = new Set();
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    const option = makeElement('option', '', `${item.name} (#${item.id})`);
    option.value = String(item.id);
    select.append(option);
  }
}

async function openTaskDialog(resourceName, row) {
  const config = RESOURCE_CONFIG[resourceName];
  const id = rowId(row, config);
  if (!id) return;
  state.taskTarget = { resourceName, row, id };
  byId('task-host-label').textContent = `${config.title}: ${formatValue(field(row, ['hostName', 'name', 'taskID', 'id']))}`;
  populateTaskTypes(COMMON_TASK_TYPES);
  byId('task-dialog').showModal();
  try {
    const types = await loadTaskTypes();
    if (state.taskTarget?.id === id) populateTaskTypes([...COMMON_TASK_TYPES, ...types]);
  } catch (error) {
    showToast(`לא ניתן לטעון את כל סוגי המשימות: ${error.message}`, 'error');
  }
}

byId('editor-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.editing) return;
  let payload;
  try {
    payload = JSON.parse(byId('editor-json').value);
    if (!payload || Array.isArray(payload) || typeof payload !== 'object') {
      throw new Error('יש להזין אובייקט JSON.');
    }
  } catch (error) {
    showToast(error.message, 'error');
    return;
  }

  const { resourceName, row } = state.editing;
  const config = RESOURCE_CONFIG[resourceName];
  const id = row ? rowId(row, config) : null;
  const path = id ? `/api/resources/${config.endpoint}/${id}` : `/api/resources/${config.endpoint}`;
  const submit = byId('editor-form').querySelector('[type="submit"]');
  submit.disabled = true;
  try {
    await api(path, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    byId('editor-dialog').close();
    showToast(id ? 'הפריט עודכן.' : 'הפריט נוצר.');
    reloadCurrentView();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    submit.disabled = false;
  }
});

byId('task-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.taskTarget) return;
  const { resourceName, id } = state.taskTarget;
  const config = RESOURCE_CONFIG[resourceName];
  const submit = byId('task-form').querySelector('[type="submit"]');
  submit.disabled = true;
  try {
    await api(`/api/resources/${config.endpoint}/${id}/task`, {
      method: 'POST',
      body: JSON.stringify({ taskTypeID: Number(byId('task-type').value) }),
    });
    byId('task-dialog').close();
    showToast('המשימה נשלחה ל-FOG.');
    reloadCurrentView();
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    submit.disabled = false;
  }
});

for (const id of ['editor-close', 'editor-cancel']) {
  byId(id).addEventListener('click', () => byId('editor-dialog').close());
}
for (const id of ['task-close', 'task-cancel']) {
  byId(id).addEventListener('click', () => byId('task-dialog').close());
}

document.querySelectorAll('.nav-item').forEach((item) => {
  item.addEventListener('click', () => showView(item.dataset.view));
});
document.querySelectorAll('[data-open-view]').forEach((item) => {
  item.addEventListener('click', () => showView(item.dataset.openView));
});
byId('refresh-button').addEventListener('click', reloadCurrentView);
byId('add-resource-button').addEventListener('click', () => openEditor(state.resource));
byId('resource-search').addEventListener('input', renderResourceTable);

function initializeTheme() {
  let theme = 'light';
  try {
    const saved = window.localStorage.getItem('fog-dashboard-theme');
    const preferred = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    theme = saved === 'dark' || saved === 'light' ? saved : preferred;
  } catch {
    theme = 'light';
  }
  document.documentElement.dataset.theme = theme;
}

initializeTheme();
byId('theme-toggle').addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem('fog-dashboard-theme', theme);
  } catch {}
});

api('/api/config')
  .then((data) => {
    if (data?.fogUrl) byId('fog-link').href = data.fogUrl;
  })
  .catch(() => {});

loadOverview();
