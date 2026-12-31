export const MAX_REACTIONS = 5;
export const CUSTOM = /^<(a?):(\w+):(\d+)>$/;

// The separate emojis in a saved value; anything that isn't an emoji is dropped
export function splitEmojis(value) {
  const parts = value.match(/<a?:\w+:\d+>|[^<\s]+|</g) ?? [];
  const graphemes = new Intl.Segmenter();
  return [...new Set(parts.flatMap((part) => (CUSTOM.test(part) ? [part]
    : [...graphemes.segment(part)].map((s) => s.segment).filter((s) => /\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|\u20e3/u.test(s)))))];
}

export const imageOf = (id, animated) => `https://cdn.discordapp.com/emojis/${id}.${animated ? 'gif' : 'png'}`;
