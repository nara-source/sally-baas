/* Sally BaaS — local data engine (localStorage) + dashboard UI.
   All features run in the browser: tables, auth, storage, SQL, realtime,
   functions, RPC, policies, migrations, backups, team, billing. */
const LS = 'sally_baas_v1';
const RAIL_KEY = 'sally_baas_rail';
function simpleHash(s) { let h = 0; for (let i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; } return 'simple-' + (h >>> 0).toString(16); }
async function sha256Hex(s) {
  try {
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return 'sha256-' + Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) { /* fall back to the simple hash */ }
  return simpleHash(s);
}
async function hashPassword(p) { return sha256Hex(p); }
async function checkPassword(u, pass) {
  if (!u || !u.passHash) return false;
  if (u.hashAlgo === 'sha256') return (await sha256Hex(pass)) === u.passHash;
  return simpleHash(pass) === u.passHash;
}
function seededRand(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const SEED_FIRST = ['Rida', 'Sally', 'Budi', 'Dewi', 'Andi', 'Maya', 'Rian', 'Kirana', 'Fikri', 'Sinta', 'Agus', 'Putri', 'Rizky', 'Nadia', 'Hendra', 'Lestari', 'Bambang', 'Ratna', 'Yoga', 'Intan'];
const SEED_LAST = ['Pratama', 'Santoso', 'Wijaya', 'Kusuma', 'Saputra', 'Nugroho', 'Rahmawati', 'Hidayat', 'Gunawan', 'Puspita', 'Anggraini', 'Setiawan', 'Maharani', 'Firmansyah', 'Utama'];
const SEED_TITLES = ['Shipping update', 'How to use', 'Release notes', 'A quick guide to', 'Behind the scenes:', 'Getting started with', 'What changed in', 'Notes on'];
const SEED_TOPICS = ['realtime', 'edge functions', 'storage', 'auth', 'SQL', 'policies', 'migrations', 'the dashboard'];
const SEED_PRODUCTS = ['Kopi Gayo', 'Leather Bag', 'Ceramic Mug', 'Notebook', 'Headphones', 'Tote Bag', 'Desk Lamp', 'Water Bottle', 'Keyboard', 'Backpack'];
const SEED_STATUSES = ['paid', 'processing', 'shipped'];
function capRole(i) { return i % 17 === 0 ? 'admin' : (i % 5 === 0 ? 'editor' : 'user'); }
function seed() {
  const profileRows = [
    { id: 1, name: 'Rida', email: 'rida@sallybaas.app', role: 'admin' },
    { id: 2, name: 'Sally', email: 'sally@sallybaas.app', role: 'editor' },
    { id: 3, name: 'Budi', email: 'budi@sallybaas.app', role: 'user' },
    { id: 4, name: 'Dewi', email: 'dewi@sallybaas.app', role: 'admin' },
    { id: 5, name: 'Andi', email: 'andi@sallybaas.app', role: 'user' },
    { id: 6, name: 'Maya', email: 'maya@sallybaas.app', role: 'editor' },
    { id: 7, name: 'Rian', email: 'rian@sallybaas.app', role: 'user' },
    { id: 8, name: 'Kirana', email: 'kirana@sallybaas.app', role: 'user' } ];
  const rnd = seededRand(20261208);
  for (let i = 9; i <= 2400; i++) {
    const f = SEED_FIRST[i % SEED_FIRST.length], l = SEED_LAST[Math.floor(rnd() * SEED_LAST.length)];
    profileRows.push({ id: i, name: f + ' ' + l, email: (f + '.' + l).toLowerCase() + i + '@sallybaas.app', role: capRole(i) });
  }
  const postRows = [
    { id: 1, title: 'Hello Sally BaaS', author: 'Rida', likes: 42 },
    { id: 2, title: 'Realtime is fun', author: 'Sally', likes: 18 },
    { id: 3, title: 'Shipping the new dashboard', author: 'Dewi', likes: 67 },
    { id: 4, title: 'How Edge Functions work', author: 'Maya', likes: 31 },
    { id: 5, title: 'SQL tips for beginners', author: 'Andi', likes: 24 },
    { id: 6, title: 'Storage buckets explained', author: 'Rida', likes: 55 } ];
  for (let i = 7; i <= 1800; i++) {
    postRows.push({ id: i, title: SEED_TITLES[i % SEED_TITLES.length] + ' ' + SEED_TOPICS[i % SEED_TOPICS.length] + ' #' + i, author: SEED_FIRST[i % SEED_FIRST.length], likes: Math.floor(rnd() * 200) });
  }
  const productRows = [
    { id: 1, name: 'Kopi Gayo 250g', price: 85000, stock: 120 },
    { id: 2, name: 'Leather Bag', price: 450000, stock: 15 },
    { id: 3, name: 'Ceramic Mug', price: 95000, stock: 240 },
    { id: 4, name: 'Notebook', price: 45000, stock: 320 },
    { id: 5, name: 'Headphone', price: 890000, stock: 40 },
    { id: 6, name: 'Tote Bag', price: 120000, stock: 85 } ];
  for (let i = 7; i <= 600; i++) {
    productRows.push({ id: i, name: SEED_PRODUCTS[i % SEED_PRODUCTS.length] + ' ' + (100 + (i % 40)), price: 25000 + Math.floor(rnd() * 900000), stock: Math.floor(rnd() * 400) });
  }
  const orderRows = [
    { id: 1, customer: 'Dewi', total: 250000, status: 'paid' },
    { id: 2, customer: 'Budi', total: 85000, status: 'processing' },
    { id: 3, customer: 'Sally', total: 450000, status: 'paid' },
    { id: 4, customer: 'Andi', total: 175000, status: 'paid' },
    { id: 5, customer: 'Maya', total: 920000, status: 'shipped' },
    { id: 6, customer: 'Rian', total: 64000, status: 'processing' } ];
  for (let i = 7; i <= 4800; i++) {
    orderRows.push({ id: i, customer: SEED_FIRST[i % SEED_FIRST.length], total: 15000 + Math.floor(rnd() * 1200000), status: SEED_STATUSES[i % 3] });
  }
  const eventRows = [];
  for (let i = 1; i <= 1200; i++) {
    eventRows.push({ id: i, type: ['login', 'order', 'upload', 'deploy', 'invite'][i % 5], detail: 'Event #' + i + ' — ' + SEED_TOPICS[i % SEED_TOPICS.length], created: '2026-12-0' + (1 + (i % 7)) });
  }
  const fileList = [
    { name: 'avatar-rida.png', bucket: 'avatars', size: '48 KB', sizeBytes: 49152, type: 'image/png', data: null, created: '2026-12-05' },
    { name: 'avatar-sally.png', bucket: 'avatars', size: '52 KB', sizeBytes: 53248, type: 'image/png', data: null, created: '2026-12-06' },
    { name: 'welcome-guide.pdf', bucket: 'uploads', size: '210 KB', sizeBytes: 215040, type: 'application/pdf', data: null, created: '2026-12-04' },
    { name: 'price-list.csv', bucket: 'uploads', size: '12 KB', sizeBytes: 12288, type: 'text/csv', data: null, created: '2026-12-07' },
    { name: 'banner-hero.jpg', bucket: 'media', size: '320 KB', sizeBytes: 327680, type: 'image/jpeg', data: null, created: '2026-12-03' },
    { name: 'release-notes.txt', bucket: 'media', size: '4 KB', sizeBytes: 4096, type: 'text/plain', data: null, created: '2026-12-08' } ];
  const frnd = seededRand(77);
  for (let i = 1; i <= 14; i++) {
    const mb = 70 + Math.floor(frnd() * 80);
    fileList.push({ name: 'launch-video-' + String(i).padStart(2, '0') + '.mp4', bucket: 'uploads', size: mb + ' MB', sizeBytes: mb * 1048576, type: 'video/mp4', data: null, created: '2026-12-0' + (1 + (i % 7)) });
  }
  for (let i = 1; i <= 12; i++) {
    const mb = 8 + Math.floor(frnd() * 18);
    fileList.push({ name: 'campaign-' + String(i).padStart(2, '0') + '.jpg', bucket: 'media', size: mb + ' MB', sizeBytes: mb * 1048576, type: 'image/jpeg', data: null, created: '2026-12-0' + (1 + (i % 7)) });
  }
  return {
    project: { name: 'my-awesome-app', url: 'https://my-awesome-app.sallybaas.app', region: 'Singapore (ap-southeast-1)', plan: 'PRO', anon: 'sally-anon-eyJhbGciOiJIUzI1NiJ9.my-awesome-app.anon', service: 'sally-service-eyJhbGciOiJIUzI1NiJ9.my-awesome-app.service' },
    tables: {
      profiles: { columns: [{ name: 'id', type: 'integer' }, { name: 'name', type: 'text' }, { name: 'email', type: 'text' }, { name: 'role', type: 'text' }], rows: profileRows },
      posts: { columns: [{ name: 'id', type: 'integer' }, { name: 'title', type: 'text' }, { name: 'author', type: 'text' }, { name: 'likes', type: 'integer' }], rows: postRows },
      products: { columns: [{ name: 'id', type: 'integer' }, { name: 'name', type: 'text' }, { name: 'price', type: 'integer' }, { name: 'stock', type: 'integer' }], rows: productRows },
      orders: { columns: [{ name: 'id', type: 'integer' }, { name: 'customer', type: 'text' }, { name: 'total', type: 'integer' }, { name: 'status', type: 'text' }], rows: orderRows },
      events: { columns: [{ name: 'id', type: 'integer' }, { name: 'type', type: 'text' }, { name: 'detail', type: 'text' }, { name: 'created', type: 'date' }], rows: eventRows }
    },
    users: [
      { id: 1, name: 'Fikri', email: 'fikri@sallybaas.app', provider: 'google', confirmed: true, created: '2026-12-01', role: 'owner', passHash: simpleHash('sally123'), hashAlgo: 'simple' },
      { id: 2, name: 'Rida', email: 'rida@sallybaas.app', provider: 'email', confirmed: true, created: '2026-12-01', role: 'admin', passHash: simpleHash('sally123'), hashAlgo: 'simple' },
      { id: 3, name: 'Sally', email: 'sally@sallybaas.app', provider: 'email', confirmed: true, created: '2026-12-03', role: 'editor', passHash: simpleHash('sally123'), hashAlgo: 'simple' },
      { id: 4, name: 'Budi', email: 'budi@sallybaas.app', provider: 'email', confirmed: false, created: '2026-12-06', role: 'viewer', passHash: simpleHash('sally123'), hashAlgo: 'simple' },
      { id: 5, name: 'Dewi', email: 'dewi@sallybaas.app', provider: 'email', confirmed: true, created: '2026-12-02', role: 'admin', passHash: simpleHash('sally123'), hashAlgo: 'simple' },
      { id: 6, name: 'Andi', email: 'andi@sallybaas.app', provider: 'google', confirmed: true, created: '2026-12-04', role: 'viewer', passHash: simpleHash('sally123'), hashAlgo: 'simple' },
      { id: 7, name: 'Maya', email: 'maya@sallybaas.app', provider: 'email', confirmed: true, created: '2026-12-05', role: 'editor', passHash: simpleHash('sally123'), hashAlgo: 'simple' },
      { id: 8, name: 'Kirana', email: 'kirana@sallybaas.app', provider: 'email', confirmed: false, created: '2026-12-07', role: 'viewer', passHash: simpleHash('sally123'), hashAlgo: 'simple' } ],
    session: { email: 'fikri@sallybaas.app', name: 'Fikri', role: 'owner' },
    buckets: [ { name: 'avatars', public: true }, { name: 'uploads', public: false }, { name: 'media', public: true } ],
    files: fileList,
    channels: [ { name: 'room-1', subs: 3 }, { name: 'posts-changes', subs: 12 }, { name: 'orders-live', subs: 8 }, { name: 'presence', subs: 5 }, { name: 'notifications', subs: 21 } ],
    presence: [ { name: 'Rida', status: 'online' }, { name: 'Sally', status: 'online' }, { name: 'Dewi', status: 'online' }, { name: 'Maya', status: 'online' }, { name: 'Andi', status: 'online' } ],
    broadcasts: [],
    functions: [
      { id: 1, name: 'hello-world', slug: 'hello-world', code: "return { hello: args.name || 'world' };", runs: 12, lastRun: '2026-12-07 10:00' },
      { id: 2, name: 'send-welcome-email', slug: 'send-welcome-email', code: "return { sent: true, to: args.email };", runs: 5, lastRun: '2026-12-06 09:30' },
      { id: 3, name: 'calc-discount', slug: 'calc-discount', code: "return { total: (args.price || 0) * 0.9 };", runs: 8, lastRun: '2026-12-07 08:15' },
      { id: 4, name: 'count-orders', slug: 'count-orders', code: "return { total_orders: tables.orders.length, total_value: tables.orders.reduce((a, o) => a + (o.total || 0), 0) };", runs: 3, lastRun: '2026-12-07 11:20' },
      { id: 5, name: 'check-api-key', slug: 'check-api-key', code: "return { has_secret: !!secrets.API_KEY, prefix: (secrets.API_KEY || '').slice(0, 6), length: (secrets.API_KEY || '').length };", runs: 2, lastRun: '2026-12-08 00:10' },
      { id: 6, name: 'top-products', slug: 'top-products', code: "return tables.products.slice().sort((a, b) => b.stock - a.stock).slice(0, 3).map(p => ({ name: p.name, stock: p.stock }));", runs: 6, lastRun: '2026-12-08 00:05' } ],
    secrets: [
      { id: 1, name: 'API_KEY', value: 'sally-key-9f2c41', created: '2026-12-08' },
      { id: 2, name: 'WEBHOOK_TOKEN', value: 'wh-token-77ab', created: '2026-12-08' },
      { id: 3, name: 'SMTP_PASSWORD', value: 'smtp-pass-3d91', created: '2026-12-08' },
      { id: 4, name: 'STRIPE_KEY', value: 'sk-live-8c04', created: '2026-12-08' } ],
    fnLogs: [],
    rpcDefs: [
      { name: 'get_user_count', desc: 'Count registered users', args: '{}', code: "select count(*) from users;" },
      { name: 'get_total_stock_value', desc: 'Total stock value (price x stock) across products', args: '{}', code: "select sum(price * stock) as total_value from products;" },
      { name: 'search_profiles', desc: 'Search profiles by name or email', args: '{"query":"Rida"}', code: "select * from profiles where name like '%Rida%' or email like '%Rida%';" },
      { name: 'get_table_stats', desc: 'Stats for one table: row and column counts', args: '{"table":"profiles"}', code: "select count(*) as rows from profiles;" },
      { name: 'get_paid_orders_total', desc: 'Total value of paid orders', args: '{}', code: "select sum(total) as paid_total from orders where status = 'paid';" },
      { name: 'get_top_posts', desc: 'Posts ordered by likes, most liked first', args: '{"limit":3}', code: "select * from posts order by likes desc limit 3;" } ],
    policies: [
      { id: 1, name: 'profiles read for everyone', table: 'profiles', action: 'SELECT', role: 'anon', enabled: true },
      { id: 2, name: 'only admin updates profiles', table: 'profiles', action: 'UPDATE', role: 'admin', enabled: true },
      { id: 3, name: 'signed-in users add posts', table: 'posts', action: 'INSERT', role: 'authenticated', enabled: false },
      { id: 4, name: 'orders read by signed-in users', table: 'orders', action: 'SELECT', role: 'authenticated', enabled: true },
      { id: 5, name: 'only admin deletes products', table: 'products', action: 'DELETE', role: 'admin', enabled: true } ],
    migrations: [
      { id: 1, name: 'create profiles table', sql: 'CREATE TABLE profiles (id integer, name text, email text, role text);', applied: true, created: '2026-12-01' },
      { id: 2, name: 'add likes column to posts', sql: 'ALTER TABLE posts ADD COLUMN likes integer;', applied: true, created: '2026-12-03' },
      { id: 3, name: 'add avatar column to profiles', sql: 'ALTER TABLE profiles ADD COLUMN avatar text;', applied: false, created: '2026-12-07' },
      { id: 4, name: 'create orders table', sql: 'CREATE TABLE orders (id integer, customer text, total integer, status text);', applied: true, created: '2026-12-08' },
      { id: 5, name: 'add status column to orders', sql: 'ALTER TABLE orders ADD COLUMN status text;', applied: false, created: '2026-12-08' } ],
    backups: [],
    team: [
      { id: 1, name: 'Fikri', email: 'fikri@sallybaas.app', role: 'owner', status: 'active' },
      { id: 2, name: 'Rida', email: 'rida@sallybaas.app', role: 'admin', status: 'active' },
      { id: 3, name: 'Sally', email: 'sally@sallybaas.app', role: 'editor', status: 'active' },
      { id: 4, name: 'Budi', email: 'budi@sallybaas.app', role: 'viewer', status: 'invited' },
      { id: 5, name: 'Dewi', email: 'dewi@sallybaas.app', role: 'admin', status: 'active' },
      { id: 6, name: 'Maya', email: 'maya@sallybaas.app', role: 'editor', status: 'active' } ],
    logs: [
      { t: '09:41:12', type: 'GET', msg: 'GET /rest/v1/profiles — 200 OK' },
      { t: '09:41:09', type: 'POST', msg: 'POST /rest/v1/orders — 201 Created' },
      { t: '09:41:20', type: 'AUTH', msg: 'Login succeeded via Google: fikri@sallybaas.app' },
      { t: '09:40:58', type: 'AUTH', msg: 'Login succeeded: rida@sallybaas.app' },
      { t: '09:40:41', type: 'GET', msg: 'GET /rest/v1/products?stock=gt.0 — 200 OK' },
      { t: '09:40:22', type: 'SQL', msg: 'SQL executed: select * from orders where status = ...' },
      { t: '09:39:57', type: 'POST', msg: 'POST /auth/v1/token — 200 OK' },
      { t: '09:39:30', type: 'GET', msg: 'GET /storage/v1/object/avatars — 200 OK' },
      { t: '09:39:11', type: 'POST', msg: 'Function executed: hello-world' },
      { t: '09:38:48', type: 'GET', msg: 'GET /rest/v1/posts?order=likes.desc — 200 OK' },
      { t: '09:38:20', type: 'ERROR', msg: 'SQL failed: Table "invoices" does not exist.' },
      { t: '09:37:55', type: 'POST', msg: 'POST /rest/v1/profiles — 201 Created' },
      { t: '09:37:31', type: 'AUTH', msg: 'Login succeeded: dewi@sallybaas.app' },
      { t: '09:37:02', type: 'GET', msg: 'GET /realtime/v1/websocket — 101 Switching Protocols' },
      { t: '09:36:44', type: 'SQL', msg: 'SQL executed: select count(*) from orders where ...' },
      { t: '09:36:19', type: 'POST', msg: 'POST /storage/v1/object/uploads — 201 Created' },
      { t: '09:35:52', type: 'GET', msg: 'GET /rest/v1/orders?status=eq.paid — 200 OK' },
      { t: '09:35:27', type: 'POST', msg: 'RPC called: get_total_stock_value' },
      { t: '09:35:03', type: 'AUTH', msg: 'Login failed (password): budi@sallybaas.app' },
      { t: '09:34:41', type: 'GET', msg: 'GET /rest/v1/profiles?role=eq.admin — 200 OK' },
      { t: '09:34:15', type: 'POST', msg: 'Migration applied: create orders table' },
      { t: '09:33:48', type: 'GET', msg: 'GET /rest/v1/products — 200 OK' },
      { t: '09:33:12', type: 'SQL', msg: 'SQL executed: update profiles set role = ...' } ],
    sqlHistory: [
      { q: "select * from profiles where role = 'admin' order by id limit 10;", time: '09:41:02' },
      { q: "select count(*) from orders where status = 'paid';", time: '09:40:15' },
      { q: "select * from posts order by likes desc limit 3;", time: '09:39:40' } ],
    totalReq: 48210
  };
}
let db;
try { db = JSON.parse(localStorage.getItem(LS)) || seed(); } catch (e) { db = seed(); }
(function normalize() {
  const fresh = seed();
  Object.keys(fresh).forEach(k => { if (db[k] === undefined || db[k] === null) db[k] = fresh[k]; });
  if (!db.project) db.project = fresh.project;
  if (!db.broadcasts) db.broadcasts = [];
  if (!db.fnLogs) db.fnLogs = [];
  Object.values(db.tables || {}).forEach(t => {
    if (t.columns && t.columns.length && typeof t.columns[0] === 'string') {
      t.columns = t.columns.map(n => ({ name: n, type: n === 'id' || n === 'likes' || n === 'price' || n === 'stock' || n === 'total' ? 'integer' : 'text' }));
    }
  });
  const f = fresh;
  const mergeRows = (table, rows) => { if (!db.tables[table]) db.tables[table] = f.tables[table]; else { const ids = new Set(db.tables[table].rows.map(x => x.id)); rows.forEach(r => { if (!ids.has(r.id)) { db.tables[table].rows.push(r); ids.add(r.id); } }); } };
  if (!db.tables.events) db.tables.events = f.tables.events;
  mergeRows('profiles', f.tables.profiles.rows);
  mergeRows('posts', f.tables.posts.rows);
  mergeRows('products', f.tables.products.rows);
  mergeRows('orders', f.tables.orders.rows);
  f.users.forEach(u => { if (!db.users.some(x => x.email === u.email)) db.users.push(u); });
  if (!db.session || !db.session.email) db.session = { email: 'fikri@sallybaas.app', name: 'Fikri', role: 'owner' };
  db.users.forEach(u => { if (u.email === 'rida@sallybaas.app' && u.role === 'owner') u.role = 'admin'; if (u.email === 'fikri@sallybaas.app') { u.role = 'owner'; u.provider = 'google'; } if (!u.role) u.role = u.email === 'fikri@sallybaas.app' ? 'owner' : 'viewer'; if (!u.passHash) { u.passHash = simpleHash('sally123'); u.hashAlgo = 'simple'; } });
  db.team.forEach(m => { if (m.email === 'rida@sallybaas.app' && m.role === 'owner') m.role = 'admin'; if (m.email === 'fikri@sallybaas.app') m.role = 'owner'; });
  f.buckets.forEach(b => { if (!db.buckets.some(x => x.name === b.name)) db.buckets.push(b); });
  f.files.forEach(fl => { if (!db.files.some(x => x.name === fl.name)) db.files.push(fl); });
  f.channels.forEach(c => { if (!db.channels.some(x => x.name === c.name)) db.channels.push(c); });
  f.presence.forEach(p => { if (!db.presence.some(x => x.name === p.name)) db.presence.push(p); });
  f.functions.forEach(fn => { if (!db.functions.some(x => x.slug === fn.slug)) db.functions.push(fn); });
  f.secrets.forEach(s => { if (!db.secrets.some(x => x.name === s.name)) db.secrets.push(s); });
  f.rpcDefs.forEach(r => { if (!db.rpcDefs.some(x => x.name === r.name)) db.rpcDefs.push(r); });
  f.policies.forEach(p => { if (!db.policies.some(x => x.name === p.name)) db.policies.push(p); });
  f.migrations.forEach(m => { if (!db.migrations.some(x => x.name === m.name)) db.migrations.push(m); });
  f.team.forEach(m => { if (!db.team.some(x => x.email === m.email)) db.team.push(m); });
  if (!db.logs || !db.logs.length) db.logs = f.logs;
  if (!db.sqlHistory || !db.sqlHistory.length) db.sqlHistory = f.sqlHistory;
  if (!db.backups || !db.backups.length) {
    db.backups = [
      { name: 'sally-baas-backup-2026-12-08.json', created: '2026-12-08 08:30', size: fmtMB(databaseBytes()), data: null },
      { name: 'sally-baas-backup-2026-12-07.json', created: '2026-12-07 18:12', size: fmtMB(databaseBytes()), data: null },
      { name: 'sally-baas-backup-2026-12-06.json', created: '2026-12-06 09:05', size: fmtMB(databaseBytes()), data: null }
    ];
  }
  if ((db.totalReq || 0) < 10000) db.totalReq = 48210;
})();
const save = () => { try { localStorage.setItem(LS, JSON.stringify(db)); } catch (e) { toast('Browser storage is full — delete large files first'); } };
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function toast(m) { const t = $('toast'); if (!t) return; t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2600); }
function log(type, msg) { db.logs.unshift({ t: new Date().toLocaleTimeString('en-GB'), type, msg }); db.logs = db.logs.slice(0, 200); save(); renderLogs(); renderLiveLog(); }
function addReq(n) { db.totalReq = (db.totalReq || 0) + (n || 1); save(); updateStats(); }
function colNames(t) { return t.columns.map(c => c.name); }
function colType(t, name) { const c = t.columns.find(x => x.name === name); return c ? c.type : 'text'; }
function colTypeClass(type) { const t = String(type || 'text').toLowerCase(); return 'col-type col-type-' + (['integer', 'text', 'boolean', 'date', 'numeric'].includes(t) ? t : 'text'); }
function colDefHtml(c) { return '<span class="col-name">' + esc(c.name) + '</span><span class="col-punct">: </span><span class="' + colTypeClass(c.type) + '">' + esc(c.type) + '</span>'; }
function emptyState(title, text, actionLabel, actionFn) {
  return '<div class="empty-state"><b>' + esc(title) + '</b><p>' + esc(text) + '</p>' + (actionLabel && actionFn ? '<button class="btn btn-green" onclick="' + actionFn + '">' + esc(actionLabel) + '</button>' : '') + '</div>';
}
function highlightJs(code) {
  const re = /(\/\/[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|\b(return|const|let|var|function|if|else|for|while|new|true|false|null|typeof|await|async|try|catch|throw|switch|case|break|continue|do|in|of|this)\b|\b(\d+(?:\.\d+)?)\b/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code)) !== null) {
    out += esc(code.slice(last, m.index));
    if (m[1] !== undefined) out += '<span class="tok-com">' + esc(m[1]) + '</span>';
    else if (m[2] !== undefined) out += '<span class="tok-str">' + esc(m[2]) + '</span>';
    else if (m[3] !== undefined) out += '<span class="tok-kw">' + esc(m[3]) + '</span>';
    else if (m[4] !== undefined) out += '<span class="tok-num">' + esc(m[4]) + '</span>';
    last = m.index + m[0].length;
  }
  out += esc(code.slice(last));
  return out;
}
function parseVal(v) { v = String(v).trim(); if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) return v.slice(1, -1); if (v === 'true') return true; if (v === 'false') return false; if (v !== '' && !isNaN(+v)) return +v; return v; }
function splitVals(s) { const out = []; let cur = '', q = null; for (const ch of s) { if (q) { cur += ch; if (ch === q) q = null; } else if (ch === "'" || ch === '"') { q = ch; cur += ch; } else if (ch === ',') { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim() !== '') out.push(cur.trim()); return out; }
function download(name, content, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: type || 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
function planLimits() {
  const p = db.project.plan || 'PRO';
  if (p === 'TEAM') return { label: 'TEAM', dbMB: 2048, storageGB: 10, api: 10000000 };
  if (p === 'ENTERPRISE') return { label: 'ENTERPRISE', dbMB: 10240, storageGB: 100, api: 100000000 };
  return { label: 'PRO', dbMB: 512, storageGB: 5, api: 1000000 };
}
function currentRole() {
  if (db.session && db.session.role) return db.session.role;
  return 'owner';
}
function pageAllowed(page) {
  const item = document.querySelector('.nav-item[data-page="' + page + '"]');
  if (!item) return true;
  const roles = (item.dataset.roles || 'all').split(',');
  if (roles.includes('all')) return true;
  return roles.includes(currentRole());
}

/* ---------- Navigation + rail sidebar + role filtering ---------- */
const titles = {
  overview: ['Overview', 'Monitor your project health in real time.'],
  tables: ['Table Editor', 'View, add, edit, and delete rows in your tables.'],
  schema: ['Database / Schema', 'All tables, columns, and data types.'],
  auth: ['Authentication', 'Manage users, providers, email confirmation, and login.'],
  storage: ['Storage', 'Buckets and files — upload, download, preview, delete.'],
  sql: ['SQL Editor', 'Run SQL queries directly against the project database.'],
  realtime: ['Realtime', 'Channels, presence, and broadcast.'],
  functions: ['Edge Functions', 'Create, edit, and run functions right in the browser.'],
  rpc: ['RPC Explorer', 'Call RPC functions with JSON arguments.'],
  policies: ['Policies / RLS', 'Access policies per table.'],
  migrations: ['Migrations', 'History of database schema changes.'],
  api: ['API Docs & Keys', 'Project URL, API keys, and code.'],
  logs: ['Logs', 'Every request and event is recorded here.'],
  backups: ['Backups', 'Export, import, and reset project data.'],
  team: ['Team & Roles', 'Invite members and set their roles.'],
  billing: ['Billing & Usage', 'Database, storage, and API usage.'],
  settings: ['Settings', 'Project name, region, and danger zone.']
};
function applyRail() {
  let collapsed = false;
  try { collapsed = localStorage.getItem(RAIL_KEY) === 'collapsed'; } catch (e) { collapsed = false; }
  document.body.classList.toggle('rail-collapsed', collapsed);
  const btn = $('railToggle');
  if (btn) btn.style.transform = collapsed ? 'rotate(180deg)' : '';
}
function toggleRail() {
  const collapsed = !document.body.classList.contains('rail-collapsed');
  try { localStorage.setItem(RAIL_KEY, collapsed ? 'collapsed' : 'expanded'); } catch (e) { /* storage unavailable */ }
  applyRail();
}
function applyRoleFilter() {
  const role = currentRole();
  document.querySelectorAll('.nav-item').forEach(b => {
    const roles = (b.dataset.roles || 'all').split(',');
    b.style.display = (roles.includes('all') || roles.includes(role)) ? '' : 'none';
  });
  document.querySelectorAll('.nav-label').forEach(l => {
    const group = l.nextElementSibling;
    l.style.display = group ? '' : 'none';
  });
}
function showPage(p) {
  if (!pageAllowed(p)) { toast('Your role cannot open this page'); p = 'overview'; }
  document.querySelectorAll('.page').forEach(e => e.classList.remove('active'));
  const el = $('page-' + p); if (el) el.classList.add('active');
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.page === p));
  if (titles[p]) { $('pageTitle').textContent = titles[p][0]; $('pageSub').textContent = titles[p][1]; }
  if (p === 'tables') renderTable();
  if (p === 'schema') renderSchema();
  if (p === 'auth') { renderAuth(); renderSession(); }
  if (p === 'storage') renderStorage();
  if (p === 'functions') { renderFunctions(); renderSecrets(); }
  if (p === 'rpc') { renderRpc(); renderRpcDefs(); }
  if (p === 'policies') renderPolicies();
  if (p === 'migrations') renderMigrations();
  if (p === 'api') renderApi();
  if (p === 'realtime') { renderRealtime(); renderRealtimeEvents(); }
  if (p === 'logs') renderLogs();
  if (p === 'backups') renderBackups();
  if (p === 'team') renderTeam();
  if (p === 'billing') renderBilling();
  if (p === 'overview') updateStats();
  if (p === 'sql') renderSqlLibrary();
  closeSidebar();
  log('GET', 'Opened page ' + p);
}
function toggleSidebar() { $('sidebar').classList.toggle('open'); $('sidebarOverlay').classList.toggle('show', $('sidebar').classList.contains('open')); }
function closeSidebar() { const s = $('sidebar'); if (s) s.classList.remove('open'); const o = $('sidebarOverlay'); if (o) o.classList.remove('show'); }

