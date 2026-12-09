"""Fills the repeated parts of the prototype (mosaic, bands, shorts, footer blocks).

Every figure and source below comes from the published description of each video
(the episode folder: EPxxx/06_publish/description.md). Titles are the recommended
option of each title.md; the creator must confirm the published title and video ID.
"""
import html
import pathlib
import sys

ROOT = pathlib.Path(__file__).parent
page = ROOT / "index.html"
s = page.read_text(encoding="utf-8")

EPISODES = [
    ("EP006", "ep006", "A Few Bytes In, Up to 64 KB Out: The Missing Check Behind Heartbleed",
     "OpenSSL · CVE-2014-0160", "64 KB",
     "Up to 64 kilobytes of server memory per heartbeat, not a total.",
     "OpenSSL Security Advisory [S01]", "https://www.openssl.org/news/secadv/20140407.txt", "ep006.html"),
    ("EP005", "ep005", "Downloaded Once, Then 114,753 Times: The npm Hijack Aimed at Bitcoin Wallet Keys",
     "npm · event-stream · flatmap-stream", "114,753",
     "Downloads of flatmap-stream on September 10, 2018, after a single one on September 7.",
     "npm download statistics, flatmap-stream [S10]", "https://api.npmjs.org/downloads/range/2018-09-01:2018-11-30/flatmap-stream", "#"),
    ("EP004", "ep004", "One Chat Message, 10 out of 10: The Log4Shell Flaw That Sat for 8 Years",
     "Apache Log4j · CVE-2021-44228", "10/10",
     "CVSS severity score of CVE-2021-44228.",
     "NVD, CVE-2021-44228 [S02]", "https://nvd.nist.gov/vuln/detail/CVE-2021-44228", "#"),
    ("EP003", "ep003", "21 Inputs, 20 Values: The Bug That Hit 8.5 Million Windows PCs",
     "CrowdStrike · Channel File 291", "8.5M",
     "Windows devices hit, as estimated by Microsoft.",
     "Official Microsoft Blog [S05]", "https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/", "#"),
    ("EP002", "ep002", "PHP2Shell: An Exploit Attempt 4 Days Before Disclosure",
     "PHP · CVE-2026-109618 and CVE-2026-109619", "4 days",
     "AWS MadPot honeypots recorded an exploitation attempt four days before public disclosure.",
     "AWS Security Blog [S14]", "https://aws.amazon.com/blogs/security/amazon-threat-intelligence-identifies-php2shell-exploitation-prior-to-public-disclosure-in-madpot/", "#"),
    ("EP001", "ep001", "Half a Second: How One Developer Caught the xz Backdoor (CVE-2024-3094)",
     "XZ Utils · CVE-2024-3094", "0.5 s",
     "An SSH login that should take 0.3 seconds took 0.8.",
     "Andres Freund, oss-security [S01]", "https://www.openwall.com/lists/oss-security/2024/03/29/4", "#"),
]

SHORTS = [
    ("SI-08", "Windows and the 49.7-day limit"),
    ("SI-07", "Mars Climate Orbiter"),
    ("SI-06", "Therac-25"),
    ("SI-05", "Knight Capital"),
    ("SI-04", "Patriot at Dhahran"),
    ("SI-03", "The year 2038 problem"),
]

e = html.escape

def band(ep):
    code, img, title, topic, fig, what, src, url, href = ep
    tid = f"tr-{code.lower()}"
    return (
        f'<li class="band rise">'
        f'<img src="assets/img/{img}.jpg" width="1280" height="720" alt="" loading="lazy">'
        f'<span class="id">{code}</span>'
        f'<div><a class="t" href="{href}"{"" if href != "#" else " data-sample"}>{e(title)}</a><span class="d">{e(topic)}</span></div>'
        f'<button class="trace" aria-controls="{tid}" aria-label="Trace {e(fig)}">{e(fig)}</button>'
        f'<div class="trace-out" id="{tid}"><p class="src">{e(what)}<br>source · <a href="{e(url)}" rel="noopener">{e(src)}</a></p></div>'
        f'</li>'
    )

def short(sh):
    code, name = sh
    return (f'<li class="band rise" data-sample><span></span><span class="id">{code}</span>'
            f'<div><span class="t">{e(name)}</span><span class="d">Short · file in preparation</span></div><span></span></li>')

# Mosaic: one image cut across a 6 x 4 board on desktop; five colour tiles replace pieces.
colour = {
    0: '<div class="tile c tile--2 rise"><h2 id="latest-h">Latest: Heartbleed</h2><p class="src">EP006 · 2014</p></div>',
    4: '<div class="tile c rise"><p>Shipped March 14, 2012. Fixed April 7, 2014.</p><p class="src">source · OpenSSL timeline [S11]</p></div>',
    9: '<div class="tile c rise"><span class="fig"><small>UP TO </small>64 KB</span><p>out, per heartbeat, from a request of a few bytes.</p></div>',
    14: '<div class="tile c rise"><p>A missing bounds check in OpenSSL\'s heartbeat feature.</p><p class="src">CVE-2014-0160</p></div>',
    23: '<a class="tile c tile--primary rise" href="ep006.html" style="text-decoration:none"><span class="go">Open the file</span><span aria-hidden="true" class="go">&#8594;</span></a>',
}
cells = []
for i in range(24):
    if i in colour:
        cells.append(colour[i]); continue
    c, r = i % 6, i // 6
    cells.append(f'<div class="m" aria-hidden="true" style="background-image:url(assets/img/ep006.jpg);background-position:{c*20}% {r*100/3:.4f}%"><span></span></div>')
desk = '<div class="mosaic desk">' + "".join(cells) + "</div>"

# Phone: the picture as a 3 x 4 board, then the colour tiles as their own pairs.
pcells = []
for i in range(12):
    c, r = i % 3, i // 3
    pcells.append(f'<div class="m" aria-hidden="true" style="background-image:url(assets/img/ep006.jpg);background-position:{c*50}% {r*100/3:.4f}%"><span></span></div>')
phone = ('<div class="mosaic phone">' + "".join(pcells) + "</div>"
         '<div class="mosaic-facts phone">' + "".join(colour[k].replace(' id="latest-h"', '') for k in (0, 9, 4, 14, 23)) + "</div>")
mosaic = desk + phone

letters = "BLACKFAULT"
heights = [78, 100, 64, 88, 72, 96, 70, 84, 62, 100]
blocks = '<div class="blocks" aria-hidden="true">' + "".join(
    f'<span class="{"f" if i >= 5 else ""}" style="height:{h}%">{ch}</span>' for i, (ch, h) in enumerate(zip(letters, heights))
) + '</div><p class="sr-only">BlackFault</p>'

s = s.replace("<!--MOSAIC-->", mosaic).replace("<!--BANDS-->", "".join(band(x) for x in EPISODES))
s = s.replace("<!--SHORTS-->", "".join(short(x) for x in SHORTS)).replace("<!--BLOCKS-->", blocks)
if "<!--" in s.replace("<!DOCTYPE", ""):
    sys.exit("placeholder left")
page.write_text(s, encoding="utf-8")
print("ok", len(s))
