const SITE_ORIGIN = "https://mhshafi446-dot.github.io";

// Best-effort isolate-local throttle. Also configure a Cloudflare dashboard
// Rate Limiting rule because Worker isolates do not share this in-memory map.
const generationWindows = new Map();
function generationRateLimited(request, endpoint, limit) {
  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip) return false;
  const now = Date.now();
  const key = endpoint + "|" + ip;
  let window = generationWindows.get(key);
  if (!window || now - window.startedAt >= 60 * 60 * 1000) {
    window = { startedAt: now, count: 0 };
  }
  if (window.count >= limit) {
    generationWindows.set(key, window);
    return true;
  }
  window.count++;
  generationWindows.set(key, window);
  if (generationWindows.size > 5000) {
    for (const [k, value] of generationWindows) {
      if (now - value.startedAt >= 60 * 60 * 1000) generationWindows.delete(k);
    }
  }
  return false;
}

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

const HSC_BOOK_IDS = new Set([
  "bangla-1", "bangla-2", "english-1", "english-2", "ict",
  "physics-1", "physics-2", "chemistry-1", "chemistry-2", "math-1", "math-2"
]);

function validHscSet(pack) {
  if (!pack || !Array.isArray(pack.topics) || pack.topics.length < 4 || pack.topics.length > 8) return false;
  if (!Array.isArray(pack.questions) || pack.questions.length !== 50) return false;
  const topicNames = new Set(pack.topics.map(t => String(t).trim().toLowerCase()));
  if (topicNames.size !== pack.topics.length || [...topicNames].some(t => !t || t.length > 100)) return false;
  const seen = new Set();
  const difficulty = { Easy: 0, Moderate: 0, Challenging: 0 };
  for (const q of pack.questions) {
    if (!q || !["mcq", "number", "short", "written", "proof"].includes(q.type)) return false;
    if (typeof q.prompt !== "string" || q.prompt.trim().length < 12) return false;
    if (typeof q.topic !== "string" || !topicNames.has(q.topic.trim().toLowerCase())) return false;
    if (typeof q.answer !== "string" || !q.answer.trim()) return false;
    if (typeof q.solution !== "string" || q.solution.trim().length < 16) return false;
    if (typeof q.explanation !== "string" || q.explanation.trim().length < 8) return false;
    if (!Object.prototype.hasOwnProperty.call(difficulty, q.difficulty)) return false;
    difficulty[q.difficulty]++;
    if (q.type === "mcq") {
      if (!Array.isArray(q.options) || q.options.length !== 4 || !q.options.includes(q.answer)) return false;
      if (new Set(q.options).size !== 4 || q.options.some(o => typeof o !== "string" || !o.trim())) return false;
    }
    if (q.diagram && (
      typeof q.diagram.svg !== "string" || q.diagram.svg.length > 16000 ||
      typeof q.diagram.alt !== "string" || q.diagram.alt.trim().length < 4 ||
      typeof q.diagram.caption !== "string" || q.diagram.caption.trim().length < 4
    )) return false;
    const signature = q.prompt.trim().toLowerCase();
    if (seen.has(signature)) return false;
    seen.add(signature);
  }
  return difficulty.Easy === 15 && difficulty.Moderate === 25 && difficulty.Challenging === 10;
}