/* ---------- Overview + real-time traffic (regime model) ----------
   Traffic moves like real production traffic: a slow wave that rises and
   falls over minutes, regimes that last seconds to tens of seconds with
   smooth transitions between them, plus occasional surges, quiet gaps
   and short error clusters — never one flat stream. */
const TRAFFIC_REGIMES = {
  quiet:  { min: 3,   max: 12,  dur: [8, 25],  next: ['calm', 'normal'] },
  calm:   { min: 10,  max: 30,  dur: [10, 30], next: ['quiet', 'normal', 'busy'] },
  normal: { min: 40,  max: 95,  dur: [12, 35], next: ['calm', 'busy', 'quiet'] },
  busy:   { min: 120, max: 220, dur: [8, 20],  next: ['normal', 'spike', 'calm'] },
  spike:  { min: 250, max: 400, dur: [4, 10],  next: ['busy', 'normal'] }
};
function pickRegimeTarget(r) { const g = TRAFFIC_REGIMES[r]; return g.min + Math.random() * (g.max - g.min); }
function pickRegimeDuration(r) { const g = TRAFFIC_REGIMES[r]; return Math.round(g.dur[0] + Math.random() * (g.dur[1] - g.dur[0])); }
let traffic = { regime: 'normal', target: 60, current: 55, ticksLeft: 15, wave: Math.random() * Math.PI * 2, errorBurst: 0, deployBoost: 0, quietGap: 0 };
function setRegime(r, reason) {
  traffic.regime = r; traffic.target = pickRegimeTarget(r); traffic.ticksLeft = pickRegimeDuration(r);
  if (reason) log('GET', 'Traffic ' + r + ' — ' + reason);
}
let chartData = Array.from({ length: 60 }, () => ({ get: 20 + Math.random() * 40, post: 5 + Math.random() * 15, rt: 2 + Math.random() * 8, err: 0 }));
let reqSec = 0;
function chartMax() {
  let m = 80;
  chartData.forEach(d => { const s = d.get + d.post + d.rt + d.err; if (s > m) m = s; });
  return m;
}
function drawChart() {
  const c = $('trafficChart'); if (!c || !c.offsetWidth) return;
  const ctx = c.getContext('2d'); const W = c.width = c.offsetWidth * 2, H = c.height = 360;
  const max = chartMax();
  ctx.clearRect(0, 0, W, H); ctx.strokeStyle = '#222';
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, H * i / 5); ctx.lineTo(W, H * i / 5); ctx.stroke(); }
  [['get', '#3ecf8e'], ['post', '#3b82f6'], ['rt', '#f59e0b'], ['err', '#ef4444']].forEach(([k, col]) => {
    ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = 3;
    chartData.forEach((d, i) => { const x = i / (chartData.length - 1) * W, y = H - (d[k] / max) * H * 0.95; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
  });
}
function trafficEvent() {
  const roll = Math.random();
  if (traffic.errorBurst > 0) return;
  if (roll < 0.02) { traffic.errorBurst = 3 + Math.floor(Math.random() * 4); log('ERROR', 'Error cluster — elevated 500/429 responses'); }
  else if (roll < 0.035) { traffic.deployBoost = 6; setRegime('busy', 'rising after a deploy'); log('POST', 'Deploy finished — traffic rising'); }
  else if (roll < 0.05) { setRegime('spike', 'short surge'); }
  else if (roll < 0.06) { traffic.quietGap = 2; setRegime('quiet', 'sudden quiet gap'); }
}
function tick() {
  traffic.wave += 0.02;
  trafficEvent();
  if (traffic.errorBurst > 0) traffic.errorBurst--;
  if (traffic.deployBoost > 0) traffic.deployBoost--;
  if (traffic.quietGap > 0) { traffic.quietGap--; traffic.target = Math.min(traffic.target, 8); }
  traffic.ticksLeft--;
  if (traffic.ticksLeft <= 0) {
    const next = TRAFFIC_REGIMES[traffic.regime].next;
    setRegime(next[Math.floor(Math.random() * next.length)]);
  }
  const waveFactor = 1 + 0.35 * Math.sin(traffic.wave);
  let goal = traffic.target * waveFactor;
  if (traffic.deployBoost > 0) goal *= 1.6;
  traffic.current += (goal - traffic.current) * 0.25 + (Math.random() - 0.5) * goal * 0.08;
  traffic.current = Math.max(1, traffic.current);
  const load = Math.min(1, traffic.current / 400);
  const postShare = 0.16 + load * 0.18, rtShare = 0.05 + load * 0.09;
  const post = Math.round(traffic.current * postShare * (0.9 + Math.random() * 0.2));
  const rt = Math.round(traffic.current * rtShare * (0.9 + Math.random() * 0.2));
  const get = Math.max(1, Math.round(traffic.current - post - rt));
  const err = traffic.errorBurst > 0 ? 2 + Math.floor(Math.random() * 8) : (Math.random() < 0.02 ? 1 : 0);
  const d = { get, post, rt, err };
  chartData.push(d); chartData.shift(); reqSec = get + post + rt;
  const r = $('reqPerSec'); if (r) r.textContent = reqSec;
  db.totalReq = (db.totalReq || 0) + reqSec;
  db.trafficBytes = (db.trafficBytes || 0) + Math.round(reqSec * 35);
  save(); updateStats(); drawChart();
  const lines = traffic.regime === 'spike' || traffic.regime === 'busy' ? 2 + Math.floor(Math.random() * 3)
    : traffic.regime === 'quiet' ? (Math.random() < 0.4 ? 1 : 0)
    : Math.floor(Math.random() * 3);
  for (let i = 0; i < lines; i++) pushLiveLog(load);
}
function pushLiveLog(load) {
  const heavy = Math.random() < (0.25 + load * 0.45);
  const m = heavy ? 'POST' : (Math.random() < 0.7 ? 'GET' : 'POST');
  const paths = m === 'POST'
    ? ['/rest/v1/orders', '/rest/v1/posts', '/auth/v1/token', '/functions/v1/check-api-key', '/storage/v1/object/uploads']
    : ['/rest/v1/profiles', '/rest/v1/posts', '/rest/v1/products', '/rest/v1/orders', '/realtime/v1/websocket', '/storage/v1/object/avatars'];
  const p = paths[Math.floor(Math.random() * paths.length)];
  const status = traffic.errorBurst > 0
    ? ['500', '429', '500', '404'][Math.floor(Math.random() * 4)]
    : (Math.random() < 0.9 ? (Math.random() < 0.85 ? '200' : '201') : (Math.random() < 0.5 ? '400' : '404'));
  const ms = traffic.errorBurst > 0 ? Math.round(400 + Math.random() * 500)
    : Math.round(15 + load * 400 + Math.random() * 120);
  const line = '<div class="log-line"><span class="m-' + (m === 'GET' ? 'get' : 'post') + '">' + m + '</span> ' + p + ' <span style="color:#6b7280">' + ms + 'ms • ' + status + ' • ' + new Date().toLocaleTimeString('en-GB') + '</span></div>';
  const el = $('liveLog'); if (el) { el.insertAdjacentHTML('afterbegin', line); while (el.children.length > 30) el.lastChild.remove(); }
  if (status !== '200' && status !== '201') log('ERROR', m + ' ' + p + ' — ' + status);
  else if (Math.random() < 0.3) log(m, m + ' ' + p + ' — ' + status + ' OK');
}
setInterval(tick, 1000);
function resetChart() { chartData = Array.from({ length: 60 }, () => ({ get: 20 + Math.random() * 40, post: 5 + Math.random() * 15, rt: 2 + Math.random() * 8, err: 0 })); traffic.current = 55; traffic.target = 60; drawChart(); }
function simulateTraffic() { setRegime('spike', 'manual surge'); traffic.ticksLeft = 8; toast('Traffic surge started'); log('POST', 'Manual traffic surge — spike regime'); }
function totalRows() { return Object.values(db.tables).reduce((a, t) => a + t.rows.length, 0); }
function storageBytes() { return db.files.reduce((a, f) => a + (f.sizeBytes || 0), 0) + (db.trafficBytes || 0); }
function fmtKB(b) { if (b >= 1073741824) return (b / 1073741824).toFixed(2) + ' GB'; if (b >= 1048576) return (b / 1048576).toFixed(2) + ' MB'; if (b >= 1024) return (b / 1024).toFixed(1) + ' KB'; return b + ' B'; }
function fmtMB(b) { return (b / 1048576).toFixed(1) + ' MB'; }
/* Database size model: rows x average stored row size (including content),
   plus a base for the system catalog and WAL, plus 35% index overhead.
   Grows slowly with traffic and with every inserted row. */
const ROW_BYTES = { profiles: 4800, posts: 12000, products: 3200, orders: 9600, events: 6400 };
const DB_BASE_BYTES = 80 * 1024 * 1024;
function databaseBytes() {
  let bytes = DB_BASE_BYTES;
  Object.entries(db.tables).forEach(([n, t]) => { bytes += t.rows.length * (ROW_BYTES[n] || 1000); });
  return Math.round(bytes * 1.35) + (db.trafficBytes || 0);
}
function updateStats() {
  const rows = totalRows();
  const dbBytes = databaseBytes();
  $('statReq').textContent = (db.totalReq || 0).toLocaleString('en-US');
  $('statRows').textContent = rows.toLocaleString('en-US') + ' rows total'; $('statDb').textContent = fmtMB(dbBytes);
  $('statUsers').textContent = db.users.length; $('authCount').textContent = db.users.length;
  $('statStorage').textContent = fmtKB(storageBytes()); $('statFiles').textContent = db.files.length + ' files';
  $('statNewUsers').textContent = '+' + db.users.filter(u => u.created >= '2026-12-01').length + ' this week';
  $('usagePct').textContent = Math.min(98, Math.round(dbBytes / (512 * 1024 * 1024) * 100)) + '%'; $('usageFill').style.width = Math.min(98, dbBytes / (512 * 1024 * 1024) * 100) + '%';
  $('overviewTables').innerHTML = Object.entries(db.tables).map(([n, t]) => '<div class="table-row"><span><b class="code-col">' + esc(n) + '</b> <small class="code-col" style="color:#9ca3af">' + t.columns.map(c => colDefHtml(c)).join(', ') + '</small></span><span>' + t.rows.length + ' rows</span></div>').join('') || emptyState('No tables yet', 'Create your first table on the Schema page.');
  $('overviewFuncs').innerHTML = db.functions.map(f => '<div class="table-row"><span><b>' + esc(f.name) + '</b></span><span>' + f.runs + 'x run</span></div>').join('') +
    db.migrations.map(m => '<div class="table-row"><span><b>' + esc(m.name) + '</b></span><span class="badge ' + (m.applied ? 'badge-green' : 'badge-amber') + '">' + (m.applied ? 'applied' : 'pending') + '</span></div>').join('');
  const fc = $('fnCount'); if (fc) fc.textContent = db.functions.length;
  const fc2 = $('fnCount2'); if (fc2) fc2.textContent = db.functions.length + ' functions';
  renderOverviewExtras();
}
function renderOverviewExtras() {
  const ra = $('recentActivity'); if (ra) ra.innerHTML = db.logs.slice(0, 8).map(l => '<div class="log-line"><span style="color:#6b7280">' + esc(l.t) + '</span> <span class="m-' + (l.type === 'GET' ? 'get' : l.type === 'POST' ? 'post' : l.type === 'AUTH' ? 'auth' : l.type === 'SQL' ? 'sql' : 'err') + '">' + esc(l.type) + '</span> ' + esc(l.msg) + '</div>').join('') || '<p class="hint">No activity yet.</p>';
  const tt = $('topTables'); if (tt) tt.innerHTML = Object.entries(db.tables).sort((a, b) => b[1].rows.length - a[1].rows.length).map(([n, t]) => '<div class="table-row"><span><b>' + esc(n) + '</b> <small style="color:#9ca3af">' + t.columns.length + ' columns</small></span><span>' + t.rows.length + ' rows</span></div>').join('') || '<p class="hint">No tables yet.</p>';
}
function renderLiveLog() { /* filled by tick() */ }
function clearLogs() { const el = $('liveLog'); if (el) el.innerHTML = ''; toast('Log cleared'); }

/* ---------- Realtime events ---------- */
function emitRealtimeEvent(msg) {
  if (!db.broadcasts) db.broadcasts = [];
  db.broadcasts.unshift({ t: new Date().toLocaleTimeString('en-GB'), msg });
  db.broadcasts = db.broadcasts.slice(0, 50);
  save(); renderRealtimeEvents();
}
function renderRealtimeEvents() {
  const el = $('realtimeEvents'); if (!el) return;
  el.innerHTML = (db.broadcasts || []).map(e => '<div class="log-line"><span style="color:#6b7280">' + esc(e.t) + '</span> ' + esc(e.msg) + '</div>').join('') || '<p class="hint">No events yet.</p>';
}
function clearRealtimeEvents() { db.broadcasts = []; save(); renderRealtimeEvents(); const bl = $('broadcastLog'); if (bl) bl.innerHTML = ''; toast('Events cleared'); }

/* ---------- Table Editor + Schema ---------- */
let currentTable = 'profiles', editingId = null;
let tablePage = 0; const ROWS_PER_PAGE = 25;
function setTablePage(n) { tablePage = n; renderTable(); }
let tableSort = { col: null, dir: 1 };
function sortTable(col) {
  if (tableSort.col === col) tableSort.dir = tableSort.dir === 1 ? -1 : 1;
  else tableSort = { col, dir: 1 };
  renderTable();
}
function renderTable() {
  const names = Object.keys(db.tables);
  if (!names.length) { $('tableSelect').innerHTML = ''; $('dataTable').querySelector('thead').innerHTML = ''; $('dataTable').querySelector('tbody').innerHTML = '<tr><td>No tables yet. Create a table on the Schema page.</td></tr>'; $('rowForm').innerHTML = ''; return; }
  if (!db.tables[currentTable]) currentTable = names[0];
  const sel = $('tableSelect'); sel.innerHTML = names.map(n => '<option ' + (n === currentTable ? 'selected' : '') + '>' + esc(n) + '</option>').join(''); currentTable = sel.value;
  const t = db.tables[currentTable];
  const q = ($('tableSearch') ? $('tableSearch').value || '' : '').toLowerCase();
  let rows = t.rows.filter(r => !q || t.columns.some(c => String(r[c.name] ?? '').toLowerCase().includes(q)));
  if (tableSort.col) {
    const col = tableSort.col, dir = tableSort.dir;
    rows = rows.slice().sort((a, b) => {
      const av = a[col], bv = b[col];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
    });
  }
  $('dataTable').querySelector('thead').innerHTML = '<tr>' + t.columns.map(c => '<th class="code-col" onclick="sortTable(\'' + esc(c.name) + '\')" style="cursor:pointer">' + colDefHtml(c) + (tableSort.col === c.name ? (tableSort.dir === 1 ? ' ▲' : ' ▼') : '') + '</th>').join('') + '<th></th></tr>';
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / ROWS_PER_PAGE));
  if (tablePage >= pages) tablePage = pages - 1;
  if (tablePage < 0) tablePage = 0;
  const start = tablePage * ROWS_PER_PAGE;
  const pageRows = rows.slice(start, start + ROWS_PER_PAGE);
  $('dataTable').querySelector('tbody').innerHTML = pageRows.map(r => '<tr>' + t.columns.map(c => '<td contenteditable onblur="editCell(' + r.id + ',\'' + esc(c.name) + '\',this.textContent)">' + esc(r[c.name]) + '</td>').join('') + '<td><button class="btn btn-sm" onclick="deleteRow(' + r.id + ')">Delete</button></td></tr>').join('') || '<tr><td colspan="' + (t.columns.length + 1) + '">No matching rows.</td></tr>';
  const end = Math.min(total, start + ROWS_PER_PAGE);
  const countEl = $('tableCount'); if (countEl) countEl.textContent = total ? 'Showing ' + (start + 1) + '–' + end + ' of ' + total.toLocaleString('en-US') + ' rows' : 'No rows';
  const pagerEl = $('tablePager');
  if (pagerEl) {
    let nums = '';
    const winStart = Math.max(0, Math.min(tablePage - 2, pages - 5));
    for (let p = winStart; p < Math.min(pages, winStart + 5); p++) nums += '<button class="btn btn-sm' + (p === tablePage ? ' btn-green' : '') + '" onclick="setTablePage(' + p + ')">' + (p + 1) + '</button>';
    pagerEl.innerHTML = '<button class="btn btn-sm" onclick="setTablePage(' + (tablePage - 1) + ')" ' + (tablePage === 0 ? 'disabled' : '') + '>← Prev</button>' + nums + '<button class="btn btn-sm" onclick="setTablePage(' + (tablePage + 1) + ')" ' + (tablePage >= pages - 1 ? 'disabled' : '') + '>Next →</button>';
  }
  $('rowForm').innerHTML = t.columns.filter(c => c.name !== 'id').map(c => '<label><span class="code-col">' + colDefHtml(c) + '</span><input name="' + esc(c.name) + '" placeholder="' + esc(c.name) + '"></label>').join('') + '<button class="btn btn-green" type="submit">' + (editingId ? 'Save Changes' : 'Add Row') + '</button>';
  updateStats();
}
function openAddRow() { editingId = null; renderTable(); const inp = $('rowForm').querySelector('input'); if (inp) inp.focus(); }
function editCell(id, col, val) {
  const t = db.tables[currentTable]; const r = t.rows.find(x => x.id === id); if (!r) return;
  r[col] = colType(t, col) === 'integer' && val !== '' && !isNaN(+val) ? +val : val;
  save(); log('POST', 'UPDATE ' + currentTable + ' SET ' + col + ' WHERE id=' + id);
  emitRealtimeEvent('UPDATE ' + currentTable + ' — row id ' + id + ' changed');
  toast('Cell updated');
}
function saveRow(e) {
  e.preventDefault(); const t = db.tables[currentTable]; const fd = new FormData(e.target); const obj = {};
  fd.forEach((v, k) => { obj[k] = colType(t, k) === 'integer' && v !== '' && !isNaN(+v) ? +v : v; });
  if (editingId) { Object.assign(t.rows.find(x => x.id === editingId), obj); log('POST', 'UPDATE ' + currentTable + ' id=' + editingId); emitRealtimeEvent('UPDATE ' + currentTable + ' — row id ' + editingId + ' changed'); }
  else { obj.id = Math.max(0, ...t.rows.map(r => r.id)) + 1; t.rows.push(obj); log('POST', 'INSERT INTO ' + currentTable + ' — id ' + obj.id); emitRealtimeEvent('INSERT ' + currentTable + ' — row id ' + obj.id + ' added'); }
  editingId = null; save(); e.target.reset(); renderTable(); toast('Row saved');
}
function deleteRow(id) { if (!confirm('Delete row id ' + id + '?')) return; db.tables[currentTable].rows = db.tables[currentTable].rows.filter(r => r.id !== id); save(); renderTable(); log('POST', 'DELETE FROM ' + currentTable + ' WHERE id=' + id); emitRealtimeEvent('DELETE ' + currentTable + ' — row id ' + id + ' deleted'); toast('Row deleted'); }
function addColumn() {
  const c = prompt('New column name:'); if (!c) return;
  const ty = prompt('Column type (integer / text / boolean / date / numeric):', 'text') || 'text';
  db.tables[currentTable].columns.push({ name: c.trim(), type: ty.trim() || 'text' });
  db.tables[currentTable].rows.forEach(r => { r[c.trim()] = ''; });
  save(); renderTable(); renderSchema(); log('POST', 'ALTER TABLE ' + currentTable + ' ADD COLUMN ' + c.trim()); emitRealtimeEvent('ALTER TABLE ' + currentTable + ' — column ' + c.trim() + ' added'); toast('Column ' + c + ' added');
}
function deleteColumn() {
  const c = prompt('Name of the column to delete from ' + currentTable + ':'); if (!c) return;
  deleteSchemaColumn(currentTable, c.trim());
}
function parseColsSpec(spec) {
  return spec.split(',').map(s => s.trim()).filter(Boolean).map(p => {
    const parts = p.split(':'); return { name: parts[0].trim(), type: (parts[1] || 'text').trim() };
  }).filter(c => c.name);
}
function createTable(e) {
  if (e) e.preventDefault();
  const name = $('schemaTableName').value.trim(); const spec = $('schemaTableCols').value.trim();
  if (!name) return toast('Table name is required');
  if (db.tables[name]) return toast('Table ' + name + ' already exists');
  let cols = parseColsSpec(spec);
  if (!cols.find(c => c.name === 'id')) cols.unshift({ name: 'id', type: 'integer' });
  db.tables[name] = { columns: cols, rows: [] }; save(); renderSchema(); renderTable();
  log('POST', 'CREATE TABLE ' + name); emitRealtimeEvent('CREATE TABLE ' + name); toast('Table ' + name + ' created');
}
function createTablePrompt() {
  const name = prompt('New table name:'); if (!name || db.tables[name]) return toast(name ? 'Table already exists' : 'Cancelled');
  db.tables[name.trim()] = { columns: [{ name: 'id', type: 'integer' }, { name: 'name', type: 'text' }], rows: [] };
  currentTable = name.trim(); save(); renderTable(); log('POST', 'CREATE TABLE ' + name); emitRealtimeEvent('CREATE TABLE ' + name.trim()); toast('Table ' + name + ' created');
}
function deleteTable(name) {
  if (!confirm('Delete table ' + name + ' and all its rows?')) return;
  delete db.tables[name]; if (currentTable === name) currentTable = Object.keys(db.tables)[0] || '';
  save(); renderSchema(); renderTable(); log('POST', 'DROP TABLE ' + name); emitRealtimeEvent('DROP TABLE ' + name); toast('Table ' + name + ' deleted');
}
function deleteCurrentTable() { if (currentTable) deleteTable(currentTable); }
function renderSchema() {
  const names = Object.keys(db.tables);
  $('schemaCount').textContent = names.length + ' tables • ' + totalRows() + ' rows';
  $('schemaList').innerHTML = names.map(n => {
    const t = db.tables[n];
    const cols = '<div class="schema-code">' + t.columns.map((c, i) => '<div class="code-line"><span class="line-no">' + (i + 1) + '</span><span class="col-def">' + colDefHtml(c) + '</span><a href="#" onclick="deleteSchemaColumn(\'' + esc(n) + '\',\'' + esc(c.name) + '\');return false;" style="color:#f87171;text-decoration:none" title="Delete column">✕</a></div>').join('') + '</div>';
    return '<div class="card" style="margin-bottom:0"><div class="card-head"><h3><span class="code-col col-name">' + esc(n) + '</span></h3><span class="tag-live">' + t.rows.length + ' rows • ' + t.columns.length + ' columns</span></div>' + cols + '<div class="row-gap" style="margin-top:12px"><button class="btn btn-sm" onclick="addSchemaColumn(\'' + esc(n) + '\')">+ Column</button><button class="btn btn-sm" onclick="showPage(\'tables\')">Open in Table Editor →</button><button class="btn btn-sm btn-danger" onclick="deleteTable(\'' + esc(n) + '\')">Delete Table</button></div></div>';
  }).join('') || emptyState('No tables yet', 'Create your first table below — enter the table name and its columns (name:type).', 'Create Table', "document.getElementById('schemaTableName').focus()");
}
function addSchemaColumn(table) {
  const c = prompt('New column name for ' + table + ':'); if (!c) return;
  const ty = prompt('Column type:', 'text') || 'text';
  db.tables[table].columns.push({ name: c.trim(), type: ty.trim() || 'text' });
  db.tables[table].rows.forEach(r => { r[c.trim()] = ''; });
  save(); renderSchema(); renderTable(); toast('Column added to ' + table);
}
function deleteSchemaColumn(table, col) {
  if (col === 'id') return toast('The id column cannot be deleted');
  if (!db.tables[table] || !db.tables[table].columns.some(c => c.name === col)) return toast('Column ' + col + ' does not exist in ' + table);
  if (!confirm('Delete column ' + col + ' from ' + table + '?')) return;
  db.tables[table].columns = db.tables[table].columns.filter(c => c.name !== col);
  db.tables[table].rows.forEach(r => { delete r[col]; });
  save(); renderSchema(); renderTable(); log('POST', 'ALTER TABLE ' + table + ' DROP COLUMN ' + col); emitRealtimeEvent('ALTER TABLE ' + table + ' — column ' + col + ' deleted'); toast('Column ' + col + ' deleted');
}

