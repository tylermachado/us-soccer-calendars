<script>
	import clubsMLS from '../data/clubs/mls.json';
	import clubsNWSL from '../data/clubs/nwsl.json';
	import CalendarCard from '../lib/CalendarCard.svelte';
	
	let host = '';
	
	const BASE_PATH = '/us-soccer-calendars';

	const nationalTeams = [
		{ fullname: 'U.S. Women\'s National Team', path: 'intl-women', filename: 'USWNT.ics' },
		{ fullname: 'U.S. Men\'s National Team', path: 'intl-men', filename: 'USMNT.ics' }
	];

	const WWC27_TITLE = 'FIFA Women\'s World Cup 2027';
	const WWC27_FILENAME = 'wwc27.ics';
	const wwc27HttpUrl = `${BASE_PATH}/wwc27/${WWC27_FILENAME}`;

	if (typeof window !== 'undefined') {
		host = window.location.host;
	}

	$: wwc27WebcalUrl = host ? `webcal://${host}${wwc27HttpUrl}` : wwc27HttpUrl;
</script>

<main class="w-full px-4 py-8">
	<div class="max-w-7xl mx-auto">
		<h2 class="text-2xl font-bold mb-6">Women's World Cup 2027</h2>
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
			<CalendarCard
				title={WWC27_TITLE}
				appleUrl={wwc27WebcalUrl}
				googleUrl={`https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(wwc27WebcalUrl)}`}
				outlookUrl={`https://outlook.office.com/calendar/addfromweb?url=${encodeURIComponent(wwc27HttpUrl)}&name=${encodeURIComponent(WWC27_TITLE + ' Schedule')}`}
				downloadUrl={wwc27HttpUrl}
				downloadFilename={WWC27_FILENAME}
				appleTitle={`Add ${WWC27_TITLE} to Apple Calendar`}
				googleTitle={`Add ${WWC27_TITLE} to Google Calendar`}
				outlookTitle={`Add ${WWC27_TITLE} to Outlook`}
				downloadTitle="Download calendar file"
				colors={['#009739', '#FEDD00']}
			/>
		</div>

		<h2 class="text-2xl font-bold mb-6">U.S. National Teams</h2>
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
			{#each nationalTeams as team}
				{@const httpUrl = `${BASE_PATH}/${team.path}/USA.ics`}
				{@const webcalUrl = host ? `webcal://${host}${httpUrl}` : httpUrl}
				<CalendarCard
					title={team.fullname}
					appleUrl={webcalUrl}
					googleUrl={`https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(webcalUrl)}`}
					outlookUrl={`https://outlook.office.com/calendar/addfromweb?url=${encodeURIComponent(httpUrl)}&name=${encodeURIComponent(team.fullname + ' Schedule')}`}
					downloadUrl={httpUrl}
					downloadFilename={team.filename}
					appleTitle={`Add ${team.fullname} to Apple Calendar`}
					googleTitle={`Add ${team.fullname} to Google Calendar`}
					outlookTitle={`Add ${team.fullname} to Outlook`}
					downloadTitle="Download calendar file"
					colors={['#0A3161', '#FFFFFF']}
				/>
			{/each}
		</div>

		<h2 class="text-2xl font-bold mb-6">MLS</h2>
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
			{#each clubsMLS as club}
				{@const httpUrl = `${BASE_PATH}/mls/${club.abbreviation}.ics`}
				{@const webcalUrl = host ? `webcal://${host}${httpUrl}` : httpUrl}
				<CalendarCard
					title={club.fullname}
					appleUrl={webcalUrl}
					googleUrl={`https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(webcalUrl)}`}
					outlookUrl={`https://outlook.office.com/calendar/addfromweb?url=${encodeURIComponent(httpUrl)}&name=${encodeURIComponent(club.fullname + ' Schedule')}`}
					downloadUrl={httpUrl}
					downloadFilename={`${club.abbreviation}.ics`}
					appleTitle={`Add ${club.fullname} to Apple Calendar`}
					googleTitle={`Add ${club.fullname} to Google Calendar`}
					outlookTitle={`Add ${club.fullname} to Outlook`}
					downloadTitle="Download calendar file"
					colors={[club.primaryColor, club.secondaryColor]}
				/>
			{/each}
		</div>

		<h2 class="text-2xl font-bold mb-6">NWSL</h2>
		<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
			{#each clubsNWSL as club}
				{@const httpUrl = `${BASE_PATH}/nwsl/${club.abbreviation}.ics`}
				{@const webcalUrl = host ? `webcal://${host}${httpUrl}` : httpUrl}
				<CalendarCard
					title={club.fullname}
					appleUrl={webcalUrl}
					googleUrl={`https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(webcalUrl)}`}
					outlookUrl={`https://outlook.office.com/calendar/addfromweb?url=${encodeURIComponent(httpUrl)}&name=${encodeURIComponent(club.fullname + ' Schedule')}`}
					downloadUrl={httpUrl}
					downloadFilename={`${club.abbreviation}.ics`}
					appleTitle={`Add ${club.fullname} to Apple Calendar`}
					googleTitle={`Add ${club.fullname} to Google Calendar`}
					outlookTitle={`Add ${club.fullname} to Outlook`}
					downloadTitle="Download calendar file"
					colors={[club.primaryColor, club.secondaryColor]}
				/>
			{/each}
		</div>
	</div>
</main>
