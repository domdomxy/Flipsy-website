// The bot's TagScript (core/tagscript.py) for previews. Random picks are fixed so nothing flickers.
const ALIASES = { assign: '=', let: '=', var: '=', or: 'any', and: 'all', '+': 'math', m: 'math', calc: 'math', rand: 'random', '#': 'random', 50: '5050', '?': '5050', short: 'break', shortcircuit: 'break' };
const EMBED = ['title', 'description', 'url', 'color', 'image', 'thumbnail', 'footer', 'author', 'authoricon', 'footericon', 'timestamp'];
const MATH = { abs: 'abs', round: 'round', trunc: 'trunc', sin: 'sin', cos: 'cos', tan: 'tan', sinh: 'sinh', cosh: 'cosh', tanh: 'tanh', exp: 'exp', log: 'log10', ln: 'log', log2: 'log2', sgn: 'sign' };

const holds = (c) => {
  const m = c.match(/^([\s\S]*?)(==|!=|>=|<=|>|<)([\s\S]*)$/);
  if (!m) return c.trim().toLowerCase() === 'true';
  const [a, b] = [m[1].trim(), m[3].trim()];
  return { '==': a === b, '!=': a !== b, '>': +a > +b, '<': +a < +b, '>=': +a >= +b, '<=': +a <= +b }[m[2]];
};
const items = (t) => t.split(t.includes('~') ? '~' : ',');

function math(text) {
  const source = text.slice(0, 100).replace(/\^/g, '**');
  // only numbers, operators and the names listed above ever reach Function
  const safe = source.replace(/[a-zA-Z]\w*/g, (w) => (Object.hasOwn(MATH, w) ? `Math.${MATH[w]}` : { pi: 'Math.PI', PI: 'Math.PI', e: 'Math.E', E: 'Math.E' }[w] ?? '#'));
  if (!/^(Math\.\w+|[\d\s+\-*/().%])*$/.test(safe)) return '<math error>';
  try {
    const n = Function(`return (${safe})`)();
    return Number.isFinite(n) ? String(Math.round(n * 10000) / 10000) : '<math error>';
  } catch { return '<math error>'; }
}