/* ---------- Auth ---------- */
function renderSession() {
  const s = db.session;
  const name = s ? s.name : 'Guest';
  const role = s ? (s.role || 'viewer') : 'viewer';
  const roleLabel = s ? role.charAt(0).toUpperCase() + role.slice(1) : 'Guest';
  const initial = (name || '?').charAt(0).toUpperCase();
  const setChip = (prefix) => {
    const av = $(prefix + 'Avatar'), nm = $(prefix + 'UserName'), rl = $(prefix + 'UserRole');
    if (av) av.textContent = initial;
    if (nm) nm.textContent = name;
    if (rl) rl.textContent = roleLabel;
  };
  setChip('topbar'); setChip('sidebar'); setChip('login');
  const ddName = $('dropdownUserName'), ddEmail = $('dropdownUserEmail'), ddRole = $('dropdownUserRole');
  if (ddName) ddName.textContent = name;
  if (ddEmail) ddEmail.textContent = s ? s.email : 'Not logged in';
  if (ddRole) ddRole.textContent = roleLabel;
  const info = $('sessionInfo'), loginBtn = $('sessionLoginBtn');
  if (info) info.hidden = !s;
  if (loginBtn) loginBtn.hidden = !!s;
  applyRoleFilter();
}
function toggleUserMenu(e) { if (e) e.stopPropagation(); const d = $('userDropdown'); if (d) d.hidden = !d.hidden; }
document.addEventListener('click', function (e) { const d = $('userDropdown'); if (d && !d.hidden && !e.target.closest('.user-menu')) d.hidden = true; });
async function loginUser(e) {
  e.preventDefault();
  const email = $('loginEmail').value.trim().toLowerCase();
  const pass = $('loginPass').value;
  const u = db.users.find(x => x.email.toLowerCase() === email);
  if (!u) { toast('User not found'); log('AUTH', 'Login failed: ' + email); return; }
  const ok = await checkPassword(u, pass);
  if (!ok) { toast('Wrong password'); log('AUTH', 'Login failed (password): ' + email); return; }
  if (u.hashAlgo !== 'sha256') { const h = await sha256Hex(pass); if (h.startsWith('sha256-')) { u.passHash = h; u.hashAlgo = 'sha256'; } }
  db.session = { email: u.email, name: u.name, role: u.role || 'viewer' }; save(); renderSession();
  log('AUTH', 'Login succeeded: ' + email); toast('Hello, ' + u.name);
}
function googleLogin() {
  const u = db.users.find(x => x.email === 'fikri@sallybaas.app');
  if (!u) { toast('Fikri account not found'); return; }
  db.session = { email: u.email, name: u.name, role: u.role || 'owner' }; save(); renderSession();
  log('AUTH', 'Login succeeded via Google: fikri@sallybaas.app'); toast('Signed in with Google as Fikri');
}
function logoutUser() { const d = $('userDropdown'); if (d) d.hidden = true; db.session = null; save(); renderSession(); toast('Signed out'); log('AUTH', 'Logout'); }
async function changePassword(e) {
  e.preventDefault();
  if (!db.session) return toast('Sign in first to change your password');
  const u = db.users.find(x => x.email.toLowerCase() === db.session.email.toLowerCase());
  if (!u) return toast('Signed-in user not found');
  const oldPass = $('changeOldPass').value, newPass = $('changeNewPass').value, confirmPass = $('changeConfirmPass').value;
  if (!(await checkPassword(u, oldPass))) return toast('Current password is wrong');
  if (newPass.length < 6) return toast('New password must be at least 6 characters');
  if (newPass !== confirmPass) return toast('Repeated new password does not match');
  const hash = await hashPassword(newPass);
  u.passHash = hash; u.hashAlgo = hash.startsWith('sha256-') ? 'sha256' : 'simple';
  save(); e.target.reset(); log('AUTH', 'Password changed: ' + u.email); toast('Password changed');
}
function renderAuth() {
  const q = ($('authSearch').value || '').toLowerCase();
  $('authTable').querySelector('tbody').innerHTML = db.users.filter(u => u.email.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)).map(u =>
    '<tr><td><b>' + esc(u.name) + '</b></td><td>' + esc(u.email) + '</td><td>' + esc(u.provider) + '</td><td>' + (u.confirmed ? 'Yes' : 'No') + '</td><td>' + esc(u.created) + '</td><td><button class="btn btn-sm" onclick="toggleConfirm(' + u.id + ')">Toggle</button> <button class="btn btn-sm" onclick="deleteUser(' + u.id + ')">Delete</button></td></tr>').join('');
  updateStats();
}
function openAddUser() { $('newEmail').focus(); }
async function addUser(e) {
  e.preventDefault();
  const email = $('newEmail').value.trim(), name = $('newName').value.trim(), pass = $('newPass').value;
  if (pass.length < 6) return toast('Password must be at least 6 characters');
  if (db.users.some(u => u.email === email)) return toast('Email is already registered');
  const hash = await hashPassword(pass);
  db.users.push({ id: Date.now(), name, email, provider: 'email', confirmed: false, created: new Date().toISOString().slice(0, 10), role: 'viewer', passHash: hash, hashAlgo: hash.startsWith('sha256-') ? 'sha256' : 'simple' });
  save(); e.target.reset(); renderAuth(); log('AUTH', 'New user created: ' + email); toast('User ' + name + ' created — they can sign in now');
}
function toggleConfirm(id) { const u = db.users.find(x => x.id === id); if (!u) return; u.confirmed = !u.confirmed; save(); renderAuth(); log('AUTH', 'Confirmation ' + u.email + ' → ' + u.confirmed); }
function deleteUser(id) { if (!confirm('Delete this user?')) return; db.users = db.users.filter(u => u.id !== id); save(); renderAuth(); toast('User deleted'); }

