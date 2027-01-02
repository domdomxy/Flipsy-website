'use server';
import { redirect } from 'next/navigation';
import { adminGuild, me } from './discord';
import { redis } from './redis';
import { enqueue, enqueueAll } from './queue';
import { botOwner, reviewer, shopStaff } from './owner';
import { servers } from './servers';
import { grabImage } from './grab';

export async function send(formData) {
  const { guild, type, ...data } = Object.fromEntries([...formData].filter(([k]) => !k.startsWith('$')));
  if (!(await adminGuild(guild))) redirect('/dashboard');
  if ('topicId' in data) { data.id = data.topicId; delete data.topicId; }
  await redis('DEL', `notice:${guild}`); // so an older reply isn't flashed for this change
  const by = (await me())?.id; // set here so the form can't fake it
  await enqueue({ guild, type, data: { ...data, by } });
  const moderation = { modlog_save: 'logs', antispam_save: 'antispam', antiraid_save: 'antiraid' }[type];
  const page = moderation ? `moderation/${moderation}` : type.startsWith('post_') ? 'embeds' : type.startsWith('follow_') ? 'follows' : type.startsWith('tag_') ? 'tags' : type.startsWith('trigger_') ? 'triggers' : type.startsWith('topic_') ? 'tickets/categories' : type.startsWith('greeting_') ? `welcome/${['leave', 'dm'].includes(data.kind) ? data.kind : 'join'}` : type === 'desk_save' ? 'tickets/setup' : 'tickets/panels';
  redirect(`/dashboard/${guild}/${page}?sent=${Date.now()}`);
}

// Any member can change their own look; the bot checks ownership and coins
export async function choose(formData) {
  const guild = String(formData.get('guild'));
  const kind = String(formData.get('kind'));
  const user = await me();
  if (!user || !(await servers())?.some((s) => s.id === guild && s.hasBot)) redirect('/dashboard');
  await redis('DEL', `notice:${guild}:${user.id}`);
  await enqueue({ guild, type: 'cosmetic', data: { kind, key: String(formData.get('key')), by: user.id } });
  const page = kind === 'boards' ? 'leaderboard' : 'rank';
  redirect(`/dashboard/member/${guild}/backgrounds/${page}?sent=${Date.now()}`);
}

// The bot pays the daily bowl, with the same rules as the command
export async function claimDaily(formData) {
  const guild = String(formData.get('guild'));
  const user = await me();
  if (!user || !(await servers())?.some((s) => s.id === guild && s.hasBot)) redirect('/dashboard');
  await redis('DEL', `notice:${guild}:${user.id}`);
  await enqueue({ guild, type: 'daily', data: { by: user.id } });
  redirect(`/dashboard/member/${guild}?sent=${Date.now()}`);
}

// Ask the bot to draw the card with these choices, then poll for the picture
export async function askPreview(guild, choices) {
  const user = await me();
  if (!user || !(await servers())?.some((s) => s.id === guild && s.hasBot)) return null;
  const id = crypto.randomUUID();
  await enqueue({ guild, type: 'preview', data: { ...choices, by: user.id, id } });
  return id;
}

export async function getPreview(id) {
  const user = await me();
  return user ? redis('GET', `preview:${user.id}:${id}`) : null;
}

// The welcome editor switches its own command on or off
export async function toggleCommand(guild, command, enabled, channel = '') {
  if (!(await adminGuild(guild))) redirect('/dashboard');
  await enqueue({ guild, type: 'command_toggle', data: { command, channel, enabled: enabled ? '1' : '0' } });
}

// Every switch changed on a page, saved together
export async function saveToggles(guild, changes) {
  if (!(await adminGuild(guild))) redirect('/dashboard');
  await enqueueAll(changes.slice(0, 300).map(({ target, category, on, channel = '' }) => (category
    ? { guild, type: 'category_toggle', data: { category: String(target), enabled: on ? '1' : '0' } }
    : { guild, type: 'command_toggle', data: { command: String(target), channel: String(channel), enabled: on ? '1' : '0' } })));
}

// Bot owner only: invite, leave or blacklist a server
export async function ownerDo(formData) {
  const user = await botOwner();
  if (!user) redirect('/dashboard');
  await redis('DEL', `ownernotice:${user.id}`);
  await enqueue({ guild: String(formData.get('guild')), type: 'owner', data: { do: String(formData.get('do')), reason: String(formData.get('reason') ?? '').slice(0, 300), by: user.id } });
  redirect(`/dashboard/owner?sent=${Date.now()}`);
}

export async function blacklistDo(formData) {
  const data = Object.fromEntries(['kind', 'do', 'target', 'reason'].map((k) => [k, String(formData.get(k) ?? '')]));
  // moderators can only remove; the bot checks this again
  const user = data.do === 'remove' ? await reviewer() : await botOwner();
  if (!user) redirect('/dashboard');
  await redis('DEL', `ownernotice:${user.id}`);
  await enqueue({ guild: '0', type: 'blacklist', data: { ...data, by: user.id } });
  redirect(`/dashboard/owner/blacklist/${data.kind === 'server' ? 'servers' : 'users'}?sent=${Date.now()}`);
}

