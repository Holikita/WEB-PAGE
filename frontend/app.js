const get = (selector) => document.querySelector(selector);
const dialog = get('#dialog');
const body = get('#dialog-body');
const money = new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium' });
const artwork = [
  [/witcher/i, 'witcher', 'RPG', 'ออกเดินทางผ่านโลกแฟนตาซีในบทบาทนักล่าอสูร'],
  [/cyberpunk/i, 'cyberpunk', 'แอ็กชัน', 'สำรวจนครแห่งอนาคตในเกมแอ็กชันสวมบทบาท'],
  [/elden ring/i, 'elden', 'RPG', 'ผจญภัยในดินแดนแฟนตาซีและต่อสู้กับบอส'],
  [/starfield/i, 'starfield', 'ผจญภัย', 'ออกสำรวจดวงดาวและสร้างเส้นทางของคุณในอวกาศ'],
  [/baldur/i, 'baldurs', 'RPG', 'จัดทีมออกผจญภัยและต่อสู้แบบผลัดตา'],
  [/palworld/i, 'palworld', 'เอาตัวรอด', 'สำรวจโลกเปิด สร้างฐาน และรวบรวมเพื่อนร่วมทาง'],
];
const errors = {
  invalid_credentials: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  duplicate_account: 'ชื่อผู้ใช้หรืออีเมลนี้ถูกใช้แล้ว',
  invalid_registration: 'ตรวจสอบข้อมูลสมัครสมาชิก รหัสผ่านต้องมีอย่างน้อย 8 ตัวและไม่เกิน 72 ไบต์',
  unauthorized: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง',
  forbidden: 'บัญชีนี้ไม่มีสิทธิ์ดำเนินการ',
  not_found: 'ไม่พบข้อมูลที่เลือก',
  out_of_stock: 'เกมนี้หมดสต็อกแล้ว',
  game_has_orders: 'รายการนี้มีคำสั่งซื้ออยู่ สามารถตั้งสต็อกเป็น 0 เพื่อปิดรับคำสั่งซื้อ',
  invalid_game: 'ตรวจสอบชื่อเกม ราคา และจำนวนในสต็อก',
  invalid_order_status: 'กรุณากรอกคีย์เกมที่ถูกต้อง',
  order_closed: 'คำสั่งซื้อนี้ได้รับการจัดการแล้ว',
};
const statuses = { pending: 'รอดำเนินการ', completed: 'ดำเนินการแล้ว', cancelled: 'ยกเลิก' };

let games = [];
let genre = 'ทั้งหมด';
let live = false;
let toastTimer;
let viewId = 0;
let dialogReturnFocus;
let session = restoreSession();

function restoreSession() {
  try {
    return JSON.parse(sessionStorage.getItem('mashiro.session') || 'null');
  } catch {
    return null;
  }
}