/* ---------- Storage ---------- */
let activeBucket = 'avatars';
function renderStorage() {
  $('bucketList').innerHTML = db.buckets.map(b => '<div class="bucket ' + (b.name === activeBucket ? 'active' : '') + '" onclick="setBucket(\'' + esc(b.name) + '\')"><b>' + esc(b.name) + '</b> <small style="color:#9ca3af">' + (b.public ? 'public' : 'private') + ' • ' + db.files.filter(f => f.bucket === b.name).length + ' files</small></div>').join('');
  $('activeBucketLabel').textContent = 'Active bucket: ' + activeBucket;
  $('fileList').innerHTML = db.files.filter(f => f.bucket === activeBucket).map((f, i) => {
    const idx = db.files.indexOf(f);
    return '<div class="file-item"><span>' + esc(f.name) + ' <small style="color:#9ca3af">' + esc(f.size) + ' • ' + esc(f.type) + (f.data ? ' • content stored' : ' • metadata only') + '</small></span><span><button class="btn btn-sm" onclick="downloadFile(' + idx + ')" ' + (f.data ? '' : 'disabled') + '>Download</button> <button class="btn btn-sm" onclick="previewFile(' + idx + ')">Preview</button> <button class="btn btn-sm" onclick="deleteFile(' + idx + ')">Delete</button></span></div>';
  }).join('') || emptyState('No files in this bucket yet', 'Upload your first file — click the upload area above or drag a file onto it. Files up to 1 MB are stored with content and can be downloaded again.');
  updateStats();
}
function setBucket(n) { activeBucket = n; renderStorage(); }
function addBucket() { const n = prompt('New bucket name:'); if (!n) return; if (db.buckets.some(b => b.name === n)) return toast('Bucket already exists'); db.buckets.push({ name: n.trim(), public: false }); save(); renderStorage(); toast('Bucket ' + n + ' created'); }
function toggleBucket() {
  const b = db.buckets.find(x => x.name === activeBucket); if (!b) return toast('No active bucket');
  b.public = !b.public; save(); renderStorage(); log('POST', 'Bucket ' + b.name + ' changed to ' + (b.public ? 'public' : 'private')); toast('Bucket ' + b.name + ' is now ' + (b.public ? 'public' : 'private'));
}
function deleteBucket() {
  if (db.files.some(f => f.bucket === activeBucket)) return toast('Bucket is not empty — delete its files first');
  if (!confirm('Delete bucket ' + activeBucket + '?')) return;
  db.buckets = db.buckets.filter(b => b.name !== activeBucket);
  activeBucket = db.buckets.length ? db.buckets[0].name : '';
  save(); renderStorage(); toast('Bucket deleted');
}
function uploadFile(e) {
  const f = e.target.files[0]; if (!f) return;
  const done = data => {
    db.files.push({ name: f.name, bucket: activeBucket, size: (f.size / 1024).toFixed(1) + ' KB', sizeBytes: f.size, type: f.type || 'file', data: data, created: new Date().toISOString().slice(0, 10) });
    save(); renderStorage(); log('POST', 'Upload ' + f.name + ' → bucket ' + activeBucket);
    toast(data ? 'File ' + f.name + ' uploaded' : 'Large file — only metadata stored');
  };
  if (f.size <= 1024 * 1024) {
    const r = new FileReader(); r.onload = () => done(r.result); r.onerror = () => done(null); r.readAsDataURL(f);
  } else done(null);
  e.target.value = '';
}
function downloadFile(i) {
  const f = db.files[i]; if (!f || !f.data) return toast('File content is not stored');
  const a = document.createElement('a'); a.href = f.data; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  toast('Downloading ' + f.name);
}
function previewFile(i) {
  const f = db.files[i]; const box = $('filePreview'); if (!box) return;
  if (!f || !f.data) { box.innerHTML = '<p class="hint">File content is not stored, so it cannot be previewed.</p>'; return; }
  if ((f.type || '').startsWith('image/')) { box.innerHTML = '<p class="hint">Preview: ' + esc(f.name) + '</p><img src="' + f.data + '" alt="' + esc(f.name) + '" class="preview-img">'; return; }
  if ((f.type || '').startsWith('text/') || (f.type || '').includes('json') || f.name.endsWith('.txt') || f.name.endsWith('.md') || f.name.endsWith('.json') || f.name.endsWith('.csv')) {
    fetch(f.data).then(r => r.text()).then(txt => { box.innerHTML = '<p class="hint">Preview: ' + esc(f.name) + '</p><pre class="preview-text">' + esc(txt.slice(0, 4000)) + '</pre>'; }).catch(() => { box.innerHTML = '<p class="hint">Preview could not be read.</p>'; });
    return;
  }
  box.innerHTML = '<p class="hint">Preview is not available for ' + esc(f.type || 'file') + ' — use Download.</p>';
}
function deleteFile(i) { db.files.splice(i, 1); save(); renderStorage(); toast('File deleted'); }
const dropzoneEl = $('dropzone');
if (dropzoneEl) dropzoneEl.addEventListener('click', () => $('fileInput').click());

