import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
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

function jpegDimensions(buffer) {
  if (buffer[0] !== 0xff || buffer[1] !== 0xd8) return null;
  const frameMarkers = new Set([
    0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce,
    0xcf,
  ]);
  let offset = 2;
  while (offset < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    offset += 1;
    while (buffer[offset] === 0xff) offset += 1;
    const marker = buffer[offset];
    offset += 1;
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > buffer.length) return null;
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length)
      return null;
    if (frameMarkers.has(marker)) {
      return {
        height: buffer.readUInt16BE(offset + 3),
        width: buffer.readUInt16BE(offset + 5),
      };
    }
    offset += segmentLength;
  }
  return null;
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
  const headers = readFileSync(join(output, '_headers'), 'utf8');
  const csp = headers.match(/^\s*Content-Security-Policy:\s*(.+)$/m)?.[1];
  assert(csp, 'CSP is missing from public/_headers');
  const scriptSrc = csp.match(/(?:^|;)\s*script-src\s+([^;]+)/)?.[1]?.trim();
  const connectSrc = csp.match(/(?:^|;)\s*connect-src\s+([^;]+)/)?.[1]?.trim();
  assert(
    scriptSrc === "'self' https://static.cloudflareinsights.com" &&
      connectSrc === "'self' https://cloudflareinsights.com",
    'CSP script-src and connect-src must contain only their approved sources',
  );
  assert(
    !/unsafe-(?:inline|eval)/i.test(csp),
    'CSP must not allow unsafe-inline or unsafe-eval',
  );
  assert(
    /^https:\/\/:project\.pages\.dev\/\*\r?\n\s+X-Robots-Tag:\s*noindex/im.test(
      headers,
    ) &&
      /^https:\/\/:version\.:project\.pages\.dev\/\*\r?\n\s+X-Robots-Tag:\s*noindex/im.test(
        headers,
      ),
    'noindex X-Robots-Tag is missing for one or more Pages hostname patterns',
  );
  const robots = readFileSync(join(output, 'robots.txt'), 'utf8');
  assert(
    robots.includes('User-agent: *') &&
      robots.includes('Allow: /') &&
      robots.includes('Sitemap: https://blackfault.com/sitemap.xml') &&
      !robots.includes('Disallow: /'),
    'robots.txt must allow crawling and point to the canonical sitemap',
  );
  console.log('PASS Pages headers and canonical robots.txt');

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
  assert(
    sitemap.includes('https://blackfault.com/privacy/'),
    'privacy page is missing from sitemap.xml',
  );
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
  assert(builtHtml.length > 0, 'build produced no HTML pages');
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
    const robotsMeta = content.match(
      /<meta\s+name="robots"\s+content="([^"]*)"/i,
    );
    if (path.endsWith(`${sep}404.html`)) {
      assert(robotsMeta?.[1] === 'noindex', `${path}: 404 must be noindex`);
    } else {
      assert(!robotsMeta, `${path}: content page must not contain robots meta`);
    }
    const canonical = content.match(
      /<link\s+rel="canonical"\s+href="([^"]+)"/i,
    )?.[1];
    const ogUrl = content.match(
      /<meta\s+property="og:url"\s+content="([^"]+)"/i,
    )?.[1];
    const ogImage = content.match(
      /<meta\s+property="og:image"\s+content="([^"]+)"/i,
    )?.[1];
    assert(
      canonical && ogUrl === canonical,
      `${path}: OG URL must match canonical`,
    );
    assert(
      ogImage?.startsWith('https://blackfault.com/'),
      `${path}: OG image must be an absolute canonical-domain URL`,
    );
    const ogImagePath = decodeURIComponent(new URL(ogImage).pathname).replace(
      /^\/+/,
      '',
    );
    const ogImageFile = join(cwd, 'dist', ogImagePath);
    assert(existsSync(ogImageFile), `${path}: generated OG image is missing`);
    const dimensions = jpegDimensions(readFileSync(ogImageFile));
    assert(
      dimensions?.width === 1200 && dimensions.height === 630,
      `${path}: generated OG image must be 1200x630`,
    );
    assert(
      /<meta\s+property="og:image:width"\s+content="1200"/i.test(content) &&
        /<meta\s+property="og:image:height"\s+content="630"/i.test(content),
      `${path}: OG image dimensions must be 1200x630`,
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

  const shortFallbackTemp = mkdtempSync(join(cwd, '.bf-short-no-og-'));
  const shortFallbackCard = join(shortFallbackTemp, 'short-no-og');
  const shortFallbackEpisode = join(shortFallbackTemp, 'ep001');
  const shortFallbackOut = 'dist-fixture-short-no-og';
  try {
    mkdirSync(shortFallbackCard, { recursive: true });
    mkdirSync(shortFallbackEpisode, { recursive: true });
    const shortCard = JSON.parse(
      readFileSync(
        join(cwd, 'src', 'content', 'videos', 'short01', 'web_card.json'),
        'utf8',
      ),
    );
    shortCard.id = 'SI-07';
    shortCard.slug = 'short-05-fixture-no-og';
    shortCard.short_number = 5;
    writeFileSync(
      join(shortFallbackCard, 'web_card.json'),
      JSON.stringify(shortCard),
    );
    cpSync(
      join(cwd, 'src', 'content', 'videos', 'short01', 'thumb.png'),
      join(shortFallbackCard, 'thumb.png'),
    );
    cpSync(
      join(cwd, 'src', 'content', 'videos', 'ep001', 'web_card.json'),
      join(shortFallbackEpisode, 'web_card.json'),
    );
    cpSync(
      join(cwd, 'src', 'content', 'videos', 'ep001', 'thumb.jpg'),
      join(shortFallbackEpisode, 'thumb.jpg'),
    );
    const fallbackContent = `./${relative(cwd, shortFallbackTemp)
      .split(sep)
      .join('/')}`;
    const fallbackBuild = build(fallbackContent, shortFallbackOut);
    assert(
      fallbackBuild.status === 0,
      `short without og.jpg failed to build:\n${fallbackBuild.stdout}\n${fallbackBuild.stderr}`,
    );
    const fallbackHtmlPath = join(
      cwd,
      shortFallbackOut,
      'videos',
      'short-05-fixture-no-og',
      'index.html',
    );
    const fallbackHtml = readFileSync(fallbackHtmlPath, 'utf8');
    assert(
      fallbackHtml.includes(
        'property="og:image:alt" content="BlackFault banner"',
      ),
      'short without og.jpg must use the default banner alt text',
    );
    const fallbackOgImage = fallbackHtml.match(
      /<meta\s+property="og:image"\s+content="([^"]+)"/i,
    )?.[1];
    assert(
      fallbackOgImage?.startsWith('https://blackfault.com/_astro/'),
      'short without og.jpg must use the generated default banner',
    );
    const fallbackImagePath = decodeURIComponent(
      new URL(fallbackOgImage).pathname,
    ).replace(/^\/+/, '');
    const fallbackImageFile = join(cwd, shortFallbackOut, fallbackImagePath);
    const fallbackDimensions = jpegDimensions(readFileSync(fallbackImageFile));
    assert(
      fallbackDimensions?.width === 1200 && fallbackDimensions.height === 630,
      'short fallback banner must be 1200x630',
    );
    console.log(
      'PASS short OG defaults to the 1200x630 banner when og.jpg is absent',
    );
  } finally {
    rmSync(shortFallbackTemp, { recursive: true, force: true });
    rmSync(join(cwd, shortFallbackOut), { recursive: true, force: true });
  }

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
