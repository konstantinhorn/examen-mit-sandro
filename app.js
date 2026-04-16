/* =========================================================
   Examen mit Sandro Click-Dummy – app.js
   Single-Page-App mit Hash-Router, localStorage-Persistenz
   ========================================================= */

// ─── STATE ────────────────────────────────────────────────
const state = {
  user: null,          // null = eingeloggt als Demo-User
  prefs: {
    algo: 'leitner',
    order: 'random',
    flip: false,
    autoCompare: false,
    createNext: true,
  },
  session: null,       // aktive Lernsitzung
  currentTab: 'cards', // aktiver Tab in Kartensatz-Ansicht
  shopFilter: 'all',
  profileSection: 'account',
};

// ─── MOCK DATA ────────────────────────────────────────────
const DEMO_USER = {
  name: 'MaxMuster',
  email: 'max@example.de',
  points: 3840,
  rank: 12,
  isPro: false,
};

const LEITNER_INTERVALS = [1, 3, 7, 14, 30]; // Tage pro Box

function defaultCards(setId) {
  const sets = {
    1: [
      { id: 101, q: 'Was ist eine Willenserklärung?', a: 'Eine Willenserklärung ist eine Äußerung eines Rechtsfolgewillens, die auf die Herbeiführung eines rechtlichen Erfolgs gerichtet ist.', box: 0, cat: 'Grundlagen', fav: false, known: 0, unknown: 0 },
      { id: 102, q: 'Was versteht man unter Geschäftsfähigkeit?', a: 'Geschäftsfähigkeit ist die Fähigkeit, Rechtsgeschäfte selbständig und wirksam vorzunehmen (§ 2 BGB ab 18 Jahre; 7–18 Jahre beschränkt geschäftsfähig).', box: 1, cat: 'Grundlagen', fav: true, known: 2, unknown: 0 },
      { id: 103, q: 'Was ist eine Anfechtung und wann ist sie möglich?', a: 'Anfechtung ist die rückwirkende Vernichtung eines Rechtsgeschäfts. Möglich bei Inhalts-/Erklärungsirrtum (§ 119 I BGB), Übermittlungsirrtum (§ 120 BGB) oder arglistiger Täuschung/Drohung (§ 123 BGB).', box: 0, cat: 'Willensmängel', fav: false, known: 0, unknown: 1 },
      { id: 104, q: 'Welche Voraussetzungen hat ein Vertrag?', a: 'Ein Vertrag setzt zwei übereinstimmende Willenserklärungen voraus: Angebot (§ 145 BGB) und Annahme (§ 147 BGB) – inhaltlich identisch, rechtzeitig und ohne Änderungen.', box: 2, cat: 'Vertragsrecht', fav: false, known: 3, unknown: 1 },
      { id: 105, q: 'Was ist der Unterschied zwischen nichtigen und anfechtbaren Rechtsgeschäften?', a: 'Nichtigkeit: Das Rechtsgeschäft ist von Anfang an unwirksam (ipso iure, z.B. § 134, § 138 BGB). Anfechtbarkeit: Wirksam bis zur Anfechtung, dann ex tunc nichtig (§ 142 BGB).', box: 1, cat: 'Rechtsgeschäfte', fav: false, known: 1, unknown: 0 },
      { id: 106, q: 'Was ist Stellvertretung (§ 164 BGB)?', a: 'Bei der Stellvertretung gibt der Vertreter eine eigene Willenserklärung im Namen des Vertretenen ab (offene Stellvertretung), mit Vertretungsmacht, und die Wirkung trifft den Vertretenen.', box: 0, cat: 'Grundlagen', fav: false, known: 0, unknown: 2 },
      { id: 107, q: 'Wann liegt eine sittenwidrige Rechtsgeschäft vor (§ 138 BGB)?', a: 'Ein Rechtsgeschäft ist nichtig, wenn es gegen die guten Sitten verstößt. Maßstab: Anstandsgefühl aller billig und gerecht Denkenden. Bsp.: Wucher, Knebelungsverträge.', box: 3, cat: 'Rechtsgeschäfte', fav: true, known: 5, unknown: 0 },
      { id: 108, q: 'Was ist die Verjährung und welche Regelfrist gilt?', a: 'Verjährung ist der Verlust der Durchsetzbarkeit eines Anspruchs nach Ablauf einer Frist. Die Regelverjährungsfrist beträgt 3 Jahre (§ 195 BGB), beginnt am Jahresende der Anspruchsentstehung.', box: 2, cat: 'Verjährung', fav: false, known: 2, unknown: 1 },
    ],
    2: [
      { id: 201, q: 'What does "procrastinate" mean?', a: 'To delay or postpone tasks, especially out of habit or laziness. "I keep procrastinating on my report."', box: 0, cat: 'Vokabeln', fav: false, known: 0, unknown: 0 },
      { id: 202, q: 'Erkläre den Unterschied: "since" vs. "for"', a: '"Since" = Zeitpunkt: "I have lived here since 2020." – "For" = Zeitdauer: "I have lived here for 4 years."', box: 1, cat: 'Grammatik', fav: true, known: 3, unknown: 0 },
      { id: 203, q: 'What is the meaning of "ambiguous"?', a: 'Having more than one possible meaning; open to interpretation. "The instructions were ambiguous – I wasn\'t sure what to do."', box: 0, cat: 'Vokabeln', fav: false, known: 1, unknown: 1 },
      { id: 204, q: 'Present Perfect vs. Simple Past – wann welches?', a: 'Present Perfect: Verbindung zur Gegenwart oder unbestimmte Vergangenheit: "I have seen that film." Simple Past: Abgeschlossene Handlung mit Zeitangabe: "I saw that film yesterday."', box: 2, cat: 'Grammatik', fav: false, known: 2, unknown: 0 },
      { id: 205, q: 'What does "resilient" mean?', a: 'Able to recover quickly from difficulties; tough and flexible. "She is incredibly resilient – nothing keeps her down for long."', box: 1, cat: 'Vokabeln', fav: false, known: 2, unknown: 0 },
      { id: 206, q: 'Bildet den Konjunktiv II: "Wenn ich Zeit hätte, …"', a: '"If I had time, I would travel more." – Conditional II: If + past simple, … would + infinitive.', box: 0, cat: 'Grammatik', fav: false, known: 0, unknown: 1 },
    ],
    3: [
      { id: 301, q: 'Was ist Vorsatz im Strafrecht?', a: 'Vorsatz (§ 15 StGB) ist das Wissen und Wollen der Tatbestandsverwirklichung. Arten: dolus directus 1. und 2. Grades sowie dolus eventualis (billigende Inkaufnahme).', box: 0, cat: 'AT I', fav: false, known: 0, unknown: 0 },
      { id: 302, q: 'Was ist der Unterschied zwischen Täterschaft und Teilnahme?', a: 'Täter begeht die Tat selbst (§ 25 StGB), Teilnehmer ist Anstifter (§ 26 StGB) oder Gehilfe (§ 27 StGB). Abgrenzung: Tatherrschaftslehre vs. subjektive Theorie.', box: 1, cat: 'AT II', fav: true, known: 2, unknown: 0 },
      { id: 303, q: 'Was ist Notwehr (§ 32 StGB)?', a: 'Notwehr ist die Verteidigung, die erforderlich ist, um einen gegenwärtigen rechtswidrigen Angriff von sich oder einem anderen abzuwenden. Bei Notwehr ist die Handlung nicht rechtswidrig.', box: 2, cat: 'Rechtfertigungsgründe', fav: false, known: 3, unknown: 0 },
      { id: 304, q: 'Was versteht man unter dolus eventualis?', a: 'Bedingter Vorsatz: Der Täter hält den Erfolgseintritt für möglich und nimmt ihn billigend in Kauf (billigende Inkaufnahme). Abgrenzung zur bewussten Fahrlässigkeit: Vertrauen auf Ausbleiben.', box: 0, cat: 'AT I', fav: false, known: 0, unknown: 2 },
      { id: 305, q: 'Was sind die Voraussetzungen des Diebstahls (§ 242 StGB)?', a: '1. Fremde bewegliche Sache; 2. Wegnahme (Bruch fremden + Begründung neuen Gewahrsams); 3. Vorsatz; 4. Zueignungsabsicht (dauerhaft, rechtswidrig).', box: 1, cat: 'BT', fav: false, known: 2, unknown: 1 },
    ],
  };
  return sets[setId] || [];
}

function loadCardsets() {
  const saved = localStorage.getItem('examen_cardsets');
  if (saved) return JSON.parse(saved);
  const initial = [
    { id: 1, title: 'BGB Allgemeiner Teil', folder: 'Jura', cardCount: 8, active: true, created: '2024-09-01', desc: 'Grundlagen des BGB AT für Jura-Studium' },
    { id: 2, title: 'Englisch B2 Prüfungsvorbereitung', folder: 'Sprachen', cardCount: 6, active: true, created: '2024-10-15', desc: 'Vokabeln und Grammatik für die B2-Prüfung' },
    { id: 3, title: 'Strafrecht AT – Alpmann Schmidt', folder: 'Jura', cardCount: 5, active: true, created: '2024-11-20', desc: 'Strafrecht Allgemeiner Teil Karteikarten' },
  ];
  saveCardsets(initial);
  return initial;
}

function loadCards(setId) {
  const key = `examen_cards_${setId}`;
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  const initial = defaultCards(setId);
  saveCards(setId, initial);
  return initial;
}

function saveCardsets(cs) { localStorage.setItem('examen_cardsets', JSON.stringify(cs)); }
function saveCards(setId, cards) { localStorage.setItem(`examen_cards_${setId}`, JSON.stringify(cards)); }

function loadUser() {
  const saved = localStorage.getItem('examen_user');
  if (saved) return JSON.parse(saved);
  return DEMO_USER;
}

function saveUser(u) { localStorage.setItem('examen_user', JSON.stringify(u)); }

