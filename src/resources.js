export const RESOURCES = Object.freeze({
  hosts: {
    path: 'host',
    listPath: 'host',
    writable: true,
    tasking: true,
    cancelable: true,
  },
  images: {
    path: 'image',
    listPath: 'image',
    writable: true,
  },
  groups: {
    path: 'group',
    listPath: 'group',
    writable: true,
    tasking: true,
    cancelable: true,
  },
  'storage-nodes': {
    path: 'storagenode',
    listPath: 'storagenode',
    writable: true,
  },
  'storage-groups': {
    path: 'storagegroup',
    listPath: 'storagegroup',
    writable: true,
  },
  snapins: {
    path: 'snapin',
    listPath: 'snapin',
    writable: true,
  },
  printers: {
    path: 'printer',
    listPath: 'printer',
    writable: true,
  },
  tasks: {
    path: 'task',
    listPath: 'task/active',
    writable: false,
    cancelable: true,
  },
  'task-types': {
    path: 'tasktype',
    listPath: 'tasktype',
    writable: false,
  },
  'operating-systems': {
    path: 'os',
    listPath: 'os',
    writable: false,
  },
  'multicast-sessions': {
    path: 'multicastsession',
    listPath: 'multicastsession/current',
    writable: false,
    cancelable: true,
  },
});

export function asArray(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}
