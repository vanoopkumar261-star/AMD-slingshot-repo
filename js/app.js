/* ============================================================
   SYNCADEMIC — COMPLETE APPLICATION LOGIC
   ============================================================ */

'use strict';

// ── STATE ────────────────────────────────────────────────────
const STATE = {
    user: {
        name: '', dob: '', prep: 'both', dropper: 'no', iit: 'IIT Bombay',
        studyHrs: 6, schoolHrs: 6, sleepHrs: 7, activities: [], photo: null,
        mainsDate: '2026-04-02', advDate: '2026-05-25', mockScore: 120,
        weak: [], strong: [], journeyWord: 'Building'
    },
    session: { mood: null, mode: 'balanced', checkinDone: false, checkinText: '' },
    streak: 3, xp: 120, level: 'Seedling',
    thoughts: [], journeyEntries: [], lang: 'en',
    topics: [], badges: [], doneTopics: new Set(),
    initialized: false
};

// ── DOM HELPERS ──────────────────────────────────────────────
function setHTML(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}
function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}
function setProp(id, prop, val) {
    const el = document.getElementById(id);
    if (el) el[prop] = val;
}
function toggleClass(id, cls, force) {
    const el = document.getElementById(id);
    if (el) {
        if (force !== undefined) el.classList.toggle(cls, force);
        else el.classList.toggle(cls);
    }
}
function getEl(id) {
    return document.getElementById(id);
}

// ── SCREEN ROUTING ────────────────────────────────────────────
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById(id);
    if (el) el.classList.add('active');
    const isApp = id === 'screen-app';
    document.getElementById('panic-btn').style.display = isApp ? 'flex' : 'none';
    if (isApp) initAppScreens();
}

function showAppTab(tab) {
    document.querySelectorAll('.app-tab').forEach(t => t.classList.add('hidden'));
    const el = document.getElementById('tab-' + tab);
    if (el) { el.classList.remove('hidden'); el.style.animation = 'screenFadeIn 0.35s var(--ease-fade) both'; }
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const nav = document.getElementById('nav-' + tab);
    if (nav) nav.classList.add('active');
    // Tab-specific inits
    if (tab === 'consistency') initConsistency();
    if (tab === 'journey') renderJourney();
    if (tab === 'badges') renderBadges();
    if (tab === 'explorer') initExplorer();
    if (tab === 'planner') renderPlanner();
    if (tab === 'dashboard') updateDashboard();
    if (tab === 'syllabus') { if (typeof initSyllabus === 'function') initSyllabus(); }
}

// ── ONBOARDING ────────────────────────────────────────────────
let currentStep = 1;

function goStep(n) {
    if (n > currentStep && n === 2) {
        const name = document.getElementById('ob-name').value.trim();
        if (!name) { alert('Please enter your name 🌿'); return; }
        STATE.user.name = name;
        STATE.user.dob = document.getElementById('ob-dob').value;
        STATE.user.prep = document.getElementById('ob-prep').value || 'both';
        STATE.user.dropper = document.getElementById('ob-dropper').value;
        STATE.user.iit = document.getElementById('ob-iit').value || 'Your Dream IIT';
    }
    if (n > currentStep && n === 3) {
        STATE.user.studyHrs = parseInt(document.getElementById('sl-study').value);
        STATE.user.schoolHrs = parseInt(document.getElementById('sl-school').value);
        STATE.user.sleepHrs = parseInt(document.getElementById('sl-sleep').value);
    }
    document.getElementById('ob-step-' + currentStep).classList.remove('active');
    currentStep = n;
    document.getElementById('ob-step-' + n).classList.add('active');
    updateObDots();
    if (n === 2) { setTimeout(updatePie, 100); }
}

function updateObDots() {
    for (let i = 1; i <= 3; i++) {
        const d = document.getElementById('ob-dot-' + i);
        d.className = 'ob-dot' + (i === currentStep ? ' active' : i < currentStep ? ' done' : '');
    }
}

function handlePhoto(input) {
    const file = input.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        STATE.user.photo = e.target.result;
        const prev = document.getElementById('photo-preview');
        prev.src = e.target.result; prev.style.display = 'block';
        document.getElementById('photo-placeholder').style.display = 'none';
    };
    reader.readAsDataURL(file);
}

function updateSlider(el, valId) {
    const val = parseInt(el.value);
    const id = el.id;
    const suffix = id === 'sl-mock' ? ` / 300` : ' hrs';
    setText(valId, val + suffix);
    el.style.setProperty('--val', (val / el.max * 100) + '%');
    if (id === 'sl-sleep') checkSleepWarn(val);
}

function checkSleepWarn(v) {
    toggleClass('sleep-warn', 'show', v < 6);
}

// Activities
const activities = [];
function addActivity() {
    const name = document.getElementById('act-name').value.trim();
    const hrs = parseFloat(document.getElementById('act-hours').value) || 1;
    if (!name) return;
    activities.push({ name, hrs });
    document.getElementById('act-name').value = '';
    document.getElementById('act-hours').value = '';
    renderActivities(); updatePie();
}
function removeActivity(i) { activities.splice(i, 1); renderActivities(); updatePie(); }
function renderActivities() {
    const list = getEl('activity-list');
    if (list) {
        list.innerHTML = activities.map((a, i) =>
            `<div class="activity-chip">${a.name} (${a.hrs}h/wk)<span class="remove" onclick="removeActivity(${i})">✕</span></div>`
        ).join('');
    }
}