function setSession(value) {
  session = value;
  try {
    if (value) sessionStorage.setItem('mashiro.session', JSON.stringify(value));
    else sessionStorage.removeItem('mashiro.session');
  } catch {
    // The current page can still use the session.
  }
  get('#account').textContent = value ? value.username : 'บัญชีของฉัน';
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function button(label, action, style = 'outline') {
  const node = element('button', label, 'button ' + style);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

async function api(route, { method = 'GET', data } = {}) {
  const headers = { Accept: 'application/json' };
  const token = session?.token;
  if (token) headers.Authorization = 'Bearer ' + token;
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch('/api' + route, {
    method, headers, body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('invalid_response');
  const payload = await response.json();
  if (!response.ok) {
    if (response.status === 401 && token && token === session?.token) setSession(null);
    throw new Error(payload.code || 'request_failed');
  }
  return payload;
}

function errorText(error) {
  return errors[error.message] || 'ดำเนินการไม่สำเร็จ กรุณาลองอีกครั้ง';
}

function notify(text) {
  const toast = get('#toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
}

function formatDate(value) {
  if (!value) return '';
  const isoDate = value.includes('T') ? value : value.replace(' ', 'T') + 'Z';
  const parsed = new Date(isoDate);
  return Number.isNaN(parsed.getTime()) ? '' : date.format(parsed);
}

function setGames(items) {
  games = items.map((game) => {
    const art = artwork.find(([pattern]) => pattern.test(game.title));
    return {
      ...game,
      cover: art?.[1],
      genre: art?.[2] || 'อื่น ๆ',
      summary: art?.[3] || game.description || '',
    };
  });
  renderGenres();
  renderGames();
}

function renderGenres() {
  const genres = ['ทั้งหมด', ...new Set(games.map((game) => game.genre))];
  if (!genres.includes(genre)) genre = 'ทั้งหมด';
  get('#genres').replaceChildren(...genres.map((label) => {
    const chip = element('button', label, 'chip');
    chip.type = 'button';
    chip.setAttribute('aria-pressed', String(genre === label));
    chip.addEventListener('click', () => {
      genre = label;
      for (const item of get('#genres').children) {
        item.setAttribute('aria-pressed', String(item === chip));
      }
      renderGames();
    });
    return chip;
  }));
}

function renderGames() {
  const query = get('#search').value.trim().toLocaleLowerCase();
  const matches = games.filter((game) => (genre === 'ทั้งหมด' || game.genre === genre)
    && [game.title, game.description, game.genre, game.summary].some((field) => field?.toLocaleLowerCase().includes(query)));
  const sort = get('#sort').value;
  if (sort === 'low') matches.sort((a, b) => a.price - b.price);
  if (sort === 'high') matches.sort((a, b) => b.price - a.price);
  if (sort === 'title') matches.sort((a, b) => a.title.localeCompare(b.title, 'th'));
  get('#results').textContent = matches.length ? `พบ ${matches.length} เกม` : 'ไม่พบเกมที่ตรงกับการค้นหา';
  get('#games').replaceChildren(...matches.map((game, index) => {
    const card = get('#game-template').content.cloneNode(true);
    const image = card.querySelector('img');
    const symbol = card.querySelector('.game-symbol');
    if (game.cover) {
      if (index < 6) image.loading = 'eager';
      image.src = 'assets/' + game.cover + '.jpg';
      symbol.hidden = true;
      image.addEventListener('error', () => {
        image.hidden = true;
        symbol.hidden = false;
      });
    } else {
      image.hidden = true;
    }
    symbol.textContent = game.emoji || '✦';
    card.querySelector('h3').textContent = game.title;
    card.querySelector('.game-genre').textContent = game.genre;
    card.querySelector('.game-description').textContent = game.summary;
    card.querySelector('.stock').textContent = live
      ? (game.stock > 0 ? `มีสินค้า ${game.stock} คีย์` : 'สินค้าหมด')
      : 'ราคาในแค็ตตาล็อก';
    card.querySelector('.price').textContent = money.format(game.price);
    const detail = card.querySelector('.game-button');
    detail.setAttribute('aria-label', 'ดูรายละเอียด ' + game.title);
    detail.addEventListener('click', () => showGame(game.id));
    return card;
  }));
}

function open(title, ...content) {
  viewId += 1;
  get('#dialog-title').textContent = title;
  body.replaceChildren(...content);
  if (!dialog.open) {
    dialogReturnFocus = document.activeElement;
    dialog.showModal();
  }
  get('#dialog-title').focus();
  return viewId;
}

function showGame(id) {
  const game = games.find((item) => item.id === id);
  if (!game) return;
  const copy = element('p', game.summary, 'dialog-copy');
  const price = element('p', money.format(game.price), 'dialog-price');
  if (!live || game.stock <= 0) {
    open(game.title, copy, price, element('p', live ? 'สินค้าหมด' : 'ดูแค็ตตาล็อกได้ที่นี่ ติดต่อร้านเพื่อสอบถามการสั่งซื้อ'));
    return;
  }
  const order = button(session ? 'ส่งคำขอสั่งซื้อ' : 'เข้าสู่ระบบเพื่อสั่งซื้อ', async () => {
    if (!session) {
      showAuth(false, () => showGame(id));
      return;
    }
    const currentView = viewId;
    order.disabled = true;
    status.textContent = '';
    try {
      const result = await api('/orders', {
        method: 'POST', data: { gameId: game.id, expectedPrice: game.price, requestId },
      });
      if (currentView === viewId) {
        open('ส่งคำขอสั่งซื้อแล้ว',
          element('p', `คำสั่งซื้อ #${result.id} อยู่ระหว่างดำเนินการ ร้านยังไม่ได้เรียกเก็บเงิน`),
          button('ดูประวัติคำสั่งซื้อ', showAccount, 'primary'));
      } else {
        notify(`ส่งคำขอสั่งซื้อ #${result.id} แล้ว`);
      }
      setGames(await api('/games'));
    } catch (error) {
      if (currentView === viewId) {
        status.textContent = error.message === 'price_changed'
          ? 'ราคาเกมเปลี่ยนแล้ว กรุณาปิดรายละเอียดและเปิดใหม่' : errorText(error);
        if (error.message === 'price_changed' || error.message === 'out_of_stock') {
          api('/games').then(setGames).catch(() => {});
        } else {
          order.disabled = false;
        }
      }
    }
  }, 'primary');
  const status = element('p', '', 'form-error');
  status.setAttribute('role', 'status');
  const requestId = crypto.randomUUID?.();
  open(game.title, copy, price, element('p', 'ระบบจะส่งคำขอให้ร้านตรวจสอบ ยังไม่มีการเรียกเก็บเงิน', 'dialog-copy'), order, status);
}

function field(form, label, name, attributes = {}) {
  const wrapper = element('label', label, 'field');
  const input = element('input');
  Object.assign(input, { name, required: true }, attributes);
  wrapper.append(input);
  form.append(wrapper);
}

function actionForm(label, task, isCurrent = () => true) {
  const form = element('form');
  const error = element('p', '', 'form-error');
  error.setAttribute('role', 'alert');
  const submit = element('button', label, 'button primary');
  submit.type = 'submit';
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    error.textContent = '';
    try {
      await task(Object.fromEntries(new FormData(form)), isCurrent);
    } catch (problem) {
      if (isCurrent()) error.textContent = errorText(problem);
    } finally {
      submit.disabled = false;
    }
  });
  return { form, finish: () => form.append(error, submit) };
}

function showAuth(register = false, onLogin = showAccount) {
  let currentView;
  const { form, finish } = actionForm(register ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ', async (data, isCurrent) => {
    if (register) await api('/auth/register', { method: 'POST', data });
    const value = await api('/auth/login', {
      method: 'POST', data: { email: data.email, password: data.password },
    });
    if (!isCurrent()) return;
    setSession(value);
    onLogin();
  }, () => currentView === viewId);
  if (register) field(form, 'ชื่อผู้ใช้', 'username', { autocomplete: 'username', minLength: 2, maxLength: 40 });
  field(form, 'อีเมล', 'email', { type: 'email', autocomplete: 'email', maxLength: 254 });
  field(form, 'รหัสผ่าน', 'password', { type: 'password', autocomplete: register ? 'new-password' : 'current-password', minLength: register ? 8 : 1 });
  finish();
  currentView = open(register ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ', form, button(
    register ? 'มีบัญชีแล้ว' : 'สร้างบัญชีใหม่',
    () => showAuth(!register, onLogin), 'outline dialog-section',
  ));
}

function orderRow(order, admin = false) {
  const row = element('div', undefined, 'data-row');
  const content = element('div');
  content.append(element('strong', `#${order.id} · ${order.title || 'รายการเกมเดิม'}`));
  content.append(element('small', [formatDate(order.createdAt), admin ? order.username : '', statuses[order.status] || order.status].filter(Boolean).join(' · ')));
  if (order.gameKey && order.gameKey !== 'XXXX-XXXX-XXXX-XXXX' && !admin) {
    content.append(element('small', 'คีย์เกม ' + order.gameKey));
  }
  row.append(content, element('strong', money.format(order.totalPrice)));
  if (admin && order.status === 'pending') {
    row.append(button('จัดการคำสั่งซื้อ', () => showOrderEditor(order)));
  }
  return row;
}

function showOrderEditor(order) {
  let currentView;
  const isCurrent = () => currentView === viewId;
  const update = async (data) => {
    await api('/admin/orders/' + order.id, { method: 'PATCH', data });
    if (isCurrent()) showAdmin();
    else api('/games').then(setGames).catch(() => {});
  };
  const complete = actionForm('บันทึกคีย์และปิดคำสั่งซื้อ', (data) => update({ ...data, status: 'completed' }), isCurrent);
  field(complete.form, 'คีย์เกมสำหรับลูกค้า', 'gameKey', { maxLength: 256 });
  complete.finish();
  const cancel = actionForm('ยืนยันยกเลิกและคืนสต็อก', () => update({ status: 'cancelled' }), isCurrent);
  cancel.finish();
  const actions = element('details', undefined, 'dialog-section');
  actions.append(element('summary', 'ยกเลิกคำสั่งซื้อ'), cancel.form);
  currentView = open('คำสั่งซื้อ #' + order.id,
    element('p', 'บันทึกคีย์เมื่อร้านตรวจสอบการชำระเงินแล้ว'), complete.form, actions,
    button('กลับ', showAdmin, 'outline dialog-section'));
}

async function showAccount() {
  if (!live) {
    open('บัญชีของฉัน', element('p', 'ระบบบัญชีและคำสั่งซื้อต้องเชื่อมต่อกับเซิร์ฟเวอร์ของร้าน'));
    return;
  }
  if (!session) {
    showAuth();
    return;
  }
  const currentView = open('บัญชีของฉัน', element('p', 'กำลังโหลดข้อมูล…'));
  try {
    const [profile, orders] = await Promise.all([api('/user/profile'), api('/orders')]);
    if (viewId !== currentView) return;
    const list = element('section', undefined, 'dialog-section');
    list.append(element('h3', 'ประวัติคำสั่งซื้อ'));
    list.append(...(orders.length ? orders.map((order) => orderRow(order)) : [element('p', 'ยังไม่มีคำสั่งซื้อ', 'dialog-copy')]));
    const actions = element('div', undefined, 'dialog-actions');
    if (profile.isAdmin) actions.append(button('จัดการร้าน', showAdmin));
    actions.append(button('ออกจากระบบ', () => {
      setSession(null);
      dialog.close();
      notify('ออกจากระบบแล้ว');
    }));
    body.replaceChildren(element('p', profile.username + ' · ' + profile.email, 'dialog-copy'), list, actions);
  } catch (error) {
    if (viewId !== currentView) return;
    if (!session) showAuth();
    else body.replaceChildren(element('p', errorText(error), 'form-error'), button('ลองอีกครั้ง', showAccount));
  }
}

async function showAdmin() {
  const currentView = open('จัดการร้าน', element('p', 'กำลังโหลดข้อมูล…'));
  try {
    const [stats, orders, users, catalog] = await Promise.all([
      api('/admin/stats'), api('/admin/orders'), api('/admin/users'), api('/games'),
    ]);
    if (viewId !== currentView) return;
    setGames(catalog);
    const gameList = element('section', undefined, 'dialog-section');
    gameList.append(element('h3', 'รายการเกม'));
    for (const game of catalog) {
      const row = element('div', undefined, 'data-row');
      row.append(element('p', game.title + ' · ' + money.format(game.price) + ' · คงเหลือ ' + game.stock));
      row.append(button('แก้ไข', () => showGameEditor(game)));
      gameList.append(row);
    }
    const orderList = element('section', undefined, 'dialog-section');
    orderList.append(element('h3', 'คำสั่งซื้อ'), ...(orders.length
      ? orders.map((order) => orderRow(order, true)) : [element('p', 'ยังไม่มีคำสั่งซื้อ')]));
    const userList = element('section', undefined, 'dialog-section');
    userList.append(element('h3', 'สมาชิก'), ...users.map((user) => {
      return element('p', user.username + ' · ' + user.email, 'data-row');
    }));
    const actions = element('div', undefined, 'dialog-actions');
    actions.append(button('เพิ่มเกม', () => showGameEditor(), 'primary'), button('กลับไปที่บัญชี', showAccount));
    body.replaceChildren(element('p', `เกม ${stats.totalGames} รายการ · สมาชิก ${stats.totalUsers} คน · คำสั่งซื้อ ${stats.totalOrders} รายการ`), actions, gameList, orderList, userList);
  } catch (error) {
    if (viewId === currentView) body.replaceChildren(element('p', errorText(error), 'form-error'), button('กลับไปที่บัญชี', showAccount));
  }
}

function showGameEditor(game) {
  let currentView;
  const { form, finish } = actionForm('บันทึก', async (data, isCurrent) => {
    await api(game ? '/games/' + game.id : '/games', {
      method: game ? 'PUT' : 'POST',
      data: { ...data, price: Number(data.price), stock: Number(data.stock) },
    });
    if (isCurrent()) showAdmin();
    else api('/games').then(setGames).catch(() => {});
  }, () => currentView === viewId);
  field(form, 'ชื่อเกม', 'title', { value: game?.title || '', maxLength: 120 });
  field(form, 'คำอธิบาย', 'description', { value: game?.description || '', required: false, maxLength: 500 });
  field(form, 'ราคา (บาท)', 'price', { type: 'number', value: game?.price ?? '', min: 0, max: 1000000, step: '0.01' });
  field(form, 'จำนวนในสต็อก', 'stock', { type: 'number', value: game?.stock ?? '', min: 0, max: 1000000, step: '1' });
  finish();
  const actions = element('div', undefined, 'dialog-actions');
  actions.append(button('กลับ', showAdmin));
  if (game) actions.append(button('ลบเกม', () => confirmDelete(game)));
  currentView = open(game ? 'แก้ไขเกม' : 'เพิ่มเกม', form, actions);
}

function confirmDelete(game) {
  const { form, finish } = actionForm('ยืนยันการลบ', async (_, isCurrent) => {
    await api('/games/' + game.id, { method: 'DELETE' });
    if (isCurrent()) showAdmin();
    else api('/games').then(setGames).catch(() => {});
  }, () => currentView === viewId);
  finish();
  const currentView = open('ลบ ' + game.title, form, button('ยกเลิก', () => showGameEditor(game), 'outline dialog-section'));
}

get('#close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  if (dialog.open) return;
  viewId += 1;
  if (dialogReturnFocus?.isConnected) dialogReturnFocus.focus();
  else get('#shop-title').focus();
});
get('#shop-title').tabIndex = -1;
get('#account').addEventListener('click', showAccount);
get('#search').addEventListener('input', renderGames);
get('#sort').addEventListener('change', renderGames);
if (session) get('#account').textContent = session.username;

async function loadCatalog() {
  try {
    const items = location.hostname.endsWith('.github.io') ? null : await api('/games');
    if (Array.isArray(items)) {
      live = true;
      setGames(items);
      return;
    }
  } catch {
    // The published static catalog is also available during API downtime.
  }
  const mode = get('#catalog-mode');
  mode.textContent = 'แค็ตตาล็อกสำหรับเลือกชม · สอบถามสต็อกและการสั่งซื้อกับร้าน';
  mode.hidden = false;
  try {
    const response = await fetch('catalog.json');
    if (!response.ok) throw new Error('catalog_failed');
    setGames(await response.json());
  } catch {
    get('#results').textContent = 'โหลดแค็ตตาล็อกไม่สำเร็จ กรุณารีเฟรชหน้าเพื่อโหลดใหม่';
  }
}
loadCatalog();
