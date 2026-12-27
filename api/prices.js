export default async function handler(req, res) {
  const sym = String(req.query.sym || "").toUpperCase();
  if (!/^[A-Z]{1,5}$/.test(sym)) return res.status(400).end();
  const r = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/" + sym +
    "?period1=1735689600&period2=1767225600&interval=1d",
    { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!r.ok) return res.status(502).end();
  const x = (await r.json()).chart.result[0];
  const out = {};
  x.timestamp.forEach((t, i) => {
    const c = x.indicators.quote[0].close[i];
    if (c != null) out[new Date(t * 1000).toISOString().slice(0, 10)] = Math.round(c * 100) / 100;
  });
  res.setHeader("Cache-Control", "s-maxage=86400");
  res.json(out);
}
