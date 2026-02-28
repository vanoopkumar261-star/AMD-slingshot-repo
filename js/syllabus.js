/* ============================================================
   SYNCADEMIC — SYLLABUS PAGE
   ============================================================ */
'use strict';

// ── FULL SYLLABUS DATA ────────────────────────────────────────
const SYLLABUS_DATA = [
    // ── PHYSICS ──────────────────────────────────────────────
    { id: 'ph01', subject: 'physics', category: 'Core', name: 'Physics & Measurement', advanced: false, completed: false },
    { id: 'ph02', subject: 'physics', category: 'Core', name: 'Kinematics', advanced: false, completed: false },
    { id: 'ph03', subject: 'physics', category: 'Core', name: 'Laws of Motion', advanced: false, completed: false },
    { id: 'ph04', subject: 'physics', category: 'Core', name: 'Work, Energy & Power', advanced: false, completed: false },
    { id: 'ph05', subject: 'physics', category: 'Core', name: 'Rotational Motion', advanced: false, completed: false },
    { id: 'ph06', subject: 'physics', category: 'Core', name: 'Gravitation', advanced: false, completed: false },
    { id: 'ph07', subject: 'physics', category: 'Core', name: 'Properties of Matter', advanced: false, completed: false },
    { id: 'ph08', subject: 'physics', category: 'Core', name: 'Thermodynamics', advanced: false, completed: false },
    { id: 'ph09', subject: 'physics', category: 'Core', name: 'Oscillations & Waves', advanced: false, completed: false },
    { id: 'ph10', subject: 'physics', category: 'Core', name: 'Kinetic Theory of Gases', advanced: false, completed: false },
    { id: 'ph11', subject: 'physics', category: 'Core', name: 'Electrostatics', advanced: false, completed: false },
    { id: 'ph12', subject: 'physics', category: 'Core', name: 'Current Electricity', advanced: false, completed: false },
    { id: 'ph13', subject: 'physics', category: 'Core', name: 'Magnetic Effects of Current', advanced: false, completed: false },
    { id: 'ph14', subject: 'physics', category: 'Core', name: 'Electromagnetic Induction & AC', advanced: false, completed: false },
    { id: 'ph15', subject: 'physics', category: 'Core', name: 'Ray & Wave Optics', advanced: false, completed: false },
    { id: 'ph16', subject: 'physics', category: 'Core', name: 'Dual Nature of Matter & Radiation', advanced: false, completed: false },
    { id: 'ph17', subject: 'physics', category: 'Core', name: 'Atoms & Nuclei', advanced: false, completed: false },
    { id: 'ph18', subject: 'physics', category: 'Core', name: 'Electronic Devices & Communication', advanced: false, completed: false },
    { id: 'ph19', subject: 'physics', category: 'Advanced', name: 'Experimental Errors & Measurement Analysis', advanced: true, completed: false },
    { id: 'ph20', subject: 'physics', category: 'Advanced', name: 'Advanced Modern Physics Applications', advanced: true, completed: false },

    // ── CHEMISTRY ────────────────────────────────────────────
    { id: 'ch01', subject: 'chemistry', category: 'Physical', name: 'Mole Concept & Stoichiometry', advanced: false, completed: false },
    { id: 'ch02', subject: 'chemistry', category: 'Physical', name: 'Atomic Structure', advanced: false, completed: false },
    { id: 'ch03', subject: 'chemistry', category: 'Physical', name: 'Thermodynamics & Thermochemistry', advanced: false, completed: false },
    { id: 'ch04', subject: 'chemistry', category: 'Physical', name: 'Chemical & Ionic Equilibrium', advanced: false, completed: false },
    { id: 'ch05', subject: 'chemistry', category: 'Physical', name: 'Electrochemistry', advanced: false, completed: false },
    { id: 'ch06', subject: 'chemistry', category: 'Physical', name: 'Chemical Kinetics', advanced: false, completed: false },
    { id: 'ch07', subject: 'chemistry', category: 'Physical', name: 'Surface Chemistry', advanced: false, completed: false },
    { id: 'ch08', subject: 'chemistry', category: 'Inorganic', name: 'Periodic Table & Properties', advanced: false, completed: false },
    { id: 'ch09', subject: 'chemistry', category: 'Inorganic', name: 'Chemical Bonding & Molecular Structure', advanced: false, completed: false },
    { id: 'ch10', subject: 'chemistry', category: 'Inorganic', name: 'Coordination Compounds', advanced: false, completed: false },
    { id: 'ch11', subject: 'chemistry', category: 'Inorganic', name: 's-Block, p-Block, d & f Block Elements', advanced: false, completed: false },
    { id: 'ch12', subject: 'chemistry', category: 'Inorganic', name: 'Metallurgy & Environmental Chemistry', advanced: false, completed: false },
    { id: 'ch13', subject: 'chemistry', category: 'Organic', name: 'General Organic Chemistry (GOC)', advanced: false, completed: false },
    { id: 'ch14', subject: 'chemistry', category: 'Organic', name: 'Hydrocarbons', advanced: false, completed: false },
    { id: 'ch15', subject: 'chemistry', category: 'Organic', name: 'Haloalkanes & Haloarenes', advanced: false, completed: false },
    { id: 'ch16', subject: 'chemistry', category: 'Organic', name: 'Alcohols, Phenols & Ethers', advanced: false, completed: false },
    { id: 'ch17', subject: 'chemistry', category: 'Organic', name: 'Aldehydes, Ketones', advanced: false, completed: false },
    { id: 'ch18', subject: 'chemistry', category: 'Organic', name: 'Carboxylic Acids & Derivatives', advanced: false, completed: false },
    { id: 'ch19', subject: 'chemistry', category: 'Organic', name: 'Amines & Diazonium Salts', advanced: false, completed: false },
    { id: 'ch20', subject: 'chemistry', category: 'Organic', name: 'Polymers & Biomolecules', advanced: false, completed: false },
    { id: 'ch21', subject: 'chemistry', category: 'Organic', name: 'Chemistry in Everyday Life', advanced: false, completed: false },
    { id: 'ch22', subject: 'chemistry', category: 'Advanced', name: 'Qualitative Inorganic Analysis', advanced: true, completed: false },
    { id: 'ch23', subject: 'chemistry', category: 'Advanced', name: 'Detailed Reaction Mechanisms & Named Reactions', advanced: true, completed: false },

    // ── MATHS ────────────────────────────────────────────────
    { id: 'ma01', subject: 'maths', category: 'Algebra', name: 'Sets, Relations & Functions', advanced: false, completed: false },
    { id: 'ma02', subject: 'maths', category: 'Algebra', name: 'Complex Numbers', advanced: false, completed: false },
    { id: 'ma03', subject: 'maths', category: 'Algebra', name: 'Quadratic Equations & Inequalities', advanced: false, completed: false },
    { id: 'ma04', subject: 'maths', category: 'Algebra', name: 'Sequences & Series', advanced: false, completed: false },
    { id: 'ma05', subject: 'maths', category: 'Algebra', name: 'Binomial Theorem', advanced: false, completed: false },
    { id: 'ma06', subject: 'maths', category: 'Algebra', name: 'Matrices & Determinants', advanced: false, completed: false },
    { id: 'ma07', subject: 'maths', category: 'Algebra', name: 'Probability & Statistics', advanced: false, completed: false },
    { id: 'ma08', subject: 'maths', category: 'Algebra', name: 'Permutations & Combinations', advanced: false, completed: false },
    { id: 'ma09', subject: 'maths', category: 'Calculus', name: 'Limits, Continuity & Differentiability', advanced: false, completed: false },
    { id: 'ma10', subject: 'maths', category: 'Calculus', name: 'Applications of Derivatives', advanced: false, completed: false },
    { id: 'ma11', subject: 'maths', category: 'Calculus', name: 'Indefinite & Definite Integration', advanced: false, completed: false },
    { id: 'ma12', subject: 'maths', category: 'Calculus', name: 'Area Under Curves', advanced: false, completed: false },
    { id: 'ma13', subject: 'maths', category: 'Calculus', name: 'Differential Equations', advanced: false, completed: false },
    { id: 'ma14', subject: 'maths', category: 'Coordinate Geometry', name: 'Straight Lines & Pair of Lines', advanced: false, completed: false },
    { id: 'ma15', subject: 'maths', category: 'Coordinate Geometry', name: 'Circles & Family of Circles', advanced: false, completed: false },
    { id: 'ma16', subject: 'maths', category: 'Coordinate Geometry', name: 'Parabola, Ellipse & Hyperbola', advanced: false, completed: false },
    { id: 'ma17', subject: 'maths', category: 'Vectors & 3D', name: 'Vector Algebra', advanced: false, completed: false },
    { id: 'ma18', subject: 'maths', category: 'Vectors & 3D', name: '3-Dimensional Geometry', advanced: false, completed: false },
    { id: 'ma19', subject: 'maths', category: 'Trigonometry', name: 'Trigonometric Identities & Equations', advanced: false, completed: false },
    { id: 'ma20', subject: 'maths', category: 'Trigonometry', name: 'Inverse Trigonometric Functions', advanced: false, completed: false },
    { id: 'ma21', subject: 'maths', category: 'Trigonometry', name: 'Heights & Distances', advanced: false, completed: false },
    { id: 'ma22', subject: 'maths', category: 'Advanced', name: 'Higher Order Probability & Bayes Theorem', advanced: true, completed: false },
    { id: 'ma23', subject: 'maths', category: 'Advanced', name: 'Advanced Integration Techniques', advanced: true, completed: false },
];

