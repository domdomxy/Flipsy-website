export const STATUS = { open: ['open', 'warn'], review: ['in review', 'accent'], fixed: ['fixed', 'good'], dismissed: ['dismissed', 'plain'] };
export const shortId = (id) => `W-${id.slice(0, 8).toUpperCase()}`;

// what each status can move to; the page draws its buttons from this and the server checks it
export const MOVES = {
  open: ['fixed', 'dismissed', 'review'],
  review: ['fixed', 'dismissed'],
  fixed: ['open'],
  dismissed: ['open'],
};
