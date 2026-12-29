// Table cell for who edited something last, with the time under the name
const when = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });

export const lastEdit = (item) => item.editedAt
  ? { text: item.editor ?? 'Unknown member', sub: `${when.format(item.editedAt * 1000)} UTC` }
  : { text: '—' };