// Pie chart
const PIE_COLORS = ['#7ba8d0', '#d4956e', '#7cba96', '#c987a0', '#a09bc4', '#e8b86d', '#82bfbc'];
function updatePie() {
    const study = parseInt(document.getElementById('sl-study').value) || 0;
    const school = parseInt(document.getElementById('sl-school').value) || 0;
    const sleep = parseInt(document.getElementById('sl-sleep').value) || 0;
    const actHrs = activities.reduce((s, a) => s + a.hrs / 7, 0);
    const free = Math.max(0, 24 - study - school - sleep - actHrs);
    const total = study + school + sleep + actHrs + free;
    toggleClass('total-warn', 'show', total > 25);

    const canvas = getEl('pie-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = 90, cy = 90, r = 80;
    ctx.clearRect(0, 0, 180, 180);
    const slices = [
        { label: 'Study', val: study, color: '#7ba8d0' },
        { label: 'School / Coaching', val: school, color: '#d4956e' },
        { label: 'Sleep', val: sleep, color: '#7cba96' },
        ...activities.map((a, i) => ({ label: a.name, val: a.hrs / 7, color: PIE_COLORS[(i + 3) % PIE_COLORS.length] })),
        { label: 'Free Time', val: free, color: '#e6c6af' }
    ].filter(s => s.val > 0);

    let startAngle = -Math.PI / 2;
    slices.forEach(s => {
        const angle = (s.val / 24) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, startAngle, startAngle + angle);
        ctx.closePath(); ctx.fillStyle = s.color; ctx.fill();
        startAngle += angle;
    });
    // Center circle
    ctx.beginPath(); ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(240,231,226,0.9)'; ctx.fill();
    ctx.fillStyle = '#3a4255'; ctx.font = 'bold 14px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('24h', cx, cy);

    // Legend
    setHTML('pie-legend', slices.map(s =>
        `<div class="pie-legend-item"><div class="pie-dot" style="background:${s.color}"></div>${s.label} (${s.val.toFixed(1)}h)</div>`
    ).join(''));
}

function toggleSubject(el, type) { el.classList.toggle('selected'); }
function selectJourney(el) {
    document.querySelectorAll('#journey-chips .chip').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
}

function finishOnboarding() {
    const n = STATE.user.name = document.getElementById('ob-name').value.trim() || 'Friend';
    STATE.user.mainsDate = document.getElementById('ob-mains-date').value;
    STATE.user.studyHrs = parseInt(document.getElementById('sl-study').value);
    STATE.user.iit = document.getElementById('ob-iit').value || 'Your Dream IIT';
    STATE.user.mockScore = parseInt(document.getElementById('sl-mock').value);
    STATE.user.activities = [...activities];

    // Show confetti screen
    setText('confetti-name', n);
    showPetals();
    const confScreen = getEl('confetti-screen');
    if (confScreen) confScreen.classList.add('show');

    // Award first badge
    setTimeout(() => unlockBadge('beginning'), 1800);
}

function showPetals() {
    const rain = getEl('petal-rain');
    if (!rain) return;
    rain.innerHTML = '';
    const petals = ['🌸', '🌺', '🌼', '✨', '🍃', '🌷'];
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'petal';
        p.textContent = petals[Math.floor(Math.random() * petals.length)];
        p.style.cssText = `left:${Math.random() * 100}%;font-size:${0.8 + Math.random() * 1.2}rem;animation-duration:${3 + Math.random() * 4}s;animation-delay:${Math.random() * 3}s`;
        rain.appendChild(p);
        setTimeout(() => p.remove(), 7000);
    }
}

function goToApp() {
    document.getElementById('confetti-screen').classList.remove('show');
    showScreen('screen-app');
    showAppTab('dashboard');
    // First check-in nudge
    setTimeout(() => unlockBadge('first-step'), 800);
}

// ── APP INIT ─────────────────────────────────────────────────
function initAppScreens() {
    if (STATE.initialized) return;
    STATE.initialized = true;
    buildTopics(); buildBadges(); updateDashboard();
    // Init slider fills
    document.querySelectorAll('input[type=range]').forEach(sl => {
        sl.style.setProperty('--val', (sl.value / sl.max * 100) + '%');
    });
}

// ── DASHBOARD ─────────────────────────────────────────────────
function updateDashboard() {
    const name = STATE.user.name || 'Friend';
    const h = new Date().getHours();
    let greet = h < 12 ? `Good morning, ${name} ☀️` : h < 17 ? `Good afternoon, ${name} 🌤️` : h < 21 ? `Good evening, ${name} 🌙` : `Late night grind, ${name} 🌙`;
    setText('greeting-text', greet);

    // Days to JEE
    const mainsDate = new Date(STATE.user.mainsDate || '2026-04-02');
    const days = Math.max(0, Math.ceil((mainsDate - new Date()) / 86400000));
    setText('days-to-mains', days);
    setText('pstat-days', days);

    // Streak
    setText('dash-streak', '🔥 ' + STATE.streak);
    setText('profile-streak', STATE.streak);
    setText('dash-hours', (STATE.user.studyHrs * 3) + 'h');

    // Profile
    setText('profile-name-display', name);
    const age = STATE.user.dob ? Math.floor((new Date() - new Date(STATE.user.dob)) / 31557600000) : 17;
    setText('pstat-age', age);
    setText('pstat-hours', STATE.user.studyHrs + 'h');
    setText('pstat-target', STATE.user.iit || '—');
    setText('profile-tag-display',
        (STATE.user.dropper === 'yes' ? 'Dropper · ' : 'Class 12 · ') +
        (STATE.user.prep === 'mains' ? 'JEE Mains' : 'JEE Mains + Advanced'));

    // Photo
    if (STATE.user.photo) {
        const img = `<img src="${STATE.user.photo}" style="width:100%;height:100%;border-radius:50%;object-fit:cover" alt="Profile"/>`;
        setHTML('profile-avatar-display', img);
        setText('topbar-avatar', '');
        setHTML('topbar-avatar', `<img src="${STATE.user.photo}" style="width:28px;height:28px;border-radius:50%;object-fit:cover" />`);
    }

    // Checkin nudge
    const cn = getEl('checkin-nudge');
    if (cn) cn.style.display = STATE.session.checkinDone ? 'none' : 'flex';
    const sbt = getEl('session-badge-topbar');
    if (sbt) sbt.style.display = STATE.session.checkinDone ? 'flex' : 'none';

    const plannable = STATE.topics.filter(t => !STATE.doneTopics.has(t.id));
    setText('plan-summary', plannable.length + ' topics due');
    setText('xp-current', STATE.xp);
}

