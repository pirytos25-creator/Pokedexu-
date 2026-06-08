// Chapters Configuration (Hardcoded for CORS/local file execution safety)
const chapters = [
  { index: 1, filename: "1.mp4", title: "Klip 1", start_time: 0.0, end_time: 10.0, duration: 10.0 },
  { index: 2, filename: "2.mp4", title: "Klip 2", start_time: 10.0, end_time: 20.0, duration: 10.0 },
  { index: 3, filename: "3.mp4", title: "Klip 3", start_time: 20.0, end_time: 30.0, duration: 10.0 },
  { index: 4, filename: "5.mp4", title: "Klip 5", start_time: 30.0, end_time: 40.0, duration: 10.0 },
  { index: 5, filename: "5,5.mp4", title: "Klip 5.5", start_time: 40.0, end_time: 50.0, duration: 10.0 },
  { index: 6, filename: "5,55.mp4", title: "Klip 5.55", start_time: 50.0, end_time: 60.0, duration: 10.0 },
  { index: 7, filename: "6.mp4", title: "Klip 6", start_time: 60.0, end_time: 70.0, duration: 10.0 },
  { index: 8, filename: "7.mp4", title: "Klip 7", start_time: 70.0, end_time: 80.0, duration: 10.0 },
  { index: 9, filename: "8.mp4", title: "Klip 8", start_time: 80.0, end_time: 90.0, duration: 10.0 },
  { index: 10, filename: "9.mp4", title: "Klip 9", start_time: 90.0, end_time: 100.0, duration: 10.0 },
  { index: 11, filename: "11.mp4", title: "Klip 11", start_time: 100.0, end_time: 110.0, duration: 10.0 },
  { index: 12, filename: "12.mp4", title: "Klip 12", start_time: 110.0, end_time: 120.0, duration: 10.0 },
  { index: 13, filename: "13.mp4", title: "Klip 13", start_time: 120.0, end_time: 130.0, duration: 10.0 }
];

// Pokedex Sound Synthesizer (Web Audio API)
let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

function playSound(type) {
    try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        const now = ctx.currentTime;

        if (type === 'beep') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, now); // A5 note
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'play') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.2);
            gainNode.gain.setValueAtTime(0.06, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
        } else if (type === 'pause') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(300, now + 0.25);
            gainNode.gain.setValueAtTime(0.06, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            osc.start(now);
            osc.stop(now + 0.25);
        } else if (type === 'chapter') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
            gainNode.gain.setValueAtTime(0.05, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
        } else if (type === 'dpad') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, now); // A4
            gainNode.gain.setValueAtTime(0.04, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.start(now);
            osc.stop(now + 0.08);
        }
    } catch (e) {
        // Fallback silently if Web Audio API blocked or not supported
        console.warn("Audio Context failed to play sound: ", e);
    }
}

// DOM Elements
const video = document.getElementById('pokedex-video');
const playPauseBtn = document.getElementById('play-pause-btn');
const scanlineToggleBtn = document.getElementById('scanline-toggle-btn');
const muteBtn = document.getElementById('mute-btn');
const muteText = document.getElementById('mute-text');
const scanlinesOverlay = document.getElementById('scanlines-overlay');

// D-Pad Elements
const volUpBtn = document.getElementById('vol-up-btn');
const volDownBtn = document.getElementById('vol-down-btn');
const seekForwardBtn = document.getElementById('seek-forward-btn');
const seekBackBtn = document.getElementById('seek-back-btn');

// HUD Elements
const hudClipTitle = document.getElementById('hud-clip-title');
const hudStatus = document.getElementById('hud-status');
const hudClipTime = document.getElementById('hud-clip-time');
const hudTotalTime = document.getElementById('hud-total-time');

// DB Elements
const infoCurrentClip = document.getElementById('info-current-clip');
const infoClipDuration = document.getElementById('info-clip-duration');
const infoClipProgress = document.getElementById('info-clip-progress');
const dbDescription = document.getElementById('db-description');
const chaptersListGrid = document.getElementById('chapters-list');

// Speed Elements
const speedBtnList = document.querySelectorAll('.speed-btn');
const speedIndicator = document.getElementById('speed-indicator');