// ─── ROUTER ───────────────────────────────────────────────
const routes = {
  '/':           renderHome,
  '/login':      renderLogin,
  '/register':   renderRegister,
  '/dashboard':  renderDashboard,
  '/shop':       renderShop,
  '/upgrade':    renderUpgrade,
  '/profile':    renderProfile,
  '/cardset':    renderCardset,   // /cardset/:id
  '/edit':       renderEditor,    // /edit/:setId/:cardId
  '/learn':      renderLearnSetup,// /learn/:setId
  '/session':    renderSession,   // /session/:setId
  '/complete':   renderComplete,  // /complete/:setId
};

function navigate(hash) {
  window.location.hash = hash;
}

function getRoute() {
  const h = window.location.hash.slice(1) || '/';
  const parts = h.split('/').filter(Boolean);
  return { full: h, parts, base: '/' + (parts[0] || '') };
}

function route() {
  const { full, parts, base } = getRoute();
  renderNav();
  const app = document.getElementById('app');
  app.className = 'page';
  const handler = routes[base];
  if (handler) {
    handler(parts);
  } else {
    app.innerHTML = `<div class="empty-state"><div class="icon">🗺️</div><h3>Seite nicht gefunden</h3><p><a href="#/" class="btn btn-primary btn-sm" style="margin-top:12px">Zur Startseite</a></p></div>`;
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', () => {
  state.user = loadUser();
  if (!window.location.hash) window.location.hash = '/';
  route();
});

// ─── NAV ──────────────────────────────────────────────────
function renderNav() {
  const { full } = getRoute();
  const isAuth = full !== '/' && full !== '/login' && full !== '/register';

  const navLinks = document.getElementById('nav-links');
  const navActions = document.getElementById('nav-actions');

  if (!state.user || full === '/' || full === '/login' || full === '/register') {
    navLinks.innerHTML = `
      <a class="nav-link ${full==='/'?'active':''}" href="#/">Startseite</a>
      <a class="nav-link" href="#/shop">Shop</a>
      <a class="nav-link" href="#/upgrade">PRO ✨</a>
    `;
    navActions.innerHTML = `
      <a class="btn btn-ghost btn-sm" href="#/login">Anmelden</a>
      <a class="btn btn-primary btn-sm" href="#/register">Kostenlos starten</a>
    `;
  } else {
    navLinks.innerHTML = `
      <a class="nav-link nav-link-brand ${full==='/dashboard'?'active':''}" href="#/dashboard">Examen mit Sandro</a>
      <a class="nav-link ${full==='/shop'?'active':''}" href="#/shop">Shop</a>
      <a class="nav-link ${full==='/upgrade'?'active':''}" href="#/upgrade">PRO ✨</a>
    `;
    navActions.innerHTML = `
      <a class="nav-link" href="#/profile" title="Profil">👤 ${escHtml(state.user.name)}</a>
      <button class="btn btn-ghost btn-sm" onclick="logout()">Abmelden</button>
    `;
  }
}

function logout() {
  showToast('Abgemeldet');
  navigate('/');
}