/* ---------- SQL Editor ---------- */
function highlightSql() { const v = $('sqlInput').value; $('sqlHighlight').innerHTML = highlight(v); $('sqlMeta').textContent = v.split('\n').length + ' lines • ' + v.length + ' characters'; }
function highlight(code) {
  code = esc(code);
  code = code.replace(/(--[^\n]*)/g, '<span class="tok-com">$1</span>');
  code = code.replace(/\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ORDER|BY|LIMIT|OFFSET|AND|OR|NOT|NULL|AS|JOIN|ON|GROUP|HAVING|DISTINCT|ALTER|ADD|COLUMN|DROP|COUNT)\b/gi, '<span class="tok-kw">$1</span>');
  code = code.replace(/'([^']*)'/g, '<span class="tok-str">\'$1\'</span>');
  code = code.replace(/\b(\d+)\b/g, '<span class="tok-num">$1</span>');
  code = code.replace(/\b(count|sum|avg|now)\s*\(/gi, '<span class="tok-fn">$1</span>(');
  return code;
}
function syncScroll() { $('sqlHighlight').parentElement.scrollTop = $('sqlInput').scrollTop; $('sqlHighlight').parentElement.scrollLeft = $('sqlInput').scrollLeft; }
function sqlKey(e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runSql(); } }
function setSqlQuery(k) {
  const queries = {
    select: "select * from profiles where role = 'admin' order by id limit 10;",
    count: "select count(*) from orders where status = 'paid';",
    insert: "insert into profiles (name, email, role) values ('Dewi', 'dewi@sallybaas.app', 'user');",
    update: "update profiles set role = 'editor' where name = 'Budi';",
    delete: "delete from posts where likes < 20;"
  };
  $('sqlInput').value = queries[k] || queries.select; highlightSql();
}
const sqlLibrary = [
  { label: 'All admin profiles', q: "select * from profiles where role = 'admin' order by id;" },
  { label: 'Paid orders, highest first', q: "select * from orders where status = 'paid' order by total desc;" },
  { label: 'Top 3 posts by likes', q: "select * from posts order by likes desc limit 3;" },
  { label: 'Products in stock', q: "select name, price, stock from products where stock > 50 order by price;" },
  { label: 'Count paid orders', q: "select count(*) from orders where status = 'paid';" },
  { label: 'Users created in December', q: "select name, email from profiles where email like '%@sallybaas.app';" },
  { label: 'Orders page 2 (offset)', q: "select * from orders order by id limit 3 offset 3;" },
  { label: 'Low-stock products', q: "select * from products where stock < 50 or price > 400000;" }
];
function renderSqlLibrary() {
  const el = $('sqlLibrary'); if (!el) return;
  el.innerHTML = sqlLibrary.map((s, i) => '<button class="query-item" onclick="loadQuery(' + i + ')"><b>' + esc(s.label) + '</b><code>' + esc(s.q) + '</code></button>').join('');
}
function loadQuery(i) { const s = sqlLibrary[i]; if (!s) return; $('sqlInput').value = s.q; highlightSql(); runSql(); }
function evalCondition(row, cond) {
  const m = cond.trim().match(/^(\w+)\s*(=|!=|>=|<=|>|<|like)\s*(.+)$/i);
  if (!m) throw new Error('Unrecognized WHERE condition: "' + cond.trim() + '"');
  const col = m[1], op = m[2].toLowerCase(), want = parseVal(m[3]);
  if (!(col in row)) throw new Error("Column '" + col + "' does not exist.");
  const val = row[col];
  if (op === 'like') return String(val ?? '').toLowerCase().includes(String(want).toLowerCase());
  if (op === '=') return String(val) === String(want);
  if (op === '!=') return String(val) !== String(want);
  if (typeof val === 'number' && typeof want === 'number') {
    if (op === '>') return val > want; if (op === '<') return val < want;
    if (op === '>=') return val >= want; if (op === '<=') return val <= want;
  }
  return String(val) === String(want);
}
function matchWhere(row, where) {
  if (!where) return true;
  const orGroups = where.split(/\s+or\s+/i);
  return orGroups.some(group => group.split(/\s+and\s+/i).every(c => evalCondition(row, c)));
}
function resultTable(table, rows, cols) {
  const t = db.tables[table];
  const showCols = cols && cols.length ? cols : colNames(t);
  return '<div class="table-wrap"><table><thead><tr>' + showCols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + showCols.map(c => '<td>' + esc(r[c]) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
function parseSelectRest(rest) {
  let s = rest || '';
  let limit = null, offset = 0, orderCol = null, orderDir = 'asc', where = null;
  const off = s.match(/offset\s+(\d+)/i); if (off) { offset = +off[1]; s = s.replace(/offset\s+\d+/i, ''); }
  const lim = s.match(/limit\s+(\d+)/i); if (lim) { limit = +lim[1]; s = s.replace(/limit\s+\d+/i, ''); }
  const ord = s.match(/order\s+by\s+(\w+)(?:\s+(asc|desc))?/i); if (ord) { orderCol = ord[1]; orderDir = (ord[2] || 'asc').toLowerCase(); s = s.replace(/order\s+by\s+\w+(?:\s+(asc|desc))?/i, ''); }
  const wh = s.match(/where\s+(.+)/i); if (wh) where = wh[1].trim();
  return { where, orderCol, orderDir, limit, offset };
}
function sqlError(msg) { log('ERROR', 'SQL failed: ' + msg); return '<p class="hint fn-error">Error: ' + esc(msg) + '</p>'; }
function runSql() {
  const q = $('sqlInput').value.trim(); const t0 = performance.now();
  db.sqlHistory.unshift({ q, time: new Date().toLocaleTimeString('en-GB') }); db.sqlHistory = db.sqlHistory.slice(0, 10); save();
  let html = '';
  const clean = q.replace(/;\s*$/, '');
  try {
    if (/^select/i.test(clean)) {
      const m = clean.match(/^select\s+(.+?)\s+from\s+(\w+)(.*)$/is);
      if (!m) throw new Error('Unrecognized SELECT syntax. Try: select * from profiles;');
      const table = m[2];
      if (!db.tables[table]) throw new Error("Table '" + table + "' does not exist.");
      const colsRaw = m[1].trim();
      const rest = parseSelectRest(m[3] || '');
      if (rest.orderCol && !colNames(db.tables[table]).includes(rest.orderCol)) throw new Error("Column '" + rest.orderCol + "' does not exist in table '" + table + "'.");
      let rows = db.tables[table].rows.filter(r => matchWhere(r, rest.where));
      if (/^count\(\*\)$/i.test(colsRaw)) {
        html = '<p class="hint">COUNT(*) = <b>' + rows.length + '</b> • ' + (performance.now() - t0).toFixed(1) + ' ms</p>';
      } else {
        let showCols = null;
        if (colsRaw !== '*') {
          showCols = colsRaw.split(',').map(s => s.trim());
          showCols.forEach(c => { if (!colNames(db.tables[table]).includes(c)) throw new Error("Column '" + c + "' does not exist in table '" + table + "'."); });
        }
        if (rest.orderCol) { const col = rest.orderCol, desc = rest.orderDir === 'desc'; rows = rows.slice().sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (desc ? -1 : 1)); }
        const total = rows.length;
        if (rest.offset) rows = rows.slice(rest.offset);
        if (rest.limit !== null) rows = rows.slice(0, rest.limit);
        html = resultTable(table, rows, showCols) + '<p class="hint">' + rows.length + ' rows shown of ' + total + ' matching • ' + (performance.now() - t0).toFixed(1) + ' ms</p>';
      }
    } else if (/^insert/i.test(clean)) {
      const tm = clean.match(/into\s+(\w+)\s*\(([^)]+)\)\s*values\s*\(([^)]+)\)/i);
      if (!tm) throw new Error("Unrecognized INSERT format. Try: insert into profiles (name, email, role) values ('Dewi', 'dewi@sallybaas.app', 'user');");
      if (!db.tables[tm[1]]) throw new Error("Table '" + tm[1] + "' does not exist.");
      const t = db.tables[tm[1]]; const cols = tm[2].split(',').map(s => s.trim()); const vals = splitVals(tm[3]).map(parseVal);
      cols.forEach(c => { if (!colNames(t).includes(c)) throw new Error("Column '" + c + "' does not exist in table '" + tm[1] + "'."); });
      if (vals.length !== cols.length) throw new Error('Value count (' + vals.length + ') does not match column count (' + cols.length + ').');
      const obj = { id: Math.max(0, ...t.rows.map(r => r.id)) + 1 };
      cols.forEach((c, i) => { obj[c] = vals[i] !== undefined ? vals[i] : ''; });
      t.columns.forEach(c => { if (obj[c.name] === undefined) obj[c.name] = ''; });
      t.rows.push(obj); save(); html = '<p class="hint">INSERT 0 1 — 1 row added to ' + esc(tm[1]) + '</p>'; renderTable();
    } else if (/^update/i.test(clean)) {
      const tm = clean.match(/^update\s+(\w+)\s+set\s+(.+?)(?:\s+where\s+(.+))?$/is);
      if (!tm) throw new Error("Unrecognized UPDATE format. Try: update profiles set role = 'editor' where name = 'Budi';");
      if (!db.tables[tm[1]]) throw new Error("Table '" + tm[1] + "' does not exist.");
      const t = db.tables[tm[1]]; let n = 0;
      const pairs = tm[2].split(',').map(p => { const kv = p.split('='); if (kv.length !== 2) throw new Error("Unrecognized SET pair: '" + p.trim() + "'"); const col = kv[0].trim(); if (!colNames(t).includes(col)) throw new Error("Column '" + col + "' does not exist in table '" + tm[1] + "'."); return [col, parseVal(kv[1])]; });
      t.rows.forEach(r => {
        if (!matchWhere(r, tm[3])) return;
        pairs.forEach(([col, v]) => { r[col] = v; });
        n++;
      });
      save(); html = '<p class="hint">UPDATE ' + n + ' — ' + n + ' rows changed in ' + esc(tm[1]) + '</p>'; renderTable();
    } else if (/^delete/i.test(clean)) {
      const tm = clean.match(/^delete\s+from\s+(\w+)(?:\s+where\s+(.+))?$/is);
      if (!tm) throw new Error("Unrecognized DELETE format. Try: delete from posts where likes < 20;");
      if (!db.tables[tm[1]]) throw new Error("Table '" + tm[1] + "' does not exist.");
      if (!tm[2]) throw new Error('DELETE without WHERE is rejected to protect project data.');
      const before = db.tables[tm[1]].rows.length;
      db.tables[tm[1]].rows = db.tables[tm[1]].rows.filter(r => !matchWhere(r, tm[2]));
      save(); html = '<p class="hint">DELETE ' + (before - db.tables[tm[1]].rows.length) + ' — rows deleted from ' + esc(tm[1]) + '</p>'; renderTable();
    } else throw new Error('This query is not supported. Supported: simple SELECT, INSERT, UPDATE, DELETE.');
  } catch (err) { html = sqlError(err.message); }
  $('sqlResult').innerHTML = html;
  $('sqlHistory').innerHTML = db.sqlHistory.map(h => '<div onclick="loadHistory(this)">' + esc(h.time) + ' — ' + esc(h.q) + '</div>').join('');
  log('SQL', 'SQL executed: ' + q.slice(0, 60));
}
function loadHistory(el) { $('sqlInput').value = el.textContent.split('— ')[1] || ''; highlightSql(); }

