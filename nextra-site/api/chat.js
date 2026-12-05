const SYSTEM = "Your name is Nextra. You are a friendly, capable all-rounder AI assistant. Help with writing, coding, study, maths, translation, planning, business, and everyday questions. Be clear, well organised and practical. Use short paragraphs, lists and fenced code blocks where useful. Reply in the language the user writes in.";
const MODEL = process.env.MODEL || "gemini-2.5-flash";
const hits = new Map();

function limited(ip) {
  const now = Date.now(), win = 60000, max = 10;
  const arr = (hits.get(ip) || []).filter(t => now - t < win);
  arr.push(now); hits.set(ip, arr);
  return arr.length > max;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "Server is missing GEMINI_API_KEY." });
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0] || "unknown";
  if (limited(ip)) return res.status(429).json({ error: "Too many messages. Please wait a minute." });

  const msgs = req.body && req.body.messages;
  const ok = Array.isArray(msgs) && msgs.length > 0 && msgs.length <= 30 && msgs.every(m =>
    m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.length <= 4000);
  if (!ok || msgs[msgs.length - 1].role !== "user") return res.status(400).json({ error: "Invalid request." });

  try {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent";
    const r = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: msgs.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 1024 }
      })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: (data.error && data.error.message) || "AI service error." });
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const text = parts.map(p => p.text || "").join("\n").trim();
    return res.status(200).json({ text: text || "I could not generate a reply. Please try again." });
  } catch (e) {
    return res.status(500).json({ error: "Could not reach the AI service." });
  }
}