// ── CHECK-IN ──────────────────────────────────────────────────
const AI_RESPONSES = {
    low: "You seem low today. Let's keep it light — one small step is enough. 🌿",
    tired: "Rest is part of studying too. We'll go easy — just a little today is perfectly fine. 😴",
    stressed: "It's okay to feel the pressure. Take a breath. We'll break it into tiny pieces today. 🧘",
    okay: "Solid start. Let's build on stable ground — a balanced session today. ⚖️",
    focused: "You're in a good zone. Let's make the most of this clarity today. 🎯",
    locked: "Locked in — love it. Time to tackle the hard stuff while the energy is here. ⚡"
};
const MODE_MAP = {
    low: 'recovery', tired: 'recovery', stressed: 'light', okay: 'balanced', focused: 'deep-focus', locked: 'deep-focus'
};
const MODE_LABEL = {
    recovery: '🌿 Recovery Mode', light: '🧘 Light Mode', balanced: '⚖️ Balanced Mode', 'deep-focus': '⚡ Deep Focus Mode'
};
const MODE_CLASS = { recovery: 'recovery', light: 'light', balanced: 'balanced', 'deep-focus': 'deep-focus' };

function selectMood(el) {
    document.querySelectorAll('.mood-chip').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    STATE.session.mood = el.dataset.mood;
    const mode = MODE_MAP[STATE.session.mood];
    STATE.session.mode = mode;
    // Show AI response
    const box = getEl('checkin-ai-box');
    setText('checkin-ai-text', AI_RESPONSES[STATE.session.mood]);
    if (box) box.classList.add('show');
    const submit = getEl('checkin-submit');
    if (submit) submit.disabled = false;
}

function submitCheckin() {
    STATE.session.checkinDone = true;
    STATE.session.checkinText = document.getElementById('checkin-text').value;
    const mode = STATE.session.mode;

    // Update badges
    const badge = getEl('session-badge-topbar');
    if (badge) {
        badge.textContent = MODE_LABEL[mode];
        badge.className = `session-badge ${MODE_CLASS[mode]}`;
        badge.style.display = 'flex';
    }

    // Save journal entry
    STATE.journeyEntries.unshift({
        date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        mood: STATE.session.mood,
        text: STATE.session.checkinText || '(No note added)',
        aiReply: AI_RESPONSES[STATE.session.mood],
        isMilestone: false
    });

    unlockBadge('first-step');
    if (STATE.session.mood === 'low' || STATE.session.mood === 'tired') unlockBadge('showed-up');

    showAppTab('planner');
}

// ── PLANNER ───────────────────────────────────────────────────
const TOPICS_DATA = [
    { id: 1, subject: 'physics', name: 'Newton\'s Laws of Motion', confidence: 65, review: 'Tomorrow' },
    { id: 2, subject: 'physics', name: 'Thermodynamics', confidence: 52, review: 'In 2 days' },
    { id: 3, subject: 'physics', name: 'Electrostatics', confidence: 78, review: 'In 4 days' },
    { id: 4, subject: 'physics', name: 'Wave Optics', confidence: 40, review: 'Today' },
    { id: 5, subject: 'chemistry', name: 'Chemical Bonding', confidence: 70, review: 'In 3 days' },
    { id: 6, subject: 'chemistry', name: 'Coordination Compounds', confidence: 35, review: 'Today' },
    { id: 7, subject: 'chemistry', name: 'Equilibrium', confidence: 60, review: 'Tomorrow' },
    { id: 8, subject: 'maths', name: 'Integration', confidence: 55, review: 'Today' },
    { id: 9, subject: 'maths', name: 'Probability', confidence: 82, review: 'In 5 days' },
    { id: 10, subject: 'maths', name: 'Vectors & 3D', confidence: 48, review: 'Tomorrow' },
    { id: 11, subject: 'maths', name: 'Differential Equations', confidence: 30, review: 'Today' },
    { id: 12, subject: 'chemistry', name: 'Organic Reactions', confidence: 62, review: 'In 2 days' }
];

const PLANNER_TIPS = {
    recovery: 'You seem low — so we\'ve kept things gentle today. One topic done is a win. That\'s all. 🌿',
    light: 'Moderate load today. Work through these at your own pace — no rush needed. 🧘',
    balanced: 'You\'re on a balanced day — tackle moderate topics first, then the tricky ones. Small wins early build momentum. ⚖️',
    'deep-focus': 'You\'re locked in 🔥 — we\'ve loaded the hard stuff first. This is your power window. Use it.'
};

const TOPIC_COUNTS = { recovery: 2, light: 4, balanced: 7, 'deep-focus': 10 };

function buildTopics() { STATE.topics = [...TOPICS_DATA]; }

