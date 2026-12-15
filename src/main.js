import './style.css';

const STORAGE_KEY = 'water-tracker-daily-count';
const timeZone = 'America/New_York';

const countElement = document.querySelector('#bottle-count');
const subtitleElement = document.querySelector('#count-subtitle');
const dateElement = document.querySelector('#current-date');
const bottleRow = document.querySelector('#bottle-row');
const addButton = document.querySelector('#add-bottle');
const removeButton = document.querySelector('#remove-bottle');

function easternDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type) => parts.find((item) => item.type === type).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function todayLabel() {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.date === easternDateKey() && Number.isInteger(saved.count) && saved.count >= 0) {
      return saved;
    }
  } catch {
    // A fresh tracker is safer than relying on malformed browser storage.
  }
  return { date: easternDateKey(), count: 0 };
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function subtitleFor(count) {
  if (count === 0) return 'Let’s get started.';
  if (count === 1) return 'A great first sip.';
  if (count < 4) return 'Nice work — keep it flowing.';
  if (count < 8) return 'You’re building a lovely habit.';
  return 'Hydration hero.';
}

function renderBottles(count) {
  const visible = Math.min(count, 8);
  bottleRow.innerHTML = '';
  for (let index = 0; index < visible; index += 1) {
    const bottle = document.createElement('span');
    bottle.className = 'mini-bottle';
    bottle.style.setProperty('--delay', `${index * 45}ms`);
    bottle.setAttribute('aria-hidden', 'true');
    bottleRow.append(bottle);
  }
  if (count > 8) {
    const overflow = document.createElement('span');
    overflow.className = 'overflow';
    overflow.textContent = `+${count - 8}`;
    bottleRow.append(overflow);
  }
}

function render() {
  countElement.textContent = state.count;
  subtitleElement.textContent = subtitleFor(state.count);
  dateElement.textContent = todayLabel();
  removeButton.disabled = state.count === 0;
  renderBottles(state.count);
}

function ensureToday() {
  const today = easternDateKey();
  if (state.date !== today) {
    state = { date: today, count: 0 };
    saveState();
    render();
  }
}

addButton.addEventListener('click', () => {
  ensureToday();
  state.count += 1;
  saveState();
  render();
  addButton.classList.remove('pressed');
  requestAnimationFrame(() => addButton.classList.add('pressed'));
});

removeButton.addEventListener('click', () => {
  ensureToday();
  if (state.count > 0) {
    state.count -= 1;
    saveState();
    render();
  }
});

render();
// Check each minute so an open tab rolls over soon after midnight Eastern Time.
setInterval(ensureToday, 60_000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) ensureToday();
});
