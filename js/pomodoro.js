/* ============================================================
   SYNCADEMIC — POMODORO FOCUS MODE
   ============================================================ */
'use strict';

const POMO_MODES = { pomodoro: 25 * 60, short: 5 * 60, long: 15 * 60 };

const pomoState = {
    mode: 'pomodoro',
    timeLeft: 25 * 60,
    running: false,
    interval: null,
    sessions: 0
};

function pomoSelectMode(mode, btn) {
    if (pomoState.running) return; // don't switch mid-session
    pomoState.mode = mode;
    pomoState.timeLeft = POMO_MODES[mode];
    document.querySelectorAll('.pomo-pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    pomoRenderTime();
    // Reset timer card state
    const card = document.getElementById('timer-card');
    if (card) card.classList.remove('running', 'complete-pulse');
    const display = document.getElementById('timer-display');
    if (display) display.classList.remove('timer-warm');
    const msg = document.getElementById('pomo-complete-msg');
    if (msg) msg.classList.remove('show');
    const startBtn = document.getElementById('pomo-start-btn');
    if (startBtn) startBtn.textContent = 'Start';
}

function pomoToggle() {
    const startBtn = document.getElementById('pomo-start-btn');
    const card = document.getElementById('timer-card');
    const msg = document.getElementById('pomo-complete-msg');

    if (pomoState.running) {
        pomoState.running = false;
        clearInterval(pomoState.interval);
        if (startBtn) startBtn.textContent = 'Resume';
        if (card) card.classList.remove('running');
    } else {
        pomoState.running = true;
        if (startBtn) startBtn.textContent = 'Pause';
        if (card) card.classList.add('running');
        if (msg) msg.classList.remove('show');
        pomoState.interval = setInterval(pomoTick, 1000);
    }
}

function pomoTick() {
    if (pomoState.timeLeft <= 0) {
        pomoComplete();
        return;
    }
    pomoState.timeLeft--;
    pomoRenderTime();

    // Warm color shift at 1 minute remaining (only for pomodoro mode)
    if (pomoState.mode === 'pomodoro' && pomoState.timeLeft === 60) {
        const display = document.getElementById('timer-display');
        if (display) display.classList.add('timer-warm');
    }
}

function pomoRenderTime() {
    const m = Math.floor(pomoState.timeLeft / 60).toString().padStart(2, '0');
    const s = (pomoState.timeLeft % 60).toString().padStart(2, '0');
    const display = document.getElementById('timer-display');
    if (display) display.textContent = `${m}:${s}`;
}

function pomoReset() {
    clearInterval(pomoState.interval);
    pomoState.running = false;
    pomoState.timeLeft = POMO_MODES[pomoState.mode];
    pomoRenderTime();

    const startBtn = document.getElementById('pomo-start-btn');
    if (startBtn) startBtn.textContent = 'Start';
    const card = document.getElementById('timer-card');
    if (card) card.classList.remove('running', 'complete-pulse');
    const display = document.getElementById('timer-display');
    if (display) display.classList.remove('timer-warm');
    const msg = document.getElementById('pomo-complete-msg');
    if (msg) msg.classList.remove('show');
}

function pomoComplete() {
    clearInterval(pomoState.interval);
    pomoState.running = false;
    pomoState.timeLeft = 0;

    const card = document.getElementById('timer-card');
    if (card) {
        card.classList.remove('running');
        card.classList.add('complete-pulse');
    }
    const startBtn = document.getElementById('pomo-start-btn');
    if (startBtn) startBtn.textContent = 'Start';
    const display = document.getElementById('timer-display');
    if (display) display.classList.remove('timer-warm');

    // Show completion message
    setTimeout(() => {
        const msg = document.getElementById('pomo-complete-msg');
        if (msg) msg.classList.add('show');
    }, 400);

    // Only count pomodoro sessions (not breaks)
    if (pomoState.mode === 'pomodoro') {
        pomoState.sessions++;

        // Update dashboard counter
        const counter = document.getElementById('pomo-count');
        if (counter) counter.textContent = pomoState.sessions;

        // Add journey entry if STATE exists (from app.js)
        if (typeof STATE !== 'undefined') {
            STATE.journeyEntries.unshift({
                date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
                mood: null, isMilestone: true,
                text: '🕯️ Completed a focus session',
                aiReply: ''
            });

            // Boost consistency score by 2 (reflected on next Consistency tab open)
            STATE.streak = Math.max(STATE.streak, 1);
        }
    }

    // Auto reset after 3s
    setTimeout(() => {
        pomoState.timeLeft = POMO_MODES[pomoState.mode];
        pomoRenderTime();
        const card = document.getElementById('timer-card');
        if (card) card.classList.remove('complete-pulse');
    }, 3000);
}

// Initialize display on load
window.addEventListener('DOMContentLoaded', () => {
    pomoRenderTime();
});