/* ---------- Realtime ---------- */
function renderRealtime() {
  $('channelList').innerHTML = db.channels.map((c, i) => '<div class="table-row"><span><b>' + esc(c.name) + '</b></span><span>' + c.subs + ' subscribers <button class="btn btn-sm" onclick="unsub(' + i + ')">Unsubscribe</button></span></div>').join('') || emptyState('No channels yet', 'Subscribe to your first channel to receive broadcasts and realtime events.', 'Subscribe Channel', 'subscribeChannel()');
  $('onlineCount').textContent = db.presence.length;
  $('presenceList').innerHTML = db.presence.map(p => '<div class="table-row"><span><b>' + esc(p.name) + '</b></span><span>' + esc(p.status) + '</span></div>').join('') || emptyState('Nobody is online', 'Presence is filled from the project users — add users on the Authentication page to grow this list.');
  renderRealtimeEvents();
}
function subscribeChannel() { const n = prompt('Channel name:', 'room-' + (db.channels.length + 1)); if (!n) return; db.channels.push({ name: n.trim(), subs: 1 }); save(); renderRealtime(); log('POST', 'Subscribed to channel ' + n); toast('Subscribed to ' + n); }
function unsub(i) { db.channels.splice(i, 1); save(); renderRealtime(); }
function broadcastEvent() {
  const msg = 'Broadcast: hello from Sally BaaS — ' + new Date().toLocaleTimeString('en-GB');
  emitRealtimeEvent(msg);
  const bl = $('broadcastLog'); if (bl) bl.insertAdjacentHTML('afterbegin', '<div class="log-line"><span class="m-rt">Broadcast</span> ' + esc(msg) + '</div>');
  const el = $('liveLog'); if (el) el.insertAdjacentHTML('afterbegin', '<div class="log-line"><span class="m-rt">Broadcast</span> ' + esc(msg) + ' <span style="color:#6b7280">' + new Date().toLocaleTimeString('en-GB') + '</span></div>');
  log('POST', msg); toast('Broadcast sent');
}

