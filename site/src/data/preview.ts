// Preview data comes from published descriptions; phase 4 replaces it with the content collections. Shorts titles and publication status are pending confirmation.
export interface Episode {
  id: string;
  slug: string;
  title: string;
  topic: string;
  figure: string;
  figurePrefix?: string;
  what: string;
  sourceLabel: string;
  sourceUrl: string;
  traceText: string;
  traceSourceLabel: string;
  image: string;
  tracerLabel: string;
}

export interface Short {
  id: string;
  title: string;
  note: string;
}

export interface MosaicFact {
  slot: number;
  title?: string;
  text?: string;
  sourceLabel?: string;
  action?: string;
}

export const EPISODES: Episode[] = [
  {
    id: 'EP006',
    slug: 'heartbleed',
    title:
      'A Few Bytes In, Up to 64 KB Out: The Missing Check Behind Heartbleed',
    topic: 'OpenSSL · CVE-2014-0160',
    figure: '64 KB',
    figurePrefix: 'UP TO ',
    what: "of a server's memory per heartbeat, sent back to a request a few bytes long.",
    sourceLabel: 'OpenSSL Security Advisory [S01]',
    sourceUrl: 'https://www.openssl.org/news/secadv/20140407.txt',
    traceText:
      'Up to 64 kilobytes of server memory per heartbeat, not a total.',
    traceSourceLabel: 'OpenSSL Security Advisory [S01]',
    image: 'ep006.jpg',
    tracerLabel: 'Heartbleed',
  },
  {
    id: 'EP005',
    slug: 'event-stream',
    title:
      'Downloaded Once, Then 114,753 Times: The npm Hijack Aimed at Bitcoin Wallet Keys',
    topic: 'npm · event-stream · flatmap-stream',
    figure: '114,753',
    what: 'downloads of flatmap-stream on September 10, 2018, after a single one on September 7.',
    sourceLabel: 'npm download statistics [S10]',
    sourceUrl:
      'https://api.npmjs.org/downloads/range/2018-09-01:2018-11-30/flatmap-stream',
    traceText:
      'Downloads of flatmap-stream on September 10, 2018, after a single one on September 7.',
    traceSourceLabel: 'npm download statistics, flatmap-stream [S10]',
    image: 'ep005.jpg',
    tracerLabel: 'event-stream',
  },
  {
    id: 'EP004',
    slug: 'log4shell',
    title:
      'One Chat Message, 10 out of 10: The Log4Shell Flaw That Sat for 8 Years',
    topic: 'Apache Log4j · CVE-2021-44228',
    figure: '10/10',
    what: 'CVSS severity score of CVE-2021-44228, the Log4Shell flaw.',
    sourceLabel: 'NVD, CVE-2021-44228 [S02]',
    sourceUrl: 'https://nvd.nist.gov/vuln/detail/CVE-2021-44228',
    traceText: 'CVSS severity score of CVE-2021-44228.',
    traceSourceLabel: 'NVD, CVE-2021-44228 [S02]',
    image: 'ep004.jpg',
    tracerLabel: 'Log4Shell',
  },
  {
    id: 'EP003',
    slug: 'crowdstrike',
    title: '21 Inputs, 20 Values: The Bug That Hit 8.5 Million Windows PCs',
    topic: 'CrowdStrike · Channel File 291',
    figure: '8.5M',
    what: 'Windows devices hit by the faulty update, as estimated by Microsoft.',
    sourceLabel: 'Official Microsoft Blog [S05]',
    sourceUrl:
      'https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/',
    traceText: 'Windows devices hit, as estimated by Microsoft.',
    traceSourceLabel: 'Official Microsoft Blog [S05]',
    image: 'ep003.jpg',
    tracerLabel: 'CrowdStrike',
  },
  {
    id: 'EP002',
    slug: 'php2shell',
    title: 'PHP2Shell: An Exploit Attempt 4 Days Before Disclosure',
    topic: 'PHP · CVE-2026-109618 and CVE-2026-109619',
    figure: '4 days',
    what: 'before public disclosure, AWS honeypots recorded an exploitation attempt.',
    sourceLabel: 'AWS Security Blog [S14]',
    sourceUrl:
      'https://aws.amazon.com/blogs/security/amazon-threat-intelligence-identifies-php2shell-exploitation-prior-to-public-disclosure-in-madpot/',
    traceText:
      'AWS MadPot honeypots recorded an exploitation attempt four days before public disclosure.',
    traceSourceLabel: 'AWS Security Blog [S14]',
    image: 'ep002.jpg',
    tracerLabel: 'PHP2Shell',
  },
  {
    id: 'EP001',
    slug: 'xz-backdoor',
    title:
      'Half a Second: How One Developer Caught the xz Backdoor (CVE-2024-3094)',
    topic: 'XZ Utils · CVE-2024-3094',
    figure: '0.5 s',
    what: 'extra on an SSH login that should take 0.3 seconds. That delay led to the xz backdoor.',
    sourceLabel: 'Andres Freund, oss-security [S01]',
    sourceUrl: 'https://www.openwall.com/lists/oss-security/2024/03/29/4',
    traceText: 'An SSH login that should take 0.3 seconds took 0.8.',
    traceSourceLabel: 'Andres Freund, oss-security [S01]',
    image: 'ep001.jpg',
    tracerLabel: 'xz backdoor',
  },
];

export const SHORTS: Short[] = [
  {
    id: 'SI-08',
    title: 'Windows and the 49.7-day limit',
    note: 'Short · file in preparation',
  },
  {
    id: 'SI-07',
    title: 'Mars Climate Orbiter',
    note: 'Short · file in preparation',
  },
  { id: 'SI-06', title: 'Therac-25', note: 'Short · file in preparation' },
  { id: 'SI-05', title: 'Knight Capital', note: 'Short · file in preparation' },
  {
    id: 'SI-04',
    title: 'Patriot at Dhahran',
    note: 'Short · file in preparation',
  },
  {
    id: 'SI-03',
    title: 'The year 2038 problem',
    note: 'Short · file in preparation',
  },
];

export const MOSAIC_FACTS: MosaicFact[] = [
  { slot: 1, title: 'Latest: Heartbleed', text: 'EP006 · CVE-2014-0160' },
  {
    slot: 6,
    text: "A missing bounds check in OpenSSL's heartbeat feature.",
    sourceLabel: 'source · OpenSSL advisory [S01]',
  },
  {
    slot: 8,
    text: 'Shipped March 14, 2012. Fixed April 7, 2014.',
    sourceLabel: 'source · OpenSSL timeline [S11]',
  },
  {
    slot: 19,
    text: 'Up to 64 KB per heartbeat, not a total.',
    sourceLabel: 'source · [S01] [S05]',
  },
  { slot: 24, action: 'Open the file' },
];

export const SITE = {
  youtubeUrl:
    import.meta.env.YOUTUBE_CHANNEL_URL ||
    'https://www.youtube.com/@BlackFaultLogs',
  youtubeHandle: '@BlackFaultLogs',
  instagramUrl: 'https://www.instagram.com/blackfault.vault/',
  instagramHandle: '@blackfault.vault',
  tiktokUrl: 'https://www.tiktok.com/@blackfault2',
  tiktokHandle: '@blackfault2',
  email: 'contact@blackfault.com',
};
