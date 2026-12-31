// The frame around the mockup: the platform switch, the screen list, the events and the drawn devices.
// The app itself runs in preview/<platform>/index.html, one frame per platform; the two talk through postMessage.
(() => {
  const $ = (selector) => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children); return node; };

  const VIEWS = {
    desktop: { width: 1440, height: 868, screen: [1440, 836], pad: 0 },
    ios: { width: 402, height: 874, screen: [402, 874], pad: 14 },
    android: { width: 412, height: 915, screen: [412, 915], pad: 11 },
  };
  const SCREENS = {
    Chats: { chats: 'Chat list', chat: 'Chat', group: 'Group chat', arabic: 'Arabic chat', family: 'Family group', 'chat-info': 'Group details', video: 'Video in a chat', remind: 'Remind me', request: 'Message request', 'request-sent': 'Waiting for approval' },
    Calls: { calls: 'Recent calls', 'incoming-voice': 'Incoming voice call', 'incoming-video': 'Incoming video call', 'call-preview': 'Before a video call', 'call-voice': 'Voice call', 'call-video': 'Video call', 'call-group': 'Group video call', 'call-share': 'Shared screen in a call' },
    You: { contacts: 'Contacts', you: 'Menu', profile: 'Profile', saved: 'Saved messages', mentions: 'Mentions', reminders: 'Reminders', blocked: 'Blocked' },
    Settings: { settings: 'Settings', 'settings-account': 'Account', 'settings-privacy': 'Privacy', 'settings-notifications': 'Notifications', 'settings-appearance': 'Appearance', 'settings-voicevideo': 'Calls and audio', 'settings-storage': 'Storage (phones)', 'settings-keybinds': 'Keyboard shortcuts (desktop)', 'settings-advanced': 'Advanced', 'settings-help': 'Help (desktop)', 'settings-about': 'About' },
    'Home screen': { widgets: 'Widgets', 'widget-recent': 'Recent chats settings', 'widget-favorites': 'Choose favorites', 'widget-call': 'Choose who to call' },
    Admin: { 'admin-dashboard': 'Dashboard', 'admin-users': 'Users', 'admin-roles': 'Roles', 'admin-settings': 'Settings' },
    'Outside the chat': { login: 'Sign in', signup: 'Sign up', forgot: 'Forgot password', join: 'Join a group', platform: 'Downloads page', terms: 'Terms', privacy: 'Privacy policy', 'not-found': 'Page not found' },
  };
  const ONLY = { 'settings-storage': 'phone', 'settings-keybinds': 'desktop', 'settings-help': 'desktop', 'settings-account': 'desktop', 'call-preview': 'desktop', platform: 'desktop', widgets: 'android', 'widget-recent': 'android', 'widget-favorites': 'android', 'widget-call': 'android' };
  const missing = (screen, view) => { const only = ONLY[screen]; return !!only && (only === 'phone' ? view === 'desktop' : only !== view); };
  const ACTIONS = {
    'Someone writes or calls': { message: 'New message', 'incoming-voice': 'Incoming voice call', 'incoming-video': 'Incoming video call', 'incoming-group': 'Incoming group call', accept: 'They accept my request', reminder: 'A reminder goes off' },
    'During a call': { 'remote-share': 'They share or stop sharing', 'remote-camera': 'Their camera on or off', 'hang-up': 'They hang up' },
    'Phone buttons': { back: 'Back button (Android)', home: 'Home button (Android)' },
  };
  const THEMES = { dark: 'Dark', light: 'Light', 'dark:custom-green': 'Dark green', 'light:custom-green': 'Light green', 'dark:custom-orange': 'Dark orange', 'light:custom-orange': 'Light orange' };
  const BACKS = { '#0b0f17': 'Dark', '#eef1f6': 'Light', '#1f2a44': 'Blue', '#00b140': 'Green screen', '#000000': 'Black' };

  const pick = (value, list, other) => (value && Object.hasOwn(list, value) ? value : other);
  const state = {
    view: pick(params.get('view'), VIEWS, 'desktop'), screen: params.get('screen') || 'chats', theme: pick(params.get('theme'), THEMES, 'dark'),
    replies: params.get('replies') !== '0', keyboard: params.get('keyboard') !== '0', frame: params.get('frame') !== '0', back: params.get('background') || '#0b0f17',
  };
  const devices = {};

  // ── the devices ──
  const WIFI = '<svg viewBox="0 0 17 12"><path d="M8.5 2.3c2.4 0 4.600.9 6.200 2.500l1.200-1.200A10.500 10.500 0 0 0 8.500.6C5.600.6 3 1.700 1.100 3.600l1.200 1.200a8.900 8.900 0 0 1 6.200-2.500Zm0 3.900c1.300 0 2.500.5 3.400 1.400l1.200-1.200a6.700 6.700 0 0 0-9.200 0l1.200 1.200c.9-.9 2.100-1.400 3.400-1.400Zm0 3.500L6.700 9.900a2.600 2.600 0 0 1 3.600 0L8.500 11.700Z"/></svg>';
  const BARS = '<svg viewBox="0 0 19 12"><rect y="8" width="3.200" height="4" rx=".8"/><rect x="5" y="5.500" width="3.200" height="6.500" rx=".8"/><rect x="10" y="2.800" width="3.200" height="9.200" rx=".8"/><rect x="15" width="3.200" height="12" rx=".8"/></svg>';
  const BATTERY = '<svg viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.800" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="20" height="9" rx="2.500"/><path d="M25 4.500v4a2.200 2.200 0 0 0 0-4Z" opacity=".5"/></svg>';
  const ABATTERY = '<svg viewBox="0 0 9 14"><path d="M3 0h3v1.400h1.700c.7 0 1.300.6 1.300 1.300v10c0 .7-.6 1.300-1.300 1.300H1.300C.6 14 0 13.400 0 12.700v-10c0-.7.6-1.300 1.300-1.300H3V0Z"/></svg>';
  const ASIGNAL = '<svg viewBox="0 0 14 14"><path d="M14 0v14H0L14 0Z"/></svg>';
  const time = (view) => (view === 'ios' ? '9:41' : view === 'android' ? '10:30' : '');

  function device(view) {
    if (devices[view]) return devices[view];
    const spec = VIEWS[view];
    const phone = view !== 'desktop';
    const root = make('div', { className: `device ${view}${phone ? ' phone' : ''}` });
    const frame = make('iframe', { title: `ClearTalk on ${view}`, allow: 'autoplay *; fullscreen *; clipboard-write *; picture-in-picture *' });
    const splash = make('div', { className: 'splash', innerHTML: '<img src="preview/cst-logo/iconR2.png" alt="">' });
    const notes = make('div', { className: 'notes' });
    const screen = make('div', { className: 'screen' }, frame, splash, notes);
    screen.style.width = `${spec.screen[0]}px`; screen.style.height = `${spec.screen[1]}px`;
    let title;
    if (phone) {
      const icons = view === 'ios' ? BARS + WIFI + BATTERY : WIFI + ASIGNAL + ABATTERY;
      screen.append(make('div', { className: 'status', innerHTML: `<span>${time(view)}</span><span>${icons}</span>` }), make('div', { className: view === 'ios' ? 'island' : 'punch' }), make('div', { className: 'home' }));
      for (const n of view === 'ios' ? [1, 2, 3, 4] : [1, 2]) root.append(make('div', { className: `key k${n}` }));
    } else {
      title = make('span', { textContent: 'ClearTalk' });
      const bar = make('div', { className: 'titlebar' }, make('img', { src: 'preview/cst-logo/iconR2.png', alt: '' }), title);
      bar.insertAdjacentHTML('beforeend', '<i><svg viewBox="0 0 10 10"><path d="M0 5.500h10"/></svg></i><i><svg viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9" rx="1"/></svg></i><i><svg viewBox="0 0 10 10"><path d="m0 0 10 10M10 0 0 10"/></svg></i>');
      root.append(bar);
    }
    root.append(screen);
    $('#stage').append(root);
    const it = devices[view] = { root, frame, notes, view, loaded: null };
    if (view === 'android') {
      it.home = window.makeHome({ screen, send: (message) => send(view, message), focus: (on) => (on ? it.frame.focus() : (it.frame.blur(), window.focus())), toast });
      screen.querySelector('.home').onclick = () => it.home.show();
    }
    return devices[view];
  }

  function send(view, message) { devices[view]?.frame.contentWindow?.postMessage({ to: 'cleartalk-mockup', ...message }, '*'); }
  const everywhere = (message) => Object.keys(devices).forEach((view) => send(view, message));

  function load(view, again) {
    const it = device(view);
    if (!again && it.loaded === state.screen) return;
    it.loaded = state.screen;
    it.root.classList.remove('ready');
    it.notes.replaceChildren();
    it.home?.start(state.screen);
    const query = new URLSearchParams({ screen: state.screen, theme: state.theme });
    if (!state.replies) query.set('replies', '0');
    if (!state.keyboard) query.set('keyboard', '0');
    // a new frame each time: no history entry, and nothing left of the last run
    const next = it.frame.cloneNode();
    next.src = `preview/${view}/index.html?${query}`;
    it.frame.replaceWith(next);
    it.frame = next;
    clearTimeout(it.timer);
    it.timer = setTimeout(() => it.root.classList.add('ready'), 12000);
  }

  function show(view) {
    if (view !== state.view) send(state.view, { type: 'event', name: 'hang-up' });
    state.view = view;
    if (missing(state.screen, view)) state.screen = state.screen.startsWith('widget') ? 'chats' : state.screen.startsWith('settings') ? 'settings' : state.screen === 'platform' ? 'chats' : 'call-video';
    load(view);
    paint();
  }
  function go(screen) { state.screen = screen; load(state.view, true); paint(); }

  // ── drawing ──
  function fit() {
    const stage = $('#stage').getBoundingClientRect();
    for (const it of Object.values(devices)) {
      const spec = VIEWS[it.view];
      const bare = !state.frame;
      it.root.classList.toggle('bare', bare);
      const width = bare ? spec.screen[0] : spec.width + 2 * spec.pad;
      const height = bare ? spec.screen[1] : spec.height + 2 * spec.pad;
      const gap = bare ? 0 : it.view === 'desktop' ? 24 : 28;
      const scale = Math.min((stage.width - gap * 2) / width, (stage.height - gap * 2) / height, it.view === 'desktop' ? 1.5 : 2);
      it.root.style.transform = `scale(${scale}) translate(-50%, -50%)`;
    }
  }
  function paint() {
    document.documentElement.dataset.view = state.view;
    document.documentElement.style.setProperty('--back', state.back);
    document.querySelectorAll('.views button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === state.view)));
    for (const it of Object.values(devices)) {
      it.root.classList.toggle('on', it.view === state.view);
      it.root.classList.toggle('light', state.theme.startsWith('light'));
      it.root.classList.toggle('glyphs-dark', (it.background ?? (state.theme.startsWith('light') ? 'light' : 'dark')) === 'light');
    }
    document.querySelectorAll('#screens button').forEach((b) => {
      b.setAttribute('aria-current', String(b.dataset.screen === state.screen));
      b.hidden = missing(b.dataset.screen, state.view);
    });
    document.querySelectorAll('#screens > div').forEach((box) => { box.hidden = [...box.querySelectorAll('button')].every((b) => b.hidden); });
    document.querySelectorAll('[data-for="phone"]').forEach((n) => { n.hidden = state.view === 'desktop'; });
    document.querySelectorAll('[data-for="android"]').forEach((n) => { n.hidden = state.view !== 'android'; });
    fit();
  }

  let toastTimer;
  function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600); }

  function note(it, { title, body, icon, tag }) {
    const node = make('button', { className: `note${it.view === 'desktop' ? '' : ' phone-note'}` });
    const picture = make('img', { alt: '', src: icon ? new URL(icon, it.frame.src).href : 'preview/cst-logo/iconR2.png' });
    picture.onerror = () => { picture.onerror = null; picture.src = 'preview/cst-logo/iconR2.png'; };
    const heading = make('b', { textContent: title });
    if (it.view !== 'desktop') heading.append(make('small', { textContent: '  now' }));
    const text = make('p', { textContent: body || '' }); text.dir = 'auto';
    node.append(picture, make('div', {}, heading, text));
    const close = () => { node.classList.add('out'); setTimeout(() => node.remove(), 260); };
    node.onclick = () => { it.home?.hide(); send(it.view, { type: 'notification-click', tag }); close(); };
    it.notes.append(node);
    while (it.notes.children.length > 2) it.notes.firstChild.remove();
    setTimeout(close, 5200);
  }

  window.addEventListener('message', ({ data, source }) => {
    if (!data || data.from !== 'cleartalk-mockup') return;
    const it = Object.values(devices).find((d) => d.frame.contentWindow === source);
    if (!it) return;
    if (it.home?.message(data)) return;
    if (data.type === 'ready') { it.root.classList.add('ready'); clearTimeout(it.timer); }
    else if (data.type === 'statusbar') { it.background = data.background; paint(); }
    else if (data.type === 'notification' && it.view === state.view) note(it, data);
    else if (data.type === 'link') toast('Links to other sites do not open in the mockup');
    else if (data.type === 'theme' && Object.hasOwn(THEMES, data.theme)) { state.theme = data.theme; const s = $('#theme'); if (s) s.value = data.theme; paint(); }
    else if (data.type === 'key') key(data);
  });

  // at the home screen a message only moves the widgets and shows its notification; a call takes the screen
  function act(name) {
    const home = devices[state.view]?.home;
    if (home?.action(name)) return;
    send(state.view, { type: 'event', name });
  }

  // ── the bar ──
  const close = () => document.querySelectorAll('details[open]').forEach((d) => { d.open = false; });
  for (const [group, items] of Object.entries(SCREENS)) {
    const box = make('div', {}, make('h3', { textContent: group }));
    for (const [name, label] of Object.entries(items)) { const b = make('button', { textContent: label, onclick: () => { close(); go(name); } }); b.dataset.screen = name; box.append(b); }
    $('#screens').append(box);
  }
  for (const [group, items] of Object.entries(ACTIONS)) {
    const box = make('div', {}, make('h3', { textContent: group }));
    if (items.back) box.dataset.for = 'android';
    for (const [name, label] of Object.entries(items)) box.append(make('button', { textContent: label, onclick: () => { close(); act(name); } }));
    $('#actions').append(box);
  }
  const row = (label, control, only) => { const l = make('label', {}, label, control); if (only) l.dataset.for = only; $('#look').append(l); };
  const choice = (id, list, value, change) => { const s = make('select', { id, onchange: () => change(s.value) }); for (const [v, label] of Object.entries(list)) s.append(make('option', { value: v, textContent: label })); s.value = value; return s; };
  const check = (value, change) => { const c = make('input', { type: 'checkbox', checked: value, onchange: () => change(c.checked) }); return c; };
  row('Theme', choice('theme', THEMES, state.theme, (theme) => { state.theme = theme; Object.values(devices).forEach((d) => { d.background = undefined; }); everywhere({ type: 'theme', theme }); paint(); }));
  row('Background', choice('back', BACKS, state.back, (back) => { state.back = back; paint(); }));
  row('Device frame', check(state.frame, (on) => { state.frame = on; paint(); }));
  row('People answer by themselves', check(state.replies, (on) => { state.replies = on; everywhere({ type: 'autoReply', on }); }));
  row('Keyboard on screen', check(state.keyboard, (on) => { state.keyboard = on; everywhere({ type: 'keyboard', on }); }), 'phone');

  function bar(on) { document.body.classList.toggle('no-bar', !on); close(); fit(); if (!on) window.focus(); }
  const barShown = () => !document.body.classList.contains('no-bar');
  document.querySelectorAll('.views button').forEach((b) => { b.onclick = () => { close(); show(b.dataset.view); }; });
  $('#hide').onclick = () => { bar(false); toast('Alt + H, or a double click beside the device, brings the bar back'); };
  $('#reload').onclick = () => { load(state.view, true); };
  // Alt+H shows and hides the bar, Alt+1 2 3 switch the platform; the app passes them on while it has the focus
  function key({ code }) { if (code === 'KeyH') bar(!barShown()); else show(Object.keys(VIEWS)[code.slice(-1) - 1]); }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    else if (e.altKey && !e.ctrlKey && !e.metaKey && /^(KeyH|Digit[123])$/.test(e.code)) { e.preventDefault(); key(e); }
  });
  $('#stage').addEventListener('dblclick', (e) => { if (e.target.id === 'stage') bar(!barShown()); });
  addEventListener('pointerdown', (e) => { if (!e.target.closest?.('details')) close(); });
  addEventListener('blur', close);
  document.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) document.querySelectorAll('details[open]').forEach((o) => { if (o !== d) o.open = false; }); }));
  addEventListener('resize', fit);

  if (params.get('bar') === '0') document.body.classList.add('no-bar');
  show(state.view);
  window.__shell = { show, go, bar, state };
})();
