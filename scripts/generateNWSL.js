import ics from 'ics';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { parse } from 'node-html-parser';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const clubsData = JSON.parse(fs.readFileSync(__dirname + '/../src/data/clubs/nwsl.json', 'utf-8'));

/** @type {Map<string, Club>} */
const clubsByAbbreviation = new Map(clubsData.map((/** @type {Club} */ club) => [club.abbreviation, club]));

// nwslsoccer.com has no public JSON API; each team's schedule page server-renders its full season
const BASE_URL = 'https://www.nwslsoccer.com';
const DIR_PATH = 'public/nwsl';

/**
 * @typedef {Object} Club
 * @property {string} abbreviation
 * @property {string} fullname
 * @property {string} shortname
 * @property {string} slug
 */

/**
 * @typedef {Object} Side
 * @property {string} name
 * @property {string} code
 */

/**
 * @typedef {Object} Match
 * @property {string} id
 * @property {string} start
 * @property {Side} home
 * @property {Side} away
 * @property {string} venue
 * @property {string[]} broadcasters
 * @property {string} url
 */

/**
 * @typedef {Object} MatchData
 * @property {string} uid
 * @property {string} calName
 * @property {string} title
 * @property {string} location
 * @property {string} description
 * @property {string} url
 * @property {[number, number, number, number, number]} start
 * @property {'local' | 'utc'} startInputType
 * @property {'local' | 'utc'} startOutputType
 * @property {{hours: number, minutes: number}} duration
 */

/**
 * @param {Side} side
 * @returns {string}
 */
function getClubName(side) {
  return clubsByAbbreviation.get(side.code)?.shortname ?? side.name;
}

/**
 * @param {string} slug
 * @returns {Promise<Match[]>}
 */
async function fetchTeamMatches(slug) {
  const url = `${BASE_URL}/teams/${slug}/schedule`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  const root = parse(await response.text());

  return root.querySelectorAll('li.pbx-match-list__row').map((card) => {
    // Teams are listed home first, e.g. /matches/washington-spirit-at-angel-city-fc lists Angel City first
    const [home, away] = card.querySelectorAll('.pbx-match-list__team').map((team) => ({
      name: team.querySelector('.pbx-match-list__name-full')?.text.trim() ?? '',
      code: team.querySelector('.pbx-match-list__name-code')?.text.trim() ?? '',
    }));
    const start = card.getAttribute('data-pbx-start');
    const href = card.querySelector('a[href^="/matches/"]')?.getAttribute('href');

    // A card missing any of these means the page markup changed; stop rather than publish broken events
    if (!start || !home?.name || !away?.name || !href) {
      throw new Error(`Could not parse match card on ${url}: ${card.text.replace(/\s+/g, ' ').trim().slice(0, 200)}`);
    }

    // Analytics props on the watch/ticket links carry a stable match UUID
    const eventProps = card.querySelector('[data-pbx-event-props]')?.getAttribute('data-pbx-event-props');
    const matchId = eventProps ? JSON.parse(eventProps).match_id : null;

    const broadcasters = card
      .querySelectorAll('[data-pbx-broadcast-region="US"] img.pbx-broadcaster-logo')
      .map((img) => img.getAttribute('alt')?.trim())
      .filter((name) => !!name);

    return {
      id: matchId ?? href.split('/').pop(),
      start,
      home,
      away,
      venue: (card.querySelector('.pbx-match-list__venue')?.text.trim() ?? '').replace(/^Venue:\s*/, ''),
      broadcasters: [...new Set(broadcasters)],
      url: BASE_URL + href,
    };
  });
}

async function generateNWSL() {
  fs.mkdirSync(DIR_PATH, { recursive: true });
  let totalMatches = 0;

  for (const club of clubsData) {
    const matches = await fetchTeamMatches(club.slug);

    if (matches.length === 0) {
      console.warn('No matches found for ' + club.abbreviation + '; keeping existing calendar file');
      continue;
    }

    /** @type {MatchData[]} */
    const formattedMatches = matches
      .sort((a, b) => a.start.localeCompare(b.start))
      .map((match) => {
        const isHome = match.home.code === club.abbreviation;
        const opponent = isHome ? match.away : match.home;
        const matchDate = new Date(match.start);

        /** @type {MatchData} */
        const matchData = {};
        matchData.uid = match.id + '@nwslsoccer.com';
        matchData.calName = club.fullname;
        matchData.title = club.shortname + (isHome ? ' vs ' : ' @ ') + getClubName(opponent);
        matchData.location = match.venue;
        matchData.description = '🏆 NWSL' + (match.broadcasters.length ? '\n📺 Watch: ' + match.broadcasters.join(', ') : '');
        matchData.url = match.url;
        matchData.start = [matchDate.getUTCFullYear(), matchDate.getUTCMonth() + 1, matchDate.getUTCDate(), matchDate.getUTCHours(), matchDate.getUTCMinutes()];
        matchData.startInputType = 'utc';
        matchData.startOutputType = 'utc';
        matchData.duration = { hours: 2, minutes: 0 };
        return matchData;
      });

    const { error, value } = ics.createEvents(formattedMatches);

    if (error) {
      throw error;
    }

    fs.writeFileSync(`${DIR_PATH}/${club.abbreviation}.ics`, value);
    console.log(`${DIR_PATH}/${club.abbreviation}.ics calendar file saved with`, formattedMatches.length, 'matches');
    totalMatches += formattedMatches.length;
  }

  if (totalMatches === 0) {
    throw new Error('No NWSL matches found for any team; the nwslsoccer.com markup may have changed');
  }
}
// generateNWSL

generateNWSL();
export default generateNWSL;
