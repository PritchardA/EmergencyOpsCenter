const goesImage = document.getElementById('goes-image');
const lastUpdated = document.getElementById('last-updated');
const imageUrl = 'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/SECTOR/taw/07/latest.jpg';

function refreshImage() {
	goesImage.src = `${imageUrl}?updated=${Date.now()}`;
	lastUpdated.textContent = `Updated ${new Intl.DateTimeFormat([], {
		hour: 'numeric',
		minute: '2-digit',
		second: '2-digit'
	}).format(new Date())}`;
}

goesImage.addEventListener('load', refreshImage, { once: true });
setInterval(refreshImage, 5 * 60 * 1000);
