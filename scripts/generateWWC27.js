import ics from 'ics';
import fs from 'fs';

// Same FIFA API that powers https://www.fifa.com/en/tournaments/womens/womensworldcup/brazil-2027/scores-fixtures
const SEASON_ID = '289120'; // FIFA Women's World Cup Brazil 2027
const API_URL = `https://api.fifa.com/api/v3/calendar/matches?language=en&count=500&idSeason=${SEASON_ID}`;
const FIXTURES_URL = 'https://www.fifa.com/en/tournaments/womens/womensworldcup/brazil-2027/scores-fixtures';
const CAL_NAME = 'Women\'s World Cup 2027';
const DIR_PATH = 'public/wwc27';
const FILENAME = 'wwc27.ics';

const COUNTRY_NAMES = { BRA: 'Brazil' };

/**
 * @typedef {{Locale: string, Description: string}[]} LocalizedText
 */

/**
 * @typedef {Object} Team
 * @property {string} ShortClubName
 */

/**
 * @typedef {Object} Match
 * @property {string} IdMatch
 * @property {number} MatchNumber
 * @property {string} Date
 * @property {LocalizedText} StageName
 * @property {LocalizedText} GroupName
 * @property {Team | null} Home
 * @property {Team | null} Away
 * @property {string} PlaceHolderA
 * @property {string} PlaceHolderB
 * @property {{Name: LocalizedText, CityName: LocalizedText, IdCountry: string} | null} Stadium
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
 * @param {LocalizedText | undefined} text
 * @returns {string}
 */
function describe(text) {
  return text?.[0]?.Description?.trim() ?? '';
}

/**
 * FIFA sends city names in all caps ("RIO DE JANEIRO"); convert to "Rio de Janeiro"
 * @param {string} city
 * @returns {string}
 */
function titleCaseCity(city) {
  return city
    .toLowerCase()
    .split(' ')
    .map((word, i) => (i > 0 && ['de', 'do', 'da', 'dos', 'das'].includes(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(' ');
}

async function generateWWC27() {
  const response = await fetch(API_URL);
  const matches = (await response.json()).Results;

  if (!Array.isArray(matches) || matches.length === 0) {
    throw new Error('No matches returned for Women\'s World Cup 2027');
  }

  /** @type {MatchData[]} */
  const formattedMatches = matches
    .filter((/** @type {Match} */ match) => match.Date)
    .sort((/** @type {Match} */ a, /** @type {Match} */ b) => a.Date.localeCompare(b.Date) || a.MatchNumber - b.MatchNumber)
    .map((/** @type {Match} */ match) => {
      const home = match.Home?.ShortClubName ?? match.PlaceHolderA ?? 'TBD';
      const away = match.Away?.ShortClubName ?? match.PlaceHolderB ?? 'TBD';
      const stage = [describe(match.StageName), describe(match.GroupName)].filter(Boolean).join(' - ');
      const city = describe(match.Stadium?.CityName);
      const country = match.Stadium?.IdCountry;
      const matchDate = new Date(match.Date);

      /** @type {MatchData} */
      const matchData = {};
      matchData.uid = match.IdMatch + '@fifa.com';
      matchData.calName = CAL_NAME;
      // Prefix knockout matches (no group) with the round, e.g. "(Quarter-final) W53 vs W54"
      matchData.title = (describe(match.GroupName) ? '' : '(' + describe(match.StageName) + ') ') + home + ' vs ' + away;
      matchData.location = [describe(match.Stadium?.Name), city && titleCaseCity(city), country && (COUNTRY_NAMES[country] ?? country)].filter(Boolean).join(', ');
      matchData.description = '🏆 ' + stage + ' (Match ' + match.MatchNumber + ')';
      matchData.url = FIXTURES_URL;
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

  fs.mkdirSync(DIR_PATH, { recursive: true });
  fs.writeFileSync(`${DIR_PATH}/${FILENAME}`, value);
  console.log(`${DIR_PATH}/${FILENAME} calendar file saved with`, formattedMatches.length, 'matches');
}
// generateWWC27

generateWWC27();
export default generateWWC27;
