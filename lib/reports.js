import { day } from './ownerData';

export const TONE = { open: 'warn', actioned: 'good', dismissed: 'plain' };
export const FILTERS = [
  { key: 'status', label: 'Status', options: [['open', 'Open'], ['actioned', 'Actioned'], ['dismissed', 'Dismissed']] },
  { key: 'kind', label: 'Type', options: [['user', 'Users'], ['server', 'Servers']] },
];

export const reportRow = (r, extra = []) => ({
  key: r.id,
  href: `/dashboard/report/${r.id}`,
  tags: { status: r.status, kind: r.kind },
  find: [r.id, r.target, r.targetName, r.server, r.reporter, r.reporterName].join(' '),
  cells: [{ text: r.id, sub: day(r.created) }, { text: r.targetName || `Unknown ${r.kind}`, sub: `${r.kind} ${r.target}` }, ...extra, { text: r.status, tone: TONE[r.status] }],
  actions: [],
});
