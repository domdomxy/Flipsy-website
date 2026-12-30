import { cache } from 'react';
import { redis } from './redis';

export const SUPPORT = 'https://discord.gg/S5FfT9NPe5';

const list = cache(async () => JSON.parse((await redis('GET', 'owner:blacklist')) ?? '[]'));

// the blacklist entry for a user or server ID, or undefined
export const blocked = async (id) => (await list()).find((e) => e.id === id);