function renderPlanner() {
    const mode = STATE.session.mode || 'balanced';
    const badge = getEl('planner-mode-badge');
    if (badge) {
        badge.textContent = MODE_LABEL[mode];
        badge.className = `session-badge ${MODE_CLASS[mode]}`;
    }
    setText('planner-ai-tip-text', PLANNER_TIPS[mode]);

    // Week strip
    const strip = getEl('week-strip');
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const today = new Date().getDay();
    const todayIdx = today === 0 ? 6 : today - 1;
    if (strip) {
        strip.innerHTML = days.map((d, i) => {
            const date = new Date(); date.setDate(date.getDate() - todayIdx + i);
            return `<div class="week-day ${i === todayIdx ? 'today' : ''} ${i <= todayIdx ? 'has-topics' : ''}">
          <span class="day-name">${d}</span>
          <span class="day-num">${date.getDate()}</span>
          <div class="day-dot"></div>
        </div>`;
        }).join('');
    }

    // Filter topics by mode
    let topics = [...STATE.topics].sort((a, b) => {
        if (mode === 'deep-focus') return a.confidence - b.confidence;
        return b.confidence - a.confidence;
    });
    const count = TOPIC_COUNTS[mode];
    topics = topics.slice(0, count);

    const list = getEl('topics-list');
    if (list) {
        list.innerHTML = topics.map(t => {
            const done = STATE.doneTopics.has(t.id);
            return `<div class="topic-card ${t.subject} ${done ? 'done-card' : ''}" id="tc-${t.id}">
          <div class="topic-card-header">
            <span class="topic-subject ${t.subject}">${subjectEmoji(t.subject)} ${t.subject.charAt(0).toUpperCase() + t.subject.slice(1)}</span>
            <button class="mark-done-btn ${done ? 'done' : ''}" onclick="markDone(${t.id}, this)">${done ? '✓ Done' : 'Mark Done'}</button>
          </div>
          <div class="topic-name">${t.name}</div>
          <div class="topic-meta">
            <span>📅 ${t.review}</span>
            <span>💡 ${t.confidence}% confidence</span>
          </div>
          <div class="confidence-bar"><div class="confidence-fill" style="width:${t.confidence}%"></div></div>
        </div>`;
        }).join('');
    }
}

function subjectEmoji(s) { return { physics: '⚡', chemistry: '🧪', maths: '📐' }[s] || '📖'; }

function markDone(id, btn) {
    if (STATE.doneTopics.has(id)) return;
    STATE.doneTopics.add(id);
    btn.textContent = '✓ Done'; btn.classList.add('done');
    const card = document.getElementById('tc-' + id);
    card.classList.add('done-card');
    STATE.xp += 15; STATE.streak = Math.min(STATE.streak + 0, STATE.streak);

    // Pulse effect
    card.style.boxShadow = '0 0 0 3px rgba(95,143,139,0.35)';
    setTimeout(() => { card.style.boxShadow = ''; }, 800);

    // Badge checks
    if (STATE.doneTopics.size >= 1) unlockBadge('first-chapter');
    if (STATE.session.mode === 'deep-focus' && STATE.doneTopics.size >= 3) unlockBadge('deep-focus-badge');
    updateDashboard();

    // Add journey milestone
    const topic = STATE.topics.find(t => t.id === id);
    if (topic) {
        STATE.journeyEntries.unshift({
            date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
            mood: null, isMilestone: true,
            text: `📚 Completed: ${topic.name}`,
            aiReply: ''
        });
    }
}

// ── CONSISTENCY METER ─────────────────────────────────────────
function initConsistency() {
    const score = Math.round(40 + STATE.streak * 8 + (STATE.doneTopics.size * 4));
    const pct = Math.min(score, 99);
    const circumference = 2 * Math.PI * 84;

    setTimeout(() => {
        const fill = getEl('ring-fill');
        if (fill) fill.style.strokeDashoffset = circumference - (pct / 100) * circumference;
        setText('ring-score', pct + '%');
        const pb = getEl('phys-bar'), cb = getEl('chem-bar'), mb = getEl('math-bar');
        if (pb) pb.style.width = '72%';
        if (cb) cb.style.width = '58%';
        if (mb) mb.style.width = '81%';
    }, 200);

    if (pct < 40) { setText('meter-status', 'Keep Going 🌱'); setText('meter-sub', 'Every session adds up. No rush.'); }
    else if (pct < 70) { setText('meter-status', 'Building Steady Momentum'); }
    else { setText('meter-status', 'Strong Foundation ✨'); setText('meter-sub', 'You\'re building real consistency. Keep it going.'); }

    drawTrendChart();
}

function drawTrendChart() {
    const canvas = getEl('trend-canvas');
    if (!canvas) return;
    canvas.width = canvas.offsetWidth || 400; canvas.height = 100;
    const ctx = canvas.getContext('2d');
    const data = [45, 52, 48, 63, 70, 60, 75];
    const W = canvas.width, H = canvas.height;
    const stepX = W / (data.length - 1);
    const minV = 30, maxV = 100;
    const points = data.map((v, i) => ({ x: i * stepX, y: H - ((v - minV) / (maxV - minV)) * (H - 20) - 10 }));

    // Gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgba(95,143,139,0.25)'); grad.addColorStop(1, 'rgba(95,143,139,0)');
    ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((p, i) => {
        const prev = points[i];
        const cpx = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(cpx, prev.y, cpx, p.y, p.x, p.y);
    });
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();

    // Line
    ctx.beginPath(); ctx.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((p, i) => {
        const prev = points[i];
        const cpx = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(cpx, prev.y, cpx, p.y, p.x, p.y);
    });
    ctx.strokeStyle = '#5f8f8b'; ctx.lineWidth = 2.5; ctx.stroke();

    // Dots
    points.forEach(p => {
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = 'white'; ctx.fill();
        ctx.strokeStyle = '#5f8f8b'; ctx.lineWidth = 2; ctx.stroke();
    });
}

// ── THOUGHT DUMP ──────────────────────────────────────────────
function toggleThoughtAI(el) {
    thoughtAIOn = !thoughtAIOn;
    el.classList.toggle('on', thoughtAIOn);
    toggleClass('thought-ai-box', 'show', thoughtAIOn);
}