export async function sendReport(formData) {
  const user = await me();
  if (!user) redirect('/api/login');
  const data = Object.fromEntries(['kind', 'target', 'server', 'reason'].map((k) => [k, String(formData.get(k) ?? '').slice(0, 1000)]));
  // one report a minute per person
  if (!(await redis('SET', `reportwait:${user.id}`, '1', 'EX', 60, 'NX'))) redirect(`/dashboard/report?wait=1&t=${Date.now()}`);
  await redis('DEL', `reportnotice:${user.id}`);
  const id = `R-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  // the form already shrinks these; check again because a post can be forged
  const shots = [0, 1, 2, 3, 4].map((i) => String(formData.get(`shot${i}`) ?? ''))
    .filter((s) => s.length <= 250_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s));
  if (shots.length) await redis('SET', `reportimg:${id}`, JSON.stringify(shots), 'EX', 60 * 60 * 24 * 90);
  await enqueue({ guild: '0', type: 'report', data: { ...data, id, by: user.id, name: user.username } });
  redirect(`/dashboard/report?sent=${Date.now()}`);
}

export async function reportDo(formData) {
  const user = await reviewer(); // the bot checks the role again
  if (!user) redirect('/dashboard');
  await redis('DEL', `ownernotice:${user.id}`);
  await enqueue({ guild: '0', type: 'report_do', data: { id: String(formData.get('id')), do: String(formData.get('do')), note: String(formData.get('note') ?? '').slice(0, 500), targetNote: String(formData.get('targetNote') ?? '').slice(0, 300), by: user.id } });
  redirect(`/dashboard/report/${encodeURIComponent(String(formData.get('id')))}?sent=${Date.now()}`);
}

export async function cancelReport(formData) {
  const user = await me();
  if (!user) redirect('/api/login');
  await redis('DEL', `reportnotice:${user.id}`);
  // the bot checks that this person sent it and that it is still open
  await enqueue({ guild: '0', type: 'report_cancel', data: { id: String(formData.get('id')), by: user.id } });
  redirect(`/dashboard/report?sent=${Date.now()}`);
}

// Fetch a message for the editor. Without one, this only tells the bot the page is open.
export async function askPost(guild, channel = '', message = '') {
  if (!(await adminGuild(guild))) return null;
  const id = crypto.randomUUID();
  await enqueue({ guild, type: 'post_load', data: { channel, message, id, by: (await me())?.id } });
  return id;
}

export async function getPost(guild, id) {
  if (!(await adminGuild(guild))) return null;
  return JSON.parse((await redis('GET', `post:${(await me())?.id}:${id}`)) ?? 'null');
}

// Owner or moderator: add, change, schedule or delete a shop item; the bot checks this again
export async function shopDo(formData) {
  const user = await shopStaff();
  if (!user) redirect('/dashboard');
  const type = String(formData.get('type'));
  if (!['item_save', 'item_sale', 'item_delete'].includes(type)) redirect('/dashboard/owner/shop');
  const fields = ['id', 'kind', 'key', 'name', 'about', 'price', 'color1', 'color2', 'pattern', 'sale', 'until', 'release', 'starts', 'look', 'shots', 'accuracy', 'spread', 'lasts', 'level', 'effect', 'levels', 'prices', 'uses', 'art'];
  const data = Object.fromEntries(fields.map((k) => [k, String(formData.get(k) ?? '').slice(0, 120)]));
  const image = String(formData.get('image') ?? '');
  // too big for the queue, so the picture waits under its own key until the bot takes it
  if (type !== 'item_delete' && image.length <= 400_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) {
    data.upload = crypto.randomUUID();
    await redis('SET', `shopupload:${data.upload}`, image, 'EX', 60 * 60 * 24 * 7);
  }
  await redis('DEL', `ownernotice:${user.id}`);
  await enqueue({ guild: '0', type, data: { ...data, by: user.id } });
  redirect(`/dashboard/owner/shop${['weapons', 'kitchen'].includes(data.kind) ? '/gear' : ''}?sent=${Date.now()}`);
}

// Owner or moderator: bring a linked picture over, so it can be cropped in the browser
export async function fetchImage(link) {
  if (!(await reviewer()) && !(await shopStaff())) redirect('/dashboard');
  return grabImage(String(link).slice(0, 2000));
}

// Owner or moderator: scene pictures and added levels; the bot checks this again
export async function worldDo(formData) {
  const user = await shopStaff();
  if (!user) redirect('/dashboard');
  const type = formData.get('type') === 'world_delete' ? 'world_delete' : 'world_save';
  const data = Object.fromEntries(['kind', 'name', 'level', 'pay', 'animals', 'weight', 'moves', 'areas'].map((k) => [k, formData.getAll(k).join(',').slice(0, 600)]));
  const image = String(formData.get('image') ?? '');
  if (image.length <= 400_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) {
    data.upload = crypto.randomUUID();
    await redis('SET', `shopupload:${data.upload}`, image, 'EX', 60 * 60 * 24 * 7);
  }
  await redis('DEL', `ownernotice:${user.id}`);
  await enqueue({ guild: '0', type, data: { ...data, by: user.id } });
  redirect(`/dashboard/owner/${data.kind === 'animal' ? 'animals' : 'world'}?sent=${Date.now()}`);
}