async function generateHscSet(body, env, request) {
  const bookId = typeof body.bookId === "string" ? body.bookId : "";
  const chapterId = typeof body.chapterId === "string" ? body.chapterId : "";
  const chapter = typeof body.chapter === "string" ? body.chapter.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const bookName = typeof body.bookName === "string" ? body.bookName.trim() : subject;
  const setNumber = Number(body.setNumber);
  if (!HSC_BOOK_IDS.has(bookId)) return json({ error: "Unknown HSC paper." }, 400);
  if (!/^[a-zA-Z0-9_-]{1,120}$/.test(chapterId) || !chapter || chapter.length > 180) return json({ error: "A valid chapter ID and title are required." }, 400);
  if (!subject || subject.length > 100 || !bookName || bookName.length > 140) return json({ error: "A valid subject and paper title are required." }, 400);
  if (!Number.isInteger(setNumber) || setNumber < 1 || setNumber > 200 || Number(body.questionCount) !== 50) {
    return json({ error: "Choose a set number from 1 to 200. Every set contains exactly 50 questions." }, 400);
  }

  const topics = Array.isArray(body.topics)
    ? body.topics.filter(t => typeof t === "string").map(t => t.trim()).filter(Boolean).slice(0, 8)
    : [];
  if (topics.some(t => t.length > 100)) return json({ error: "Topic names must be 100 characters or fewer." }, 400);

  const cacheKey = "levmath-hsc-" + bookId + "-" + chapterId + "-set-" + String(setNumber).padStart(3, "0");
  if (env.DAILY_QUESTION_CACHE) {
    try {
      const cached = await env.DAILY_QUESTION_CACHE.get(cacheKey, "json");
      if (cached && cached.bookId === bookId && cached.chapterId === chapterId &&
          Number(cached.setNumber) === setNumber && validHscSet(cached)) {
        return json({ ...cached, cacheMode: "shared", cacheHit: true });
      }
    } catch (error) {
      console.error("HSC KV read failed:", error);
    }
  }

  if (generationRateLimited(request, "/generate-hsc-set", 15)) {
    return json({ error: "This network has reached the hourly HSC set-generation limit. Please try again later." }, 429);
  }

  const language = bookId.startsWith("bangla-")
    ? "Bangla"
    : (bookId.startsWith("english-") || bookId === "ict"
      ? "English"
      : "clear English with standard HSC mathematical/scientific notation; add Bangla terminology only when it improves clarity");
  const suppliedTopics = topics.length ? topics.join(" | ") : "No topic list supplied: derive 4–8 accurate subtopics from the chapter title.";
  const isStem = ["physics-1", "physics-2", "chemistry-1", "chemistry-2", "math-1", "math-2"].includes(bookId);
  const formatMix = isStem
    ? "Aim for 20 MCQs, 15 numerical questions, 10 short-answer questions and 5 written/proof questions."
    : "Aim for 25 MCQs, 15 short-answer questions and 10 written/application questions; use proof questions only where the subject genuinely needs them.";
  const prompt = [
    "You are writing original, high-quality secondary-school practice questions for a student in Bangladesh's HSC programme.",
    "Create Set " + setNumber + " of a 200-set chapter bank. Return exactly 50 distinct questions for this single chapter.",
    "Paper: " + bookName + ". Subject: " + subject + ". Chapter: " + chapter + ".",
    "Write question text in " + language + ". Keep the level appropriate to HSC first-year/second-year learning, and test understanding and application rather than memorisation alone.",
    "Chapter topics to cover evenly: " + suppliedTopics,
    "Return 4 to 8 precise topic labels in the topics array. Every question must have exactly one topic field copied verbatim from that returned list. Distribute the 50 questions across the topics as evenly as possible; avoid leaving any topic untested.",
    "Difficulty distribution must be exact: 15 Easy, 25 Moderate, 10 Challenging. " + formatMix,
    "Every question must be self-contained, unambiguous and original. Do not copy or closely paraphrase any textbook, guidebook, board-paper or contest question. These are AI-generated practice questions, not official board questions.",
    "For each MCQ give exactly four distinct options and set answer to exactly one option. Numerical answers should be exact and include units where needed. Short answers should have one clear expected response. Written/proof questions should include key marking points in answer.",
    "For every question provide a correct answer, a clear step-by-step solution, and a separate concise explanation of the underlying concept or method. Independently check all calculations and the answer against the prompt.",
    "Where a diagram materially helps (for example geometry, vectors, graphs, waves, optics, circuits or scientific apparatus), include a diagram object with svg, alt and caption. Use only simple SVG elements: svg, g, line, rect, circle, ellipse, path, polyline, polygon, text and tspan. Use viewBox='0 0 640 360'. Do not use scripts, images, foreignObject, CSS, style attributes, links, event handlers or external resources. Diagrams are optional when they add no value.",
    "Return only the JSON object matching the supplied schema. Do not add markdown fences or commentary.",
    "Set number: " + setNumber + "."
  ].join("\n");

  const schema = {
    type: "OBJECT",
    properties: {
      topics: { type: "ARRAY", minItems: 4, maxItems: 8, items: { type: "STRING" } },
      questions: {
        type: "ARRAY", minItems: 50, maxItems: 50,
        items: {
          type: "OBJECT",
          properties: {
            type: { type: "STRING", enum: ["mcq", "number", "short", "written", "proof"] },
            difficulty: { type: "STRING", enum: ["Easy", "Moderate", "Challenging"] },
            topic: { type: "STRING" },
            prompt: { type: "STRING" },
            options: { type: "ARRAY", items: { type: "STRING" } },
            answer: { type: "STRING" },
            solution: { type: "STRING" },
            explanation: { type: "STRING" },
            diagram: {
              type: "OBJECT",
              properties: {
                svg: { type: "STRING" },
                alt: { type: "STRING" },
                caption: { type: "STRING" }
              },
              required: ["svg", "alt", "caption"]
            }
          },
          required: ["type", "difficulty", "topic", "prompt", "options", "answer", "solution", "explanation"]
        }
      }
    },
    required: ["topics", "questions"]
  };

  let upstream;
  try {
    upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema: schema, temperature: 0.45, maxOutputTokens: 30000 }
      })
    });
  } catch (error) {
    return json({ error: "Could not reach Gemini. Please retry shortly." }, 502);
  }
  if (!upstream.ok) {
    const details = await upstream.text();
    return json({ error: "Gemini request failed (" + upstream.status + ").", details: details.slice(0, 500) }, 502);
  }

  let payload;
  try { payload = await upstream.json(); } catch {
    return json({ error: "Gemini returned an unreadable response." }, 502);
  }
  const raw = payload.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("") || "";
  let generated;
  try { generated = JSON.parse(raw); } catch {
    return json({ error: "The generated set was not valid JSON. Please retry." }, 502);
  }
  if (!validHscSet(generated)) {
    return json({ error: "This set failed validation. It must contain 50 unique questions, cover 4–8 topics, include complete explanations and follow the 15/25/10 difficulty mix. Please retry." }, 502);
  }

  const result = {
    bookId, bookName, subject, chapterId, chapter, setNumber,
    topics: generated.topics.map(t => t.trim()),
    generatedAt: new Date().toISOString(),
    source: "Gemini AI",
    provenance: "Original AI-generated practice; not an official board question.",
    questions: generated.questions.map((q, i) => ({
      id: "hsc-" + bookId + "-" + chapterId + "-" + String(setNumber).padStart(3, "0") + "-" + String(i + 1).padStart(2, "0"),
      category: subject,
      topic: q.topic.trim(),
      type: q.type,
      difficulty: q.difficulty,
      prompt: q.prompt.trim(),
      options: q.type === "mcq" ? q.options : [],
      answer: q.answer.trim(),
      solution: q.solution.trim(),
      explanation: q.explanation.trim(),
      diagram: q.diagram || null,
      sourceType: "ai",
      sourceLabel: "AI-generated by Gemini",
      sourceReference: "Original LevMath practice · " + bookName + " · " + chapter + " · Set " + setNumber,
      sourceVerified: false
    }))
  };

  let cacheMode = "device-only";
  if (env.DAILY_QUESTION_CACHE) {
    try {
      await env.DAILY_QUESTION_CACHE.put(cacheKey, JSON.stringify(result));
      cacheMode = "shared";
    } catch (error) {
      console.error("HSC KV write failed:", error);
    }
  }
  return json({ ...result, cacheMode, cacheHit: false });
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
      return json({ ok: true, service: "LevMath practice generator", capabilities: ["olympiad", "hsc-chapter-sets"], hscSets: { setsPerChapter: 200, questionsPerSet: 50 } });
    }
    if (request.method !== "POST" || !["/generate", "/generate-hsc-set"].includes(url.pathname)) {
      return json({ error: "Use POST /generate or POST /generate-hsc-set." }, 404);
    }
    if (!env.GEMINI_API_KEY) return json({ error: "The Worker is missing its GEMINI_API_KEY secret." }, 503);

    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON request." }, 400); }
    if (url.pathname === "/generate-hsc-set") return generateHscSet(body, env, request);
    const date = typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date) ? body.date : "";
    if (!date) return json({ error: "A valid YYYY-MM-DD date is required." }, 400);

    const cacheKey = "levmath-olympiad-" + date;
    if (env.DAILY_QUESTION_CACHE) {
      const cached = await env.DAILY_QUESTION_CACHE.get(cacheKey, "json");
      if (cached && validSet(cached.questions)) return json(cached);
    }

    if (generationRateLimited(request, "/generate", 5)) {
      return json({ error: "This network has reached the hourly Olympiad generation limit. Please try again later." }, 429);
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
      upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent", {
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