function saveThought() {
    const text = document.getElementById('thought-text').value.trim();
    if (!text) return;
    const entry = {
        date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        mood: STATE.session.mood,
        text,
        aiReply: thoughtAIOn ? getThoughtAIReply(text) : '',
        isMilestone: false
    };
    STATE.journeyEntries.unshift(entry);
    STATE.thoughts.push(entry);
    const textEl = getEl('thought-text');
    if (textEl) textEl.value = '';
    toggleClass('thought-ai-box', 'show', false);
    thoughtAIOn = false;
    toggleClass('thought-toggle', 'on', false);
    setText('thought-ai-text', 'Saved. 🌸');
    setTimeout(() => {
        toggleClass('thought-ai-box', 'show', true);
        const aiBox = getEl('thought-ai-box');
        if (aiBox) aiBox.style.display = 'block';
        setText('thought-ai-text', 'Your entry is saved privately. It\'s okay to feel all of this. 🌿');
        setTimeout(() => { toggleClass('thought-ai-box', 'show', false); }, 3000);
    }, 200);
}

function getThoughtAIReply(text) {
    const replies = [
        'It makes sense that you feel this way. You\'re carrying a lot — and you\'re still here, still trying. That\'s enough for today.',
        'Your feelings are valid. The fact that you wrote this down shows self-awareness — that\'s a quiet kind of strength. 🌿',
        'Some days are heavy. But you showed up anyway, and that matters more than you know.',
        'This too shall pass. Take one breath, then one small step. You\'ve gotten through tough days before. 💙'
    ];
    return replies[Math.floor(Math.random() * replies.length)];
}

// ── JOURNEY WALL ──────────────────────────────────────────────
const MOOD_CHIPS = { low: '😔 Low', tired: '😴 Tired', stressed: '😤 Stressed', okay: '😐 Okay', focused: '🎯 Focused', locked: '🔥 Locked In' };

function renderJourney() {
    // Seed default entries if empty
    if (STATE.journeyEntries.length === 0) {
        STATE.journeyEntries.push(
            { date: '26 Feb 2026, 09:00 am', mood: 'okay', text: 'Starting my Syncademic journey today. Feeling ready to try something different.', aiReply: 'A fresh start is always a good one. Welcome. 🌿', isMilestone: false },
            { date: '26 Feb 2026, 09:01 am', mood: null, text: '✨ Joined Syncademic', aiReply: '', isMilestone: true }
        );
    }
    const tl = getEl('journey-timeline');
    if (tl) {
        tl.innerHTML = STATE.journeyEntries.map(entry => {
            const moodChip = entry.mood ? `<span class="chip" style="padding:3px 10px;font-size:0.72rem;margin-bottom:8px;display:inline-flex">${MOOD_CHIPS[entry.mood] || ''}</span>` : '';
            return `<div class="journey-entry ${entry.isMilestone ? 'milestone-entry' : ''}">
          <div class="journey-entry-inner">
            <div class="journey-date">${entry.date}</div>
            ${moodChip}
            <div class="journey-text">${entry.text}</div>
            ${entry.aiReply ? `<div class="journey-ai-reply">🌿 ${entry.aiReply}</div>` : ''}
          </div>
        </div>`;
        }).join('');
    }
    const name = STATE.user.name || 'you';
    setHTML('journey-close', `<em>Every entry here is proof you kept going, ${name}. 🌱</em>`);
}

// ── BADGES ────────────────────────────────────────────────────
const BADGE_DEFS = [
    { id: 'beginning', icon: '✨', name: 'The Beginning', desc: 'Started your journey', xp: 20 },
    { id: 'first-step', icon: '🌿', name: 'First Step', desc: 'Completed first check-in', xp: 25 },
    { id: 'first-chapter', icon: '📚', name: 'First Chapter', desc: 'First topic marked done', xp: 30 },
    { id: 'three-day', icon: '🔥', name: '3-Day Steady', desc: '3 day study streak', xp: 40 },
    { id: 'showed-up', icon: '💙', name: 'Showed Up Anyway', desc: 'Studied on a tough day', xp: 50 },
    { id: 'momentum', icon: '⚡', name: 'Momentum', desc: '7 day streak', xp: 60 },
    { id: 'sharpshooter', icon: '🎯', name: 'Sharpshooter', desc: '80%+ confidence on any topic', xp: 55 },
    { id: 'quiet-comeback', icon: '📈', name: 'Quiet Comeback', desc: 'Improved after a bad session', xp: 45 },
    { id: 'deep-focus-badge', icon: '🏆', name: 'Deep Focus', desc: 'Full Deep Focus session done', xp: 65 },
    { id: 'unstoppable', icon: '🌟', name: 'The Unstoppable', desc: '14 day streak', xp: 100 }
];

const unlockedBadges = new Set(['beginning']);

function buildBadges() { STATE.badges = BADGE_DEFS; }

function renderBadges() {
    const grid = document.getElementById('badges-grid');
    grid.innerHTML = BADGE_DEFS.map(b => {
        const unlocked = unlockedBadges.has(b.id);
        return `<div class="badge-card ${unlocked ? 'unlocked' : 'locked'}">
      <span class="badge-icon">${b.icon}</span>
      <div class="badge-name">${b.name}</div>
      <div class="badge-desc">${b.desc}</div>
      ${unlocked ? `<div style="font-size:0.7rem;color:var(--teal);margin-top:6px;font-weight:600">+${b.xp} XP</div>` : ''}
    </div>`;
    }).join('');

    // XP bar
    const totalXP = [...unlockedBadges].reduce((sum, id) => {
        const b = BADGE_DEFS.find(x => x.id === id);
        return sum + (b ? b.xp : 0);
    }, 0);
    STATE.xp = totalXP;
    document.getElementById('xp-current').textContent = totalXP;
    const pct = Math.min((totalXP / 300) * 100, 100);
    setTimeout(() => { document.getElementById('xp-bar').style.width = pct + '%'; }, 200);
    if (totalXP >= 100) document.querySelector('.xp-level').textContent = '🌱 Seedling → Grounded';
    if (totalXP >= 200) document.querySelector('.xp-level').textContent = '🌿 Grounded → Steady';
}

