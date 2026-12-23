const $ = id => document.getElementById(id);

const LETTER = `Dear Mami,

Happiest Birthday, Mami!! I hope you enjoy your special day because you deserve all the happiness in this world. I just want to take this opportunity to say how thankful I am na nakilala kita, kahit sa Roblox lang tayo unang nagkakilala. Who would've thought na through a simple game, magkakaroon ako ng isang Mami na tulad mo?

Thank you for always being there, sa care, love, and support na binibigay mo. I really appreciate every little thing you do, every conversation, every laugh, and every moment na magkakasama tayo. Hindi man ako palaging nakakapag-express ng appreciation ko, I hope you know how much you mean to me. I'm really lucky and grateful na ikaw ang naging Mami ko dito sa Roblox.

I wish you good health, more blessings, happiness, and success sa lahat ng bagay na gusto mong ma-achieve sa life. Sana matupad lahat ng wishes and dreams mo. I hope this new chapter of your life will be filled with beautiful memories, genuine happiness, and people who will always make you feel loved and appreciated.

Mami, always remember na nandito lang kami ng mga anak mo para sa'yo. Don't forget to take care of yourself, get enough rest, and always choose your happiness. You deserve to be happy, not just today but every single day.

Again, HAPPY BIRTHDAY, MAMI!! Thank you for being such a wonderful Mami to us. I hope we get to make more memories, more kulit moments, more tawanan, and more bonding together. I love you so much, Mami!! Enjoy your day and stay pretty as always!!

With lots of love,

Your very grateful Anak na si Grey na pogi`;

const show = id => {
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
    scrollTo(0, 0);
};

setInterval(() => {
    if (document.hidden) return;
    const el = document.createElement('span');
    const icons = ['💗', '✨', '⭐', '🤍', '💜'];
    if ($('finalScreen').classList.contains('active')) icons.push('🎈', '🎈', '🎈');
    el.textContent = icons[Math.floor(Math.random() * icons.length)];
    el.style.left = Math.random() * 100 + '%';
    el.style.fontSize = 12 + Math.random() * 24 + 'px';
    el.style.animationDuration = 6 + Math.random() * 6 + 's';
    el.onanimationend = () => el.remove();
    $('floaters').append(el);
}, 450);

const canvas = $('sky');
const ctx = canvas.getContext('2d');
let sparks = [];
let fireUntil = 0;
let lastBurst = 0;

const resize = () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
};
addEventListener('resize', resize);
resize();

const burst = () => {
    const x = canvas.width * (0.1 + Math.random() * 0.8);
    const y = canvas.height * (0.1 + Math.random() * 0.45);
    const color = ['#ff3d8b', '#ffb700', '#9b5cff', '#ffffff'][Math.floor(Math.random() * 4)];
    for (let i = 0; i < 60; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 1 + Math.random() * 4;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
    }
};

const tick = now => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (now < fireUntil && now - lastBurst > 450) {
        burst();
        lastBurst = now;
    }
    sparks = sparks.filter(p => p.life > 0);
    sparks.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.98;
        p.vy = p.vy * 0.98 + 0.04;
        p.life -= 0.012;
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
    });
    requestAnimationFrame(tick);
};
requestAnimationFrame(tick);

let blown = false;
let stream, audio, recognition;

const stopListening = () => {
    if (stream) stream.getTracks().forEach(t => t.stop());
    if (audio) audio.close();
    audio = null;
    if (recognition) {
        recognition.onend = null;
        recognition.abort();
    }
};

const song = new Audio('birthday.mp3');
song.loop = true;
const playSong = () => song.play().catch(() => {});
playSong();
addEventListener('click', playSong, { capture: true, once: true });
addEventListener('touchend', playSong, { capture: true, once: true });

const blowOut = () => {
    if (blown) return;
    blown = true;
    stopListening();
    song.volume = 1;
    playSong();
    $('cake').classList.add('out');
    $('status').textContent = 'Yayyy! Your wish is on its way! 💗';
    $('micBtn').disabled = $('blowBtn').disabled = true;
    fireUntil = performance.now() + 12000;
    setTimeout(() => show('partyScreen'), 2500);
};

const listenForWord = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) return;
    recognition = new Speech();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = e => {
        const heard = Array.from(e.results, r => r[0].transcript).join(' ');
        if (/\bblow\b/i.test(heard)) blowOut();
    };
    let failed = false;
    recognition.onerror = e => {
        failed = e.error !== 'no-speech';
    };
    recognition.onend = () => {
        if (!blown && !failed) recognition.start();
    };
    recognition.start();
};

$('micBtn').onclick = async() => {
    $('micBtn').disabled = true;
    song.volume = 0.2;
    playSong();
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            audio: { noiseSuppression: false, echoCancellation: true, autoGainControl: false }
        });
        if (blown) return stopListening();
        audio = new(window.AudioContext || window.webkitAudioContext)();
        await audio.resume();
        const analyser = audio.createAnalyser();
        analyser.fftSize = 1024;
        audio.createMediaStreamSource(stream).connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        let strong = 0;
        const listen = () => {
            if (blown) return;
            analyser.getByteFrequencyData(data);
            const low = data.slice(1, 20).reduce((a, b) => a + b, 0) / 19;
            strong = low > 165 ? strong + 1 : Math.max(strong - 1, 0);
            if (strong > 14) return blowOut();
            requestAnimationFrame(listen);
        };
        listen();
        listenForWord();
        $('status').textContent = 'Listening… blow now or say "blow" 🌬️';
    } catch {
        song.volume = 1;
        $('status').textContent = 'Mic unavailable. Tap "Blow the Candle" instead, Mami 💗';
        $('micBtn').disabled = false;
    }
};
$('blowBtn').onclick = blowOut;

const watcher = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('show');
}), { threshold: 0.2 });

for (let i = 1; i <= 6; i++) {
    const card = document.createElement('button');
    const img = new Image();
    img.src = `images/picture${i}.jpg`;
    img.alt = `Memory ${i}`;
    img.onerror = () => img.replaceWith(`Picture ${i} 💗`);
    card.append(img);
    card.onclick = () => {
        if (!card.contains(img)) return;
        $('bigImg').src = img.src;
        $('lightbox').hidden = false;
    };
    $('gallery').append(card);
    watcher.observe(card);
}
const closeBox = () => $('lightbox').hidden = true;
$('lightbox').onclick = e => {
    if (e.target !== $('bigImg')) closeBox();
};
addEventListener('keydown', e => {
    if (e.key === 'Escape') closeBox();
});

let typing;
const chars = Array.from(LETTER);

const finishLetter = () => {
    clearTimeout(typing);
    $('typed').textContent = LETTER;
    $('cursor').hidden = $('skipBtn').hidden = true;
    $('nextBtn').hidden = false;
};

const type = i => {
    if (i >= chars.length) return finishLetter();
    $('typed').textContent += chars[i];
    if ($('cursor').getBoundingClientRect().bottom > innerHeight - 90) {
        scrollBy(0, 72);
    }
    typing = setTimeout(type, /[.!?]/.test(chars[i]) ? 250 : 35, i + 1);
};

$('envelope').onclick = () => {
    $('envelope').disabled = true;
    $('envelope').classList.add('open');
    setTimeout(() => {
        show('letterScreen');
        type(0);
    }, 2300);
};
$('skipBtn').onclick = finishLetter;
$('nextBtn').onclick = () => {
    show('finalScreen');
    fireUntil = Infinity;
};
$('replayBtn').onclick = () => location.reload();