// ── STATE ─────────────────────────────────────────────────────
const syllabusState = { search: '', filter: 'all', expanded: {} };

const SUBJECT_META = {
    physics: { emoji: '⚛️', label: 'Physics' },
    chemistry: { emoji: '🧪', label: 'Chemistry' },
    maths: { emoji: '📐', label: 'Mathematics' }
};

// ── INIT ──────────────────────────────────────────────────────
function initSyllabus() {
    renderSyllabus();
}

// ── FILTER & SEARCH ───────────────────────────────────────────
function syllabusFilter(type, btn) {
    syllabusState.filter = type;
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    renderSyllabus();
}

let searchTimer;
function syllabusSearch(text) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        syllabusState.search = text.toLowerCase().trim();
        renderSyllabus();
    }, 160);
}

// ── RENDER ────────────────────────────────────────────────────
function renderSyllabus() {
    const subjects = ['physics', 'chemistry', 'maths'];
    const container = document.getElementById('syllabus-body');
    if (!container) return;

    container.innerHTML = subjects.map(subject => {
        const meta = SUBJECT_META[subject];
        const topics = filterTopics(subject);
        if (topics.length === 0 && syllabusState.search) return '';
        const prog = getSubjectProgress(subject);
        const pct = prog.total > 0 ? Math.round((prog.done / prog.total) * 100) : 0;
        const isOpen = !!syllabusState.expanded[subject];

        return `<div class="subject-section" id="sec-${subject}">
      <div class="subject-header ${isOpen ? 'open' : ''}" onclick="toggleSection('${subject}')">
        <div class="subject-header-left">
          <span class="subject-emoji">${meta.emoji}</span>
          <span class="subject-name">${meta.label}</span>
        </div>
        <div style="display:flex;align-items:center;gap:12px">
          <div class="subject-prog-wrap">
            <div class="subject-prog-bar">
              <div class="subject-prog-fill" style="width:${pct}%"></div>
            </div>
            <span class="subject-prog-label">${prog.done}/${prog.total}</span>
          </div>
          <span class="chevron">▼</span>
        </div>
      </div>
      <div class="subject-body ${isOpen ? 'open' : ''}" id="body-${subject}">
        ${renderTopicGroups(topics, subject)}
      </div>
    </div>`;
    }).join('');
}

