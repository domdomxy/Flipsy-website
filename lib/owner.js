import { discord } from './discord';
import { redis } from './redis';

// the signed-in user if they own the bot, otherwise null
export async function botOwner() {
  const user = await discord('/users/@me');
  const owners = JSON.parse((await redis('GET', 'owners')) ?? '[]');
  return user && owners.includes(user.id) ? user : null;
}