// ─── UTILITIES ────────────────────────────────────────────
function escHtml(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showToast(msg, duration = 2500) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

function openModal(html) {
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('modal-overlay').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function progressBar(known, total) {
  const pct = total ? Math.round((known / total) * 100) : 0;
  return `<div class="progress-bar-wrap"><div class="progress-bar" style="width:${pct}%"></div></div><div class="progress-label">${pct}% gelernt</div>`;
}

function boxLabel(box) {
  const labels = ['Neu', 'Stufe 1', 'Stufe 2', 'Stufe 3', 'Gelernt'];
  return labels[box] || 'Stufe ' + box;
}

function countKnown(cards) {
  return cards.filter(c => c.box >= 3).length;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ─── HOME ─────────────────────────────────────────────────
function renderHome() {
  document.getElementById('app').innerHTML = `
    <div class="page">
      <div class="hero">
        <div class="hero-brand">Examen mit Sandro</div>
        <h1>Deine Karteikarten.<br>Dein Examen.</h1>
        <p>Lerne smarter mit wissenschaftlichem Spaced-Repetition-System – erstelle, verwalte und übe deine Karteikarten direkt im Browser.</p>
        <a href="#/dashboard" class="btn-hero-main">
          Zu meinen Kartensätzen →
        </a>
        <div class="hero-secondary-actions">
          <a href="#/register" class="btn-hero-outline">Neu hier? Kostenlos starten</a>
          <a href="#/login" class="btn-hero-text">Anmelden</a>
        </div>
        <div class="stats-row">
          <div class="stat"><div class="stat-num">162.000+</div><div class="stat-label">Lernende</div></div>
          <div class="stat"><div class="stat-num">3 Mio.+</div><div class="stat-label">Karteikarten</div></div>
          <div class="stat"><div class="stat-num">4,1 ★</div><div class="stat-label">Google Play</div></div>
        </div>
      </div>

      <div class="section-heading">
        <h2>Warum Examen mit Sandro?</h2>
        <p>Alles, was du für effektives Lernen brauchst – in einer App</p>
      </div>
      <div class="features-grid mb-24">
        <div class="feature-card"><div class="feature-icon">🧠</div><h3>Leitner + SM2 + FSRS</h3><p>Drei wissenschaftliche Algorithmen zeigen dir genau die Karten, die du gerade brauchst – keine Zeit mit schon bekannten Inhalten verschwenden.</p></div>
        <div class="feature-card"><div class="feature-icon">📱</div><h3>Web, iOS und Android</h3><p>Nahtlose Synchronisation auf allen Geräten. Lerne im Zug, in der Pause oder am Schreibtisch – dein Fortschritt bleibt immer aktuell.</p></div>
        <div class="feature-card"><div class="feature-icon">👥</div><h3>Teilen & Zusammenarbeiten</h3><p>Kartensätze mit Kommilitonen teilen, Rechte vergeben und in Lerngruppen gemeinsam effizienter vorankommen.</p></div>
        <div class="feature-card"><div class="feature-icon">🏪</div><h3>Verlags-Karteikarten</h3><p>Hochwertige Inhalte von Alpmann Schmidt, Elsevier, PONS und weiteren Fachverlagen – direkt in der App kaufen und sofort lernen.</p></div>
        <div class="feature-card"><div class="feature-icon">🎯</div><h3>Automatischer Lernplan</h3><p>Gib dein Prüfungsdatum ein – Examen mit Sandro berechnet, wie viele Karten du täglich lernen musst und erinnert dich zur richtigen Zeit.</p></div>
        <div class="feature-card"><div class="feature-icon">💰</div><h3>Kein Abo-Zwang</h3><p>Examen mit Sandro PRO einmalig kaufen, so lange nutzen wie du möchtest. Kein automatisches Erneuern, faire Preise ab 1,67 €/Monat.</p></div>
      </div>

      <div class="section-heading">
        <h2>Was unsere Nutzer sagen</h2>
        <p>Über 162.000 Lernende vertrauen auf Examen mit Sandro</p>
      </div>
      <div class="testimonials-grid mb-24">
        <div class="testimonial">
          <div class="stars">★★★★★</div>
          <div class="testimonial-text">„Examen mit Sandro hat mein Jurastudium verändert. Der Lernplan mit Zieldatum ist Gold wert – ich weiß immer genau, was als nächstes dran ist."</div>
          <div class="testimonial-author"><div class="avatar">SK</div><div><div class="author-name">Sarah K.</div><div class="author-role">Jura-Studentin, 4. Semester</div></div></div>
        </div>
        <div class="testimonial">
          <div class="stars">★★★★★</div>
          <div class="testimonial-text">„Viel intuitiver als Anki und trotzdem mit denselben Algorithmen. Für die IHK-Prüfung war Examen mit Sandro die perfekte Lösung."</div>
          <div class="testimonial-author"><div class="avatar">TM</div><div><div class="author-name">Thomas M.</div><div class="author-role">Kaufmann im Groß- und Außenhandel</div></div></div>
        </div>
        <div class="testimonial">
          <div class="stars">★★★★☆</div>
          <div class="testimonial-text">„Endlich eine Karteikarten-App, die DSGVO-konform ist. Als Schule können wir Examen mit Sandro bedenkenlos einsetzen und Kurse anlegen."</div>
          <div class="testimonial-author"><div class="avatar">LB</div><div><div class="author-name">L. Bergmann</div><div class="author-role">Lehrerin, Gymnasium Berlin</div></div></div>
        </div>
      </div>

      <div style="background:var(--brand-light);border:1px solid #b2dfdb;border-radius:var(--radius-lg);padding:40px;text-align:center;">
        <h2 style="font-size:26px;font-weight:700;margin-bottom:12px;">Bereit anzufangen?</h2>
        <p style="color:var(--text-muted);margin-bottom:24px;">Kostenlos registrieren – kein Kreditkarte nötig, kein Abo.</p>
        <a href="#/register" class="btn btn-primary btn-xl">Jetzt kostenlos starten</a>
      </div>
    </div>
  `;
}

// ─── LOGIN ────────────────────────────────────────────────
function renderLogin() {
  document.getElementById('app').innerHTML = `
    <div class="auth-wrapper">
      <div class="auth-card">
        <h2>Willkommen zurück</h2>
        <p class="subtitle">Melde dich an, um mit dem Lernen fortzufahren.</p>

        <div class="form-group">
          <label class="form-label">E-Mail-Adresse</label>
          <input class="form-input" type="email" id="login-email" placeholder="name@example.de" />
        </div>
        <div class="form-group">
          <label class="form-label">Passwort</label>
          <input class="form-input" type="password" id="login-pw" placeholder="••••••••" />
        </div>
        <button class="btn btn-primary w-full" style="margin-bottom:12px" onclick="doLogin()">Anmelden</button>

        <div class="auth-divider">oder</div>
        <button class="social-btn"><span>🔵</span> Mit Google anmelden</button>
        <button class="social-btn"><span>🍎</span> Mit Apple anmelden</button>

        <div class="auth-switch">Noch kein Konto? <a href="#/register">Jetzt registrieren</a></div>
        <div class="auth-switch" style="margin-top:8px"><a href="#/" style="color:var(--text-muted);font-size:13px">← Zur Startseite</a></div>
      </div>
    </div>
  `;
}

function doLogin() {
  const email = document.getElementById('login-email').value;
  if (!email) { showToast('Bitte E-Mail eingeben'); return; }
  state.user = loadUser();
  saveUser(state.user);
  showToast('Willkommen zurück, ' + state.user.name + '! 👋');
  navigate('/dashboard');
}

// ─── REGISTER ─────────────────────────────────────────────
function renderRegister() {
  document.getElementById('app').innerHTML = `
    <div class="auth-wrapper">
      <div class="auth-card">
        <h2>Kostenlos registrieren</h2>
        <p class="subtitle">Starte jetzt mit Examen mit Sandro – dauert weniger als eine Minute.</p>

        <div class="form-group">
          <label class="form-label">Benutzername</label>
          <input class="form-input" type="text" id="reg-user" placeholder="DeinBenutzername" />
        </div>
        <div class="form-group">
          <label class="form-label">E-Mail-Adresse</label>
          <input class="form-input" type="email" id="reg-email" placeholder="name@example.de" />
        </div>
        <div class="form-group">
          <label class="form-label">Passwort</label>
          <input class="form-input" type="password" id="reg-pw" placeholder="Mindestens 8 Zeichen" />
        </div>
        <div class="checkbox-row">
          <input type="checkbox" id="reg-newsletter" />
          <label for="reg-newsletter">Ich möchte den Newsletter von Examen mit Sandro erhalten (optional)</label>
        </div>
        <div class="checkbox-row">
          <input type="checkbox" id="reg-agb" />
          <label for="reg-agb">Ich akzeptiere die <a href="#" style="color:var(--brand)">AGB</a> und <a href="#" style="color:var(--brand)">Datenschutzerklärung</a> *</label>
        </div>
        <button class="btn btn-primary w-full" style="margin-bottom:12px" onclick="doRegister()">Kostenlos registrieren</button>

        <div class="auth-divider">oder</div>
        <button class="social-btn"><span>🔵</span> Mit Google registrieren</button>
        <button class="social-btn"><span>🍎</span> Mit Apple registrieren</button>

        <div class="auth-switch">Bereits Mitglied? <a href="#/login">Anmelden</a></div>
      </div>
    </div>
  `;
}

function doRegister() {
  const u = document.getElementById('reg-user').value;
  const e = document.getElementById('reg-email').value;
  const agb = document.getElementById('reg-agb').checked;
  if (!u || !e) { showToast('Bitte alle Pflichtfelder ausfüllen'); return; }
  if (!agb) { showToast('Bitte AGB und Datenschutz akzeptieren'); return; }
  const newUser = { ...DEMO_USER, name: u, email: e };
  state.user = newUser;
  saveUser(newUser);
  showToast('Willkommen bei Examen mit Sandro, ' + u + '! 🎉');
  navigate('/dashboard');
}

// ─── DASHBOARD ────────────────────────────────────────────
function renderDashboard() {
  const cardsets = loadCardsets();
  const totalDue = cardsets.reduce((sum, cs) => {
    const cards = loadCards(cs.id);
    return sum + cards.filter(c => c.box === 0).length;
  }, 0);

  document.getElementById('app').innerHTML = `
    <div class="lernplan-banner">
      <div>
        <h3>📅 Dein Lernplan heute</h3>
        <p>Du hast Karten zu wiederholen – bleib am Ball!</p>
      </div>
      <div class="lernplan-today">
        <div class="lernplan-stat"><div class="num">${totalDue}</div><div class="label">Fällig heute</div></div>
        <div class="lernplan-stat"><div class="num">${state.user ? state.user.points : 0}</div><div class="label">Lernpunkte</div></div>
        <div class="lernplan-stat"><div class="num">#${state.user ? state.user.rank : '–'}</div><div class="label">Rang</div></div>
      </div>
    </div>

    <div class="dashboard-header">
      <h1>Meine Kartensätze</h1>
      <div class="search-bar">
        <span class="search-icon">🔍</span>
        <input type="text" placeholder="Kartensätze suchen…" oninput="filterCardsets(this.value)" id="search-input" />
      </div>
      <button class="btn btn-primary btn-sm" onclick="showNewCardsetModal()">+ Neuer Kartensatz</button>
    </div>

    <div class="cardset-grid" id="cardset-grid">
      ${cardsets.map(cs => renderCardsetTile(cs)).join('')}
      <div class="new-cardset-tile" onclick="showNewCardsetModal()">
        <div class="plus">＋</div>
        <div>Neuer Kartensatz</div>
      </div>
    </div>
  `;
}

function renderCardsetTile(cs) {
  const cards = loadCards(cs.id);
  const known = countKnown(cards);
  return `
    <div class="cardset-tile" onclick="navigate('/cardset/${cs.id}')">
      <div class="cardset-tile-header">
        <div class="cardset-title">${escHtml(cs.title)}</div>
        <button class="icon-btn cardset-menu-btn" onclick="event.stopPropagation();showCardsetMenu(${cs.id})">⋮</button>
      </div>
      <div class="cardset-meta">
        <span>📚 ${cards.length} Karten</span>
        <span>📁 ${escHtml(cs.folder)}</span>
      </div>
      ${progressBar(known, cards.length)}
      <div class="cardset-actions">
        <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();startLearn(${cs.id})">Lernen</button>
        <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();navigate('/cardset/${cs.id}')">Anzeigen</button>
      </div>
    </div>
  `;
}

function filterCardsets(q) {
  const cardsets = loadCardsets();
  const filtered = q ? cardsets.filter(cs => cs.title.toLowerCase().includes(q.toLowerCase())) : cardsets;
  const grid = document.getElementById('cardset-grid');
  if (!grid) return;
  grid.innerHTML = filtered.map(cs => renderCardsetTile(cs)).join('') + `
    <div class="new-cardset-tile" onclick="showNewCardsetModal()">
      <div class="plus">＋</div>
      <div>Neuer Kartensatz</div>
    </div>
  `;
}

function startLearn(id) {
  navigate('/learn/' + id);
}

function showNewCardsetModal() {
  openModal(`
    <h3>Neuer Kartensatz</h3>
    <div class="form-group">
      <label class="form-label">Name des Kartensatzes</label>
      <input class="form-input w-full" type="text" id="new-cs-title" placeholder="z.B. Englisch Vokabeln Kapitel 3" />
    </div>
    <div class="form-group">
      <label class="form-label">Ordner</label>
      <select class="form-input w-full" id="new-cs-folder">
        <option>Kein Ordner</option>
        <option>Jura</option>
        <option>Sprachen</option>
        <option>Medizin</option>
        <option>BWL</option>
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">Beschreibung (optional)</label>
      <textarea class="form-input w-full" id="new-cs-desc" rows="2" placeholder="Kurze Beschreibung…"></textarea>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Abbrechen</button>
      <button class="btn btn-primary" onclick="createCardset()">Erstellen</button>
    </div>
  `);
}

function createCardset() {
  const title = document.getElementById('new-cs-title').value.trim();
  if (!title) { showToast('Bitte einen Namen eingeben'); return; }
  const folder = document.getElementById('new-cs-folder').value;
  const desc = document.getElementById('new-cs-desc').value.trim();
  const cardsets = loadCardsets();
  const newId = Math.max(...cardsets.map(c => c.id), 0) + 1;
  cardsets.push({ id: newId, title, folder: folder === 'Kein Ordner' ? '' : folder, cardCount: 0, active: true, created: new Date().toISOString().slice(0,10), desc });
  saveCardsets(cardsets);
  saveCards(newId, []);
  closeModal();
  showToast('Kartensatz erstellt! ✅');
  navigate('/cardset/' + newId);
}

function showCardsetMenu(id) {
  openModal(`
    <h3>Kartensatz-Optionen</h3>
    <div style="display:flex;flex-direction:column;gap:8px;">
      <button class="btn btn-ghost" style="justify-content:flex-start" onclick="closeModal();navigate('/cardset/${id}')">📋 Anzeigen</button>
      <button class="btn btn-ghost" style="justify-content:flex-start" onclick="closeModal();startLearn(${id})">📖 Lernen</button>
      <button class="btn btn-ghost" style="justify-content:flex-start" onclick="closeModal();showToast('Import-Funktion – Demo')">📥 Importieren</button>
      <button class="btn btn-ghost" style="justify-content:flex-start" onclick="closeModal();showToast('Export-Funktion – Demo')">📤 Exportieren</button>
      <button class="btn btn-ghost" style="justify-content:flex-start" onclick="closeModal();showToast('Druckfunktion – Demo')">🖨️ Drucken</button>
      <hr class="divider" style="margin:4px 0">
      <button class="btn btn-danger btn-sm" onclick="deleteCardset(${id})">🗑️ Löschen</button>
    </div>
  `);
}

function deleteCardset(id) {
  closeModal();
  openModal(`
    <h3>Kartensatz löschen?</h3>
    <p style="color:var(--text-muted);margin-bottom:20px;">Dieser Schritt kann nicht rückgängig gemacht werden. Alle Karten dieses Kartensatzes werden gelöscht.</p>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Abbrechen</button>
      <button class="btn btn-danger" onclick="confirmDeleteCardset(${id})">Endgültig löschen</button>
    </div>
  `);
}

function confirmDeleteCardset(id) {
  const cardsets = loadCardsets().filter(cs => cs.id !== id);
  saveCardsets(cardsets);
  localStorage.removeItem(`examen_cards_${id}`);
  closeModal();
  showToast('Kartensatz gelöscht');
  renderDashboard();
}

// ─── CARDSET VIEW ─────────────────────────────────────────
function renderCardset(parts) {
  const id = parseInt(parts[1]);
  const cardsets = loadCardsets();
  const cs = cardsets.find(c => c.id === id);
  if (!cs) { navigate('/dashboard'); return; }
  const cards = loadCards(id);
  const known = countKnown(cards);

  const activeTab = state.currentTab;

  document.getElementById('app').innerHTML = `
    <div class="cardset-page-header">
      <div class="breadcrumb"><a href="#/dashboard">Kartensätze</a> › ${escHtml(cs.folder || 'Kein Ordner')}</div>
      <div class="cardset-page-title">${escHtml(cs.title)}</div>
      <div class="cardset-page-meta">${cards.length} Karten · ${known} gelernt · Erstellt am ${cs.created}</div>
      <div class="cardset-page-actions">
        <button class="btn btn-primary" onclick="navigate('/learn/${id}')">📖 Lernen</button>
        <button class="btn btn-secondary" onclick="navigate('/edit/${id}/new')">+ Neue Karte</button>
        <button class="btn btn-ghost" onclick="showCardsetMenu(${id})">⋮ Mehr</button>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn ${activeTab==='cards'?'active':''}" onclick="switchTab('cards',${id})">Karten (${cards.length})</button>
      <button class="tab-btn ${activeTab==='settings'?'active':''}" onclick="switchTab('settings',${id})">Einstellungen</button>
      <button class="tab-btn ${activeTab==='people'?'active':''}" onclick="switchTab('people',${id})">Personen</button>
      <button class="tab-btn ${activeTab==='discuss'?'active':''}" onclick="switchTab('discuss',${id})">Diskussionen</button>
    </div>

    <div id="tab-content">
      ${renderTab(activeTab, id, cs, cards)}
    </div>
  `;
}

function switchTab(tab, id) {
  state.currentTab = tab;
  const cardsets = loadCardsets();
  const cs = cardsets.find(c => c.id === id);
  const cards = loadCards(id);
  document.getElementById('tab-content').innerHTML = renderTab(tab, id, cs, cards);
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.textContent.startsWith(tab === 'cards' ? 'Karten' : tab === 'settings' ? 'Ein' : tab === 'people' ? 'Per' : 'Dis'));
  });
}

