import { redis } from './redis';

// Member and bot-owner requests are not server settings
const PERSONAL = /^(preview|post_load|daily|cosmetic|owner|reminder_)/;

export async function queued(guildId) {
  const raw = (await redis('LRANGE', 'actions', 0, -1)) ?? [];
  return raw.map((r) => JSON.parse(r)).filter((a) => a.guild === guildId && !PERSONAL.test(a.type));
}

// What a change is about. A newer change to the same thing replaces the waiting one.
function subject({ type, data }) {
  const [area] = type.split('_');
  const low = (v) => String(v ?? '').trim().toLowerCase();
  if (type === 'category_toggle') return `cat:${data.category}`;
  if (type === 'command_toggle') return `cmd:${data.command}:${data.channel}`;
  if (type === 'follow_edit' || type === 'follow_remove') return `follow:${data.id}`;
  if (area === 'greeting') return `greeting:${data.kind}`;
  if (['modlog_save', 'antispam_save', 'antiraid_save', 'desk_save'].includes(type)) return type;
  if (area === 'tag') return `tag:${low(data.name)}`;
  if (area === 'trigger') return `trigger:${low(data.phrase)}:${data.action}`;
  if (area === 'topic') return data.id ? `topic:${data.id}` : `newtopic:${low(data.name)}`;
  if (area === 'panel') return data.slot ? `panel:${data.slot}` : `newpanel:${low(data.title)}`;
  if (type === 'item_sale') return `sale:${data.kind}:${data.key}`;
  // a save carrying a new picture must not be dropped by a later one that keeps the picture
  if (data.upload) return `upload:${data.upload}`;
  if (['item_save', 'item_delete'].includes(type) && data.id) return `item:${data.id}`;
  if (type === 'cosmetic') return `cosmetic:${data.by}:${data.kind}`;
  if (type === 'daily') return `daily:${data.by}`;
  return `${type}:${JSON.stringify(data)}`; // only exact repeats collapse
}

// Atomic, so the bot can't take an entry halfway through. Tags and categories keep their
// place in line, because later changes may depend on them.
const REPLACE = `
for a = 1, #ARGV, 3 do
  local entry, key, placed = ARGV[a], ARGV[a + 1], false
  for i, raw in ipairs(redis.call('LRANGE', KEYS[1], 0, -1)) do
    if cjson.decode(raw).k == key then
      if ARGV[a + 2] == 'stay' then redis.call('LSET', KEYS[1], i - 1, entry) placed = true
      else redis.call('LREM', KEYS[1], 1, raw) end
      break
    end
  end
  if not placed then redis.call('RPUSH', KEYS[1], entry) end
end
return 1`;

function args(action) {
  const k = `${action.guild}|${subject(action)}`;
  const stay = ['tag_save', 'topic_save'].includes(action.type) ? 'stay' : '';
  return [JSON.stringify({ ...action, k }), k, stay];
}

export async function enqueue(action) {
  if (action.type === 'preview' || action.type === 'post_load') return redis('RPUSH', 'actions', JSON.stringify(action));
  return redis('EVAL', REPLACE, 1, 'actions', ...args(action));
}

// Many changes, one database request
export async function enqueueAll(actions) {
  if (actions.length) return redis('EVAL', REPLACE, 1, 'actions', ...actions.flatMap(args));
}
