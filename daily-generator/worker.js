const SITE_ORIGIN = "https://mhshafi446-dot.github.io";

function json(data, status = 200, origin = SITE_ORIGIN) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, GET, OPTIONS",
      "access-control-allow-headers": "content-type",
      "vary": "Origin",
      "cache-control": "no-store"
    }
  });
}

function validSet(questions) {
  if (!Array.isArray(questions) || questions.length !== 30) return false;
  const counts = [0, 0, 0, 0, 0];
  const ids = new Set();
  for (const q of questions) {
    if (!q || ![1, 2, 3, 4, 5].includes(q.level)) return false;
    counts[q.level - 1]++;
    if (!["mcq", "number", "written", "proof"].includes(q.type)) return false;
    if (typeof q.prompt !== "string" || q.prompt.trim().length < 12) return false;
    if (typeof q.category !== "string" || !q.category.trim()) return false;
    if (typeof q.answer !== "string" || !q.answer.trim()) return false;
    if (typeof q.solution !== "string" || q.solution.trim().length < 20) return false;
    if (typeof q.explanation !== "string" || q.explanation.trim().length < 8) return false;
    if (q.type === "mcq") {
      if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 5) return false;
      if (!q.options.includes(q.answer)) return false;
      if (new Set(q.options).size !== q.options.length) return false;
    }
    const signature = q.prompt.trim().toLowerCase();
    if (ids.has(signature)) return false;
    ids.add(signature);
  }
  return counts.every(n => n === 6);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== SITE_ORIGIN) return json({ error: "Origin not allowed." }, 403, SITE_ORIGIN);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": SITE_ORIGIN,
          "access-control-allow-methods": "POST, GET, OPTIONS",
          "access-control-allow-headers": "content-type",
          "access-control-max-age": "86400",
          "vary": "Origin"
        }
      });
    }
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "LevMath daily Olympiad generator" });
    }
    if (request.method !== "POST" || url.pathname !== "/generate") {
      return json({ error: "Use POST /generate." }, 404);
    }
    if (!env.GEMINI_API_KEY) return json({ error: "The Worker is missing its GEMINI_API_KEY secret." }, 503);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
    const date = typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : "";
    if (!date) return json({ error: "A valid YYYY-MM-DD date is required." }, 400);

    const cacheKey = "levmath-olympiad-" + date;
    if (env.DAILY_QUESTION_CACHE) {
      const cached = await env.DAILY_QUESTION_CACHE.get(cacheKey, "json");
      if (cached && validSet(cached.questions)) return json(cached);
    }

    const prompt = [
      "Create an original high-quality mathematical olympiad daily paper for a strong secondary-school student.",
      "Return exactly 30 distinct questions, exactly 6 at each level 1, 2, 3, 4, and 5.",
      "Progression: level 1 foundations; level 2 core techniques; level 3 intermediate multi-step reasoning; level 4 advanced olympiad reasoning; level 5 challenging proof and synthesis.",
      "Use a balanced range of number theory, algebra, geometry, combinatorics, probability, sequences, inequalities, and logic.",
      "Mix MCQ, numerical, written-response, and proof questions. Every question must be self-contained and have one unambiguous correct result or a clearly stated proof target.",
      "For MCQ, provide 4 distinct options and set answer to exactly one option. For number, give a concise exact answer (fractions in lowest terms). For written and proof, give a short rubric-like answer/expected conclusion.",
      "Provide a mathematically correct, step-by-step solution and a brief learning explanation for every question. Independently verify calculations and avoid ambiguous wording.",
      "Do not use external copyrighted contest questions. Create original problems.",
      "Use the requested date only as the paper label; do not include the date in question text.",
      "Date: " + date
    ].join("\n");

    const schema = {
      type: "OBJECT",
      properties: {
        questions: {
          type: "ARRAY",
          minItems: 30,
          maxItems: 30,
          items: {
            type: "OBJECT",
            properties: {
              level: { type: "INTEGER" },
              category: { type: "STRING" },
              type: { type: "STRING", enum: ["mcq", "number", "written", "proof"] },
              prompt: { type: "STRING" },
              options: { type: "ARRAY", items: { type: "STRING" } },
              answer: { type: "STRING" },
              solution: { type: "STRING" },
              explanation: { type: "STRING" }
            },
            required: ["level", "category", "type", "prompt", "options", "answer", "solution", "explanation"]
          }
        }
      },
      required: ["questions"]
    };

    let upstream;
    try {
      upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", responseSchema: schema, temperature: 0.65, maxOutputTokens: 12000 }
        })
      });
    } catch {
      return json({ error: "Could not reach the question-generation service." }, 502);
    }
    if (!upstream.ok) {
      const details = await upstream.text();
      return json({ error: "Gemini request failed (" + upstream.status + ").", details: details.slice(0, 500) }, 502);
    }

    let payload;
    try { payload = await upstream.json(); } catch { return json({ error: "Gemini returned an unreadable response." }, 502); }
    const raw = payload.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";
    let generated;
    try { generated = JSON.parse(raw); } catch { return json({ error: "The generated paper was not valid JSON. Please retry." }, 502); }
    const questions = generated.questions;
    if (!validSet(questions)) return json({ error: "The generated paper failed quality checks (30 questions, six per level, valid answers and solutions). Please retry." }, 502);

    const result = {
      date,
      generatedAt: new Date().toISOString(),
      source: "Gemini AI",
      questions: questions.map((q, i) => ({
        id: "ai-" + date + "-" + String(i + 1).padStart(2, "0"),
        level: q.level,
        category: q.category.trim(),
        type: q.type,
        prompt: q.prompt.trim(),
        options: q.type === "mcq" ? q.options : [],
        answer: q.answer.trim(),
        solution: q.solution.trim(),
        explanation: q.explanation.trim()
      }))
    };
    if (env.DAILY_QUESTION_CACHE) {
      await env.DAILY_QUESTION_CACHE.put(cacheKey, JSON.stringify(result), { expirationTtl: 60 * 60 * 24 * 3 });
    }
    return json(result);
  }
};