function unlockBadge(id) {
    if (unlockedBadges.has(id)) return;
    unlockedBadges.add(id);
    const b = BADGE_DEFS.find(x => x.id === id);
    if (!b) return;
    const ov = getEl('badge-unlock-overlay');
    setText('unlock-icon', b.icon);
    setText('unlock-title', b.name + ' Unlocked!');
    setText('unlock-msg', getBadgeMsg(id));
    if (ov) ov.classList.add('show');
    STATE.xp += b.xp;

    // 6 calm petals — float upward and fade, confined to overlay
    const petalEmojis = ['\ud83c\udf38', '\ud83c\udf3a', '\ud83c\udf3c', '\ud83c\udf43', '\ud83c\udf37', '\u2728'];
    for (let i = 0; i < 6; i++) {
        const p = document.createElement('div');
        p.className = 'badge-petal-fly';
        p.textContent = petalEmojis[i];
        p.style.cssText = `left:${10 + Math.random() * 80}%;bottom:${40 + Math.random() * 20}px;animation-duration:${1 + Math.random() * 0.8}s;animation-delay:${Math.random() * 0.5}s`;
        ov.appendChild(p);
        setTimeout(() => p.remove(), 2200);
    }

    STATE.journeyEntries.unshift({
        date: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
        mood: null, isMilestone: true,
        text: `${b.icon} Badge Unlocked: ${b.name}`,
        aiReply: ''
    });

    // Auto close after 4s
    setTimeout(() => ov.classList.remove('show'), 4000);
}

const BADGE_MSGS = {
    'beginning': 'Every great journey starts with one step. This is yours. 🌿',
    'first-step': 'You checked in honestly. That took courage. 💙',
    'first-chapter': 'One topic down. The beginning of mastery. 📚',
    'three-day': 'Three days of showing up. Consistency is quietly building. 🔥',
    'showed-up': "You studied even when it was hard. That's who you really are. 💙",
    'momentum': 'Seven days strong. This is what real momentum feels like. ⚡',
    'sharpshooter': 'Topic mastered. Your confidence is earned. 🎯',
    'quiet-comeback': 'A tough session followed by a better one. That\'s growth. 📈',
    'deep-focus-badge': 'You locked in and did the hard work. That was a real session. 🏆',
    'unstoppable': '14 days. No one can take this from you. 🌟'
};
function getBadgeMsg(id) { return BADGE_MSGS[id] || 'You earned this. Keep going. 🌿'; }

// ── RECOVERY MODE ─────────────────────────────────────────────
let breatheInterval;
const BREATHE_PHASES = ['Breathe in... 🫁', 'Hold...', 'Breathe out... 🌬️', 'Hold...'];
let breathePhase = 0;

document.getElementById('panic-btn').addEventListener('click', openRecovery);

function openRecovery() {
    const wins = ['You completed Thermodynamics last week. That was you. 🌱',
        'You checked in today even when it was hard. That matters.',
        'Every topic you\'ve done is yours forever. No one can take that.',
        'You showed up 3 days in a row recently. That\'s consistency.'];
    setText('recovery-win-text', wins[Math.floor(Math.random() * wins.length)]);
    toggleClass('recovery-overlay', 'show', true);
    breathePhase = 0;
    setText('breathe-label', BREATHE_PHASES[0]);
    breatheInterval = setInterval(() => {
        breathePhase = (breathePhase + 1) % 4;
        setText('breathe-label', BREATHE_PHASES[breathePhase]);
    }, 4000);
}

function closeRecovery() {
    toggleClass('recovery-overlay', 'show', false);
    clearInterval(breatheInterval);
}

