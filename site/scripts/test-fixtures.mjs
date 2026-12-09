import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from 'node:fs';
import { join, relative, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

const cwd = process.cwd();
const output = join(cwd, 'dist-fixtures');
const cases = [
  ['http-url', 'R-https'],
  ['partial-evidence', 'R-evid'],
  ['contradicted', 'R-evid'],
  ['missing-source', 'R-src'],
  ['long-title', '100'],
  ['unknown-key', 'unexpected'],
  ['short-missing-number', 'R-short-number'],
  ['fact-hypothesis-claim', 'R-hyp:'],
  ['hyp-claim-wrong-status', 'R-hyp:'],
];

function build(contentDir, outDir) {
  return spawnSync(
    process.execPath,
    ['node_modules/astro/bin/astro.mjs', 'build', '--outDir', outDir],
    {
      cwd,
      encoding: 'utf8',
      env: {
        ...process.env,
        BF_CONTENT_DIR: contentDir,
        ASTRO_TELEMETRY_DISABLED: '1',
      },
    },
  );
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

try {
  const sourceFiles = [];
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.isFile()) sourceFiles.push(path);
    }
  };
  visit(join(cwd, 'src'));
  const forbiddenDirective = `set${':'}html`;
  for (const path of sourceFiles) {
    assert(
      !readFileSync(path, 'utf8').includes(forbiddenDirective),
      `forbidden Astro directive found in src/: ${path}`,
    );
  }
  rmSync(output, { recursive: true, force: true });
  const valid = build('./tests/fixtures/videos', 'dist-fixtures');
  assert(
    valid.status === 0,
    `valid XSS fixture build failed:\n${valid.stdout}\n${valid.stderr}`,
  );
  const htmlPath = join(output, 'videos', 'fixture-xss', 'index.html');
  assert(existsSync(htmlPath), 'XSS fixture output page is missing');
  const html = readFileSync(htmlPath, 'utf8');
  assert(
    !html.includes('data-play='),
    'no-ID fixture unexpectedly has a player button',
  );
  assert(
    html.includes('Video link coming soon'),
    'no-ID fixture notice is missing',
  );
  assert(
    html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'),
    'script text was not HTML escaped',
  );
  const structuralHtml = html.replace(/"[^"]*"/g, '""');
  assert(
    !/<[a-z][^>]*\son[a-z]+\s*=/i.test(structuralHtml),
    'XSS fixture produced an event-handler attribute',
  );
  const scriptTags = [...structuralHtml.matchAll(/<script\b[^>]*>/gi)].map(
    ([tag]) => tag,
  );
  const externalScripts = [
    ...html.matchAll(/<script\b[^>]*\bsrc="\/js\/[^"]+"[^>]*>/gi),
  ];
  assert(
    scriptTags.length === externalScripts.length &&
      scriptTags.every((tag) => /\bsrc=""/i.test(tag)),
    'XSS fixture produced an inline or unexpected script element',
  );
  assert(
    !/<img\b[^>]*\bsrc\s*=\s*x(?:\s|\/?>)/i.test(structuralHtml),
    'XSS fixture produced an img element with src=x',
  );
  const alt = html.match(/<img\b[^>]*\balt="([^"]*)"/i)?.[1] ?? '';
  const description =
    html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1] ?? '';
  assert(!alt.includes('&amp;lt;'), 'thumbnail alt is double escaped');
  assert(
    !description.includes('&amp;lt;'),
    'meta description is double escaped',
  );
  console.log('PASS XSS fixture is escaped');

  const indexHtml = readFileSync(join(output, 'videos', 'index.html'), 'utf8');
  const rss = readFileSync(join(output, 'rss.xml'), 'utf8');
  const sitemap = readFileSync(join(output, 'sitemap.xml'), 'utf8');
  const assertWellFormedXml = (xml, name) => {
    const stack = [];
    for (const [, closing, tag, selfClosing] of xml.matchAll(
      /<(\/)?([A-Za-z][\w:.-]*)\b[^>]*(\/)?\s*>/g,
    )) {
      if (closing) {
        assert(stack.pop() === tag, `${name}: XML tag ${tag} is unmatched`);
      } else if (!selfClosing) {
        stack.push(tag);
      }
    }
    assert(
      stack.length === 0,
      `${name}: XML tags remain open: ${stack.join(', ')}`,
    );
  };
  assertWellFormedXml(rss, 'rss.xml');
  assertWellFormedXml(sitemap, 'sitemap.xml');
  assert(
    rss.includes('&lt;script&gt;alert(1)&lt;/script&gt;'),
    'RSS title did not escape XSS markup',
  );
  assert(
    !indexHtml.includes('fixture-unpublished') &&
      !rss.includes('fixture-unpublished') &&
      !sitemap.includes('fixture-unpublished') &&
      !existsSync(join(output, 'videos', 'fixture-unpublished', 'index.html')),
    'unpublished card leaked into a page, feed, or sitemap',
  );
  console.log('PASS XML output and unpublished card filtering');

  const builtHtml = [];
  const visitBuiltHtml = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visitBuiltHtml(path);
      else if (entry.isFile() && path.endsWith('.html')) builtHtml.push(path);
    }
  };
  visitBuiltHtml(join(cwd, 'dist'));
  for (const path of builtHtml) {
    const content = readFileSync(path, 'utf8');
    assert(
      !/\sstyle\s*=/i.test(content),
      `${path}: inline style attribute found`,
    );
    assert(!/<style\b/i.test(content), `${path}: inline style element found`);
    assert(
      !/<script\b(?![^>]*\bsrc=)[^>]*>/i.test(content),
      `${path}: inline script element found`,
    );
  }
  const linksPage = readFileSync(
    join(cwd, 'dist', 'links', 'index.html'),
    'utf8',
  );
  assert(
    !linksPage.includes('data-sample'),
    'links page still has sample markers',
  );
  assert(
    linksPage.includes('https://www.instagram.com/blackfault.vault/') &&
      linksPage.includes('https://www.tiktok.com/@blackfault2'),
    'links page is missing confirmed social URLs',
  );
  console.log(
    'PASS built HTML has no inline styles or scripts and links use real social URLs',
  );

  for (const [name, expected] of cases) {
    const temp = mkdtempSync(join(cwd, '.bf-content-'));
    try {
      cpSync(
        join(cwd, 'tests', 'fixtures', 'videos', 'invalid', name),
        join(temp, name),
        { recursive: true },
      );
      const contentDir = `./${relative(cwd, temp).split(sep).join('/')}`;
      const result = build(contentDir, `dist-fixture-${name}`);
      const log = `${result.stdout}\n${result.stderr}`;
      assert(
        result.status !== 0,
        `${name}: invalid fixture unexpectedly built successfully`,
      );
      assert(
        log.toLowerCase().includes(expected.toLowerCase()),
        `${name}: expected failure to mention ${expected}; output:\n${log}`,
      );
      const diagnostic = log
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line.toLowerCase().includes(expected.toLowerCase()));
      console.log(`PASS ${name}: ${diagnostic}`);
    } finally {
      rmSync(temp, { recursive: true, force: true });
      rmSync(join(cwd, `dist-fixture-${name}`), {
        recursive: true,
        force: true,
      });
    }
  }
} finally {
  rmSync(output, { recursive: true, force: true });
}
