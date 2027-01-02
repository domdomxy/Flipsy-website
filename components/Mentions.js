'use client';
import { createContext, useContext } from 'react';

// The server's real channels and roles, so <#id> and <@&id> show their names in the previews
const Names = createContext({ channels: [], roles: [] });

export function NamesProvider({ channels = [], roles = [], children }) {
  return <Names.Provider value={{ channels, roles }}>{children}</Names.Provider>;
}

export const PILLS = /(<@!?\d{15,21}>|<@&\d{15,21}>|<#\d{15,21}>|@everyone|@here|@[A-Za-z0-9_.]+|#[a-z][a-z0-9_-]*)/g;

// A mention as Discord draws it. Only a role with a colour of its own is tinted with it.
export function Pill({ raw }) {
  const { channels, roles } = useContext(Names);
  const id = raw.match(/\d{15,21}/)?.[0];
  let label = raw;
  let color = '';
  if (raw.startsWith('<#')) label = `#${channels.find((c) => c.id === id)?.name ?? 'unknown'}`;
  else if (raw.startsWith('<@&')) {
    const role = roles.find((r) => r.id === id);
    label = `@${role?.name ?? 'unknown-role'}`;
    color = role?.color ?? '';
  } else if (raw.startsWith('<@')) label = '@user';
  return <span className="mention" style={color ? { '--mention': color } : undefined}>{label}</span>;
}

// For mockup lines typed by hand, such as "!hug @lina"
export const withMentions = (text) => text.split(PILLS).map((part, i) => (i % 2 ? <Pill key={i} raw={part} /> : part));
