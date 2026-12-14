// Finds the newest post on a public X profile page and saves its ID to data/latest-post.json.
// No login, no API key. If anything goes wrong it keeps the last saved post and exits cleanly.
// Usage: node scripts/fetch-latest-post.mjs [handle]
import { readFile, writeFile, mkdir } from "node:fs/promises";

const HANDLE = process.argv[2] || process.env.X_HANDLE || "LiquidityLogic";
const OUT = new URL("../data/latest-post.json", import.meta.url);
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

// X post IDs encode their creation time.
const idToDate = (id) => new Date(Number((BigInt(id) >> 22n) + 1288834974657n)).toISOString();

// The post's own text is the first "full_text" in its timeline item (a quoted post comes later).
// Trailing t.co links (attached images or the quoted post) are dropped.
function postText(item) {
  const m = item.match(/"full_text":"((?:\\.|[^"\\])*)"/);
  if (!m) return "";
  let text;
  try { text = JSON.parse(`"${m[1]}"`); } catch { return ""; }
  return text
    .replace(/(\s*https:\/\/t\.co\/\w+)+\s*$/, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .trim();
}

async function readSaved() {
  try { return JSON.parse(await readFile(OUT, "utf8")); } catch { return null; }
}

async function main() {
  const saved = await readSaved();

  let html;
  try {
    const res = await fetch(`https://x.com/${HANDLE}`, { headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = await res.text();
  } catch (err) {
    console.log(`Could not load the profile page (${err.message}). Keeping the saved post.`);
    return;
  }

  // Read the timeline items on the profile's Posts tab (replies are not on that tab).
  // Keep only posts written by this account: reposts and links inside post text are skipped.
  // The post data sits inside a script string, so undo that one layer of escaping first.
  const page = html.replace(/\\(u[0-9a-fA-F]{4}|.)/g, (_, e) =>
    e.length === 5 ? String.fromCharCode(parseInt(e.slice(1), 16)) : ({ n: "\n", r: "\r", t: "\t" }[e] ?? e));
  const items = page.split('"client_event_info":{"component":"').slice(1);
  const posts = [];
  for (const item of items) {
    const component = item.slice(0, item.indexOf('"'));
    if (component !== "organic_tweets" && component !== "pinned_tweets") continue;
    const id = (item.match(/"rest_id":"(\d+)"/) || [])[1];
    const author = (item.match(/"screen_name":"(\w+)"/) || [])[1];
    const isRepost = item.includes('"retweeted_status_result"');
    const isReply = /"in_reply_to_status_id_str":"\d+"/.test(item);
    if (!id || !author || author.toLowerCase() !== HANDLE.toLowerCase() || isRepost || isReply) continue;
    posts.push({ id, text: postText(item) });
  }
  if (!posts.length) {
    console.log("No posts found on the page (X may have blocked the request). Keeping the saved post.");
    return;
  }

  const newest = posts.reduce((a, b) => (BigInt(b.id) > BigInt(a.id) ? b : a));
  if (saved && saved.id && BigInt(saved.id) >= BigInt(newest.id) && "text" in saved) {
    console.log(`No new post. Newest is still ${saved.id}.`);
    return;
  }

  const data = {
    handle: HANDLE,
    id: newest.id,
    url: `https://x.com/${HANDLE}/status/${newest.id}`,
    text: newest.text,
    postedAt: idToDate(newest.id),
    checkedAt: new Date().toISOString()
  };
  await mkdir(new URL("../data/", import.meta.url), { recursive: true });
  await writeFile(OUT, JSON.stringify(data, null, 2) + "\n");
  console.log(`New post saved: ${data.url} (posted ${data.postedAt})`);
}

main().catch((err) => { console.log(`Unexpected error: ${err.message}. Keeping the saved post.`); });
