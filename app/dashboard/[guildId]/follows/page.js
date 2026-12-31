import { AtSign, Cloud, Gamepad2, Radio, Github, Rss, Twitch, Youtube, X } from 'lucide-react';
import InfoTip from '../../../../components/InfoTip';
import Guide from '../../../../components/Guide';
import Submit from '../../../../components/Submit';
import { Waiting } from '../../../../components/Editor';
import { send } from '../../../../lib/actions';
import { load } from '../../../../lib/state';
import './follows.css';

export const metadata = { title: 'Follows' };

const PLATFORMS = [['youtube', 'YouTube', Youtube, 'New videos'], ['twitch', 'Twitch', Twitch, 'Going live'],
  ['github', 'GitHub', Github, 'Public activity'], ['rss', 'RSS feed', Rss, 'Blogs, news and more'],
  ['kick', 'Kick', Radio, 'Going live'], ['bluesky', 'Bluesky', Cloud, 'New posts'], ['mastodon', 'Mastodon', AtSign, 'New posts'], ['steam', 'Steam news', Gamepad2, 'Game updates']];
const GUIDE = [
  ['How it works', ['Flipsy checks each account every 5 minutes.', 'Only posts made after you follow are announced.', 'A server can follow up to 15 accounts.']],
  ['What to enter', ['YouTube: the @handle or channel ID.', 'Twitch, Kick and GitHub: the username. Bluesky: the handle.', 'Mastodon: @name@server. Steam: the game’s store link or app ID.', 'RSS: the full https address of the feed.']],
  ['Tips', ['Use a separate announcements channel so posts don’t get buried.', 'To ping a role, make it mentionable first.', 'Flipsy needs to view, send and embed links in the channel.']],
];
const link = { youtube: (a) => `https://www.youtube.com/channel/${a}`, twitch: (a) => `https://twitch.tv/${a}`, github: (a) => `https://github.com/${a}`, rss: (a) => a,
  kick: (a) => `https://kick.com/${a}`, bluesky: (a) => `https://bsky.app/profile/${a}`, mastodon: (a) => `https://${a}`, steam: (a) => `https://store.steampowered.com/app/${a}` };

export default async function Page({ params, searchParams }) {
  const { guildId: g } = await params;
  const { sent } = await searchParams;
  const { state, notice } = await load(g);
  if (state === undefined) return null;
  const follows = state?.follows;
  const nameOf = (list, id) => list?.find((x) => x.id === id)?.name;
  return (
    <>
      <h1>Follows<InfoTip text="Flipsy checks every 5 minutes. Posts that already exist are not announced." /></h1>
      <p>Announce new videos, streams and posts in your server.</p>
      <Waiting sent={sent} notice={notice} />
      {!follows ? <p>Waiting for Flipsy. Make sure the bot is up to date and running, then refresh.</p> : (
        <div className="followgrid">
          <form action={send} className="editor followbox">
            <input type="hidden" name="guild" value={g} />
            <input type="hidden" name="type" value="follow_add" />
            <fieldset className="platforms">
              <legend>Platform</legend>
              {PLATFORMS.map(([key, name, Icon, what], i) => (
                <label key={key}>
                  <input type="radio" name="platform" value={key} defaultChecked={i === 0} />
                  <Icon size={20} aria-hidden="true" /><b>{name}</b><small>{what}</small>
                </label>
              ))}
            </fieldset>
            <label>Account
              <input name="account" required maxLength={300} placeholder="@handle, username or feed address" />
              <small>For RSS, paste the full https address of the feed.</small>
            </label>
            <label>Post in
              <select name="channel" required defaultValue="">
                <option value="" disabled>Choose a channel</option>
                {state.channels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
              </select>
            </label>
            <label>Mention
              <select name="role">
                <option value="">Nobody</option>
                {state.roles.map((r) => <option key={r.id} value={r.id}>@{r.name}</option>)}
              </select>
            </label>
            <p className="actions"><Submit className="button">Follow account</Submit></p>
          </form>
          <section className="followbox">
            <h2>Following <span>{follows.length} of 15</span></h2>
            {follows.length === 0 ? <p className="quiet">Nothing yet. Accounts you follow show up here.</p> : (
              <ul className="followlist">
                {follows.map((f) => {
                  const [, name, Icon] = PLATFORMS.find(([key]) => key === f.platform);
                  return (
                    <li key={f.id}>
                      <Icon size={20} aria-hidden="true" />
                      <span>
                        <a href={link[f.platform](f.account)} target="_blank" rel="noreferrer">{f.platform === 'youtube' ? `Channel ${f.account}` : f.account}</a>
                        <small>{name} in #{nameOf(state.channels, f.channel) ?? 'deleted channel'}{f.role && `, mentions @${nameOf(state.roles, f.role) ?? 'deleted role'}`}</small>
                      </span>
                      <form action={send}>
                        <input type="hidden" name="guild" value={g} />
                        <input type="hidden" name="type" value="follow_remove" />
                        <input type="hidden" name="id" value={f.id} />
                        <Submit className="unfollow" aria-label={`Stop following ${f.account}`} title="Stop following"><X size={16} aria-hidden="true" /></Submit>
                      </form>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
      <Guide parts={GUIDE} />
    </>
  );
}
