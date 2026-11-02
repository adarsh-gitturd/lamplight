// Free model providers for Help, tried in order until one answers.
// Runs on Cloudflare Pages Functions and in src/serve.js. Free tiers stop at
// their limit instead of billing, so running out only means the next provider.

// Marks a request as a Help question, so this endpoint is not a general free model.
export const PROMPT_START = 'You are a pastoral Bible study helper';
const MAX_PROMPT = 14000;
export const validPrompt = p => typeof p === 'string' && p.startsWith(PROMPT_START) && p.length <= MAX_PROMPT;

const CLOUDFLARE_MODELS = ['@cf/google/gemma-4-26b-a4b-it', '@cf/zai-org/glm-4.7-flash', '@cf/meta/llama-3.1-8b-instruct-fp8-fast'];
// Left on, thinking uses up the token limit and the reply comes back empty.
const NO_THINKING = { chat_template_kwargs: { enable_thinking: false } };
const MODEL_TIMEOUT = 40000;
const GROQ_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const MAX_TOKENS = 1600;

const textOf = v => (typeof v === 'string' ? v : v == null ? '' : JSON.stringify(v));

async function cloudflare(ai, model, prompt) {
  const r = await ai.run(model, { messages: [{ role: 'user', content: prompt }], max_tokens: MAX_TOKENS, ...NO_THINKING });
  return textOf(r?.response ?? r?.choices?.[0]?.message?.content);
}

async function openAiCompatible({ url, key, model, tokens = MAX_TOKENS }, prompt) {
  const r = await fetch(`${url}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify({ model, max_tokens: tokens, messages: [{ role: 'user', content: prompt }] }),
  });
  if (!r.ok) throw new Error(`${model}: HTTP ${r.status}`);
  const d = await r.json();
  return textOf(d.choices?.[0]?.message?.content);
}

function providers(env) {
  const list = [];
  if (env.AI) for (const m of CLOUDFLARE_MODELS) list.push({ via: m.split('/').pop(), run: p => cloudflare(env.AI, m, p) });
  if (env.GROQ_API_KEY) {
    for (const model of GROQ_MODELS) {
      // these models spend tokens on reasoning before the answer
      list.push({ via: model.split('/').pop(), run: p => openAiCompatible({ url: 'https://api.groq.com/openai/v1', key: env.GROQ_API_KEY, model, tokens: 3000 }, p) });
    }
  }
  if (env.OPENROUTER_API_KEY && env.OPENROUTER_MODEL) {
    list.push({ via: env.OPENROUTER_MODEL.split('/').pop(), run: p => openAiCompatible({ url: 'https://openrouter.ai/api/v1', key: env.OPENROUTER_API_KEY, model: env.OPENROUTER_MODEL }, p) });
  }
  // any OpenAI-style server, such as Ollama on this computer
  if (env.LLM_BASE_URL && env.LLM_MODEL) {
    list.push({ via: env.LLM_MODEL, run: p => openAiCompatible({ url: env.LLM_BASE_URL, key: env.LLM_API_KEY, model: env.LLM_MODEL }, p) });
  }
  return list;
}

// Resolves to {text, via}, or null when no provider could answer.
export async function askFree(prompt, env) {
  for (const p of providers(env)) {
    try {
      const timeout = new Promise((_, no) => { setTimeout(() => no(new Error('timed out')), MODEL_TIMEOUT); });
      const text = (await Promise.race([p.run(prompt), timeout])).trim();
      if (text) return { text, via: p.via };
      console.error(`Help: ${p.via} returned nothing`);
    } catch (e) {
      console.error(`Help: ${p.via} failed: ${e.message}`);
    }
  }
  return null;
}