const moment = (t) => {
  const s = (t ?? '').trim();
  return !s ? new Date() : new Date(/^\d+(\.\d+)?$/.test(s) ? s * 1000 : `${s.replace(' ', 'T')}${s.length > 10 ? 'Z' : ''}`);
};
function strf(format, date) {
  if (Number.isNaN(+date)) return '';
  const name = (o) => date.toLocaleString('en-US', { ...o, timeZone: 'UTC' });
  const two = (n) => String(n).padStart(2, '0');
  const [Y, mo, d, H, M, S] = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds()];
  const codes = { Y, y: two(Y % 100), m: two(mo), d: two(d), H: two(H), I: two(H % 12 || 12), M: two(M), S: two(S), p: H < 12 ? 'AM' : 'PM', A: name({ weekday: 'long' }), a: name({ weekday: 'short' }), B: name({ month: 'long' }), b: name({ month: 'short' }), F: `${Y}-${two(mo)}-${two(d)}`, T: `${two(H)}:${two(M)}:${two(S)}` };
  return format.replace(/%(-?)([a-zA-Z])/g, (all, bare, c) => (Object.hasOwn(codes, c) ? String(codes[c]).replace(bare ? /^0/ : '', '') : all));
}
function span(seconds) {
  const parts = [];
  for (const [size, unit] of [[31536000, 'year'], [2592000, 'month'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']]) {
    const n = Math.floor(seconds / size);
    seconds %= size;
    if (n) parts.push(`${n} ${unit}${n === 1 ? '' : 's'}`);
  }
  const shown = parts.slice(0, 3);
  const last = shown.pop() ?? '0 seconds';
  return shown.length ? `${shown.join(', ')} and ${last}` : last;
}

// Returns run(text). Saved variables and embed blocks carry over between runs, like one message in the bot.
export function tagScript(start = {}) {
  const values = new Map(Object.entries(start));
  const embed = { fields: [] };
  let broke = null;
  let count = 0;
  const STOP = Symbol('stop');

  function render(text, depth) {
    let out = '';
    for (let i = 0; i < text.length; i++) {
      let end = -1;
      if (text[i] === '{') {
        for (let j = i, level = 0; j < text.length; j++) {
          level += text[j] === '{' ? 1 : text[j] === '}' ? -1 : 0;
          if (!level) { end = j; break; }
        }
      }
      if (end < 0 || depth > 30 || count > 500 || out.length > 6000) { out += text[i]; continue; }
      count++;
      try { out += block(text.slice(i + 1, end), depth + 1); }
      catch (e) { if (e.kind === STOP) throw { kind: STOP, text: out + e.text }; throw e; }
      i = end;
    }
    return out;
  }

  function block(inner, depth) {
    let split = inner.length;
    for (let i = 0, level = 0; i < inner.length; i++) {
      level += '{('.includes(inner[i]) ? 1 : '})'.includes(inner[i]) ? -1 : 0;
      if (inner[i] === ':' && !level) { split = i; break; }
    }
    const head = inner.slice(0, split);
    const paren = head.indexOf('(');
    let name = (paren < 0 ? head : head.slice(0, paren)).trim().toLowerCase();
    const dynamic = name.includes('{');
    name = dynamic ? render(name, depth).trim().toLowerCase() : values.has(name) ? name : ALIASES[name] ?? name;
    if (name === '//' || name === 'comment') return '';
    const param = paren >= 0 && head.endsWith(')') ? render(head.slice(paren + 1, -1), depth) : null;
    const value = split < inner.length ? render(inner.slice(split + 1), depth) : null;
    const result = dynamic ? variable(name, param, value) : apply(name, param, value);
    return result ?? `{${render(inner, depth)}}`;
  }

  function variable(name, param, value) {
    if (!values.has(name)) return null;
    const text = values.get(name);
    if (param === null) return value === null ? text : null;
    const parts = text.split(value || ' ');
    const at = param.trim();
    const n = parseInt(at, 10);
    if (Number.isNaN(n)) return text;
    if (at.startsWith('+')) return parts.slice(0, n).join(value || ' ');
    if (at.endsWith('+')) return parts.slice(n - 1).join(value || ' ');
    return parts.at(n - 1) ?? text;
  }

  function apply(name, param, value) {
    if (name === '=' && param !== null) { values.set(param.toLowerCase(), value ?? ''); return ''; }
    if (param !== null && value === null && values.has(`${name}(${param.toLowerCase()})`)) return values.get(`${name}(${param.toLowerCase()})`);
    const found = variable(name, param, value);
    if (found !== null) return found;
    // these act on Discord, so a preview shows nothing in their place
    if (['command', 'c', 'cmd'].includes(name) && value !== null) return '';
    if (['require', 'blacklist'].includes(name) && param !== null) return '';
    if (name === 'redirect' && (param !== null || value !== null)) return '';
    if ((name === 'dm' || name === 'override') && param === null && value === null) return '';
    if (name === 'uses' && param === null && value === null) return '1';
    if (name === 'date' || name === 'timestamp') {
      let style = (param ?? '').trim();
      if (style === '' || style.toLowerCase() === 'now') style = 'f';
      if (!/^[tTdDfFR]$/.test(style)) return null;
      const when = (value ?? '').trim();
      const at = Math.floor(moment(when.toLowerCase() === 'now' ? '' : when) / 1000);
      return Number.isNaN(at) ? '' : `<t:${at}:${style}>`;
    }
    if (value === null && param === null) {
      if (name === 'unix' || name === 'currenttime') return String(Math.floor(Date.now() / 1000));
      return name === 'delete' ? '' : null;
    }
    const text = value ?? '';
    const [yes, ...no] = text.split('|');
    if ((name === 'if' || name === 'any' || name === 'all') && param !== null) {
      const checks = name === 'if' ? [param] : param.split('|');
      return (name === 'any' ? checks.some(holds) : checks.every(holds)) ? yes : no.join('|');
    }
    if (name === 'not') return String(!holds(text));
    if (name === 'stop' && param !== null) { if (holds(param)) throw { kind: STOP, text }; return ''; }
    if (name === 'break' && param !== null) { if (holds(param)) broke = text; return ''; }
    if (name === 'math') return math(text);
    if (name === 'upper') return text.toUpperCase();
    if (name === 'lower') return text.toLowerCase();
    if (name === 'len') return String(text.length);
    if (name === 'ord') {
      if (!/^-?\d+$/.test(text.trim())) return '<ord error>';
      const n = Math.abs(+text);
      return `${+text}${n % 100 >= 10 && n % 100 <= 20 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th'}`;
    }
    if (name === 'join' && param !== null) return text.split(' ').join(param);
    if (name === 'replace' && param?.includes(',')) {
      const [old, ...rest] = param.split(',');
      const to = rest.join(',');
      return old ? text.split(old).join(to) : ['', ...text, ''].join(to);
    }
    if ((name === 'list' || name === 'cycle') && param !== null) {
      const choices = items(text);
      const n = Number(param);
      if (!Number.isInteger(n)) return '<list error>';
      return name === 'cycle' ? choices.at(n % choices.length) : choices.at(n) ?? '';
    }
    if (name === 'index' && param !== null) return String(text.split(/\s+/).indexOf(param));
    if (name === 'contains' && param !== null) return String(text.split(/\s+/).includes(param));
    if (name === 'in' && param !== null) return String(text.includes(param));
    if (name === 'urlencode') return param === '+' ? encodeURIComponent(text).replace(/%20/g, '+') : encodeURIComponent(text);
    if (name === 'urldecode') { try { return decodeURIComponent(text); } catch { return text; } }
    if (name === 'random' && value !== null) return items(text)[0].replace(/^\s*\d+\|/, '');
    if (name === 'choose' && value !== null) return yes;
    if (name === '5050' && value !== null) return text;
    if (name === 'range' || name === 'rangef') {
      const m = text.match(/^\s*(-?\d+(?:\.\d)?)\s*-\s*(-?\d+(?:\.\d)?)\s*$/);
      if (m) return name === 'rangef' ? Math.min(+m[1], +m[2]).toFixed(1) : String(Math.min(+m[1], +m[2]));
    }
    if (name === 'strf' && value !== null) return strf(text, moment(param));
    if (name === 'td' && value !== null) { const s = Math.abs(moment(text) - moment(param)) / 1000; return Number.isNaN(s) ? '' : span(Math.floor(s)); }
    if (name === 'react') return '';
    if (name === 'embed' && param) {
      const key = param.trim().toLowerCase().replace('colour', 'color');
      const [title, body, inline] = text.split('|');
      if (key === 'field' && body !== undefined) { embed.fields.push({ name: title, value: body, inline: inline === 'true' }); return ''; }
      if (EMBED.includes(key)) { embed[key] = text; return ''; }
    }
    return null;
  }

  function run(text) {
    broke = null;
    let out;
    try { out = render(String(text ?? ''), 0); }
    catch (e) { if (e.kind !== STOP) throw e; out = e.text; }
    return broke ?? out;
  }
  run.embed = embed;
  return run;
}
