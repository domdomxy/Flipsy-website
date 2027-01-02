// The builder's embed as Discord message JSON, and back. Same shape as the bot's "message source".
const drop = (object) => Object.fromEntries(Object.entries(object).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));
const some = (object) => (Object.keys(drop(object)).length ? drop(object) : undefined);

export function toJson(value, description) {
  const color = parseInt(String(value.color ?? '').replace('#', ''), 16);
  const embed = drop({
    title: value.title, description, url: value.url, color: Number.isNaN(color) ? undefined : color,
    author: value.author || value.authoricon ? some({ name: value.author, icon_url: value.authoricon }) : undefined,
    thumbnail: some({ url: value.thumbnail }),
    image: some({ url: value.image }),
    footer: some({ text: value.footer, icon_url: value.footericon }),
    fields: value.fields.map((f) => ({ name: f.name, value: f.value, inline: !!f.inline })),
  });
  return JSON.stringify(drop({ content: value.above, embeds: [embed] }), null, 2);
}

// Takes a whole message ({content, embeds}) or a single embed. Throws a readable Error.
export function fromJson(text, max) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('That is not valid JSON.'); }
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (!isObject(data)) throw new Error('The JSON must be an object.');
  const whole = 'embeds' in data || 'content' in data;
  if (whole && data.embeds?.length > 1) throw new Error('The builder holds one embed, and this has several.');
  const embed = whole ? data.embeds?.[0] ?? {} : data;
  if (!isObject(embed)) throw new Error('The embed must be an object.');
  if (!whole && !['title', 'description', 'fields', 'image', 'thumbnail', 'author', 'footer'].some((k) => k in embed)) throw new Error('No embed found in that JSON.');

  const str = (v, limit, name) => {
    const out = v == null ? '' : String(v);
    if (out.length > limit) throw new Error(`${name} is longer than ${limit} characters.`);
    return out;
  };
  const fields = embed.fields ?? [];
  if (!Array.isArray(fields) || fields.length > 25) throw new Error('Fields must be a list of at most 25.');
  const color = Number.isInteger(embed.color) && embed.color >= 0 && embed.color <= 0xffffff
    ? embed.color.toString(16).padStart(6, '0')
    : /^#?[0-9a-f]{6}$/i.test(embed.color ?? '') ? embed.color.replace('#', '') : '4f56c4';

  return {
    description: str(embed.description, max, 'The description'),
    look: {
      above: str(data === embed ? '' : data.content, 2000, 'The plain message'),
      title: str(embed.title, 256, 'The title'),
      url: str(embed.url, 500, 'The title link'),
      color,
      author: str(embed.author?.name, 256, 'The author'),
      authoricon: str(embed.author?.icon_url, 500, 'The author image link'),
      thumbnail: str(embed.thumbnail?.url, 500, 'The thumbnail link'),
      image: str(embed.image?.url, 500, 'The image link'),
      footer: str(embed.footer?.text, 200, 'The footer'),
      footericon: str(embed.footer?.icon_url, 500, 'The footer image link'),
      fields: fields.map((f) => ({ name: str(f?.name, 256, 'A field title'), value: str(f?.value, 1024, 'A field'), inline: !!f?.inline })),
    },
  };
}
