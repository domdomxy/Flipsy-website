// Shows queued on/off switches as already changed, so they don't flip back while Flipsy is away
const CATEGORIES = ['moderation', 'utility', 'fun', 'economy', 'levels', 'music', 'voice', 'tickets', 'welcome', 'general'];

export function overlay(state, actions) {
  if (!state) return state;
  const next = structuredClone(state);
  for (const { type, data } of actions) {
    const on = data.enabled === '1';
    if (type === 'category_toggle') {
      next.off = (next.off ?? []).filter((c) => c !== data.category);
      if (!on) next.off.push(data.category);
      next.rules = { ...next.rules, [`cat:${data.category}`]: on };
    }
    if (type === 'command_toggle') {
      const key = `${CATEGORIES.includes(data.command) ? 'cat' : 'cmd'}:${data.command}`;
      if (data.channel && data.channel !== '0') {
        next.channelRules = { ...next.channelRules, [data.channel]: { ...next.channelRules?.[data.channel], [key]: on } };
      } else next.rules = { ...next.rules, [key]: on };
    }
  }
  return next;
}
