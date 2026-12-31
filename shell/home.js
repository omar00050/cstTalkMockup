// The Android phone's home screen with the app's three widgets, and the page that sets a widget up. The real ones are
// native (cst-call-service: ChatWidgets.kt, ChatWidgetConfigActivity.kt); sizes, colours and words here are theirs.
// The chats come from the app in the frame, which keeps running behind the home screen.
window.makeHome = ({ screen, send, focus, toast }) => {
  const LOGO = 'preview/cst-logo/iconR2.png';
  const APPS = {
    "Calendar": ['#f4f6f9', '#d0453c', '<path d="M8 2v3" /><path d="M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M8 13h.01" /><path d="M12 13h.01" /><path d="M16 13h.01" /><path d="M8 17h.01" /><path d="M12 17h.01" /><path d="M16 17h.01" />'],
    "Photos": ['#8b5cd6', '#fff', '<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />'],
    "Maps": ['#1f9a8a', '#fff', '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" />'],
    "Phone": ['#2fa866', '#fff', '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />'],
    "Messages": ['#3b6fe0', '#fff', '<path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />'],
    "Browser": ['#f4f6f9', '#2b62c9', '<circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" />'],
    "Camera": ['#4a5160', '#fff', '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" /><circle cx="12" cy="13" r="3" />'],
  };
  const PHONE = '<svg viewBox="0 0 24 24"><path d="M6.620 10.790c1.440 2.830 3.760 5.140 6.590 6.590l2.200-2.200c.27-.27.67-.36 1.020-.24 1.120.37 2.330.57 3.570.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.390 0-17-7.610-17-17 0-.55.45-1 1-1h3.500c.55 0 1 .45 1 1 0 1.250.2 2.450.57 3.570.11.35.03.74-.25 1.020z"/></svg>';
  const VIDEO = '<svg viewBox="0 0 24 24"><path d="M17 10.500V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.500l4 4v-11z"/></svg>';
  const make = (tag, props = {}, ...children) => { const node = Object.assign(document.createElement(tag), props); node.append(...children.filter(Boolean)); return node; };

  const home = make('div', { className: 'launcher', hidden: true });
  const page = make('div', { className: 'widget-page', hidden: true });
  screen.querySelector('.splash').before(home, page);

  let chats = [];
  let favorites, person, showText, shift;

  // ── small pieces ──
  const newMessages = (n) => (n > 0 ? `${n} new message${n === 1 ? '' : 's'}` : 'No new messages');
  const count = (n) => (n > 99 ? '99+' : String(n));
  const badge = (n, text) => make('em', { textContent: text ?? count(n), hidden: !n });
  const picture = (chat, size) => {
    const box = make('span', { className: 'face' });
    box.style.cssText = `width:${size}px;height:${size}px`;
    if (chat.avatar) box.append(make('img', { src: new URL(chat.avatar, new URL('preview/android/', document.baseURI)).href, alt: '' }));
    else { box.textContent = [...chat.name][0].toUpperCase(); box.style.fontSize = `${size * 0.42}px`; }
    return box;
  };
  /** The phone's clock stands at 10:30, so the chats' times are counted back from there. */
  function timeLabel(at) {
    const now = new Date(); now.setHours(10, 30, 0, 0);
    const then = new Date(Math.min(at + shift, now.getTime() + 60 * 60000));
    const midnight = new Date(now); midnight.setHours(0, 0, 0, 0);
    if (then >= midnight) return then.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    midnight.setDate(midnight.getDate() - 1);
    if (then >= midnight) return 'Yesterday';
    midnight.setDate(midnight.getDate() - 5);
    return then >= midnight ? then.toLocaleDateString('en-US', { weekday: 'short' }) : then.toLocaleDateString('en-US');
  }

  // ── where a press leads ──
  function hide() { home.hidden = page.hidden = true; screen.classList.remove('at-home'); focus(true); }
  function show() { page.hidden = true; home.hidden = false; screen.classList.add('at-home'); draw(); focus(false); }
  const openChat = (chat) => { hide(); send({ type: 'widget-chat', roomId: chat.roomId }); };
  const call = (chat, type) => { hide(); send({ type: 'widget-call', roomId: chat.roomId, call: type }); };

  /** A long press (or a right click) opens the widget's settings, as the phone's own menu does. */
  function widget(kind, className, ...children) {
    const node = make('section', { className: `widget ${className}` }, ...children);
    let timer, held = false;
    const settings = () => { held = true; clearTimeout(timer); setUp(kind); };
    node.addEventListener('pointerdown', () => { held = false; clearTimeout(timer); timer = setTimeout(settings, 550); });
    for (const end of ['pointerup', 'pointerleave', 'pointercancel']) node.addEventListener(end, () => clearTimeout(timer));
    node.addEventListener('click', (e) => { if (held) { e.stopPropagation(); e.preventDefault(); } }, true);
    node.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!held) settings(); });
    return node;
  }
  const invite = (kind, text) => widget(kind, 'w-message', make('button', { onclick: () => setUp(kind) }, make('img', { src: LOGO, alt: '' }), make('span', { textContent: text })));

  // ── the three widgets ──
  const listed = () => chats.filter((c) => c.listed).sort((a, b) => b.at - a.at);
  function recent() {
    const unread = listed().reduce((sum, c) => sum + c.unread, 0);
    const rows = listed().slice(0, 4).map((c) => make('button', { className: 'w-row', onclick: () => openChat(c) },
      picture(c, 44),
      make('span', { className: 'w-text' }, make('b', { textContent: c.name }), make('small', { className: c.unread ? 'new' : '', textContent: (showText && c.text) || newMessages(c.unread) })),
      make('span', { className: 'w-end' }, make('small', { textContent: timeLabel(c.at) }), badge(c.unread))));
    return widget('widget-recent', 'w-recent', make('button', { className: 'w-head', onclick: hide }, make('img', { src: LOGO, alt: '' }), make('b', { textContent: 'ClearTalk' }), badge(unread, `${count(unread)} unread`)), ...rows);
  }
  const byRoom = (room) => chats.find((c) => c.roomId === room);
  function favorite() {
    const chosen = favorites.map(byRoom).filter(Boolean);
    if (!chosen.length) return invite('widget-favorites', 'Choose your favorites');
    return widget('widget-favorites', 'w-favorites', ...chosen.map((c) => make('button', { title: c.name, onclick: () => openChat(c) },
      make('span', { className: 'w-face' }, picture(c, 60), badge(c.unread)), make('small', { textContent: c.isGroup ? c.name : c.name.split(' ')[0] }))));
  }
  function quickCall() {
    const c = byRoom(person);
    if (!c) return invite('widget-call', 'Choose who to call');
    const button = (type, label, icon) => c.canCall && make('button', { className: `w-${type}`, title: `${label} call: ${c.name}`, innerHTML: `${icon}<span>${label}</span>`, onclick: () => call(c, type) });
    return widget('widget-call', 'w-call', make('button', { className: 'w-who', onclick: () => openChat(c) }, picture(c, 52),
      make('span', { className: 'w-text' }, make('b', { textContent: c.name }), c.unread > 0 && make('small', { className: 'new', textContent: newMessages(c.unread) }))), button('voice', 'Voice', PHONE), button('video', 'Video', VIDEO));
  }

  const app = ([name, [back, ink, icon]]) => {
    const b = make('button', { className: 'app', onclick: () => toast('Only ClearTalk opens in the mockup') }, make('i', { innerHTML: `<svg viewBox="0 0 24 24">${icon}</svg>` }), make('span', { textContent: name }));
    b.firstChild.style.cssText = `background:${back};color:${ink}`;
    return b;
  };
  function draw() {
    if (home.hidden || !chats.length) return;
    const icons = Object.entries(APPS).map(app);
    const own = make('button', { className: 'app own', onclick: hide }, make('i', {}, make('img', { src: LOGO, alt: '' })), make('span', { textContent: 'ClearTalk' }));
    home.replaceChildren(recent(), favorite(), quickCall(), make('div', { className: 'apps' }, own, ...icons.slice(0, 3)), make('div', { className: 'apps dock' }, ...icons.slice(3)));
  }

  // ── a widget's settings ──
  function setUp(kind) {
    home.hidden = true; page.hidden = false; screen.classList.remove('at-home'); focus(false);
    const done = make('button', { className: 'done', textContent: 'Done' });
    if (kind === 'widget-recent') {
      const box = make('input', { type: 'checkbox', checked: showText, role: 'switch' });
      done.onclick = () => { showText = box.checked; show(); };
      page.replaceChildren(make('h2', { textContent: 'Recent chats' }), make('label', { className: 'switch' }, 'Show message text', box), make('p', { textContent: 'When this is on, anyone who can see your home screen can read your last messages.' }), make('div', { className: 'list' }), done);
      return;
    }
    const calls = kind === 'widget-call';
    const max = calls ? 1 : 4;
    const choices = chats.filter((c) => !calls || c.canCall);
    let picked = (calls ? [person] : favorites).filter((room) => choices.some((c) => c.roomId === room));
    const ordered = [...choices].sort((a, b) => picked.includes(b.roomId) - picked.includes(a.roomId) || b.at - a.at);
    const search = make('input', { type: 'text', placeholder: 'Search' });
    const list = make('div', { className: 'list' });
    const paint = () => {
      const query = search.value.trim().toLowerCase();
      list.replaceChildren(...ordered.filter((c) => c.name.toLowerCase().includes(query)).map((c) => {
        const on = picked.includes(c.roomId);
        const row = make('button', { className: 'choice', onclick: () => {
          if (on) picked = picked.filter((r) => r !== c.roomId);
          else if (calls) picked = [c.roomId];
          else if (picked.length < max) picked = [...picked, c.roomId];
          const top = list.scrollTop; paint(); list.scrollTop = top;
        } }, picture(c, 44), make('b', { textContent: c.name }), make('i', { className: on ? 'tick on' : 'tick', innerHTML: '<svg viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>' }));
        row.setAttribute('role', 'checkbox'); row.setAttribute('aria-checked', String(on));
        return row;
      }));
      done.disabled = !picked.length;
    };
    search.oninput = paint;
    done.onclick = () => { if (calls) [person] = picked; else favorites = picked; show(); };
    page.replaceChildren(...[make('h2', { textContent: calls ? 'Choose who to call' : 'Choose your favorites' }), !calls && make('p', { textContent: `Pick up to ${max} chats` }), search, list, done].filter(Boolean));
    paint();
  }

  // ── what the frame tells ──
  let wanted = null;
  /** The app starts over with this screen. */
  function start(name) {
    chats = []; favorites = null; person = null; showText = false;
    wanted = name.startsWith('widget') ? name : null;
    home.replaceChildren(); home.hidden = page.hidden = true; screen.classList.remove('at-home');
  }
  function message(data) {
    if (data.type === 'exit') { show(); return true; }
    if (data.type === 'ready' && wanted) { if (wanted === 'widgets') show(); else setUp(wanted); wanted = null; return false; }
    if (data.type !== 'chats') return false;
    chats = data.chats;
    if (!favorites && chats.length > 3) {
      const now = new Date(); shift = now.setHours(10, 30, 0, 0) - Date.now();
      const named = (test) => chats.find((c) => test.test(c.name))?.roomId;
      favorites = [/^Sara/, /^Karim/, /^العيلة/, /^Product/].map(named).filter(Boolean);
      person = named(/^Sara/);
    }
    draw();
    return true;
  }
  /** One of the bar's actions; true when it ends here. */
  function action(name) {
    const out = !home.hidden || !page.hidden;
    if (name === 'home') { show(); return true; }
    if (!out) return false;
    if (name === 'back') { if (!page.hidden) show(); return true; }
    if (!['message', 'accept', 'reminder'].includes(name)) hide();
    return false;
  }
  return { start, show, hide, message, action };
};
