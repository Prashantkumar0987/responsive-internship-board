// npm test. Needs src/logger.js, src/health.js and src/request-id.js wired into createApp (see RELEASE_STEPS.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { redact, createLogger, requestLogger } = require('../src/logger');
const { healthRouter } = require('../src/health');
const { requestId } = require('../src/request-id');
const { createApp } = require('../src/app');
const Database = require('better-sqlite3');
const fs = require('node:fs');
const path = require('node:path');
const dbSchema = fs.readFileSync(
  path.join(__dirname, '../database/schema.sql'),
  'utf8'
);

// Starts an app on a free port and closes it when the test ends, even if an assertion fails.
async function serve(t, app) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return `http://127.0.0.1:${server.address().port}`;
}
function createTestDb() {
  const db = new Database(':memory:');

  db.pragma('foreign_keys = ON');
  db.exec(dbSchema);

  const columns = db.prepare(
    'PRAGMA table_info(internships)'
  ).all();

  if (!columns.some(column => column.name === 'applications_open')) {
    db.exec(`
      ALTER TABLE internships
      ADD COLUMN applications_open INTEGER NOT NULL DEFAULT 1
    `);
  }

  const insert = db.prepare(`
    INSERT INTO internships (
      id, title, company, domain, location, work_mode,
      description, stipend, duration, skills
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const records = [
    ['INT001', 'Frontend Developer Intern', 'Tech Solutions', 'Full Stack Development', 'Remote', 'Remote', 'Frontend work', '8000/month', '3 Months', 'HTML, CSS, JavaScript'],
    ['INT002', 'React Developer Intern', 'Web Innovations', 'Full Stack Development', 'Kolkata', 'Hybrid', 'React work', '10000/month', '6 Months', 'React, JavaScript'],
    ['INT003', 'UI/UX Design Intern', 'Creative Studio', 'UI/UX', 'Remote', 'Remote', 'Design work', '6000/month', '3 Months', 'Figma'],
    ['INT004', 'Data Analyst Intern', 'Data Insights', 'Data Analytics', 'Bengaluru', 'On-site', 'Data work', '12000/month', '4 Months', 'Python, SQL'],
    ['INT005', 'Cyber Security Intern', 'Secure Networks', 'Cyber Security', 'Remote', 'Remote', 'Security work', '9000/month', '3 Months', 'Linux']
  ];

  const seed = db.transaction(items => {
    for (const item of items) insert.run(...item);
  });

  seed(records);

  return db;
}

test('redact hides sensitive keys at any depth and keeps the input unchanged', () => {
  const input = { user: { email: 'a@example.com', password: 'x', id: 7 }, headers: { authorization: 'Bearer t' },
    items: [{ token: 'abc', ok: true }], path: '/api/internships' };
  const copy = structuredClone(input);
  const out = redact(input);
  assert.deepEqual(out, { user: { email: '[redacted]', password: '[redacted]', id: 7 }, headers: { authorization: '[redacted]' },
    items: [{ token: '[redacted]', ok: true }], path: '/api/internships' });
  assert.deepEqual(input, copy);
  assert.equal(redact(null), null);
  assert.equal(redact('text'), 'text');
});

test('logger writes one JSON line per event and respects the level', () => {
  const lines = [];
  const log = createLogger({ write: (l) => lines.push(l), level: 'info', now: () => '2026-12-01T09:00:00.000Z' });
  log.debug('hidden');
  log.info('saved', { internship_id: 'INT-101', applicant_email: 'a@example.com' });
  assert.equal(lines.length, 1);
  assert.deepEqual(JSON.parse(lines[0]), { time: '2026-12-01T09:00:00.000Z', level: 'info', msg: 'saved', internship_id: 'INT-101', applicant_email: '[redacted]' });
});

test('request logger records path without the query string, status and duration', async (t) => {
  const lines = [];
  const app = express();
  app.use(requestId());
  app.use(requestLogger(createLogger({ write: (l) => lines.push(JSON.parse(l)) })));
  app.get('/x', (req, res) => res.status(201).send('ok'));
  const base = await serve(t, app);
  await fetch(`${base}/x?email=a@example.com`);
  const entry = lines.find((l) => l.msg === 'request');
  assert.equal(entry.path, '/x');
  assert.equal(entry.status, 201);
  assert.equal(typeof entry.duration_ms, 'number');
  assert.ok(entry.request_id);
  assert.ok(!JSON.stringify(lines).includes('a@example.com'));
});

test('health and ready', async (t) => {
  const db = createTestDb();
  const app = express();
  app.use(healthRouter(db, { version: '1.2.3' }));
  const broken = express();
  broken.use(healthRouter({ prepare() { throw new Error('disk gone'); } }));
  const a = await serve(t, app);
  const b = await serve(t, broken);
  const health = await (await fetch(`${a}/health`)).json();
  assert.equal(health.status, 'ok');
  assert.equal(health.data.version, '1.2.3');
  assert.equal((await fetch(`${a}/ready`)).status, 200);
  const notReady = await fetch(`${b}/ready`);
  assert.equal(notReady.status, 503);
  assert.equal((await notReady.json()).error.code, 'NOT_READY');
  assert.ok(!(await fetch(`${b}/ready`).then((r) => r.text())).includes('disk gone'), 'no internal details in the answer');
});

test('the real app exposes /api/health, /api/ready and X-Request-Id', async (t) => {
  const db = createTestDb();
  const base = await serve(t, createApp(db, { logger: createLogger({ write: () => {} }) }));
  const res = await fetch(`${base}/api/ready`);
  assert.equal(res.status, 200);
  assert.ok(res.headers.get('x-request-id'));
  const kept = await fetch(`${base}/api/health`, { headers: { 'x-request-id': 'trace-12345678' } });
  assert.equal(kept.headers.get('x-request-id'), 'trace-12345678');
  const unsafe = await fetch(`${base}/api/health`, { headers: { 'x-request-id': '<script>' } });
  assert.notEqual(unsafe.headers.get('x-request-id'), '<script>');
});