function renderTab(tab, id, cs, cards) {
  if (tab === 'cards') return renderCardsTab(id, cs, cards);
  if (tab === 'settings') return renderSettingsTab(id, cs);
  if (tab === 'people') return renderPeopleTab();
  if (tab === 'discuss') return renderDiscussTab();
  return '';
}

function renderCardsTab(id, cs, cards) {
  let activeFilter = 'all';
  const filtered = cards; // default: all

  return `
    <div class="card-list-toolbar">
      <div class="filter-tabs">
        <button class="filter-tab active" onclick="filterCards('all',${id},this)">Alle (${cards.length})</button>
        <button class="filter-tab" onclick="filterCards('active',${id},this)">Aktiv (${cards.filter(c=>c.box>0).length})</button>
        <button class="filter-tab" onclick="filterCards('fav',${id},this)">Favoriten ⭐ (${cards.filter(c=>c.fav).length})</button>
        <button class="filter-tab" onclick="filterCards('new',${id},this)">Neu (${cards.filter(c=>c.box===0&&c.known===0&&c.unknown===0).length})</button>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="navigate('/edit/${id}/new')" style="margin-left:auto">+ Neue Karte</button>
    </div>
    <div class="card-list" id="card-list-items">
      ${cards.length === 0 ? `<div class="empty-state"><div class="icon">📭</div><h3>Noch keine Karten</h3><p>Erstelle deine erste Karteikarte!</p><button class="btn btn-primary" onclick="navigate('/edit/${id}/new')">+ Erste Karte erstellen</button></div>` : cards.map((c, i) => renderCardItem(c, i, id)).join('')}
    </div>
  `;
}

function renderCardItem(c, i, setId) {
  return `
    <div class="card-item">
      <div class="card-item-num">${i+1}</div>
      <div class="card-item-content">
        <div class="card-question">${escHtml(c.q)}</div>
        <div class="card-answer">${escHtml(c.a)}</div>
      </div>
      <div class="card-badge box-${c.box}">${boxLabel(c.box)}</div>
      ${c.fav ? '<span title="Favorit">⭐</span>' : ''}
      <div class="card-item-actions">
        <button class="icon-btn" title="Bearbeiten" onclick="navigate('/edit/${setId}/${c.id}')">✏️</button>
        <button class="icon-btn" title="Löschen" onclick="deleteCard(${setId},${c.id})">🗑️</button>
      </div>
    </div>
  `;
}

function filterCards(filter, setId, btn) {
  document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const cards = loadCards(setId);
  let filtered;
  if (filter === 'all') filtered = cards;
  else if (filter === 'active') filtered = cards.filter(c => c.box > 0);
  else if (filter === 'fav') filtered = cards.filter(c => c.fav);
  else if (filter === 'new') filtered = cards.filter(c => c.box===0 && c.known===0 && c.unknown===0);
  else filtered = cards;
  document.getElementById('card-list-items').innerHTML = filtered.map((c, i) => renderCardItem(c, i, setId)).join('') || '<div class="empty-state"><div class="icon">🔍</div><h3>Keine Karten</h3></div>';
}

function deleteCard(setId, cardId) {
  const cards = loadCards(setId).filter(c => c.id !== cardId);
  saveCards(setId, cards);
  showToast('Karte gelöscht');
  renderCardset([null, String(setId)]);
}