// ── EXPLORER ──────────────────────────────────────────────────
const EXPLAIN_DATA = {
    en: {
        'Newton\'s Laws': {
            title: "Newton's Laws of Motion ⚡",
            body: "Newton's three laws govern how objects move. The first law (inertia) says things stay as they are unless acted upon. The second law (F = ma) tells us force equals mass times acceleration. The third law says every action has an equal and opposite reaction.",
            analogy: "🏏 Think of a cricket ball leaving the bat: the bat exerts force (2nd law), and the ball pushes back on the bat equally (3rd law). A ball at rest stays at rest until the bowler releases it (1st law)."
        },
        'Integration': {
            title: "Integration 📐",
            body: "Integration is the reverse of differentiation — it finds the total accumulated quantity. In JEE, you'll use substitution, partial fractions, and integration by parts. Always check your limits carefully for definite integrals.",
            analogy: "☕ Imagine pouring chai slowly into a cup — the total chai poured is the integral of the rate of pouring over time. The area under the flow rate curve = total volume."
        },
        'Chemical Bonding': {
            title: "Chemical Bonding 🧪",
            body: "Atoms bond to achieve stability. Ionic bonds transfer electrons (NaCl), covalent bonds share electrons (H₂O), and coordinate bonds donate pairs. VSEPR theory predicts shapes, MO theory explains orbital overlap.",
            analogy: "🤝 A covalent bond is like two friends holding hands and sharing their lunch equally. An ionic bond is like one friend taking the other's lunch — one gains, one loses."
        },
        'Thermodynamics': {
            title: "Thermodynamics 🌡️",
            body: "Thermodynamics studies energy, heat, and work. For JEE: internal energy (U), enthalpy (H = U + PV), entropy (S), and Gibbs free energy (G = H - TS). For spontaneous reactions, ΔG must be negative.",
            analogy: "🍵 Hot chai always cools to room temperature — never the other way around. Entropy (disorder) naturally increases. That's the second law in your daily life."
        },
        'Probability': {
            title: "Probability 🎲",
            body: "Probability = favorable outcomes / total outcomes. JEE focuses on conditional probability (Bayes' theorem), permutations and combinations, Bernoulli trials, and binomial distribution. Draw sample spaces for complex problems.",
            analogy: "🏏 When flipping 5 coins before a cricket toss, the chance of getting exactly 3 heads is C(5,3)/2⁵ = 10/32. Probability is just organized counting."
        }
    },
    hi: {
        'Newton\'s Laws': {
            title: "न्यूटन के गति के नियम ⚡",
            body: "न्यूटन के तीन नियम बताते हैं कि वस्तुएं कैसे चलती हैं। पहला नियम (जड़त्व): हर वस्तु अपनी अवस्था में रहती है जब तक बाहरी बल न लगे। दूसरा नियम: F = ma (बल = द्रव्यमान × त्वरण)। तीसरा नियम: हर क्रिया की बराबर और विपरीत प्रतिक्रिया होती है।",
            analogy: "🏏 क्रिकेट में जब बॉल बैट से टकराती है — बैट बॉल पर बल लगाता है (तीसरा नियम), और बॉल बैट पर वापस उतना ही बल। आराम में पड़ी बॉल तब तक नहीं हिलती जब तक बॉलर न फेंके (पहला नियम)।"
        },
        'Integration': {
            title: "समाकलन 📐",
            body: "समाकलन, अवकलन का उलटा है — यह कुल संचित मात्रा निकालता है। JEE में प्रतिस्थापन, आंशिक भिन्न, और खंडशः समाकलन आते हैं। निश्चित समाकलन की सीमाएं ध्यान से जांचें।",
            analogy: "☕ चाय कप में धीरे-धीरे डालना — कुल चाय = डालने की दर का समय के ऊपर समाकलन। फ्लो रेट कर्व के नीचे का क्षेत्रफल = कुल आयतन।"
        },
        'Chemical Bonding': {
            title: "रासायनिक आबंध 🧪",
            body: "परमाणु स्थायित्व पाने के लिए बंधते हैं। आयनिक बंध में इलेक्ट्रॉन ट्रांसफर होते हैं (NaCl), सहसंयोजक में साझा (H₂O), उपसहसंयोजक में दान होते हैं। VSEPR से आकृति, MO थ्योरी से ऑर्बिटल समझाते हैं।",
            analogy: "🤝 सहसंयोजक बंध ऐसे है जैसे दो दोस्त हाथ मिलाकर अपना खाना बराबर बांटें। आयनिक बंध में एक दोस्त दूसरे का खाना ले लेता है।"
        },
        'Thermodynamics': {
            title: "ऊष्मागतिकी 🌡️",
            body: "ऊष्मागतिकी ऊर्जा, ऊष्मा और कार्य का अध्ययन है। JEE के लिए: आंतरिक ऊर्जा (U), एंथैल्पी (H), एंट्रॉपी (S), और गिब्स ऊर्जा (G = H - TS)। स्वतःप्रवर्तित अभिक्रिया के लिए ΔG ऋणात्मक होना चाहिए।",
            analogy: "🍵 गर्म चाय हमेशा ठंडी होती है — कभी उल्टा नहीं। एंट्रॉपी (अव्यवस्था) स्वाभाविक रूप से बढ़ती है। यही द्वितीय नियम है आपकी रोज़ की ज़िंदगी में।"
        },
        'Probability': {
            title: "प्रायिकता 🎲",
            body: "प्रायिकता = अनुकूल परिणाम / कुल परिणाम। JEE में सशर्त प्रायिकता (बेयज़ प्रमेय), क्रमचय-संचय, बर्नूली परीक्षण और द्विपद बंटन आते हैं।",
            analogy: "🏏 5 सिक्के उछालने पर ठीक 3 हेड आने की संभावना = C(5,3)/2⁵ = 10/32। प्रायिकता बस व्यवस्थित गिनती है।"
        }
    }
};

function initExplorer() {
    const topicsEn = Object.keys(EXPLAIN_DATA.en);
    const btns = getEl('topic-buttons');
    if (btns) {
        btns.innerHTML = topicsEn.map(t =>
            `<div class="chip" onclick="explainTopic('${t}')">${t}</div>`
        ).join('');
    }
}

function setLang(lang) {
    STATE.lang = lang;
    toggleClass('lang-en', 'active', lang === 'en');
    toggleClass('lang-hi', 'active', lang === 'hi');
    // Re-explain current topic
    const card = getEl('explain-card');
    if (card && card.classList.contains('show')) {
        const titleEl = getEl('explain-title');
        if (titleEl && titleEl.dataset.topic) explainTopic(titleEl.dataset.topic);
    }
}

function explainTopic(topic) {
    const lang = STATE.lang;
    const data = EXPLAIN_DATA[lang][topic];
    if (!data) return;
    const card = getEl('explain-card');
    setText('explain-title', data.title);
    const titleEl = getEl('explain-title');
    if (titleEl) titleEl.dataset.topic = topic;
    setText('explain-body', data.body);
    setText('explain-analogy', data.analogy);
    if (card) card.classList.add('show');
}

// ── UTILITY ───────────────────────────────────────────────────
document.querySelectorAll('input[type=range]').forEach(sl => {
    sl.addEventListener('input', () => {
        sl.style.setProperty('--val', (sl.value / sl.max * 100) + '%');
    });
    sl.style.setProperty('--val', (sl.value / sl.max * 100) + '%');
});