function filterTopics(subject) {
    return SYLLABUS_DATA.filter(t => {
        if (t.subject !== subject) return false;
        if (syllabusState.filter === 'advanced' && !t.advanced) return false;
        if (syllabusState.filter === 'mains' && t.advanced) return false;
        if (syllabusState.filter === 'completed' && !t.completed) return false;
        if (syllabusState.search && !t.name.toLowerCase().includes(syllabusState.search)) return false;
        return true;
    });
}

function renderTopicGroups(topics, subject) {
    if (!topics.length) return '<div style="padding:20px;color:var(--text-muted);font-size:0.87rem;text-align:center">No topics match this filter.</div>';

    // Group by category
    const groups = {};
    topics.forEach(t => {
        if (!groups[t.category]) groups[t.category] = [];
        groups[t.category].push(t);
    });

    return Object.entries(groups).map(([cat, items]) => `
    <div class="sub-category-label">${cat}</div>
    ${items.map(t => renderTopicRow(t)).join('')}
  `).join('');
}

function renderTopicRow(t) {
    const done = t.completed;
    return `<div class="syllabus-topic ${done ? 'completed' : ''}" id="tr-${t.id}">
    <div class="syllabus-topic-left">
      <div class="topic-check ${done ? 'done' : ''}" onclick="toggleTopic('${t.id}')"></div>
      <span class="syllabus-topic-name">${t.name}</span>
      ${t.advanced ? '<span class="advanced-badge">Advanced</span>' : ''}
    </div>
    <div class="topic-actions">
      <button class="topic-action-btn" onclick="syllabusAction('${t.id}','notes')">📝 Notes</button>
      <button class="topic-action-btn" onclick="syllabusAction('${t.id}','quiz')">🧠 Quiz</button>
      <button class="topic-action-btn" onclick="syllabusAction('${t.id}','tips')">✨ Tips</button>
    </div>
  </div>`;
}

