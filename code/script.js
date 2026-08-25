const goesImage = document.getElementById('goes-image');
const cycloneImage = document.getElementById('cyclone-image');
const lastUpdated = document.getElementById('last-updated');
const cycloneUpdated = document.getElementById('cyclone-updated');
const imageUrl = 'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/SECTOR/taw/07/latest.jpg';
const cycloneImageUrl = 'https://www.nhc.noaa.gov/xgtwo/resize/xgtwo_atl_2d0_w1024.png';

function refreshImage() {
	goesImage.src = `${imageUrl}?updated=${Date.now()}`;
	cycloneImage.src = `${cycloneImageUrl}?updated=${Date.now()}`;
	const updatedTime = new Intl.DateTimeFormat([], {
		hour: 'numeric',
		minute: '2-digit',
		second: '2-digit'
	}).format(new Date());
	lastUpdated.textContent = `Updated ${updatedTime}`;
	cycloneUpdated.textContent = `Updated ${updatedTime}`;
}

goesImage.addEventListener('load', refreshImage, { once: true });
setInterval(refreshImage, 5 * 60 * 1000);
