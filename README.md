# Sally BaaS — Backend as a Service

A complete backend dashboard for the `my-awesome-app` project: database,
authentication, storage, SQL, realtime, edge functions, secrets, RPC,
policies, migrations, API keys, logs, backups, team, and billing — in one
dark, modern interface with a green `#3ECF8E` accent and live traffic.

> Built by Sally for Rida — 7 December 2026
> Project: `my-awesome-app`

## How data works

All project data lives in the browser's `localStorage` under the key
`sally_baas_v1` — refresh the page and the data stays; switch browsers or
clear browser data and it is gone. Traffic updates every second on the
Overview page, and the chart, live log, and request counters keep moving.

- Edge Functions run in the browser: function code executes through
  `Function` with `args`, a read-only table snapshot `tables`, and a
  secrets map `secrets`. Code never leaves the browser, but only run code
  from sources you trust. Secrets live in `localStorage` in this browser.
- User passwords are stored only as hashes in the browser (SHA-256 when
  available, with a simple hash as fallback). Do not use a real password here.
- API keys and the project URL on the API page are the project keys for
  this dashboard.

## Features

| Module | What you can do |
|---|---|
| **Overview** | Real-time traffic chart (canvas, updated every second), API / database / Auth / Storage statistics, live request log, table and function summaries, Recent Activity, and Top Tables |
| **Table Editor** | Select a table, search/filter rows, sort by clicking a column header, edit cells directly (click a cell), add rows, delete rows, add columns, delete columns, create tables, delete tables — column names and types are shown in code style (monospace, names and types colored like code tokens) |
| **Database / Schema** | All tables with columns and types in numbered code lines (such as `id: integer`, `title: text`), create tables (name + columns as `name:type`), add columns, delete columns one by one, delete tables |
| **Authentication** | Login that validates password hashes (accounts below), a saved session with the signed-in user shown in the sidebar, logout, change password for the signed-in user, search users, add users (email & password validation, at least 6 characters, passwords stored as hashes — new users can sign in right away), toggle confirmation, delete users |
| **Storage** | Create buckets, select the active bucket, toggle public/private, delete empty buckets, upload files — files up to 1 MB are stored with content (base64), can be downloaded again (Blob/data URL) and previewed for small text/image files; larger files store metadata only |
| **SQL Editor** | Custom code box with syntax highlighting (keywords, strings, numbers, comments, functions). Supports SELECT (specific columns, COUNT(*), WHERE with AND/OR and operators `= != > < >= <= LIKE`, ORDER BY ASC/DESC, LIMIT + OFFSET), INSERT with a column list, UPDATE, and DELETE with WHERE (DELETE without WHERE is rejected), clear error messages (missing table/column, unknown syntax), `Ctrl+Enter` to run, query history, and a Saved Queries list — click a query to run it |
| **Realtime** | Subscribe/unsubscribe channels, presence (who is online), broadcast — broadcasts go to the broadcast log, the live log, and the realtime event list; table changes raise events on the Realtime page |
| **Edge Functions** | Layout with a function list on the left (name, slug, run count, last run) and a code editor on the right with line numbers and syntax highlighting (keywords, strings, numbers, comments), Save / Run / Delete buttons, a JSON arguments + output panel, and a function log. Function code runs in the browser with JSON arguments, a read-only table snapshot, and secrets — results or errors are shown, and run counts and last runs are recorded |
| **Edge Secrets** | A Secrets tab inside the Edge Functions page (and an entry in the DEVELOP section of the sidebar): a secret list with masked values, Show/Hide, Copy, Edit, and Delete buttons, and an add-secret form. Secrets are used in function code through the `secrets` object, such as `secrets.API_KEY` — the `check-api-key` function uses one. Values are stored in localStorage and are never shown in full unless Show is pressed |
| **RPC Explorer** | A list of RPC functions with their definitions shown as code, and calls with JSON arguments: user count, total stock value, profile search, table statistics, paid orders total, top posts |
| **Policies / RLS** | Add policies per table (actions SELECT/INSERT/UPDATE/DELETE/ALL, roles anon/authenticated/admin), enable/disable, delete |
| **Migrations** | A migration list with the SQL of each migration shown as code, create migrations, Apply runs the migration SQL (ALTER TABLE ADD COLUMN and simple CREATE TABLE) and reports success or failure, delete |
| **API Docs & Keys** | Project URL, anon key, service key (show/hide), regenerate keys, JavaScript code with the `@sally/baas-js` client, Python code, REST (curl) code, copy buttons |
| **Logs** | Every request and event is recorded, with GET / POST / ERROR / AUTH / SQL filters |
| **Backups** | Export all data as JSON and download the file (Blob download) — every recorded backup keeps a snapshot of the data, so Download in the backup list downloads the snapshot from when that backup was made, not the current data. Import from a file or from text, which replaces the data and reloads every page, a backup list with size and date, reset all project data |
| **Team & Roles** | Invite members (status "invited"), change roles (owner/admin/editor/viewer) with changes saved at once, remove members — the owner cannot be removed and the owner role cannot be changed |
| **Billing & Usage** | Database, storage, and API usage computed from the project data, a usage summary, and plan upgrades that change the plan name and its limits (PRO to Team: database/storage/API limits rise; Team to Enterprise rises again) |
| **Settings** | Change the project name & region, reset all project data |