// ── INTERACTIONS ──────────────────────────────────────────────
function toggleSection(subject) {
    syllabusState.expanded[subject] = !syllabusState.expanded[subject];
    renderSyllabus();
}

function toggleTopic(id) {
    const topic = SYLLABUS_DATA.find(t => t.id === id);
    if (!topic) return;
    topic.completed = !topic.completed;
    renderSyllabus();
}

function syllabusAction(id, type) {
    const topic = SYLLABUS_DATA.find(t => t.id === id);
    if (!topic) return;
    const labels = { notes: '📝 Notes', quiz: '🧠 Quiz', tips: '✨ Tips' };
    // Soft toast notification (since we are a demo)
    showSyllabusToast(`${labels[type]} for "${topic.name}" — coming soon! 🌿`);
}

function showSyllabusToast(msg) {
    let toast = document.getElementById('syllabus-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'syllabus-toast';
        toast.style.cssText = `
      position:fixed; bottom:90px; left:50%; transform:translateX(-50%);
      background:rgba(58,66,85,0.9); color:white; padding:10px 20px;
      border-radius:100px; font-size:0.82rem; font-family:var(--font-sans);
      z-index:9999; opacity:0; transition:opacity 300ms ease; white-space:nowrap;
      backdrop-filter:blur(10px);
    `;
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { toast.style.opacity = '0'; }, 2500);
}

// ── PROGRESS ──────────────────────────────────────────────────
function getSubjectProgress(subject) {
    const all = SYLLABUS_DATA.filter(t => t.subject === subject);
    const done = all.filter(t => t.completed).length;
    return { done, total: all.length };
}

// ── WIRE UP: called from showAppTab in app.js ─────────────────
// app.js calls initSyllabus() when tab === 'syllabus'
