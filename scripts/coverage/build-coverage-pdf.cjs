/**
 * Builds docs/UDP-SRS-coverage-AR.pdf from docs/coverage/*.json.
 * An Arabic, right-to-left report: totals per document, then one card per requirement (id, status, the requirement
 * text, where it is in the POC and the note), then the extras that were reviewed.
 * Prints with headless Chrome or Edge. Run: node scripts/coverage/build-coverage-pdf.cjs
 * Set CHROME_PATH to use another browser.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..', '..');
const dir = path.join(root, 'docs', 'coverage');
const out = path.join(root, 'docs', 'UDP-SRS-coverage-AR.pdf');
const read = (file) => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));

const DOCUMENTS = [
  { code: 'SRS-SS-AUTHZ', title: 'خدمة التفويض (الإصدار 0.6)', req: 'req-SRS-SS-AUTHZ_Authorization_Service_SRS_Rev0.6.json', out: 'out-authz.json' },
  { code: 'FRS-UDP-UM', title: 'إدارة المستخدمين (الإصدار 1.0، 9 ديسمبر 2026)', req: 'req-FRS-UDP-UM_User_Management_FRS_V1.0.json', out: 'out-frs.json' },
  { code: 'SRS-SS-IAMAUTH', title: 'المتطلبات الوظيفية', req: 'IAMAUTH-FR.json', out: 'out-iam-fr.json' },
  { code: 'SRS-SS-IAMAUTH', title: 'الحالات والقواعد والمتطلبات الأخرى', req: 'IAMAUTH-OTHER.json', out: 'out-iam-other.json' },
];
const STATUS = {
  done: { label: 'منفّذ في النموذج', tone: 'done' },
  partial: { label: 'منفّذ جزئيًا', tone: 'partial' },
  backend: { label: 'خلفي: خارج واجهة النموذج', tone: 'backend' },
  info: { label: 'للعلم: لا يتطلب شاشة', tone: 'info' },
  todo: { label: 'لم يُنفَّذ', tone: 'todo' },
};
const ORDER = ['done', 'partial', 'todo', 'backend', 'info'];

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const docTitle = (d) => `<bdi dir="ltr">${esc(d.code)}</bdi> · ${esc(d.title)}`;
const count = (rows) => Object.fromEntries(ORDER.map((k) => [k, rows.filter((r) => r.status === k).length]));

function bar(c, total) {
  return `<div class="bar" role="img" aria-label="${ORDER.map((k) => `${STATUS[k].label} ${c[k]}`).join('، ')}">${ORDER.filter((k) => c[k])
    .map((k) => `<span class="bar__part bar__part--${k}" style="width:${((c[k] / total) * 100).toFixed(2)}%"></span>`)
    .join('')}</div>`;
}

function legend(c) {
  return `<ul class="legend">${ORDER.filter((k) => c[k]).map((k) => `<li><span class="dot dot--${k}"></span>${STATUS[k].label}: <b>${c[k]}</b></li>`).join('')}</ul>`;
}

const docs = DOCUMENTS.map((d) => {
  const reqs = new Map(read(d.req).map((r) => [r.id, r]));
  const rows = read(d.out).map((o) => ({ ...o, req: reqs.get(o.id) }));
  return { ...d, rows, c: count(rows) };
});
const all = docs.flatMap((d) => d.rows);
const totals = count(all);
const extras = read('out-extra.json');
const USED = ORDER.filter((k) => totals[k] > 0);
const today = new Date().toISOString().slice(0, 10);
const actionable = all.filter((r) => r.status !== 'backend' && r.status !== 'info');
const pct = Math.round((totals.done / actionable.length) * 100);

const card = (r) => {
  const s = STATUS[r.status] ?? STATUS.todo;
  return `<article class="card card--${s.tone}">
  <header class="card__head"><span class="card__id" dir="ltr">${esc(r.id)}</span>${r.req?.page ? `<span class="card__page">ص ${r.req.page}</span>` : ''}<span class="badge badge--${s.tone}">${s.label}</span></header>
  ${r.req?.text ? `<p class="card__req" dir="ltr" lang="en">${esc(r.req.text)}</p>` : ''}
  ${r.note ? `<p class="card__note">${esc(r.note)}</p>` : ''}
  ${r.where ? `<p class="card__where"><span>أين:</span> <code dir="ltr">${esc(r.where)}</code></p>` : ''}
</article>`;
};

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<title>تغطية متطلبات UDP في النموذج</title>
<style>
  @page { size: A4; margin: 16mm 14mm 18mm; }
  :root { --ink:#1d2433; --muted:#5b6475; --line:#d8dde6; --done:#1f7a4d; --partial:#b26b00; --todo:#b3261e; --backend:#4a5a78; --info:#6b7280; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", Tahoma, Arial, sans-serif; color: var(--ink); font-size: 10.5pt; line-height: 1.55; margin: 0; }
  h1 { font-size: 22pt; margin: 0 0 4mm; }
  h2 { font-size: 15pt; margin: 0 0 3mm; padding-bottom: 2mm; border-bottom: 2px solid var(--ink); }
  h3 { font-size: 12pt; margin: 5mm 0 2mm; }
  .muted { color: var(--muted); }
  .cover { page-break-after: always; }
  .kpi { display: flex; gap: 4mm; margin: 6mm 0; }
  .kpi div { flex: 1; border: 1px solid var(--line); border-radius: 3mm; padding: 4mm; }
  .kpi b { display: block; font-size: 20pt; }
  table { width: 100%; border-collapse: collapse; margin: 4mm 0; }
  th, td { border: 1px solid var(--line); padding: 2mm 3mm; text-align: start; vertical-align: middle; }
  th { background: #f2f4f8; }
  td.doc-name { width: 34%; }
  td.num { text-align: center; font-variant-numeric: tabular-nums; }
  .bar { display: flex; height: 4mm; border-radius: 2mm; overflow: hidden; background: #eef0f4; min-width: 40mm; }
  .bar__part--done, .dot--done { background: var(--done); }
  .bar__part--partial, .dot--partial { background: var(--partial); }
  .bar__part--todo, .dot--todo { background: var(--todo); }
  .bar__part--backend, .dot--backend { background: var(--backend); }
  .bar__part--info, .dot--info { background: var(--info); }
  .legend { list-style: none; padding: 0; margin: 2mm 0; display: flex; flex-wrap: wrap; gap: 2mm 6mm; }
  .dot { display: inline-block; width: 3mm; height: 3mm; border-radius: 50%; margin-inline-end: 1.5mm; vertical-align: middle; }
  section.doc { page-break-before: always; }
  .card { border: 1px solid var(--line); border-inline-start: 1.6mm solid var(--line); border-radius: 2mm; padding: 2.5mm 3.5mm; margin: 0 0 2.5mm; break-inside: avoid; }
  .card--done { border-inline-start-color: var(--done); }
  .card--partial { border-inline-start-color: var(--partial); }
  .card--todo { border-inline-start-color: var(--todo); }
  .card--backend { border-inline-start-color: var(--backend); }
  .card--info { border-inline-start-color: var(--info); }
  .card__head { display: flex; align-items: center; gap: 3mm; }
  .card__id { font-weight: 700; font-family: Consolas, "Segoe UI", monospace; }
  .card__page { color: var(--muted); font-size: 9pt; }
  .badge { margin-inline-start: auto; font-size: 8.5pt; padding: 0.5mm 2.5mm; border-radius: 10mm; color: #fff; }
  .badge--done { background: var(--done); } .badge--partial { background: var(--partial); } .badge--todo { background: var(--todo); }
  .badge--backend { background: var(--backend); } .badge--info { background: var(--info); }
  .card__req { margin: 1.5mm 0; color: var(--muted); font-size: 9pt; text-align: left; }
  .card__note { margin: 1.5mm 0; }
  .card__where { margin: 0; font-size: 9pt; color: var(--muted); }
  code { font-family: Consolas, monospace; font-size: 8.5pt; background: #f2f4f8; padding: 0 1mm; border-radius: 1mm; overflow-wrap: anywhere; }
  .extra p { margin: 1mm 0; }
</style>
</head>
<body>
<section class="cover">
  <h1>تغطية متطلبات UDP في نموذج إدارة الوصول</h1>
  <p class="muted">أُنشئ تلقائيًا من docs/coverage بتاريخ <span dir="ltr">${today}</span>. كل بند يذكر حالته في النموذج ومكانه وملاحظة بالعربية.</p>
  <div class="kpi">
    <div><b>${all.length}</b>متطلبًا في الوثائق الأربع</div>
    <div><b>${totals.done}</b>منفّذ في النموذج</div>
    <div><b>${totals.partial + totals.todo}</b>جزئي أو لم يُنفَّذ</div>
    <div><b>${pct}%</b>نسبة المنفّذ مما يخص الواجهة</div>
  </div>
  ${bar(totals, all.length)}
  ${legend(totals)}
  <h3>حسب الوثيقة</h3>
  <table>
    <thead><tr><th>الوثيقة</th>${USED.map((k) => `<th>${STATUS[k].label}</th>`).join('')}<th>المجموع</th><th>التوزيع</th></tr></thead>
    <tbody>${docs.map((d) => `<tr><td class="doc-name">${docTitle(d)}</td>${USED.map((k) => `<td class="num">${d.c[k]}</td>`).join('')}<td class="num">${d.rows.length}</td><td>${bar(d.c, d.rows.length)}</td></tr>`).join('')}</tbody>
  </table>
  <p class="muted">النموذج مشروعان: البوابة الخاصة للموظفين (udp-access-poc) والبوابة العامة (udp-public-portal-poc). المسارات التي تبدأ بـ <code dir="ltr">/admin</code> و<code dir="ltr">/scenarios</code> في البوابة الخاصة، والتي تبدأ بـ <code dir="ltr">/portal</code> و<code dir="ltr">/sign-in</code> في البوابة العامة.</p>
  <p class="muted">"خلفي" بند تنفّذه الخدمات الخلفية أو المنصة ولا يظهر في الواجهة؛ و"للعلم" نص وصفي أو قرار لا يتطلب شاشة. نسبة المنفّذ تُحسب من البنود الأخرى فقط.</p>
</section>
${docs.map((d) => `<section class="doc">
  <h2>${docTitle(d)}</h2>
  ${bar(d.c, d.rows.length)}
  ${legend(d.c)}
  ${ORDER.filter((k) => d.c[k]).map((k) => `<h3>${STATUS[k].label} (${d.c[k]})</h3>${d.rows.filter((r) => r.status === k).map(card).join('')}`).join('')}
</section>`).join('')}
<section class="doc">
  <h2>الإضافات التي رُوجعت (${extras.length})</h2>
  <p class="muted">ما أضافه النموذج دون أن تطلبه الوثائق، وما تقرر بشأن كل إضافة.</p>
  ${extras.map((e) => `<article class="card card--${e.status === 'done' ? 'done' : 'partial'} extra">
    <p><b>${esc(e.what)}</b></p>
    ${e.why ? `<p class="muted">${esc(e.why)}</p>` : ''}
    ${e.result ? `<p>النتيجة: ${esc(e.result)}</p>` : ''}
    ${e.where ? `<p class="card__where"><span>أين:</span> <code dir="ltr">${esc(e.where)}</code></p>` : ''}
  </article>`).join('')}
</section>
</body>
</html>`;

const browsers = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const browser = browsers.find((b) => fs.existsSync(b));
if (!browser) throw new Error('No Chrome or Edge found; set CHROME_PATH.');

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'udp-coverage-'));
const page = path.join(work, 'coverage.html');
fs.writeFileSync(page, html);
execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${path.join(work, 'profile')}`, `--print-to-pdf=${out}`, `file:///${page.replace(/\\/g, '/')}`], { stdio: 'ignore' });
fs.rmSync(work, { recursive: true, force: true });
console.log(`${path.relative(root, out)}: ${all.length} requirements, ${totals.done} done, ${totals.partial} partial, ${extras.length} extras`);