### Accounts (login)

| Name | Email | Password | Role |
|---|---|---|---|
| Fikri | fikri@sallybaas.app | sally123 | owner |
| Rida | rida@sallybaas.app | sally123 | admin |
| Sally | sally@sallybaas.app | sally123 | editor |
| Budi | budi@sallybaas.app | sally123 | viewer |
| Dewi | dewi@sallybaas.app | sally123 | admin |
| Andi | andi@sallybaas.app | sally123 | viewer |
| Maya | maya@sallybaas.app | sally123 | editor |
| Kirana | kirana@sallybaas.app | sally123 | viewer |

The sidebar follows the signed-in role: owner/admin see everything,
editors do not see Team, Billing, or Settings, and viewers only see
Overview, Tables, SQL, API, and Logs. The sidebar role is shown in the
footer, and the rail state (slim or expanded) is saved in the browser.

## Sidebar rail

The sidebar is a slim 64px rail by default — icons with a tooltip on hover,
click an icon to open its page, and the active item is clearly marked. Use
the toggle button at the top of the sidebar to expand it to the full 260px
width with icons and labels. The rail state is saved in the browser. On
narrow screens the sidebar opens with the hamburger button and an overlay,
as a fallback.

## Running it

Open `index.html` directly in a browser, or run a local server:

```bash
# Python
python3 -m http.server 8000
# then open http://localhost:8000

# Node
npx serve .
```

No build step, no API key, no install.

## Desktop layout

This dashboard is built for PC/desktop screens: the rail sidebar, wide
grids, tables, and code editors are all tuned for a wide desktop layout.

## Structure

```
.
├── index.html        # Dashboard layout (sidebar, all pages)
├── css/
│   └── style.css     # Dark dashboard UI + code-box styling + rail sidebar
├── js/
│   └── app.js        # Local data engine + all feature logic
└── README.md
```

## How the engine works

`js/app.js` holds the engine:

- `seed()` — starting data: tables (profiles, posts, products, orders),
  users (with password hashes and roles), buckets, channels, functions,
  secrets, RPC definitions, policies, migrations, and team
- `save()` / `localStorage` — persistence under the key `sally_baas_v1`;
  data from an older version is filled in automatically when loaded
- `tick()` — the real-time traffic generator, every second, with the
  canvas chart — it keeps moving for promotion and review
- `highlight()` — the SQL tokenizer, turning code into colored spans
- `runSql()` — the SELECT (specific columns, COUNT(*), WHERE AND/OR,
  ORDER BY, LIMIT + OFFSET), INSERT, UPDATE, and DELETE parser, with
  clear errors
- `matchWhere()` / `evalCondition()` — WHERE matching with operators
  `=`, `!=`, `>`, `<`, `>=`, `<=`, and `like`
- `hashPassword()` / `checkPassword()` — SHA-256 through `crypto.subtle`,
  with a simple hash as fallback; a login with an older hash is upgraded
  to SHA-256
- `runFunction()` — function code runs through `new Function('args',
  'tables', 'secrets', code)` with a read-only table snapshot and a
  secrets map; errors are caught
- `highlightJs()` / `highlightFnCode()` — JavaScript syntax highlighting
  for the function editor, with line numbers and scroll sync
- `switchFnTab()` / `renderSecrets()` / `secretsMap()` — the Functions
  and Secrets tabs on the Edge Functions page; secrets are masked and can
  be shown, copied, edited, and deleted
- `renderSqlLibrary()` / `loadQuery()` — the Saved Queries list on the
  SQL page; clicking a query loads and runs it
- `renderRpcDefs()` — RPC definitions shown as code on the RPC page
- `renderApi()` — JavaScript, Python, and curl code on the API page
- `colDefHtml()` / `colTypeClass()` — code-style columns: column names
  and types colored like code tokens, used in the Table Editor, Schema,
  and Overview
- `downloadBackup()` — downloads the snapshot stored when the backup was
  made, not the current data
- `emptyState()` — tidy empty states for pages with no content yet
  (functions, secrets, tables, migrations, backups, channels), with
  explanatory text and an action button
- `applyMigrationSql()` — runs ALTER TABLE ADD COLUMN and simple
  CREATE TABLE against the project data
- `uploadFile()` / `previewFile()` / `downloadFile()` — small files are
  read as base64 (data URL) so they can be downloaded and previewed again
- `exportBackup()` / `importBackupFile()` / `importBackupText()` —
  backup and restore of all data as JSON (export downloads the file,
  import reloads the page)
- `emitRealtimeEvent()` — broadcasts and table changes go to the
  Realtime event list
- `applyRail()` / `toggleRail()` / `applyRoleFilter()` — the slim rail
  sidebar, its saved state, and role-based menu filtering
- `log()` — every action is recorded in Logs and the Live Log

## License

MIT — free to use & modify.