/* ---------- Edge Functions + Edge Secrets ---------- */
let editingFnId = null;
let fnTab = 'functions';
let revealedSecrets = {};
function switchFnTab(tab) {
  fnTab = tab;
  const f = $('fnTabFunctions'), s = $('fnTabSecrets');
  if (f) f.style.display = tab === 'functions' ? '' : 'none';
  if (s) s.style.display = tab === 'secrets' ? '' : 'none';
  const bf = $('fnTabBtnFunctions'), bs = $('fnTabBtnSecrets');
  if (bf) bf.classList.toggle('active', tab === 'functions');
  if (bs) bs.classList.toggle('active', tab === 'secrets');
  if (tab === 'secrets') renderSecrets();
  else renderFunctions();
}
function secretsMap() {
  const m = {};
  (db.secrets || []).forEach(s => { m[s.name] = s.value; });
  return m;
}
function highlightFnCode() {
  const v = $('fnCode').value;
  $('fnHighlight').innerHTML = highlightJs(v);
  $('fnMeta').textContent = v.split('\n').length + ' lines • ' + v.length + ' characters';
  $('fnLineNumbers').textContent = v.split('\n').map((_, i) => i + 1).join('\n');
}
function syncFnScroll() {
  const ta = $('fnCode');
  $('fnHighlight').parentElement.scrollTop = ta.scrollTop;
  $('fnHighlight').parentElement.scrollLeft = ta.scrollLeft;
  $('fnLineNumbers').scrollTop = ta.scrollTop;
}
function fnKey(e) {
  if (e.key === 'Tab') {
    e.preventDefault();
    const ta = e.target, start = ta.selectionStart, end = ta.selectionEnd;
    ta.value = ta.value.slice(0, start) + '  ' + ta.value.slice(end);
    ta.selectionStart = ta.selectionEnd = start + 2;
    highlightFnCode();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runFunctionFromEditor(); }
}
function renderFunctions() {
  const list = $('fnList');
  if (list) list.innerHTML = db.functions.map(f => '<button class="fn-list-item' + (editingFnId === f.id ? ' active' : '') + '" onclick="editFunction(' + f.id + ')"><b>' + esc(f.name) + '</b><small>/' + esc(f.slug) + '</small><small>' + f.runs + 'x run • last ' + esc(f.lastRun || '-') + '</small><span class="fn-actions"><span class="badge ' + (f.runs > 0 ? 'badge-green' : '') + '">' + (f.runs > 0 ? 'has run' : 'not run yet') + '</span></span></button>').join('') || emptyState('No functions yet', 'Create your first function — write code, save it, then run it with JSON arguments.', 'Create Function', 'focusFnForm()');
  $('fnRunSelect').innerHTML = db.functions.map(f => '<option value="' + f.id + '">' + esc(f.name) + '</option>').join('');
  $('fnLog').innerHTML = (db.fnLogs || []).slice(0, 20).map(l => '<div class="log-line"><span style="color:#6b7280">' + esc(l.t) + '</span> ' + esc(l.msg) + '</div>').join('') || '<p class="hint">No function logs yet. Run a function to see its log here.</p>';
  const fc = $('fnCount'); if (fc) fc.textContent = db.functions.length;
  const fc2 = $('fnCount2'); if (fc2) fc2.textContent = db.functions.length + ' functions';
  updateStats();
}
function focusFnForm() { clearFnForm(); const el = $('fnName'); if (el) el.focus(); }
function saveFunction(e) {
  e.preventDefault();
  const name = $('fnName').value.trim(), slug = $('fnSlug').value.trim(), code = $('fnCode').value;
  if (!name || !slug) return toast('Name and slug are required');
  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) return toast('Slug may only contain lowercase letters, numbers, and hyphens');
  if (editingFnId) {
    const f = db.functions.find(x => x.id === editingFnId); if (f) { f.name = name; f.slug = slug; f.code = code; }
    editingFnId = null; toast('Function updated');
  } else {
    if (db.functions.some(f => f.slug === slug)) return toast('Slug ' + slug + ' is already used by another function');
    db.functions.push({ id: Date.now(), name, slug, code, runs: 0, lastRun: '' }); toast('Function created');
  }
  save(); clearFnForm(); renderFunctions(); log('POST', 'Saved function ' + slug);
}
function editFunction(id) {
  const f = db.functions.find(x => x.id === id); if (!f) return;
  editingFnId = id; $('fnName').value = f.name; $('fnSlug').value = f.slug; $('fnCode').value = f.code;
  $('fnEditingLabel').textContent = 'Editing: ' + f.slug;
  $('fnRunSelect').value = String(id);
  highlightFnCode(); renderFunctions();
}
function deleteFunction(id) { if (!confirm('Delete this function?')) return; db.functions = db.functions.filter(f => f.id !== id); if (editingFnId === id) clearFnForm(); save(); renderFunctions(); toast('Function deleted'); }
function deleteEditingFunction() { if (editingFnId) deleteFunction(editingFnId); else toast('No function is being edited'); }
function clearFnForm() { editingFnId = null; $('fnName').value = ''; $('fnSlug').value = ''; $('fnCode').value = "return { hello: args.name || 'world' };"; $('fnEditingLabel').textContent = 'New function'; highlightFnCode(); }
function runFunctionById(id) { $('fnRunSelect').value = String(id); runFunction(); }
function runFunctionFromEditor() {
  if (editingFnId) { $('fnRunSelect').value = String(editingFnId); runFunction(); }
  else toast('Save the function first, or select one in the Run panel');
}
function runFunction() {
  const id = +$('fnRunSelect').value; const f = db.functions.find(x => x.id === id); if (!f) return toast('Select a function first');
  let args = {};
  try { args = JSON.parse($('fnRunArgs').value || '{}'); } catch (e) { return toast('Invalid JSON arguments — check brackets and quotes'); }
  const tablesSnap = {};
  Object.entries(db.tables).forEach(([n, t]) => { tablesSnap[n] = JSON.parse(JSON.stringify(t.rows)); });
  const secretsSnap = secretsMap();
  let out;
  try {
    const fn = new Function('args', 'tables', 'secrets', f.code);
    const result = fn(args, tablesSnap, secretsSnap);
    out = { function: f.slug, status: 'ok', args, result, note: 'Code runs directly in the browser.' };
  } catch (err) {
    out = { function: f.slug, status: 'error', args, error: String(err && err.message ? err.message : err), note: 'Code runs directly in the browser.' };
  }
  f.runs = (f.runs || 0) + 1; f.lastRun = new Date().toLocaleString('en-GB');
  db.fnLogs.unshift({ t: new Date().toLocaleTimeString('en-GB'), msg: 'RUN ' + f.slug + ' → ' + (out.status === 'ok' ? JSON.stringify(out.result) : 'ERROR: ' + out.error) });
  db.fnLogs = db.fnLogs.slice(0, 50);
  save(); renderFunctions();
  $('fnOutput').innerHTML = '<pre><code>' + esc(JSON.stringify(out, null, 2)) + '</code></pre>';
  if (out.status === 'ok') { log('POST', 'Function executed: ' + f.slug); toast('Function ' + f.name + ' executed'); }
  else { log('ERROR', 'Function failed: ' + f.slug + ' — ' + out.error); toast('Function failed: ' + out.error); }
}
/* ---------- Edge Secrets ---------- */
function renderSecrets() {
  const list = $('secretList'); if (!list) return;
  const secs = db.secrets || [];
  list.innerHTML = secs.map(s => {
    const shown = revealedSecrets[s.id];
    const masked = '•'.repeat(Math.min(16, Math.max(8, (s.value || '').length)));
    return '<div class="table-row"><span><b class="code-col">' + esc(s.name) + '</b><br><small style="color:#9ca3af">created ' + esc(s.created || '-') + '</small></span><span class="secret-value">' + (shown ? esc(s.value) : masked) + '</span><span class="row-gap"><button class="btn btn-sm" onclick="toggleSecret(' + s.id + ')">' + (shown ? 'Hide' : 'Show') + '</button><button class="btn btn-sm" onclick="copySecret(' + s.id + ')">Copy</button><button class="btn btn-sm" onclick="editSecret(' + s.id + ')">Edit</button><button class="btn btn-sm btn-danger" onclick="deleteSecret(' + s.id + ')">Delete</button></span></div>';
  }).join('') || emptyState('No secrets yet', 'Add your first secret, such as API_KEY — secrets are available in function code through secrets.API_KEY.', 'Add Secret', "document.getElementById('secretName').focus()");
  const c1 = $('secretCount'); if (c1) c1.textContent = secs.length;
  const c2 = $('secretCount2'); if (c2) c2.textContent = secs.length + ' secrets';
}
function addSecret(e) {
  e.preventDefault();
  const name = $('secretName').value.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
  const value = $('secretValue').value;
  if (!name) return toast('Secret name is required');
  if (!/^[A-Z][A-Z0-9_]*$/.test(name)) return toast('Secret names must start with a letter and contain only uppercase letters, numbers, and underscores');
  if (!value) return toast('Secret value is required');
  if ((db.secrets || []).some(s => s.name === name)) return toast('Secret ' + name + ' already exists — delete it first to replace it');
  db.secrets.push({ id: Date.now(), name, value, created: new Date().toISOString().slice(0, 10) });
  save(); e.target.reset(); renderSecrets(); log('POST', 'Secret added: ' + name); toast('Secret ' + name + ' saved');
}
function toggleSecret(id) { revealedSecrets[id] = !revealedSecrets[id]; renderSecrets(); }
function copySecret(id) {
  const s = (db.secrets || []).find(x => x.id === id); if (!s) return;
  navigator.clipboard.writeText(s.value).then(() => toast('Secret ' + s.name + ' copied')).catch(() => toast('Copy failed'));
}
function editSecret(id) {
  const s = (db.secrets || []).find(x => x.id === id); if (!s) return;
  const v = prompt('New value for ' + s.name + ':', s.value);
  if (v === null || v === '') return;
  s.value = v; save(); renderSecrets(); log('POST', 'Secret updated: ' + s.name); toast('Secret ' + s.name + ' updated');
}
function deleteSecret(id) {
  const s = (db.secrets || []).find(x => x.id === id); if (!s) return;
  if (!confirm('Delete secret ' + s.name + '? Functions that use it will no longer read it.')) return;
  db.secrets = (db.secrets || []).filter(x => x.id !== id);
  delete revealedSecrets[id];
  save(); renderSecrets(); log('POST', 'Secret deleted: ' + s.name); toast('Secret ' + s.name + ' deleted');
}

/* ---------- RPC Explorer ---------- */
function renderRpc() {
  $('rpcList').innerHTML = db.rpcDefs.map(r => '<div class="table-row"><span><b>' + esc(r.name) + '</b> <small style="color:#9ca3af">' + esc(r.desc) + '</small></span><span><button class="btn btn-sm" onclick="pickRpc(\'' + esc(r.name) + '\')">Call</button></span></div>').join('');
  $('rpcSelect').innerHTML = db.rpcDefs.map(r => '<option value="' + esc(r.name) + '">' + esc(r.name) + '</option>').join('');
  renderRpcArgs();
}
function renderRpcDefs() {
  const el = $('rpcDefCode'); if (!el) return;
  el.textContent = db.rpcDefs.map(r => '-- ' + r.name + ' — ' + r.desc + '\n' + r.code).join('\n\n');
}
function pickRpc(name) { $('rpcSelect').value = name; renderRpcArgs(); }
function renderRpcArgs() {
  const d = db.rpcDefs.find(x => x.name === $('rpcSelect').value);
  if (d) $('rpcArgs').value = d.args;
}
function callRpc() {
  const name = $('rpcSelect').value;
  let args = {};
  try { args = JSON.parse($('rpcArgs').value || '{}'); } catch (e) { return toast('Invalid JSON arguments'); }
  let result;
  if (name === 'get_user_count') result = { count: db.users.length };
  else if (name === 'get_total_stock_value') result = { total: db.tables.products ? db.tables.products.rows.reduce((a, r) => a + (r.price || 0) * (r.stock || 0), 0) : 0 };
  else if (name === 'search_profiles') { const q = String(args.query || '').toLowerCase(); result = { results: (db.tables.profiles ? db.tables.profiles.rows : []).filter(r => (r.name + ' ' + r.email).toLowerCase().includes(q)) }; }
  else if (name === 'get_table_stats') { const t = db.tables[args.table]; result = t ? { table: args.table, rows: t.rows.length, columns: colNames(t) } : { error: 'Table not found' }; }
  else if (name === 'get_paid_orders_total') result = { paid_total: db.tables.orders ? db.tables.orders.rows.filter(o => o.status === 'paid').reduce((a, o) => a + (o.total || 0), 0) : 0 };
  else if (name === 'get_top_posts') { const lim = args.limit || 3; result = { posts: (db.tables.posts ? db.tables.posts.rows.slice() : []).sort((a, b) => (b.likes || 0) - (a.likes || 0)).slice(0, lim) }; }
  else result = { error: 'Unknown RPC' };
  $('rpcOutput').innerHTML = '<pre><code>' + esc(JSON.stringify({ rpc: name, args, result }, null, 2)) + '</code></pre>';
  log('POST', 'RPC called: ' + name); toast('RPC ' + name + ' finished');
}

/* ---------- Policies / RLS ---------- */
function renderPolicies() {
  $('policyTable').querySelector('tbody').innerHTML = db.policies.map(p => '<tr><td><b>' + esc(p.name) + '</b></td><td>' + esc(p.table) + '</td><td>' + esc(p.action) + '</td><td>' + esc(p.role) + '</td><td><span class="badge ' + (p.enabled ? 'badge-green' : 'badge-amber') + '">' + (p.enabled ? 'active' : 'inactive') + '</span></td><td><button class="btn btn-sm" onclick="togglePolicy(' + p.id + ')">Toggle</button> <button class="btn btn-sm" onclick="deletePolicy(' + p.id + ')">Delete</button></td></tr>').join('') || '<tr><td colspan="6">No policies yet.</td></tr>';
  $('policyTableSel').innerHTML = Object.keys(db.tables).map(n => '<option>' + esc(n) + '</option>').join('');
}
function addPolicy(e) {
  e.preventDefault();
  db.policies.push({ id: Date.now(), name: $('policyName').value.trim(), table: $('policyTableSel').value, action: $('policyAction').value, role: $('policyRole').value, enabled: true });
  save(); e.target.reset(); renderPolicies(); log('POST', 'Policy added'); toast('Policy added');
}
function togglePolicy(id) { const p = db.policies.find(x => x.id === id); if (!p) return; p.enabled = !p.enabled; save(); renderPolicies(); toast('Policy ' + (p.enabled ? 'enabled' : 'disabled')); }
function deletePolicy(id) { if (!confirm('Delete this policy?')) return; db.policies = db.policies.filter(p => p.id !== id); save(); renderPolicies(); toast('Policy deleted'); }

