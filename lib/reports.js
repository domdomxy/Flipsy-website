import { day } from './ownerData';

export const LABEL = { review: 'in review', blocked: 'dismissed' };
// shown to the person who sent the report
export const NEXT = {
  open: 'Your report is waiting to be read. You can still cancel it.',
  review: 'The bot owner is reviewing your report, so it can no longer be cancelled. There is nothing else you need to do.',
  actioned: 'The reported account or server was blacklisted from Flipsy. If they still bother you on Discord, block them and report them to Discord as well.',
  dismissed: 'No action was taken. If something new happens or you have more proof, you can send a new report.',
  blocked: 'Your report was dismissed and you can no longer send reports to Flipsy.',
};
export const TONE = { review: 'accent', blocked: 'plain', open: 'warn', actioned: 'good', dismissed: 'plain' };
export const FILTERS = [
  { key: 'status', label: 'Status', options: [['open', 'Open'], ['review', 'In review'], ['actioned', 'Actioned'], ['dismissed', 'Dismissed']] },
  { key: 'kind', label: 'Type', options: [['user', 'Users'], ['server', 'Servers']] },
];

export const reportRow = (r, extra = []) => ({
  key: r.id,
  href: `/dashboard/report/${r.id}`,
  tags: { status: r.status, kind: r.kind },
  find: [r.id, r.target, r.targetName, r.server, r.reporter, r.reporterName].join(' '),
  cells: [{ text: r.id, sub: day(r.created) }, { text: r.targetName || `Unknown ${r.kind}`, sub: `${r.kind} ${r.target}` }, ...extra, { text: LABEL[r.status] ?? r.status, tone: TONE[r.status] }],
  actions: [],
});