function renderSettingsTab(id, cs) {
  return `
    <div class="editor-card" style="max-width:600px">
      <h2>Kartensatz-Einstellungen</h2>
      <div class="form-group">
        <label class="form-label">Name</label>
        <input class="form-input w-full" type="text" value="${escHtml(cs.title)}" id="cs-edit-title" />
      </div>
      <div class="form-group">
        <label class="form-label">Beschreibung</label>
        <textarea class="form-input w-full" rows="3" id="cs-edit-desc">${escHtml(cs.desc || '')}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Ordner</label>
        <select class="form-input w-full" id="cs-edit-folder">
          ${['Kein Ordner','Jura','Sprachen','Medizin','BWL'].map(f => `<option ${(cs.folder===f||(f==='Kein Ordner'&&!cs.folder))?'selected':''}>${f}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Algorithmus</label>
        <div class="algo-selector">
          <button class="algo-btn active" onclick="this.parentNode.querySelectorAll('.algo-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active')">Sebastian Leitner</button>
          <button class="algo-btn" onclick="this.parentNode.querySelectorAll('.algo-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active')">SuperMemo 2 <span class="badge badge-pro">PRO</span></button>
          <button class="algo-btn" onclick="this.parentNode.querySelectorAll('.algo-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active')">FSRS <span class="badge badge-pro">PRO</span></button>
        </div>
      </div>
      <div class="editor-actions">
        <button class="btn btn-primary" onclick="saveCardsetSettings(${id})">Einstellungen speichern</button>
      </div>
    </div>
  `;
}

function saveCardsetSettings(id) {
  const title = document.getElementById('cs-edit-title').value.trim();
  const desc = document.getElementById('cs-edit-desc').value.trim();
  const folder = document.getElementById('cs-edit-folder').value;
  if (!title) { showToast('Name darf nicht leer sein'); return; }
  const cardsets = loadCardsets();
  const cs = cardsets.find(c => c.id === id);
  if (cs) { cs.title = title; cs.desc = desc; cs.folder = folder === 'Kein Ordner' ? '' : folder; }
  saveCardsets(cardsets);
  showToast('Einstellungen gespeichert ✅');
}

function renderPeopleTab() {
  return `
    <div class="editor-card" style="max-width:600px">
      <h2>Personen</h2>
      <p class="text-muted text-sm" style="margin-bottom:20px">Lade Mitlernende ein und verwalte Zugriffsrechte.</p>
      <div class="form-group">
        <label class="form-label">Benutzername oder E-Mail einladen</label>
        <div style="display:flex;gap:8px">
          <input class="form-input" type="text" placeholder="Benutzername oder E-Mail" style="flex:1" />
          <button class="btn btn-primary" onclick="showToast('Einladung versendet ✉️')">Einladen</button>
        </div>
      </div>
      <div class="card-item" style="margin-top:16px">
        <div class="avatar" style="width:36px;height:36px;font-size:14px">MM</div>
        <div class="card-item-content"><div class="card-question">MaxMuster (du)</div><div class="card-answer">Ersteller · kann alles</div></div>
        <div class="card-badge" style="background:var(--brand-light);color:var(--brand)">Ersteller</div>
      </div>
    </div>
  `;
}

function renderDiscussTab() {
  return `
    <div class="editor-card" style="max-width:700px">
      <h2>Diskussionen</h2>
      <div style="border:1px solid var(--border);border-radius:var(--radius);padding:16px;margin-bottom:16px;background:var(--bg)">
        <div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:12px">
          <div class="avatar" style="width:32px;height:32px;font-size:13px;flex-shrink:0">LK</div>
          <div>
            <div style="font-weight:600;font-size:13px">LernKollege <span style="color:var(--text-muted);font-weight:400">· vor 3 Tagen</span></div>
            <div style="font-size:14px;margin-top:4px">Karte #3 ist super hilfreich – danke für die ausführliche Erklärung zur Anfechtung!</div>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:8px">
        <textarea class="form-input" rows="2" placeholder="Kommentar schreiben…" style="flex:1"></textarea>
        <button class="btn btn-primary" style="align-self:flex-end" onclick="showToast('Kommentar gepostet ✅')">Senden</button>
      </div>
    </div>
  `;
}

// ─── EDITOR ───────────────────────────────────────────────
function renderEditor(parts) {
  const setId = parseInt(parts[1]);
  const cardId = parts[2];
  const cardsets = loadCardsets();
  const cs = cardsets.find(c => c.id === setId);
  if (!cs) { navigate('/dashboard'); return; }
  const cards = loadCards(setId);
  const isNew = cardId === 'new';
  const card = isNew ? null : cards.find(c => c.id === parseInt(cardId));
  const cats = [...new Set(cards.map(c => c.cat).filter(Boolean))];

  document.getElementById('app').innerHTML = `
    <div class="editor-page">
      <div class="breadcrumb" style="margin-bottom:12px"><a href="#/dashboard">Kartensätze</a> › <a href="#/cardset/${setId}">${escHtml(cs.title)}</a> › ${isNew ? 'Neue Karte' : 'Karte bearbeiten'}</div>

      <div class="editor-card">
        <h2>${isNew ? 'Neue Karte erstellen' : 'Karte bearbeiten'}</h2>

        <div class="type-toggle" id="type-toggle-wrap">
          <span style="font-size:13px;font-weight:600;color:var(--text-muted)">Kartentyp:</span>
          <div class="toggle-pill">
            <div class="toggle-opt active" id="type-normal" onclick="setCardType('normal')">Normale Antwort</div>
            <div class="toggle-opt" id="type-mc" onclick="setCardType('mc')">Multiple Choice</div>
          </div>
        </div>

        <div class="field-spacer">
          <div class="editor-field-label">Frage</div>
          ${fakeToolbar()}
          <div class="fake-editor" contenteditable="true" id="editor-q" data-placeholder="Frage eingeben…">${escHtml(card ? card.q : '')}</div>
        </div>

        <div class="field-spacer" id="normal-answer-wrap">
          <div class="editor-field-label">Antwort</div>
          ${fakeToolbar()}
          <div class="fake-editor" contenteditable="true" id="editor-a" data-placeholder="Antwort eingeben…" style="min-height:90px">${escHtml(card ? card.a : '')}</div>
        </div>

        <div class="field-spacer" id="mc-wrap" style="display:none">
          <div class="editor-field-label">Multiple-Choice-Antworten <span class="badge badge-pro">PRO</span></div>
          <div class="mc-options" id="mc-options">
            <div class="mc-option"><input type="radio" class="correct-radio" name="mc-correct" checked /><input type="text" class="form-input" placeholder="Richtige Antwort" value="${card&&card.mcCorrect?card.mcCorrect:''}" /></div>
            <div class="mc-option"><input type="radio" class="correct-radio" name="mc-correct" /><input type="text" class="form-input" placeholder="Falsche Antwort" /></div>
            <div class="mc-option"><input type="radio" class="correct-radio" name="mc-correct" /><input type="text" class="form-input" placeholder="Falsche Antwort" /></div>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="addMcOption()" style="margin-top:4px">+ Antwort hinzufügen</button>
        </div>

        <div class="editor-meta-row">
          <div class="form-group">
            <label class="form-label">Kategorie</label>
            <select class="form-input w-full" id="editor-cat">
              <option value="">Keine Kategorie</option>
              ${cats.map(c => `<option ${card&&card.cat===c?'selected':''}>${c}</option>`).join('')}
              <option value="__new__">+ Neue Kategorie…</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Stichwörter <span class="badge badge-pro">PRO</span></label>
            <input class="form-input w-full" type="text" placeholder="Tag hinzufügen…" disabled title="Nur PRO" />
          </div>
        </div>
      </div>

      <div class="editor-actions">
        <label class="auto-next">
          <input type="checkbox" id="auto-next-chk" ${state.prefs.createNext ? 'checked' : ''} onchange="state.prefs.createNext=this.checked" />
          Nach Speichern nächste Karte erstellen
        </label>
        <button class="btn btn-ghost" onclick="navigate('/cardset/${setId}')">Abbrechen</button>
        <button class="btn btn-primary" onclick="saveCard(${setId}, ${isNew ? 'null' : card.id})">💾 ${isNew ? 'Karte erstellen' : 'Änderungen speichern'}</button>
      </div>
    </div>
  `;
}

function fakeToolbar() {
  return `<div class="fake-toolbar">
    <button class="tb-btn" onclick="event.preventDefault()"><b>F</b></button>
    <button class="tb-btn" onclick="event.preventDefault()"><i>K</i></button>
    <button class="tb-btn" onclick="event.preventDefault()"><u>U</u></button>
    <div class="tb-sep"></div>
    <button class="tb-btn" onclick="event.preventDefault()">Aa</button>
    <button class="tb-btn" onclick="event.preventDefault()">🎨</button>
    <div class="tb-sep"></div>
    <button class="tb-btn" onclick="event.preventDefault()">≡</button>
    <button class="tb-btn" onclick="event.preventDefault()">≔</button>
    <div class="tb-sep"></div>
    <button class="tb-btn" onclick="event.preventDefault()">🖼️</button>
    <button class="tb-btn" onclick="event.preventDefault()">▶️</button>
    <button class="tb-btn" onclick="event.preventDefault()">∑</button>
  </div>`;
}

function setCardType(type) {
  document.getElementById('type-normal').classList.toggle('active', type === 'normal');
  document.getElementById('type-mc').classList.toggle('active', type === 'mc');
  document.getElementById('normal-answer-wrap').style.display = type === 'normal' ? '' : 'none';
  document.getElementById('mc-wrap').style.display = type === 'mc' ? '' : 'none';
  if (type === 'mc' && !state.user.isPro) {
    showToast('Multiple-Choice ist ein PRO-Feature – Demo-Modus aktiv');
  }
}

function addMcOption() {
  const opts = document.getElementById('mc-options');
  const div = document.createElement('div');
  div.className = 'mc-option';
  div.innerHTML = `<input type="radio" class="correct-radio" name="mc-correct" /><input type="text" class="form-input" placeholder="Weitere Antwort" />`;
  opts.appendChild(div);
}

function saveCard(setId, existingId) {
  const qEl = document.getElementById('editor-q');
  const aEl = document.getElementById('editor-a');
  const q = qEl ? qEl.innerText.trim() : '';
  const a = aEl ? aEl.innerText.trim() : '';
  if (!q) { showToast('Frage darf nicht leer sein'); return; }

  const catEl = document.getElementById('editor-cat');
  let cat = catEl ? catEl.value : '';
  if (cat === '__new__') cat = prompt('Neue Kategorie:') || '';

  const cards = loadCards(setId);
  if (existingId) {
    const c = cards.find(c => c.id === existingId);
    if (c) { c.q = q; c.a = a; c.cat = cat; }
  } else {
    const newId = Math.max(...cards.map(c => c.id), 100 + setId * 100) + 1;
    cards.push({ id: newId, q, a, box: 0, cat, fav: false, known: 0, unknown: 0 });
  }
  saveCards(setId, cards);
  showToast(existingId ? 'Karte gespeichert ✅' : 'Karte erstellt ✅');

  if (state.prefs.createNext && !existingId) {
    navigate('/edit/' + setId + '/new');
  } else {
    navigate('/cardset/' + setId);
  }
}

// ─── LEARN SETUP ──────────────────────────────────────────
function renderLearnSetup(parts) {
  const id = parseInt(parts[1]);
  const cardsets = loadCardsets();
  const cs = cardsets.find(c => c.id === id);
  if (!cs) { navigate('/dashboard'); return; }
  const cards = loadCards(id);
  const cats = [...new Set(cards.map(c => c.cat).filter(Boolean))];
  const dueCount = cards.filter(c => c.box === 0).length;

  document.getElementById('app').innerHTML = `
    <div class="learn-setup">
      <div class="learn-setup-card">
        <h2>Lernen starten</h2>
        <p class="subtitle">${escHtml(cs.title)} · ${cards.length} Karten gesamt</p>

        <div style="margin-bottom:20px">
          <div class="editor-field-label" style="margin-bottom:10px">Lernmodus</div>
          <div class="mode-options">
            <div class="mode-option selected" id="mode-lernplan" onclick="selectMode('lernplan')">
              <h4>📅 Lernplan</h4>
              <p>${dueCount} Karten fällig heute</p>
            </div>
            <div class="mode-option" id="mode-all" onclick="selectMode('all')">
              <h4>📚 Alle Karten</h4>
              <p>Alle ${cards.length} Karten lernen</p>
            </div>
            <div class="mode-option" id="mode-fav" onclick="selectMode('fav')">
              <h4>⭐ Favoriten</h4>
              <p>${cards.filter(c=>c.fav).length} Favoriten</p>
            </div>
            <div class="mode-option" id="mode-unknown" onclick="selectMode('unknown')">
              <h4>❌ Nicht gewusste</h4>
              <p>${cards.filter(c=>c.box===0&&c.unknown>0).length} Karten</p>
            </div>
          </div>
        </div>

        <div style="background:var(--bg);border-radius:var(--radius);padding:16px;margin-bottom:20px">
          <div class="setup-option-row">
            <label>Algorithmus</label>
            <div class="algo-selector">
              <button class="algo-btn active" id="algo-leitner" onclick="selectAlgo('leitner')">Leitner</button>
              <button class="algo-btn" id="algo-sm2" onclick="selectAlgo('sm2')">SM2 <span class="badge badge-pro">PRO</span></button>
              <button class="algo-btn" id="algo-fsrs" onclick="selectAlgo('fsrs')">FSRS <span class="badge badge-pro">PRO</span></button>
            </div>
          </div>
          <div class="setup-option-row">
            <label>Reihenfolge</label>
            <select id="order-select" class="form-input" style="font-size:13px;padding:4px 8px">
              <option value="random">Zufällig</option>
              <option value="fixed">Fest</option>
              <option value="hardest">Schwierigste zuerst</option>
              <option value="due">Nach Fälligkeit</option>
            </select>
          </div>
          <div class="setup-option-row">
            <label>Frage ↔ Antwort vertauschen</label>
            <input type="checkbox" id="flip-chk" style="width:18px;height:18px;accent-color:var(--brand)" />
          </div>
          <div class="setup-option-row">
            <label>Antwort automatisch vergleichen</label>
            <input type="checkbox" id="autocompare-chk" style="width:18px;height:18px;accent-color:var(--brand)" />
          </div>
          ${cats.length > 0 ? `
          <div class="setup-option-row">
            <label>Kategorie</label>
            <select class="form-input" id="cat-select" style="font-size:13px;padding:4px 8px">
              <option value="">Alle Kategorien</option>
              ${cats.map(c => `<option>${c}</option>`).join('')}
            </select>
          </div>` : ''}
        </div>

        <div style="display:flex;gap:10px">
          <button class="btn btn-ghost" onclick="navigate('/cardset/${id}')">← Zurück</button>
          <button class="btn btn-primary" style="flex:1" onclick="beginSession(${id})">Lernen beginnen →</button>
        </div>
      </div>
    </div>
  `;

  state._learnMode = 'lernplan';
}

let _selectedMode = 'lernplan';
let _selectedAlgo = 'leitner';

function selectMode(mode) {
  _selectedMode = mode;
  document.querySelectorAll('.mode-option').forEach(el => el.classList.remove('selected'));
  document.getElementById('mode-' + mode).classList.add('selected');
}

function selectAlgo(algo) {
  if ((algo === 'sm2' || algo === 'fsrs') && !state.user.isPro) {
    showToast('SM2 und FSRS sind PRO-Features. Verwende Leitner im Demo-Modus.');
    return;
  }
  _selectedAlgo = algo;
  document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('algo-' + algo).classList.add('active');
}

function beginSession(setId) {
  const cards = loadCards(setId);
  const flip = document.getElementById('flip-chk')?.checked || false;
  const autoCompare = document.getElementById('autocompare-chk')?.checked || false;
  const orderEl = document.getElementById('order-select');
  const order = orderEl ? orderEl.value : 'random';
  const catEl = document.getElementById('cat-select');
  const catFilter = catEl ? catEl.value : '';

  let sessionCards = [...cards];
  if (catFilter) sessionCards = sessionCards.filter(c => c.cat === catFilter);

  if (_selectedMode === 'lernplan') sessionCards = sessionCards.filter(c => c.box === 0 || Math.random() < 0.4);
  else if (_selectedMode === 'fav') sessionCards = sessionCards.filter(c => c.fav);
  else if (_selectedMode === 'unknown') sessionCards = sessionCards.filter(c => c.box === 0 && c.unknown > 0);

  if (sessionCards.length === 0) {
    showToast('Keine Karten für diesen Modus vorhanden');
    return;
  }

  if (order === 'random') sessionCards = shuffle(sessionCards);
  else if (order === 'hardest') sessionCards = sessionCards.sort((a, b) => (a.unknown - a.known) - (b.unknown - b.known));

  state.session = {
    setId,
    cards: sessionCards,
    idx: 0,
    flip,
    autoCompare,
    results: { knew: 0, partial: 0, didnt: 0 },
    revealed: false,
  };
  navigate('/session/' + setId);
}

// ─── LEARN SESSION ────────────────────────────────────────
function renderSession(parts) {
  const id = parseInt(parts[1]);
  if (!state.session || state.session.setId !== id) {
    navigate('/learn/' + id);
    return;
  }

  const sess = state.session;
  const total = sess.cards.length;
  const idx = sess.idx;

  if (idx >= total) {
    navigate('/complete/' + id);
    return;
  }

  const card = sess.cards[idx];
  const pct = Math.round((idx / total) * 100);
  const q = sess.flip ? card.a : card.q;
  const a = sess.flip ? card.q : card.a;

  document.getElementById('app').innerHTML = `
    <div class="learn-session">
      <div class="session-header">
        <span class="session-progress"><strong>${idx + 1}</strong> / ${total}</span>
        <span class="session-progress">📁 ${escHtml(card.cat || 'Allgemein')}</span>
        <div style="display:flex;gap:8px">
          <span style="font-size:13px;color:var(--green)">✓ ${sess.results.knew}</span>
          <span style="font-size:13px;color:var(--yellow)">≈ ${sess.results.partial}</span>
          <span style="font-size:13px;color:var(--red)">✗ ${sess.results.didnt}</span>
          <button class="btn btn-ghost btn-sm" onclick="endSession(${id})">✕ Beenden</button>
        </div>
      </div>
      <div class="session-progress-bar"><div class="fill" style="width:${pct}%"></div></div>

      <div class="flashcard">
        <div class="flashcard-header">
          <span class="category">${escHtml(card.cat || '')}</span>
          <button class="fav-btn" title="Favorit" onclick="toggleFav(${id},${card.id})">${card.fav ? '⭐' : '☆'}</button>
        </div>
        <div class="flashcard-body">
          <div class="flashcard-question">${escHtml(q)}</div>
        </div>
        ${sess.autoCompare ? `
        <div style="padding:12px 20px;border-top:1px solid var(--border)">
          <textarea class="answer-input form-input" id="user-answer" placeholder="Deine Antwort…" rows="3"></textarea>
        </div>` : ''}
        <div class="flashcard-answer" id="flashcard-answer">${escHtml(a)}</div>
      </div>

      <div class="session-actions" id="session-actions">
        <button class="btn btn-primary reveal-btn" id="reveal-btn" onclick="revealAnswer()" title="Shortcut: A">Antwort anzeigen (A)</button>
      </div>

      <div class="rating-buttons" id="rating-buttons" style="display:none">
        <button class="rate-btn btn-knew" onclick="rateCard(${id},'knew')" title="G"><div>✓ Gewusst</div><div class="shortcut">G</div></button>
        <button class="rate-btn btn-partial" onclick="rateCard(${id},'partial')"><div>≈ Teilweise</div><div class="shortcut">T</div></button>
        <button class="rate-btn btn-didnt" onclick="rateCard(${id},'didnt')" title="N"><div>✗ Nicht gewusst</div><div class="shortcut">N</div></button>
      </div>

      <div style="text-align:center;margin-top:16px;font-size:12px;color:var(--text-light)">
        Lernstufe: ${boxLabel(card.box)} · Gewusst: ${card.known}× · Nicht gewusst: ${card.unknown}×
      </div>
    </div>
  `;

  // Keyboard shortcuts
  document.onkeydown = handleSessionKey;
}

function handleSessionKey(e) {
  if (!state.session) return;
  const sess = state.session;
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  if (e.key === 'a' || e.key === 'A') revealAnswer();
  if (e.key === 'g' || e.key === 'G') rateCard(sess.setId, 'knew');
  if (e.key === 't' || e.key === 'T') rateCard(sess.setId, 'partial');
  if (e.key === 'n' || e.key === 'N') rateCard(sess.setId, 'didnt');
  if (e.key === 'b' || e.key === 'B') endSession(sess.setId);
}

function revealAnswer() {
  const answerEl = document.getElementById('flashcard-answer');
  const actionsEl = document.getElementById('session-actions');
  const ratingsEl = document.getElementById('rating-buttons');
  if (!answerEl) return;
  answerEl.classList.add('visible');
  if (actionsEl) actionsEl.style.display = 'none';
  if (ratingsEl) ratingsEl.style.display = 'flex';
  state.session.revealed = true;
}

function rateCard(setId, rating) {
  if (!state.session) return;
  const sess = state.session;
  const card = sess.cards[sess.idx];

  // Update results
  sess.results[rating]++;

  // Update card in localStorage
  const cards = loadCards(setId);
  const c = cards.find(x => x.id === card.id);
  if (c) {
    if (rating === 'knew') {
      c.box = Math.min(c.box + 1, LEITNER_INTERVALS.length - 1);
      c.known++;
    } else if (rating === 'partial') {
      c.box = Math.max(c.box - 1, 0);
    } else {
      c.box = 0;
      c.unknown++;
    }
  }
  saveCards(setId, cards);

  // Also update session card for display
  if (c) Object.assign(card, c);

  sess.idx++;
  sess.revealed = false;

  if (sess.idx >= sess.cards.length) {
    navigate('/complete/' + setId);
  } else {
    renderSession([null, String(setId)]);
  }
}

function toggleFav(setId, cardId) {
  const cards = loadCards(setId);
  const c = cards.find(x => x.id === cardId);
  if (c) { c.fav = !c.fav; saveCards(setId, cards); }
  const btn = document.querySelector('.fav-btn');
  if (btn) btn.textContent = c && c.fav ? '⭐' : '☆';
  // also update in session
  if (state.session) {
    const sc = state.session.cards.find(x => x.id === cardId);
    if (sc) sc.fav = c ? c.fav : false;
  }
}

function endSession(setId) {
  document.onkeydown = null;
  navigate('/complete/' + setId);
}

// ─── COMPLETE ─────────────────────────────────────────────
function renderComplete(parts) {
  const id = parseInt(parts[1]);
  const sess = state.session;
  const results = sess ? sess.results : { knew: 0, partial: 0, didnt: 0 };
  const total = results.knew + results.partial + results.didnt;
  const pct = total ? Math.round((results.knew / total) * 100) : 0;

  let emoji = '🎉';
  let msg = 'Hervorragende Lernsession!';
  if (pct < 50) { emoji = '💪'; msg = 'Weiter üben – du schaffst das!'; }
  else if (pct < 80) { emoji = '👍'; msg = 'Gute Session, bleib am Ball!'; }

  document.onkeydown = null;

  document.getElementById('app').innerHTML = `
    <div class="complete-card">
      <div class="complete-icon">${emoji}</div>
      <h2>Session abgeschlossen!</h2>
      <p>${msg}</p>
      <div class="result-stats">
        <div class="result-stat green"><div class="num">${results.knew}</div><div class="label">Gewusst</div></div>
        <div class="result-stat yellow"><div class="num">${results.partial}</div><div class="label">Teilweise</div></div>
        <div class="result-stat red"><div class="num">${results.didnt}</div><div class="label">Nicht gewusst</div></div>
      </div>
      <div style="background:var(--bg);border-radius:var(--radius);padding:16px;margin-bottom:24px;text-align:left">
        <div style="font-size:13px;font-weight:600;margin-bottom:8px">Karten gelernt: ${total} · ${pct}% gewusst</div>
        <div class="progress-bar-wrap"><div class="progress-bar" style="width:${pct}%"></div></div>
      </div>
      <div class="complete-actions">
        <button class="btn btn-secondary" onclick="navigate('/learn/${id}')">Nochmal lernen</button>
        <button class="btn btn-primary" onclick="navigate('/cardset/${id}')">Zum Kartensatz</button>
      </div>
      <div style="margin-top:16px">
        <button class="btn btn-ghost btn-sm" onclick="navigate('/dashboard')">← Zurück zum Dashboard</button>
      </div>
    </div>
  `;
  state.session = null;
}

// ─── SHOP ─────────────────────────────────────────────────
const SHOP_ITEMS = [
  { id: 's1', title: 'Strafrecht AT 2024', publisher: 'Alpmann Schmidt', subject: 'Jura', cards: 280, price: 7.99, emoji: '⚖️' },
  { id: 's2', title: 'BGB AT 2023', publisher: 'Alpmann Schmidt', subject: 'Jura', cards: 240, price: 6.99, emoji: '📘' },
  { id: 's3', title: 'Öffentliches Recht Grundrechte', publisher: 'Alpmann Schmidt', subject: 'Jura', cards: 195, price: 5.99, emoji: '🏛️' },
  { id: 's4', title: 'PONS Englisch B2 Vokabeln', publisher: 'PONS', subject: 'Sprachen', cards: 800, price: 0, emoji: '🌍' },
  { id: 's5', title: 'PONS Spanisch A1–A2', publisher: 'PONS', subject: 'Sprachen', cards: 600, price: 4.99, emoji: '🇪🇸' },
  { id: 's6', title: 'IHK Kaufmann/-frau Büromanagement', publisher: 'Carriere & More', subject: 'IHK', cards: 350, price: 8.99, emoji: '📋' },
  { id: 's7', title: 'Fachanwalt Erbrecht 2024', publisher: 'Alpmann Schmidt', subject: 'Jura', cards: 160, price: 9.99, emoji: '📜' },
  { id: 's8', title: 'Anatomie Grundwissen Pflege', publisher: 'Elsevier', subject: 'Medizin', cards: 420, price: 6.99, emoji: '🏥' },
  { id: 's9', title: 'Medizin Pharmakologie', publisher: 'Elsevier', subject: 'Medizin', cards: 310, price: 7.99, emoji: '💊' },
  { id: 's10', title: 'IHK Industriekaufmann Komplett', publisher: 'Carriere & More', subject: 'IHK', cards: 490, price: 9.99, emoji: '🏭' },
  { id: 's11', title: 'BWL Grundlagen komplett', publisher: 'NWB Verlag', subject: 'Wirtschaft', cards: 380, price: 0, emoji: '📊' },
  { id: 's12', title: 'Buchführung & Bilanzierung', publisher: 'NWB Verlag', subject: 'Wirtschaft', cards: 260, price: 5.99, emoji: '💹' },
];

function renderShop() {
  const subjects = ['Alle', 'Jura', 'Sprachen', 'IHK', 'Medizin', 'Wirtschaft'];

  document.getElementById('app').innerHTML = `
    <div class="page-title">Karteikarten-Shop</div>
    <p style="color:var(--text-muted);font-size:14px;margin-bottom:20px">Qualitätsgeprüfte Karteikarten von Fachverlagen – direkt in Examen mit Sandro lernen</p>

    <div class="shop-filters" id="shop-filters">
      ${subjects.map(s => `<button class="filter-tab ${(state.shopFilter==='all'&&s==='Alle')||(state.shopFilter===s)?'active':''}" onclick="filterShop('${s==='Alle'?'all':s}',this)">${s}</button>`).join('')}
    </div>

    <div class="shop-grid" id="shop-grid">
      ${renderShopItems(state.shopFilter)}
    </div>
  `;
}

function renderShopItems(filter) {
  const items = filter === 'all' ? SHOP_ITEMS : SHOP_ITEMS.filter(i => i.subject === filter);
  return items.map(item => `
    <div class="shop-card">
      <div class="shop-card-banner">${item.emoji}</div>
      <div class="shop-card-body">
        <div class="shop-publisher">${item.publisher}</div>
        <div class="shop-card-title">${item.title}</div>
        <div class="shop-card-meta">📚 ${item.cards} Karten</div>
        <div class="shop-card-footer">
          <span class="shop-price ${item.price===0?'free':''}">${item.price === 0 ? 'Kostenlos' : item.price.toFixed(2).replace('.',',') + ' €'}</span>
          <button class="btn btn-primary btn-sm" onclick="buyShopItem('${item.id}','${escHtml(item.title)}',${item.price})">
            ${item.price === 0 ? 'Gratis' : 'Kaufen'}
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function filterShop(filter, btn) {
  state.shopFilter = filter;
  document.querySelectorAll('#shop-filters .filter-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('shop-grid').innerHTML = renderShopItems(filter);
}

function buyShopItem(id, title, price) {
  if (price === 0) {
    openModal(`
      <h3>Karteikarten hinzufügen</h3>
      <p style="color:var(--text-muted);margin-bottom:16px">„${title}" ist kostenlos. Zu deinen Kartensätzen hinzufügen?</p>
      <div class="modal-actions">
        <button class="btn btn-ghost" onclick="closeModal()">Abbrechen</button>
        <button class="btn btn-primary" onclick="closeModal();showToast('Kartensatz hinzugefügt ✅')">Hinzufügen</button>
      </div>
    `);
  } else {
    openModal(`
      <h3>Kartensatz kaufen</h3>
      <p style="color:var(--text-muted);margin-bottom:16px">„${title}"</p>
      <div style="background:var(--bg);border-radius:var(--radius);padding:16px;margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px"><span>Preis</span><strong>${price.toFixed(2).replace('.',',')} €</strong></div>
        <div style="font-size:12px;color:var(--text-muted)">Einmaliger Kauf · 2 Wochen Widerrufsfrist · Kein Abo</div>
      </div>
      <div class="alert alert-info">Im Click-Dummy wird kein echter Kauf durchgeführt.</div>
      <div class="modal-actions">
        <button class="btn btn-ghost" onclick="closeModal()">Abbrechen</button>
        <button class="btn btn-primary" onclick="closeModal();showToast('Kauf simuliert ✅ – Demo-Modus')">Jetzt kaufen (Demo)</button>
      </div>
    `);
  }
}

// ─── PRO UPGRADE ──────────────────────────────────────────
function renderUpgrade() {
  const plans = [
    { dur: '1 Monat', price: 2.99, per: '2,99 €/Monat', badge: null },
    { dur: '3 Monate', price: 7.99, per: '≈ 2,66 €/Monat', badge: null },
    { dur: '6 Monate', price: 12.99, per: '≈ 2,17 €/Monat', badge: 'Beliebt' },
    { dur: '12 Monate', price: 19.99, per: '≈ 1,67 €/Monat', badge: 'Bestes Angebot' },
  ];

  const features = [
    { name: 'Kartensätze erstellen', free: 'max. 2', pro: 'Unbegrenzt' },
    { name: 'Karten pro Kartensatz', free: 'max. 200', pro: 'bis 2.000' },
    { name: 'Aktive Kartensätze im Lernplan', free: '2', pro: 'bis 500' },
    { name: 'Bildspeicher pro Monat', free: '50 MB', pro: '1.024 MB' },
    { name: 'Multiple-Choice-Karten erstellen', free: '✗', pro: '✓' },
    { name: 'KI-Kartenerstellung', free: '✗', pro: '✓' },
    { name: 'SM2 & FSRS Algorithmen', free: '✗', pro: '✓' },
    { name: 'Individuelle Lernplan-Konfiguration', free: '✗', pro: '✓' },
    { name: 'Detaillierte Statistiken', free: '✗', pro: '✓' },
    { name: 'LaTeX-Formeln', free: '✗', pro: '✓' },
    { name: 'Stichwörter/Tags', free: '✗', pro: '✓' },
    { name: 'Ein-Klick-ZIP-Export', free: '✗', pro: '✓' },
    { name: 'Werbung', free: 'Ja', pro: 'Keine' },
    { name: 'Support-Priorität', free: 'Standard', pro: 'Premium' },
  ];

  document.getElementById('app').innerHTML = `
    <div class="pro-hero">
      <h1>✨ Examen mit Sandro PRO</h1>
      <p>Lerne unbegrenzt – ohne Werbung, mit modernsten Algorithmen und KI-Unterstützung. Kein Abo-Zwang.</p>
    </div>

    <div class="pricing-grid">
      ${plans.map(p => `
        <div class="pricing-card ${p.badge?'featured':''}">
          ${p.badge ? `<div class="pricing-badge">${p.badge}</div>` : ''}
          <div class="pricing-duration">${p.dur}</div>
          <div class="pricing-price"><small>€ </small>${p.price.toFixed(2).replace('.',',')}</div>
          <div class="pricing-per">${p.per}</div>
          <button class="btn btn-primary w-full" onclick="showToast('Kauf-Flow – Demo-Modus 😊')">Jetzt kaufen</button>
        </div>
      `).join('')}
    </div>

    <div class="alert alert-info" style="max-width:600px;margin:0 auto 32px">
      <strong>Kein automatisches Erneuern</strong> – Examen mit Sandro PRO läuft ab und verlängert sich NICHT automatisch. Nach Ablauf fällt dein Konto auf FREE zurück. Alle deine Kartensätze bleiben erhalten.
    </div>

    <div class="section-heading">
      <h2>FREE vs. PRO im Vergleich</h2>
    </div>
    <div class="feature-compare">
      <table class="compare-table">
        <thead>
          <tr>
            <th>Feature</th>
            <th>FREE</th>
            <th class="pro-col">PRO ✨</th>
          </tr>
        </thead>
        <tbody>
          ${features.map(f => `
            <tr>
              <td>${f.name}</td>
              <td>${f.free === '✗' ? '<span class="cross">✗</span>' : f.free === '✓' ? '<span class="check">✓</span>' : f.free}</td>
              <td>${f.pro === '✓' ? '<span class="check">✓</span>' : f.pro === '✗' ? '<span class="cross">✗</span>' : `<strong>${f.pro}</strong>`}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// ─── PROFILE ──────────────────────────────────────────────
function renderProfile() {
  const u = loadUser();
  const sections = [
    { id: 'account', label: '👤 Konto', icon: '' },
    { id: 'appearance', label: '🎨 Erscheinungsbild', icon: '' },
    { id: 'notifications', label: '🔔 Benachrichtigungen', icon: '' },
    { id: 'stats', label: '📊 Statistiken', icon: '' },
    { id: 'friends', label: '👥 Freunde', icon: '' },
    { id: 'security', label: '🔒 Sicherheit', icon: '' },
  ];

  document.getElementById('app').innerHTML = `
    <div class="page-title">Mein Profil</div>
    <div class="profile-grid">
      <div class="profile-sidebar">
        ${sections.map(s => `<div class="profile-sidebar-item ${state.profileSection===s.id?'active':''}" onclick="switchProfileSection('${s.id}')">${s.label}</div>`).join('')}
        <div class="profile-sidebar-item" onclick="showToast('Demo: Abmelden');" style="color:var(--red)">🚪 Abmelden</div>
      </div>
      <div id="profile-main">
        ${renderProfileSection(state.profileSection, u)}
      </div>
    </div>
  `;
}

function switchProfileSection(section) {
  state.profileSection = section;
  document.querySelectorAll('.profile-sidebar-item').forEach(el => {
    el.classList.toggle('active', el.textContent.trim().startsWith(
      section === 'account' ? '👤' : section === 'appearance' ? '🎨' : section === 'notifications' ? '🔔' : section === 'stats' ? '📊' : section === 'friends' ? '👥' : '🔒'
    ));
  });
  document.getElementById('profile-main').innerHTML = renderProfileSection(section, loadUser());
}

function renderProfileSection(section, u) {
  if (section === 'account') {
    return `
      <div class="profile-main-card">
        <div class="profile-avatar-section">
          <div class="big-avatar">${(u.name||'M')[0].toUpperCase()}</div>
          <div>
            <div style="font-size:20px;font-weight:700">${escHtml(u.name)}</div>
            <div style="color:var(--text-muted);font-size:14px">${escHtml(u.email)}</div>
            <div style="margin-top:6px"><span class="badge ${u.isPro?'badge-pro':'badge-free'}">${u.isPro?'PRO ✨':'FREE'}</span></div>
          </div>
        </div>
        <hr class="divider">
        <div class="form-group"><label class="form-label">Benutzername</label><input class="form-input w-full" value="${escHtml(u.name)}" id="p-name" /></div>
        <div class="form-group"><label class="form-label">E-Mail-Adresse</label><input class="form-input w-full" type="email" value="${escHtml(u.email)}" id="p-email" /></div>
        <div class="form-group"><label class="form-label">Zeitzone</label><select class="form-input w-full"><option>Europe/Berlin</option><option>Europe/Vienna</option><option>Europe/Zurich</option></select></div>
        <div style="display:flex;gap:10px;justify-content:flex-end">
          <button class="btn btn-primary" onclick="saveProfile()">Änderungen speichern</button>
        </div>
        <hr class="divider">
        <div style="font-size:13px;color:var(--text-muted);margin-bottom:12px">Gefahrenzone</div>
        <button class="btn btn-danger btn-sm" onclick="showToast('Account-Löschung – Demo')">Konto löschen</button>
      </div>`;
  }
  if (section === 'appearance') {
    return `
      <div class="profile-main-card">
        <h3 style="margin-bottom:20px">Erscheinungsbild</h3>
        <div class="setup-option-row"><label>Dark Mode</label><input type="checkbox" style="width:18px;height:18px;accent-color:var(--brand)" onchange="showToast('Dark Mode – in dieser Demo nicht aktiv')" /></div>
        <div class="setup-option-row"><label>Standard-Schriftgröße (px)</label><select class="form-input" style="padding:4px 8px"><option>14</option><option selected>16</option><option>18</option><option>20</option></select></div>
        <div class="setup-option-row"><label>Kartenansicht</label><select class="form-input" style="padding:4px 8px"><option>Kompakt</option><option selected>Mittel</option><option>Breit</option></select></div>
        <div class="setup-option-row"><label>Kartensatz-Listenansicht</label><select class="form-input" style="padding:4px 8px"><option selected>Kompakt</option><option>Breit</option></select></div>
        <div style="margin-top:20px"><button class="btn btn-primary btn-sm" onclick="showToast('Einstellungen gespeichert ✅')">Speichern</button></div>
      </div>`;
  }
  if (section === 'notifications') {
    return `
      <div class="profile-main-card">
        <h3 style="margin-bottom:20px">Benachrichtigungen</h3>
        <div class="setup-option-row"><label>Push-Notifications (App)</label><input type="checkbox" checked style="width:18px;height:18px;accent-color:var(--brand)" /></div>
        <div class="setup-option-row"><label>E-Mail-Erinnerungen</label><input type="checkbox" style="width:18px;height:18px;accent-color:var(--brand)" /></div>
        <div class="setup-option-row"><label>Newsletter</label><input type="checkbox" style="width:18px;height:18px;accent-color:var(--brand)" /></div>
        <div class="setup-option-row"><label>Erinnerungszeit</label><select class="form-input" style="padding:4px 8px"><option>08:00</option><option selected>18:00</option><option>20:00</option></select></div>
        <div style="margin-top:20px"><button class="btn btn-primary btn-sm" onclick="showToast('Gespeichert ✅')">Speichern</button></div>
      </div>`;
  }
  if (section === 'stats') {
    const cardsets = loadCardsets();
    const totalCards = cardsets.reduce((sum, cs) => sum + loadCards(cs.id).length, 0);
    const totalKnown = cardsets.reduce((sum, cs) => sum + countKnown(loadCards(cs.id)), 0);
    return `
      <div class="profile-main-card">
        <h3 style="margin-bottom:20px">Meine Statistiken</h3>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px">
          <div style="text-align:center;padding:16px;background:var(--bg);border-radius:var(--radius)"><div style="font-size:28px;font-weight:700;color:var(--brand)">${u.points}</div><div style="font-size:12px;color:var(--text-muted)">Lernpunkte</div></div>
          <div style="text-align:center;padding:16px;background:var(--bg);border-radius:var(--radius)"><div style="font-size:28px;font-weight:700;color:var(--brand)">#${u.rank}</div><div style="font-size:12px;color:var(--text-muted)">Rang</div></div>
          <div style="text-align:center;padding:16px;background:var(--bg);border-radius:var(--radius)"><div style="font-size:28px;font-weight:700;color:var(--brand)">${cardsets.length}</div><div style="font-size:12px;color:var(--text-muted)">Kartensätze</div></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:16px">
          <div style="padding:16px;background:var(--bg);border-radius:var(--radius)"><div style="font-size:22px;font-weight:700">${totalCards}</div><div style="font-size:12px;color:var(--text-muted)">Karten gesamt</div></div>
          <div style="padding:16px;background:var(--bg);border-radius:var(--radius)"><div style="font-size:22px;font-weight:700;color:var(--green)">${totalKnown}</div><div style="font-size:12px;color:var(--text-muted)">Karten gelernt (Box ≥ 3)</div></div>
        </div>
        <div class="alert alert-warning" style="margin-top:20px">Detaillierte Statistiken und Grafiken sind ein <strong>PRO-Feature</strong>. <a href="#/upgrade" style="color:var(--brand)">Jetzt upgraden →</a></div>
      </div>`;
  }
  if (section === 'friends') {
    return `
      <div class="profile-main-card">
        <h3 style="margin-bottom:16px">Freunde einladen & Punkte sammeln</h3>
        <div class="alert alert-info" style="margin-bottom:20px">Lade Freunde ein und erhalte Bonus-Lernpunkte!</div>
        <div class="form-group">
          <label class="form-label">Freund einladen (E-Mail)</label>
          <div style="display:flex;gap:8px">
            <input type="email" class="form-input" placeholder="freund@example.de" style="flex:1" />
            <button class="btn btn-primary" onclick="showToast('Einladung versendet ✉️')">Einladen</button>
          </div>
        </div>
        <hr class="divider">
        <h4 style="margin-bottom:12px;font-size:15px">Deine Freunde</h4>
        ${['Lena K.','Jonas M.','Felix B.'].map(name => `
          <div class="card-item" style="margin-bottom:8px">
            <div class="avatar" style="width:36px;height:36px;font-size:14px">${name[0]}</div>
            <div class="card-item-content"><div class="card-question">${name}</div><div class="card-answer">Heute aktiv</div></div>
            <button class="btn btn-ghost btn-sm" onclick="showToast('Nachricht an ${name} – Demo')">💬</button>
          </div>
        `).join('')}
      </div>`;
  }
  if (section === 'security') {
    return `
      <div class="profile-main-card">
        <h3 style="margin-bottom:20px">Sicherheit</h3>
        <div class="form-group"><label class="form-label">Aktuelles Passwort</label><input type="password" class="form-input w-full" placeholder="••••••••" /></div>
        <div class="form-group"><label class="form-label">Neues Passwort</label><input type="password" class="form-input w-full" placeholder="Mindestens 8 Zeichen" /></div>
        <div class="form-group"><label class="form-label">Passwort bestätigen</label><input type="password" class="form-input w-full" placeholder="••••••••" /></div>
        <button class="btn btn-primary" onclick="showToast('Passwort geändert ✅')">Passwort ändern</button>
        <hr class="divider">
        <div class="form-group"><label class="form-label">Datenschutz</label></div>
        <div class="setup-option-row"><label>Profil öffentlich sichtbar</label><input type="checkbox" checked style="width:18px;height:18px;accent-color:var(--brand)" /></div>
        <div class="setup-option-row"><label>Im Aktivitäts-Feed sichtbar</label><input type="checkbox" checked style="width:18px;height:18px;accent-color:var(--brand)" /></div>
        <button class="btn btn-primary btn-sm" onclick="showToast('Datenschutz-Einstellungen gespeichert ✅')" style="margin-top:12px">Speichern</button>
      </div>`;
  }
  return '';
}

function saveProfile() {
  const name = document.getElementById('p-name').value.trim();
  const email = document.getElementById('p-email').value.trim();
  if (!name || !email) { showToast('Name und E-Mail dürfen nicht leer sein'); return; }
  const u = loadUser();
  u.name = name;
  u.email = email;
  saveUser(u);
  state.user = u;
  showToast('Profil gespeichert ✅');
  renderNav();
}