/* ---------- Migrations ---------- */
function renderMigrations() {
  $('migrationList').innerHTML = db.migrations.map(m => '<div class="table-row"><span><b>' + esc(m.name) + '</b><br><code class="mig-sql">' + esc(m.sql) + '</code> <small style="color:#9ca3af">• ' + esc(m.created) + '</small></span><span><span class="badge ' + (m.applied ? 'badge-green' : 'badge-amber') + '">' + (m.applied ? 'applied' : 'pending') + '</span> ' + (m.applied ? '' : '<button class="btn btn-sm btn-green" onclick="applyMigration(' + m.id + ')">Apply</button>') + ' <button class="btn btn-sm" onclick="deleteMigration(' + m.id + ')">Delete</button></span></div>').join('') || emptyState('No migrations yet', 'Create your first migration — enter a name and its SQL (ALTER TABLE ADD COLUMN or simple CREATE TABLE).', 'Create Migration', "document.getElementById('migName').focus()");
}
function createMigration(e) {
  e.preventDefault();
  db.migrations.push({ id: Date.now(), name: $('migName').value.trim(), sql: $('migSql').value.trim(), applied: false, created: new Date().toISOString().slice(0, 10) });
  save(); e.target.reset(); renderMigrations(); log('POST', 'Migration created'); toast('Migration created');
}
function applyMigrationSql(sql) {
  const clean = sql.trim().replace(/;\s*$/, '');
  const alter = clean.match(/^alter\s+table\s+(\w+)\s+add\s+column\s+(\w+)(?:\s+(\w+))?$/i);
  if (alter) {
    const table = alter[1], col = alter[2], type = alter[3] || 'text';
    if (!db.tables[table]) throw new Error("Table '" + table + "' does not exist.");
    if (colNames(db.tables[table]).includes(col)) throw new Error("Column '" + col + "' already exists in table '" + table + "'.");
    db.tables[table].columns.push({ name: col, type });
    db.tables[table].rows.forEach(r => { r[col] = ''; });
    return 'Column ' + col + ' (' + type + ') added to ' + table;
  }
  const create = clean.match(/^create\s+table\s+(\w+)\s*\((.+)\)$/is);
  if (create) {
    const name = create[1];
    if (db.tables[name]) throw new Error("Table '" + name + "' already exists.");
    let cols = parseColsSpec(create[2]);
    if (!cols.find(c => c.name === 'id')) cols.unshift({ name: 'id', type: 'integer' });
    db.tables[name] = { columns: cols, rows: [] };
    return 'Table ' + name + ' created';
  }
  throw new Error('Migration SQL is not supported — only ALTER TABLE ADD COLUMN and simple CREATE TABLE.');
}
function applyMigration(id) {
  const m = db.migrations.find(x => x.id === id); if (!m) return;
  try {
    const msg = applyMigrationSql(m.sql);
    m.applied = true; save(); renderMigrations(); renderSchema(); renderTable(); updateStats();
    log('POST', 'Migration applied: ' + m.name + ' — ' + msg); emitRealtimeEvent('Migration applied: ' + m.name); toast('Migration applied: ' + msg);
  } catch (err) {
    log('ERROR', 'Migration failed: ' + m.name + ' — ' + err.message);
    toast('Migration failed: ' + err.message);
  }
}
function deleteMigration(id) { if (!confirm('Delete this migration?')) return; db.migrations = db.migrations.filter(m => m.id !== id); save(); renderMigrations(); toast('Migration deleted'); }

/* ---------- API ---------- */
function renderApi() {
  $('apiUrl').textContent = db.project.url; $('anonKey').textContent = db.project.anon;
  $('jsSnippet').innerHTML = highlight("import { createClient } from '@sally/baas-js'\n\nconst sally = createClient(\n  '" + db.project.url + "',\n  '" + db.project.anon.slice(0, 24) + "...'\n)\n\n// Fetch data\nconst { data, error } = await sally\n  .from('profiles')\n  .select('*')\n  .eq('role', 'admin')\n\n// Realtime\nsally.channel('room-1')\n  .on('changes', { event: '*', schema: 'public' }, payload => {\n    console.log('Change:', payload)\n  })\n  .subscribe()");
  $('pySnippet').innerHTML = highlight("from sally import create_client\n\nsally = create_client(\n    '" + db.project.url + "',\n    '" + db.project.anon.slice(0, 24) + "...'\n)\n\n# Fetch data\nresponse = sally.table('profiles').select('*').eq('role', 'admin').execute()\nprint(response.data)\n\n# Insert a row\nsally.table('orders').insert({\n    'customer': 'Dewi',\n    'total': 250000,\n    'status': 'paid',\n}).execute()");
  $('curlSnippet').textContent = "curl '" + db.project.url + "/rest/v1/profiles?role=eq.admin' \\\n  -H \"apikey: " + db.project.anon.slice(0, 24) + "...\" \\\n  -H \"Authorization: Bearer " + db.project.anon.slice(0, 24) + "...\"";
}
function copyText(id) { const el = $(id); if (!el) return; navigator.clipboard.writeText(el.textContent).then(() => toast('Copied to clipboard')).catch(() => toast('Copy failed')); }
function copyCode(btn) { const code = btn.closest('.code-block').querySelector('code'); if (code) navigator.clipboard.writeText(code.textContent).then(() => toast('Code copied')); }
function revealKey() { const k = $('serviceKey'); k.textContent = k.textContent.includes('•') ? db.project.service : '••••••••••••••••'; }
function regenerateKeys() {
  db.project.anon = 'sally-anon-' + Math.random().toString(36).slice(2) + '.anon';
  db.project.service = 'sally-service-' + Math.random().toString(36).slice(2) + '.service';
  save(); renderApi(); toast('API keys regenerated');
}

/* ---------- Logs & Settings ---------- */
function renderLogs() {
  const f = $('logFilter') ? $('logFilter').value : 'all';
  $('allLogs').innerHTML = db.logs.filter(l => f === 'all' || l.type === f).map(l => '<div class="log-line"><span style="color:#6b7280">' + esc(l.t) + '</span> <span class="m-' + (l.type === 'GET' ? 'get' : l.type === 'POST' ? 'post' : l.type === 'AUTH' ? 'auth' : l.type === 'SQL' ? 'sql' : 'err') + '">' + esc(l.type) + '</span> ' + esc(l.msg) + '</div>').join('') || '<p class="hint">No logs yet.</p>';
}
function switchProject() {
  const n = prompt('New project name:', db.project.name); if (n) { db.project.name = n; $('projectNameLabel').textContent = n; $('setName').value = n; save(); toast('Project renamed to ' + n); }
}
function saveSettings(e) { e.preventDefault(); db.project.name = $('setName').value; db.project.region = $('setRegion').value; save(); $('projectNameLabel').textContent = db.project.name; toast('Settings saved'); }
function resetProject() { if (!confirm('Reset ALL project data to the initial state?')) return; localStorage.removeItem(LS); db = seed(); save(); location.reload(); }

/* ---------- Backups ---------- */
function renderBackups() {
  $('backupList').innerHTML = db.backups.map((b, i) => '<div class="table-row"><span><b>' + esc(b.name) + '</b> <small style="color:#9ca3af">' + esc(b.created) + ' • ' + esc(b.size) + (b.data ? ' • snapshot stored' : '') + '</small></span><span><button class="btn btn-sm" onclick="downloadBackup(' + i + ')">Download</button></span></div>').join('') || emptyState('No backups yet', 'Export your first backup — all project data is saved as one JSON file together with its snapshot.', 'Export Backup', 'exportBackup()');
}
function exportBackup() {
  const name = ($('backupName').value.trim() || 'sally-baas-backup-' + new Date().toISOString().slice(0, 10)) + '.json';
  const json = JSON.stringify(db, null, 2);
  db.backups.unshift({ name, created: new Date().toLocaleString('en-GB'), size: fmtMB(databaseBytes()), data: json });
  db.backups.forEach((b, i) => { if (i > 1) b.data = null; });
  db.backups = db.backups.slice(0, 20);
  save(); download(name, json, 'application/json'); renderBackups();
  log('POST', 'Backup exported: ' + name); toast('Backup exported and downloaded');
}
function downloadBackup(i) {
  const b = db.backups[i]; if (!b) return;
  if (b.data) { download(b.name, b.data, 'application/json'); toast('Downloading ' + b.name + ' (snapshot from when the backup was made)'); }
  else { download(b.name, JSON.stringify(db, null, 2), 'application/json'); toast('Downloading ' + b.name + ' (current data — this older backup has no stored snapshot)'); }
}
function applyImported(json) {
  const data = JSON.parse(json);
  if (!data || !data.tables || !data.users) throw new Error('File is not a valid Sally BaaS backup');
  db = data; save(); location.reload();
}
function importBackupFile(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { applyImported(r.result); } catch (err) { toast('Import failed: ' + err.message); } };
  r.readAsText(f); e.target.value = '';
}
function importBackupText() {
  const t = $('importText').value.trim(); if (!t) return toast('Paste backup JSON first');
  try { applyImported(t); } catch (err) { toast('Import failed: ' + err.message); }
}

/* ---------- Team ---------- */
function renderTeam() {
  $('teamCount').textContent = db.team.length + ' members';
  $('teamTable').querySelector('tbody').innerHTML = db.team.map(m => '<tr><td><b>' + esc(m.name) + '</b></td><td>' + esc(m.email) + '</td><td><select onchange="changeMemberRole(' + m.id + ', this.value)" ' + (m.role === 'owner' ? 'disabled' : '') + '>' + ['owner', 'admin', 'editor', 'viewer'].map(r => '<option ' + (m.role === r ? 'selected' : '') + '>' + r + '</option>').join('') + '</select></td><td>' + esc(m.status) + '</td><td>' + (m.role === 'owner' ? '' : '<button class="btn btn-sm" onclick="deleteMember(' + m.id + ')">Delete</button>') + '</td></tr>').join('');
}
function inviteMember(e) {
  e.preventDefault();
  const email = $('inviteEmail').value.trim();
  if (db.team.some(m => m.email === email)) return toast('Email is already on the team');
  db.team.push({ id: Date.now(), name: $('inviteName').value.trim(), email, role: $('inviteRole').value, status: 'invited' });
  save(); e.target.reset(); renderTeam(); log('POST', 'Member invited: ' + email); toast('Invite recorded');
}
function changeMemberRole(id, role) {
  const m = db.team.find(x => x.id === id); if (!m) return;
  if (m.role === 'owner') { renderTeam(); return toast('The owner role cannot be changed'); }
  m.role = role; save(); renderTeam(); toast('Role of ' + m.name + ' changed to ' + role);
}
function deleteMember(id) {
  const m = db.team.find(x => x.id === id); if (!m) return;
  if (m.role === 'owner') return toast('The owner cannot be removed');
  if (!confirm('Remove this member from the team?')) return;
  db.team = db.team.filter(x => x.id !== id); save(); renderTeam(); toast('Member removed');
}

/* ---------- Billing ---------- */
function renderBilling() {
  const lim = planLimits();
  $('planName').textContent = lim.label + ' Plan';
  const dbBytes = databaseBytes();
  const stBytes = storageBytes();
  $('billDb').textContent = fmtMB(dbBytes) + ' / ' + lim.dbMB + ' MB';
  $('billDbBar').style.width = Math.min(100, dbBytes / (lim.dbMB * 1024 * 1024) * 100) + '%';
  $('billStorage').textContent = fmtKB(stBytes) + ' / ' + lim.storageGB + ' GB';
  $('billStorageBar').style.width = Math.min(100, stBytes / (lim.storageGB * 1024 * 1024 * 1024) * 100) + '%';
  $('billApi').textContent = (db.totalReq || 0).toLocaleString('en-US') + ' / ' + lim.api.toLocaleString('en-US');
  $('billApiBar').style.width = Math.min(100, (db.totalReq || 0) / lim.api * 100) + '%';
  $('billingSummary').innerHTML =
    '<div class="table-row"><span>Tables</span><span>' + Object.keys(db.tables).length + ' tables • ' + totalRows() + ' rows</span></div>' +
    '<div class="table-row"><span>Auth users</span><span>' + db.users.length + ' users</span></div>' +
    '<div class="table-row"><span>Storage</span><span>' + db.files.length + ' files • ' + fmtKB(stBytes) + '</span></div>' +
    '<div class="table-row"><span>Edge Functions</span><span>' + db.functions.length + ' functions • ' + db.functions.reduce((a, f) => a + (f.runs || 0), 0) + 'x run</span></div>' +
    '<div class="table-row"><span>Migrations applied</span><span>' + db.migrations.filter(m => m.applied).length + ' / ' + db.migrations.length + '</span></div>' +
    '<div class="table-row"><span>' + lim.label + ' plan limits</span><span>' + lim.dbMB + ' MB DB • ' + lim.storageGB + ' GB Storage • ' + lim.api.toLocaleString('en-US') + ' API</span></div>';
}
function upgradePlan() {
  const cur = db.project.plan || 'PRO';
  if (cur === 'PRO') db.project.plan = 'TEAM';
  else if (cur === 'TEAM') db.project.plan = 'ENTERPRISE';
  else { toast('Already on the highest plan'); return; }
  save(); renderBilling(); toast('Plan changed to ' + db.project.plan + ' — limits increased'); log('POST', 'Plan upgraded to ' + db.project.plan);
}

/* ---------- Init ---------- */
$('projectNameLabel').textContent = db.project.name; $('setName').value = db.project.name;
if ($('setRegion')) $('setRegion').value = db.project.region || 'Singapore (ap-southeast-1)';
applyRail(); applyRoleFilter();
renderTable(); renderAuth(); renderStorage(); renderApi(); renderRealtime(); renderRealtimeEvents(); renderLogs(); renderSchema(); renderFunctions(); renderSecrets(); renderRpc(); renderRpcDefs(); renderPolicies(); renderMigrations(); renderBackups(); renderTeam(); renderBilling(); renderSession(); renderSqlLibrary(); updateStats(); highlightSql(); highlightFnCode(); drawChart();
$('sqlHistory').innerHTML = db.sqlHistory.map(h => '<div>' + esc(h.time) + ' — ' + esc(h.q) + '</div>').join('');
window.addEventListener('resize', drawChart);
log('GET', 'Dashboard opened — project ' + db.project.name);
