const feedUrl = 'https://www.noaa.gov/rss.xml';
const converterUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`;
const list = document.getElementById('news-list');
const status = document.getElementById('news-status');
const search = document.getElementById('news-search');
const refreshButton = document.getElementById('refresh-news');
const conusStates = [
	'Alabama', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
	'Florida', 'Georgia', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
	'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
	'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
	'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
	'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina',
	'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
	'West Virginia', 'Wisconsin', 'Wyoming', 'District of Columbia'
];
const topicPattern = /hurricane|tropical storm|tropical cyclone|severe weather|severe thunderstorm|tornado|flood|wildfire|winter storm|blizzard|heat wave|heatwave|drought|nor'easter|storm surge|landslide|earthquake|tsunami/i;
const locationPattern = new RegExp(`\\b(?:${conusStates.join('|')}|united states|u\\.?s\\.?|lower 48|contiguous united states|continental united states)\\b`, 'i');
let articles = [];

function cleanText(value) {
	return value.replace(/\s+/g, ' ').trim();
}

function parseArticle(item) {
	const description = new DOMParser().parseFromString(item.description || '', 'text/html');
	const title = cleanText(item.title || '');
	const body = description.querySelector('.c-field--name-field-body-formatted-long');
	const firstParagraph = body?.querySelector('p');
	const subtitle = description.querySelector('.c-field--name-field-subtitle');
	const excerptText = cleanText(firstParagraph?.textContent || subtitle?.textContent || '');
	const tags = [...description.querySelectorAll('.c-field--name-field-tags a')]
		.map((tag) => cleanText(tag.textContent));
	const searchableText = cleanText(`${title} ${description.body.textContent} ${tags.join(' ')}`);
	const url = new URL(item.link);

	if (url.origin !== 'https://www.noaa.gov') return null;
	if (!topicPattern.test(`${title} ${excerptText}`)) return null;
	if (!locationPattern.test(searchableText)) return null;

	return {
		title,
		url: url.href,
		date: new Date(item.pubDate),
		excerpt: excerptText.length > 300 ? `${excerptText.slice(0, 297).trimEnd()}...` : excerptText,
		searchableText,
		category: getCategory(`${title} ${tags.join(' ')}`)
	};
}

function getCategory(text) {
	if (/hurricane|tropical storm|tropical cyclone/i.test(text)) return 'Hurricanes';
	if (/severe weather|severe thunderstorm|tornado|warning|watch|advisory/i.test(text)) return 'Severe weather';
	return 'Natural disasters';
}

function renderArticles() {
	const query = cleanText(search.value).toLocaleLowerCase();
	const matching = articles.filter((article) => article.searchableText.toLocaleLowerCase().includes(query));
	list.replaceChildren();

	if (!matching.length) {
		const empty = document.createElement('li');
		empty.className = 'news-empty';
		empty.textContent = articles.length ? 'No NOAA updates match this search.' : 'No matching U.S. hazard updates are available in the latest feed.';
		list.append(empty);
	} else {
		for (const article of matching) {
			const item = document.createElement('li');
			item.className = 'news-item';

			const articleElement = document.createElement('article');
			const metadata = document.createElement('div');
			metadata.className = 'news-item-meta';

			const category = document.createElement('span');
			category.className = 'news-category';
			category.textContent = article.category;
			metadata.append(category);

			const date = document.createElement('time');
			date.dateTime = article.date.toISOString();
			date.textContent = new Intl.DateTimeFormat('en-US', {
				dateStyle: 'medium',
				timeStyle: 'short',
				timeZone: 'America/New_York'
			}).format(article.date);
			metadata.append(date);

			const heading = document.createElement('h3');
			const link = document.createElement('a');
			link.href = article.url;
			link.target = '_blank';
			link.rel = 'noopener noreferrer';
			link.textContent = article.title;
			heading.append(link);

			const excerpt = document.createElement('p');
			excerpt.textContent = article.excerpt || 'Open this NOAA update to read the full report.';
			articleElement.append(metadata, heading, excerpt);
			item.append(articleElement);
			list.append(item);
		}
	}

	status.textContent = `Showing ${matching.length} of ${articles.length} updates${articles.length ? ` · Feed checked ${new Intl.DateTimeFormat([], { hour: 'numeric', minute: '2-digit' }).format(new Date())}` : ''}`;
}

async function loadNews() {
	refreshButton.disabled = true;
	status.textContent = 'Loading NOAA updates...';
	try {
		const response = await fetch(converterUrl, { cache: 'no-store' });
		if (!response.ok) throw new Error(`Feed request failed (${response.status})`);
		const feed = await response.json();
		if (feed.status !== 'ok' || !Array.isArray(feed.items)) throw new Error('NOAA feed response was not usable');

		articles = feed.items
			.map(parseArticle)
			.filter(Boolean)
			.sort((first, second) => second.date - first.date);
		renderArticles();
	} catch (error) {
		articles = [];
		list.replaceChildren();
		const message = document.createElement('li');
		message.className = 'news-empty';
		message.textContent = 'NOAA updates could not be loaded. Check your connection or open the NOAA newsroom directly.';
		list.append(message);
		status.textContent = 'The NOAA news feed is temporarily unavailable.';
		console.error(error);
	} finally {
		refreshButton.disabled = false;
	}
}

search.addEventListener('input', renderArticles);
refreshButton.addEventListener('click', loadNews);
loadNews();