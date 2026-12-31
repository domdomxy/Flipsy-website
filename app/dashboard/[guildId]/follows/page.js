import FollowActions from '../../../../components/FollowActions';
import Mention from '../../../../components/Mention';
import FollowPicker from '../../../../components/FollowPicker';
import { PLATFORMS } from '../../../../lib/platforms';
import InfoTip from '../../../../components/InfoTip';
import Guide from '../../../../components/Guide';
import Submit from '../../../../components/Submit';
import { Waiting } from '../../../../components/Editor';
import { send } from '../../../../lib/actions';
import { load } from '../../../../lib/state';
import './follows.css';

export const metadata = { title: 'Follows' };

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
      <h1>Follows<InfoTip text="Announce new videos, streams and posts. Flipsy checks every 5 minutes, and posts that already exist are not announced." /></h1>
      <Waiting sent={sent} notice={notice} />
      {!follows ? <p>Waiting for Flipsy. Make sure the bot is up to date and running, then refresh.</p> : (
        <>
          <form action={send} className="editor followgrid">
            <input type="hidden" name="guild" value={g} />
            <input type="hidden" name="type" value="follow_add" />
            <FollowPicker>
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
            </FollowPicker>
          </form>
          <section className="followbox following">
            <h2><span className="withtip">Following<InfoTip text="Use the pencil to edit a follow, or × to stop following it." /></span> <span>{follows.length} of 15</span></h2>
            {follows.length === 0 ? <p className="quiet">Nothing yet. Accounts you follow show up here.</p> : (
              <ul className="followlist">
                {follows.map((f) => {
                  const [, name, Icon] = PLATFORMS.find(([key]) => key === f.platform);
                  return (
                    <li key={f.id}>
                      <Icon size={20} aria-hidden="true" />
                      <span>
                        <a href={link[f.platform](f.account)} target="_blank" rel="noreferrer">{f.platform === 'youtube' ? `Channel ${f.account}` : f.account}</a>
                        <small>{name} in {nameOf(state.channels, f.channel) ? <Mention name={nameOf(state.channels, f.channel)} /> : 'a deleted channel'}
                          {f.role && <>, mentions {nameOf(state.roles, f.role) ? <Mention role name={nameOf(state.roles, f.role)} color={state.roles.find((r) => r.id === f.role).color} /> : 'a deleted role'}</>}</small>
                      </span>
                      <FollowActions guild={g} follow={f} channels={state.channels} roles={state.roles} />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
      <Guide parts={GUIDE} />
    </>
  );
}
