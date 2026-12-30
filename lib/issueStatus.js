export const STATUS = { open: ['open', 'warn'], review: ['in review', 'accent'], fixed: ['fixed', 'good'], dismissed: ['dismissed', 'plain'] };
export const shortId = (id) => `W-${id.slice(0, 8).toUpperCase()}`;
