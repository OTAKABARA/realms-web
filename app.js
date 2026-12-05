(function () {
	// ---- styles (injected here because the editor strips <style>) ----
	var css = '' +
		'@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}' +
				'@keyframes drop{from{transform:translate3d(0,-25vh,0) rotate(var(--r0))}to{transform:translate3d(var(--drift),125vh,0) rotate(var(--r1))}}' +
						'.typed-cursor{color:#f0abfc}' +
		'#content{transition:opacity .6s ease,transform .6s ease}' +
		'#rain{position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden}' +
		'#rain img{position:absolute;top:0;left:0;object-fit:cover;border-radius:10px;box-shadow:0 6px 18px rgba(0,0,0,.35);will-change:transform;animation:drop var(--dur) linear forwards}' +
		'#tsparticles{position:fixed;inset:0;z-index:0;pointer-events:none}' +
		'';
	var st = document.createElement('style');
	st.textContent = css;
	document.head.appendChild(st);

	// ---- title typing, then reveal the rest ----
	var title = document.getElementById('title');
	var content = document.getElementById('content');
	var name = document.title.split(' | ')[0];
	if (content) { content.style.opacity = '0'; content.style.transform = 'translateY(12px)'; }
	var reveal = function () {
		if (content) { content.style.opacity = '1'; content.style.transform = 'none'; }
	};
	if (title && window.Typed) {
		title.textContent = '';
		new Typed('#title', { strings: [name], typeSpeed: 60, onComplete: reveal });
		setTimeout(reveal, 4000); // safety net
	} else {
		if (title) title.textContent = name;
		reveal();
	}

	// ---- copy server IP ----
	var copyBtn = document.getElementById('copy');
	var label = document.getElementById('copy-label');
	if (copyBtn) {
		var copy = function () {
			var ip = copyBtn.querySelector('.break-all').textContent.trim();
			var done = function () {
				label.textContent = 'คัดลอกแล้ว';
				setTimeout(function () { label.textContent = 'คัดลอก'; }, 1800);
			};
			if (navigator.clipboard) { navigator.clipboard.writeText(ip).then(done, done); } else { done(); }
		};
		copyBtn.addEventListener('click', copy);
		copyBtn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') copy(); });
	}

	// ---- image rain ----
	var RAIN_IMAGES = [
		'https://i.ibb.co/xtfWkPDG/IMG-0090.webp',
		'https://i.ibb.co/ZRScgB3v/IMG-0127.webp',
		'https://i.ibb.co/B2pN6h9z/IMG-0128.webp'
	];
	var rain = document.createElement('div');
	rain.id = 'rain';
	document.body.appendChild(rain);
	var rnd = function (a, b) { return a + Math.random() * (b - a); };
	function drop() {
		if (document.hidden) return;
		var img = new Image();
		var size = rnd(28, 60);
		img.src = RAIN_IMAGES[Math.floor(Math.random() * RAIN_IMAGES.length)];
		img.alt = '';
		img.width = size;
		img.height = size;
		img.style.left = rnd(0, 100) + 'vw';
		img.style.setProperty('--dur', rnd(6, 12) + 's');
		img.style.setProperty('--drift', rnd(-60, 60) + 'px');
		img.style.setProperty('--r0', rnd(-25, 25) + 'deg');
		img.style.setProperty('--r1', rnd(-90, 90) + 'deg');
		img.style.opacity = rnd(0.7, 1);
		img.addEventListener('animationend', function () { img.remove(); });
		img.addEventListener('error', function () { img.remove(); });
		rain.appendChild(img);
	}
	for (var i = 0; i < 3; i++) setTimeout(drop, i * 400);
	setInterval(drop, 1100);

	// ---- live player count (replaces the panel's number when the server answers) ----
	var onlineEl = document.getElementById('online');
	var ipEl = document.querySelector('#copy .break-all');
	if (onlineEl && ipEl) {
		var host = ipEl.textContent.trim();
		var refresh = function () {
			fetch('https://api.mcsrvstat.us/3/' + host)
				.then(function (r) { return r.json(); })
				.then(function (d) {
					if (d && d.online && d.players && typeof d.players.online === 'number') {
						onlineEl.textContent = d.players.online;
					}
				})
				.catch(function () {});
		};
		refresh();
		setInterval(refresh, 60000);
	}

	// ---- soft particles ----
	if (window.tsParticles) {
		tsParticles.load('tsparticles', {
			fpsLimit: 60,
			particles: {
				number: { value: 40 },
				color: { value: ['#c4b5fd', '#f0abfc', '#ffffff'] },
				opacity: { value: { min: 0.15, max: 0.6 } },
				size: { value: { min: 1, max: 3 } },
				move: { enable: true, speed: 0.6, direction: 'top', outModes: 'out' }
			},
			detectRetina: true
		});
	}
})();
