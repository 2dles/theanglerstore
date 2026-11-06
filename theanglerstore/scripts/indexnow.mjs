// Tell Bing (and the other IndexNow engines) that pages changed, instead of
// waiting for a crawl. Bing's index also feeds Microsoft Copilot.
// Run after a content deploy:  node scripts/indexnow.mjs
// With no arguments it submits every URL in the live sitemap; pass URLs to
// submit just those. The key file is public/939a6c12816e282683613fc42802ebf4.txt.

const HOST = "theanglerstore.com";
const KEY = "939a6c12816e282683613fc42802ebf4";

const urls = process.argv.slice(2);
if (urls.length === 0) {
  const xml = await (await fetch(`https://${HOST}/sitemap.xml`)).text();
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(m[1].trim());
}
const urlList = [...new Set(urls)].filter((u) => new URL(u).hostname === HOST).slice(0, 10000);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: submitted ${urlList.length} URLs, status ${res.status}`);
if (res.status !== 200 && res.status !== 202) process.exitCode = 1;
