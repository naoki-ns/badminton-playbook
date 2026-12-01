// logs/<年>/<YYYY-MM-DD>.md を読み、Good / Bad / Next Action を data/logs.json に集約する。
// 依存なし: node scripts/build-index.mjs
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, relative, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOGS_DIR = join(ROOT, 'logs');
const OUT = join(ROOT, 'data', 'logs.json');
const DATE_RE = /^(\d{4}-\d{2}-\d{2})\.md$/;

const SECTION_KEYS = [
    [/^good$/i, 'good'],
    [/^bad$/i, 'bad'],
    [/^(next\s*action|na)$/i, 'next_action'],
];
const META_KEYS = { '場所': 'place', '相手': 'partner', '調子': 'condition' };

async function walk(dir) {
    let entries;
    try { entries = await readdir(dir, { withFileTypes: true }); } catch { return []; }
    const files = [];
    for (const e of entries) {
        const p = join(dir, e.name);
        if (e.isDirectory()) files.push(...await walk(p));
        else if (DATE_RE.test(e.name)) files.push(p);
    }
    return files;
}

// サイトではプレーンテキストとして表示するので、強調などの記号だけ外す
function plain(text) {
    return text
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/__(.+?)__/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .trim();
}

export function parseLog(md) {
    const out = { title: '', place: '', partner: '', condition: '', good: [], bad: [], next_action: [] };
    let section = null;   // 'good' | 'bad' | 'next_action' | 'other' | null (見出し前)
    let current = null;   // 直近のトップレベル項目
    let inComment = false;

    for (const raw of md.replace(/\r\n?/g, '\n').split('\n')) {
        let line = raw;
        if (inComment) {
            if (line.includes('-->')) { inComment = false; line = line.slice(line.indexOf('-->') + 3); } else continue;
        }
        line = line.replace(/<!--.*?-->/g, '');
        if (line.includes('<!--')) { inComment = true; line = line.slice(0, line.indexOf('<!--')); }

        const h1 = /^#\s+(.+)$/.exec(line);
        if (h1) { if (!out.title) out.title = plain(h1[1]); continue; }
        const h = /^#{2,6}\s+(.+?)\s*#*$/.exec(line);
        if (h) {
            const name = plain(h[1]);
            const hit = SECTION_KEYS.find(([re]) => re.test(name));
            section = hit ? hit[1] : 'other';
            current = null;
            continue;
        }

        const item = /^(\s*)[-*+]\s+(.*)$/.exec(line);
        if (!item) continue;
        const indent = item[1].replace(/\t/g, '    ').length;
        const text = plain(item[2]);

        if (section === null) {
            const meta = /^([^:：]+)[:：]\s*(.*)$/.exec(text);
            const value = meta ? meta[2].trim() : '';
            // テンプレートの選択肢 (「😀 / 🙂 / 😐 / 😞」) が残ったままのものは未記入扱い
            const isTemplateChoices = /^(?:😀|🙂|😐|😞)(?:\s*\/\s*(?:😀|🙂|😐|😞))+$/u.test(value);
            if (meta && META_KEYS[meta[1].trim()] && !isTemplateChoices) out[META_KEYS[meta[1].trim()]] = value;
            continue;
        }
        if (section === 'other' || !text) continue;
        if (indent === 0 || !current) {
            current = { text, sub: [] };
            out[section].push(current);
        } else {
            current.sub.push(text);
        }
    }
    return out;
}

async function main() {
    const files = await walk(LOGS_DIR);
    const logs = [];
    for (const file of files) {
        const date = DATE_RE.exec(basename(file))[1];
        const parsed = parseLog(await readFile(file, 'utf8'));
        logs.push({ date, path: relative(ROOT, file).split('\\').join('/'), ...parsed });
    }
    logs.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.path.localeCompare(b.path)));

    // 中身が変わらないときは generated_at も据え置き、無駄なコミットを作らない
    let prev = null;
    try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
    const same = prev && JSON.stringify(prev.logs) === JSON.stringify(logs);
    const data = { generated_at: same ? prev.generated_at : new Date().toISOString(), logs };

    await mkdir(dirname(OUT), { recursive: true });
    await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
    console.log(`${logs.length} logs -> ${relative(ROOT, OUT)}${same ? ' (unchanged)' : ''}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    main().catch(err => { console.error(err); process.exit(1); });
}
