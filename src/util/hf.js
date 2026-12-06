// Hugging Face Inference Providers, called straight from the browser.
// shortcut: REACT_APP_HF_TOKEN ships inside the JS bundle, so anyone can read it.
// Use a fine-grained token with only "Make calls to Inference Providers"; move calls behind a server proxy before real traffic.
const TOKEN = process.env.REACT_APP_HF_TOKEN;
const ROUTER = "https://router.huggingface.co";
export const CHAT_MODEL = process.env.REACT_APP_HF_MODEL || "google/gemma-4-26B-A4B-it";

// Off unless explicitly enabled: only switch on after the features were verified end-to-end with this token and model.
export const hasHF = Boolean(TOKEN) && process.env.REACT_APP_AI_ENABLED === "true";

async function post(path, body) {
  if (!TOKEN) throw new Error("AI is not configured (missing REACT_APP_HF_TOKEN).");
  const res = await fetch(ROUTER + path, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`AI request failed (${res.status}). Please try again.`);
  return res.json();
}

// Models sometimes wrap JSON in prose, code fences or <think> blocks: take the outermost {...}.
export function parseJSON(text = "") {
  const match = text.replace(/<think>[\s\S]*?<\/think>/g, "").match(/\{[\s\S]*\}/);
  if (!match) throw new Error("The AI reply was not understood. Please try again.");
  return JSON.parse(match[0]);
}

// Chat (text or image) that must answer with a JSON object.
export async function chatJSON(messages) {
  const data = await post("/v1/chat/completions", { model: CHAT_MODEL, messages, max_tokens: 500, temperature: 0.2 });
  return parseJSON(data.choices?.[0]?.message?.content);
}