// ── CINEMATIC HERO — 6 SCENES ─────────────────────────────────
function initCinematicHero() {
    const hero = document.getElementById('hero-cinematic');
    const lamp = document.getElementById('lamp-assembly');
    const lampHead = document.getElementById('lamp-head');
    const spot = document.getElementById('hero-spotlight');
    const eyebrow = document.getElementById('hero-eyebrow');
    const headline = document.getElementById('hero-headline');
    const subtext = document.getElementById('hero-subtext');
    const cta = document.getElementById('hero-cta');
    if (!hero) return;

    // ── Return visit: skip intro, show static illuminated state ──
    if (sessionStorage.getItem('syncademic_intro_played')) {
        hero.classList.add('visited');
        lampHead.classList.add('lit');
        initSideLines();
        return;
    }

    // ── SCENE 1 — Initial dark state (0s) ────────────────────────
    // All text already hidden by CSS (.hero-cinematic .hero-* { opacity:0 })
    // Lamp is offscreen via CSS translateY(-180px)

    // ── SCENE 2 — Lamp Descent (0.5s → 1.8s) ────────────────────
    setTimeout(() => {
        // Remove the initial transform override so CSS transition kicks in
        lamp.style.transform = 'translateX(-50%) translateY(0)';
        lamp.style.transition = 'transform 1.3s cubic-bezier(0.22, 1, 0.36, 1)';
    }, 500);

    // Micro-sway starts once lamp has settled
    setTimeout(() => {
        lamp.style.transition = 'none';
        lamp.style.animation = 'lamp-sway 7s ease-in-out infinite';
        lamp.style.transformOrigin = 'top center';
    }, 1900);

    // ── SCENE 3 — Light Activation (1.8s → 2.4s) ─────────────────
    setTimeout(() => {
        lampHead.classList.add('lit');
        spot.classList.add('on');
    }, 1800);

    // ── SCENE 4 — Headline Reveal (2.4s → 3.0s) ──────────────────
    setTimeout(() => {
        eyebrow.classList.add('revealed');
    }, 2300);

    setTimeout(() => {
        headline.classList.add('revealed');
        // Single shimmer sweep after headline is visible
        setTimeout(() => {
            headline.classList.add('shimmer');
            // Remove shimmer class after animation so it doesn't loop
            setTimeout(() => headline.classList.remove('shimmer'), 1800);
        }, 200);
        subtext.classList.add('revealed');
    }, 2500);

    // ── SCENE 5 — CTA Reveal (3.0s → 3.6s) ──────────────────────
    setTimeout(() => {
        cta.classList.add('revealed');
    }, 3100);

    // Mark session so refresh skips intro
    sessionStorage.setItem('syncademic_intro_played', '1');

    // ── SCENE 6 — Atmospheric side lines ─────────────────────────
    initSideLines();
}

// Side atmospheric lines — ultra-faint curved upward-drifting lines
function initSideLines() {
    const canvas = document.getElementById('side-lines-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H;

    function resize() {
        W = canvas.width = canvas.offsetWidth || window.innerWidth;
        H = canvas.height = canvas.offsetHeight || window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Each line: x-anchor (left or right zone), offset, speed
    const lines = [
        { side: 'left', x: 0.04, ox: 0, speed: 0.18, phase: 0 },
        { side: 'left', x: 0.09, ox: 12, speed: 0.13, phase: 1.4 },
        { side: 'left', x: 0.14, ox: -8, speed: 0.10, phase: 2.8 },
        { side: 'right', x: 0.96, ox: 0, speed: 0.15, phase: 0.7 },
        { side: 'right', x: 0.91, ox: -14, speed: 0.12, phase: 2.1 },
        { side: 'right', x: 0.86, ox: 10, speed: 0.09, phase: 3.5 },
    ];

    // Initialise each line at a random vertical starting position
    lines.forEach(ln => { ln.y = Math.random() * H; });

    function drawLines(ts) {
        ctx.clearRect(0, 0, W, H);
        lines.forEach(ln => {
            // Each line drifts upward at its speed (px per frame @ 60fps)
            ln.y -= ln.speed;
            if (ln.y < -80) ln.y = H + 80;  // wrap around

            const baseX = W * ln.x + ln.ox;
            // Gentle horizontal wave
            const wave = Math.sin((ts * 0.0003) + ln.phase) * 18;

            // Draw a short curved segment (150px tall)
            const segH = 160;
            const alpha = getLineAlpha(ln.y, H, segH);
            if (alpha <= 0) { requestAnimationFrame(drawLines); return; }

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = 'rgba(180, 190, 200, 1)';
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(baseX, ln.y);
            ctx.bezierCurveTo(
                baseX + wave * 0.3, ln.y - segH * 0.3,
                baseX + wave * 0.7, ln.y - segH * 0.7,
                baseX + wave, ln.y - segH
            );
            ctx.stroke();
            ctx.restore();
        });
        requestAnimationFrame(drawLines);
    }

    // Line opacity: fade in from bottom, fade out near top
    function getLineAlpha(y, H, segH) {
        const bottom = H * 0.85;  // fully visible zone starts here
        const fadeTop = H * 0.15;  // fully gone by 15% from top
        const lineTop = y - segH;

        // If entire segment is above fade zone → invisible
        if (y < fadeTop) return 0;
        // Fade at top
        const topAlpha = Math.min(1, (y - fadeTop) / (H * 0.2));
        // Fade at bottom (entering from below)
        const btmAlpha = Math.min(1, (bottom - Math.max(lineTop, 0)) / 60);
        return Math.min(topAlpha, btmAlpha) * 0.065;
    }

    requestAnimationFrame(drawLines);
}

// ── INIT ──────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
    buildTopics(); buildBadges();
    // Initial pie
    setTimeout(updatePie, 200);
    // Cinematic hero
    initCinematicHero();
});

