<script>
	import { onMount } from 'svelte';
	import { replaceState } from '$app/navigation';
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

	const tabs = [
		{ id: 'wwc27', label: 'Women\'s World Cup 2027' },
		{ id: 'usnt', label: 'U.S. National Teams' },
		{ id: 'mls', label: 'MLS' },
		{ id: 'nwsl', label: 'NWSL' }
	];

	let activeTab = tabs[0].id;
	/** @type {Record<string, HTMLButtonElement>} */
	const tabButtons = {};

	if (typeof window !== 'undefined') {
		host = window.location.host;
	}

	$: wwc27WebcalUrl = host ? `webcal://${host}${wwc27HttpUrl}` : wwc27HttpUrl;

	/** @param {string} id */
	function selectTab(id, focus = false) {
		activeTab = id;
		const url = new URL(window.location.href);
		url.hash = id;
		replaceState(url, {});
		if (focus) tabButtons[id]?.focus();
	}

	/**
	 * @param {KeyboardEvent} event
	 * @param {number} index
	 */
	function handleTabKeydown(event, index) {
		let next;
		switch (event.key) {
			case 'ArrowRight':
				next = (index + 1) % tabs.length;
				break;
			case 'ArrowLeft':
				next = (index - 1 + tabs.length) % tabs.length;
				break;
			case 'Home':
				next = 0;
				break;
			case 'End':
				next = tabs.length - 1;
				break;
			default:
				return;
		}
		event.preventDefault();
		selectTab(tabs[next].id, true);
	}

	function syncTabFromHash() {
		const id = window.location.hash.slice(1);
		if (tabs.some((tab) => tab.id === id)) activeTab = id;
	}

	onMount(syncTabFromHash);
</script>

<svelte:window on:hashchange={syncTabFromHash} />

<main class="w-full px-4 py-8">
	<div class="max-w-7xl mx-auto">
		<div
			role="tablist"
			aria-label="Calendar categories"
			class="flex gap-6 overflow-x-auto shadow-[inset_0_-1px_0_theme(colors.slate.200)] mb-8"
		>
			{#each tabs as tab, index}
				{@const selected = activeTab === tab.id}
				<button
					bind:this={tabButtons[tab.id]}
					type="button"
					role="tab"
					id={`tab-${tab.id}`}
					aria-selected={selected}
					aria-controls={`panel-${tab.id}`}
					tabindex={selected ? 0 : -1}
					on:click={() => selectTab(tab.id)}
					on:keydown={(event) => handleTabKeydown(event, index)}
					class="shrink-0 whitespace-nowrap border-b-2 pb-3 pt-1 text-lg font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 rounded-t {selected
						? 'border-slate-900 text-slate-900'
						: 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}"
				>
					{tab.label}
				</button>
			{/each}
		</div>

		<div
			role="tabpanel"
			id="panel-wwc27"
			aria-labelledby="tab-wwc27"
			hidden={activeTab !== 'wwc27'}
		>
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
		</div>

		<div
			role="tabpanel"
			id="panel-usnt"
			aria-labelledby="tab-usnt"
			hidden={activeTab !== 'usnt'}
		>
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
		</div>

		<div
			role="tabpanel"
			id="panel-mls"
			aria-labelledby="tab-mls"
			hidden={activeTab !== 'mls'}
		>
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
		</div>

		<div
			role="tabpanel"
			id="panel-nwsl"
			aria-labelledby="tab-nwsl"
			hidden={activeTab !== 'nwsl'}
		>
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
				{#each clubsNWSL as club}
					{@const httpUrl = `${BASE_PATH}/nwsl/${club.abbreviation}.ics`}
					{@const webcalUrl = host ? `webcal://${host}${httpUrl}` : httpUrl}
					<CalendarCard
						title={club.club}
						appleUrl={webcalUrl}
						googleUrl={`https://calendar.google.com/calendar/u/0/r?cid=${encodeURIComponent(webcalUrl)}`}
						outlookUrl={`https://outlook.office.com/calendar/addfromweb?url=${encodeURIComponent(httpUrl)}&name=${encodeURIComponent(club.club + ' Schedule')}`}
						downloadUrl={httpUrl}
						downloadFilename={`${club.abbreviation}.ics`}
						appleTitle={`Add ${club.club} to Apple Calendar`}
						googleTitle={`Add ${club.club} to Google Calendar`}
						outlookTitle={`Add ${club.club} to Outlook`}
						downloadTitle="Download calendar file"
						colors={[club.primaryColor, club.secondaryColor]}
					/>
				{/each}
			</div>
		</div>
	</div>
</main>