// Physical Indicator Lights
const sensorLens = document.getElementById('sensor-lens');
const powerLed = document.getElementById('power-led');
const ledRed = document.getElementById('led-red');
const ledYellow = document.getElementById('led-yellow');
const ledGreen = document.getElementById('led-green');

// State Variables
let currentChapterIdx = -1;
let ledInterval = null;

// Initialize Chapters Grid
function initChapters() {
    chaptersListGrid.innerHTML = '';
    chapters.forEach((chapter, idx) => {
        const btn = document.createElement('button');
        btn.className = 'chapter-btn';
        btn.id = `chapter-btn-${idx}`;
        // Polish labels: Np. "Klip 5.5" -> "5.5"
        const cleanName = chapter.title.replace('Klip ', '');
        btn.textContent = cleanName;
        btn.title = `Odtwórz: ${chapter.title}`;
        
        btn.addEventListener('click', () => {
            playSound('chapter');
            playChapter(idx);
        });
        
        chaptersListGrid.appendChild(btn);
    });
}

function playChapter(index) {
    if (index >= 0 && index < chapters.length) {
        const chapter = chapters[index];
        video.currentTime = chapter.start_time;
        if (video.paused) {
            video.play();
        }
        updateActiveChapterUI(index);
    }
}

function updateActiveChapterUI(index) {
    if (currentChapterIdx === index) return;
    
    // Remove active from previous
    if (currentChapterIdx !== -1) {
        const prevBtn = document.getElementById(`chapter-btn-${currentChapterIdx}`);
        if (prevBtn) prevBtn.classList.remove('active');
    }
    
    // Set active to new
    currentChapterIdx = index;
    const activeBtn = document.getElementById(`chapter-btn-${currentChapterIdx}`);
    if (activeBtn) {
        activeBtn.classList.add('active');
        // Auto scroll to active button if needed
        activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    
    // Update DB Description
    const currentChapter = chapters[currentChapterIdx];
    infoCurrentClip.textContent = currentChapter.title;
    infoClipDuration.textContent = `${currentChapter.duration.toFixed(1)}s`;
    
    const clipName = currentChapter.filename;
    dbDescription.innerHTML = `
        <strong>Klip źródłowy:</strong> ${clipName}<br>
        <strong>Zakres czasowy:</strong> ${currentChapter.start_time.toFixed(1)}s - ${currentChapter.end_time.toFixed(1)}s<br><br>
        Kompilacja jest odtwarzana płynnie. Plik ${clipName} został załadowany do pamięci podręcznej Pokédexu.
    `;
}

// Time formatting utility (MM:SS)
function formatTime(secs) {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = Math.floor(secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

// Update loop (timeupdate)
video.addEventListener('timeupdate', () => {
    const curTime = video.currentTime;
    
    // Find matching chapter based on time
    let matchingIdx = chapters.findIndex(ch => curTime >= ch.start_time && curTime < ch.end_time);
    
    // Fallback if at the very end
    if (matchingIdx === -1 && curTime >= chapters[chapters.length - 1].end_time - 0.5) {
        matchingIdx = chapters.length - 1;
    }
    
    if (matchingIdx !== -1) {
        updateActiveChapterUI(matchingIdx);
        
        const ch = chapters[matchingIdx];
        const clipElapsed = curTime - ch.start_time;
        
        // Update HUD
        hudClipTitle.textContent = ch.title;
        hudClipTime.textContent = `${formatTime(clipElapsed)} / ${formatTime(ch.duration)}`;
        hudTotalTime.textContent = `${formatTime(curTime)} / ${formatTime(video.duration || 130)}`;
        
        // Update DB screen details
        infoClipProgress.textContent = `${clipElapsed.toFixed(1)}s`;
    }
});

// Interactive LED Animations
function startLEDAnimation() {
    if (ledInterval) clearInterval(ledInterval);
    
    sensorLens.classList.add('active');
    powerLed.classList.add('active');
    
    let step = 0;
    ledInterval = setInterval(() => {
        ledRed.classList.remove('active-blink');
        ledYellow.classList.remove('active-blink');
        ledGreen.classList.remove('active-blink');
        
        if (step === 0) ledRed.classList.add('active-blink');
        else if (step === 1) ledYellow.classList.add('active-blink');
        else if (step === 2) ledGreen.classList.add('active-blink');
        
        step = (step + 1) % 3;
    }, 400);
}

function stopLEDAnimation() {
    if (ledInterval) {
        clearInterval(ledInterval);
        ledInterval = null;
    }
    
    sensorLens.classList.remove('active');
    powerLed.classList.remove('active');
    
    ledRed.classList.remove('active-blink');
    ledYellow.classList.remove('active-blink');
    ledGreen.classList.remove('active-blink');
}

// Play / Pause logic
function togglePlay() {
    if (video.paused) {
        playSound('play');
        video.play();
    } else {
        playSound('pause');
        video.pause();
    }
}

video.addEventListener('play', () => {
    hudStatus.textContent = "PLAY";
    startLEDAnimation();
});

video.addEventListener('pause', () => {
    hudStatus.textContent = "PAUSE";
    stopLEDAnimation();
});

video.addEventListener('ended', () => {
    hudStatus.textContent = "END";
    stopLEDAnimation();
});

// Controls Hooks
playPauseBtn.addEventListener('click', () => {
    togglePlay();
});

// Click on video itself toggles play
video.addEventListener('click', () => {
    togglePlay();
});

// Mute toggle
muteBtn.addEventListener('click', () => {
    playSound('beep');
    video.muted = !video.muted;
    if (video.muted) {
        muteText.textContent = "MUTED";
        muteBtn.style.filter = "brightness(1.5)";
    } else {
        muteText.textContent = "VOL";
        muteBtn.style.filter = "none";
    }
});

// Scanline toggle
scanlineToggleBtn.addEventListener('click', () => {
    playSound('beep');
    scanlinesOverlay.classList.toggle('disabled');
    if (scanlinesOverlay.classList.contains('disabled')) {
        scanlineToggleBtn.style.filter = "brightness(0.7)";
    } else {
        scanlineToggleBtn.style.filter = "none";
    }
});

// D-Pad operations
volUpBtn.addEventListener('click', () => {
    playSound('dpad');
    video.volume = Math.min(1.0, video.volume + 0.1);
});

volDownBtn.addEventListener('click', () => {
    playSound('dpad');
    video.volume = Math.max(0.0, video.volume - 0.1);
});

seekForwardBtn.addEventListener('click', () => {
    playSound('dpad');
    video.currentTime = Math.min(video.duration || 130, video.currentTime + 10);
});

seekBackBtn.addEventListener('click', () => {
    playSound('dpad');
    video.currentTime = Math.max(0, video.currentTime - 10);
});

// Keyboard Hotkeys
document.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        togglePlay();
    } else if (e.key === 'ArrowRight' || e.key === 'l') {
        video.currentTime = Math.min(video.duration || 130, video.currentTime + 5);
        playSound('dpad');
    } else if (e.key === 'ArrowLeft' || e.key === 'j') {
        video.currentTime = Math.max(0, video.currentTime - 5);
        playSound('dpad');
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        video.volume = Math.min(1, video.volume + 0.05);
        playSound('dpad');
    } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        video.volume = Math.max(0, video.volume - 0.05);
        playSound('dpad');
    } else if (e.key === 'm') {
        muteBtn.click();
    } else if (e.key === 'c') {
        scanlineToggleBtn.click();
    }
});

// Speed settings
speedBtnList.forEach(btn => {
    btn.addEventListener('click', () => {
        playSound('beep');
        const speed = parseFloat(btn.dataset.speed);
        video.playbackRate = speed;
        
        // Update active class
        speedBtnList.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        speedIndicator.textContent = `PREDKOŚĆ: ${speed.toFixed(1)}x`;
    });
});

// Initialize on Load
window.addEventListener('DOMContentLoaded', () => {
    initChapters();
    // Default initial UI display
    updateActiveChapterUI(0);
    
    // Show total duration once metadata loads
    video.addEventListener('loadedmetadata', () => {
        hudTotalTime.textContent = `00:00 / ${formatTime(video.duration)}`;
    });
    
    // Set initial volume indicator
    video.volume = 0.8;
});
