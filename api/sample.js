// Vercel serverless function: writes Dr. Okafor's journal note with Claude.
// The API key lives only on the server, in the Vercel project's Environment Variables as ANTHROPIC_API_KEY.
// Without that variable the game still works; it writes a built-in note instead.
module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "post_only" }); return; }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) { res.status(503).json({ error: "no_key" }); return; }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const prompt = body && body.prompt;
  // Only the game's own journal prompt is accepted, so the key can't be used for anything else.
  if (typeof prompt !== "string" || prompt.length > 6000 || prompt.indexOf("You are Dr. Ada Okafor") !== 0) { res.status(400).json({ error: "bad_prompt" }); return; }
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5", max_tokens: 300, messages: [{ role: "user", content: prompt }] })
    });
    const j = await r.json();
    if (!r.ok) { res.status(r.status === 429 ? 429 : 502).json({ error: (j && j.error && j.error.type) || "upstream" }); return; }
    const text = (j.content || []).filter(function (c) { return c.type === "text"; }).map(function (c) { return c.text; }).join("").trim();
    res.status(200).json({ text: text });
  } catch (e) { res.status(502).json({ error: "upstream" }); }
};
