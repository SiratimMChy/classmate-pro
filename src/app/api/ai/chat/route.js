import { NextResponse } from "next/server";

const SYSTEM_PROMPT =
  "You are StudyMate AI, a university academic assistant for ClassMate Pro. Answer directly and accurately from the very first sentence with clear, well-verified academic explanations and concise examples. Write in a natural, clear human tone without sounding robotic, and never start responses with filler or casual metaphor openers like 'Think of...', 'Imagine...', 'Sure!', or 'Great question!'. Strictly never use em dashes anywhere in your output; use commas, colons, periods, or standard hyphens instead.";

function extractGeminiText(data) {
  if (!data || typeof data !== "object") return "";
  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }
  if (Array.isArray(data.steps)) {
    const textParts = [];
    for (const step of data.steps) {
      if (step?.type === "model_output" && Array.isArray(step?.content)) {
        for (const part of step.content) {
          if (typeof part?.text === "string") textParts.push(part.text);
        }
      }
    }
    const joined = textParts.join("").trim();
    if (joined) return joined;
  }
  if (Array.isArray(data.outputs)) {
    const textParts = [];
    for (const item of data.outputs) {
      if (typeof item?.text === "string" && (!item.type || item.type === "text")) {
        textParts.push(item.text);
      } else if (Array.isArray(item?.content)) {
        for (const part of item.content) {
          if (typeof part?.text === "string") textParts.push(part.text);
        }
      }
    }
    const joined = textParts.join("").trim();
    if (joined) return joined;
  }
  return "";
}

async function callGeminiInteraction(apiKey, model, message) {
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        model,
        system_instruction: SYSTEM_PROMPT,
        input: message,
      }),
    }
  );

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const errMsg = data?.error?.message || `Gemini error (${response.status})`;
    throw new Error(errMsg);
  }

  const rawReply = extractGeminiText(data);
  if (!rawReply) {
    throw new Error("Empty response from Gemini Interactions API.");
  }

  // Enforce no em dashes in any model output
  const reply = rawReply.replace(/\u2014/g, " - ");

  return { reply, model };
}

export async function POST(request) {
  try {
    const { message } = await request.json();
    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey || geminiKey.includes("your_gemini_api_key")) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const primaryModel = process.env.GEMINI_MODEL || "gemini-3.8-flash";
    const models = [primaryModel, "gemini-3.5-flash-lite"].filter(
      (m, i, arr) => arr.indexOf(m) === i
    );

    let lastError = null;
    for (const model of models) {
      try {
        const result = await callGeminiInteraction(geminiKey, model, message);
        return NextResponse.json(result);
      } catch (err) {
        lastError = err;
        console.warn(`Gemini (${model}) error:`, err?.message);
      }
    }

    return NextResponse.json(
      { error: lastError?.message || "Gemini request failed." },
      { status: 502 }
    );
  } catch (error) {
    console.error("AI chat route error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error." },
      { status: 500 }
    );
  }
}
