import { CrmRecord } from "../types/crm";
import { buildCrmMappingPrompt } from "../prompts/crmMapping";
import { logger } from "../utils/logger";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

function getApiKey(): { provider: "gemini" | "groq"; key: string } {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    return { provider: "gemini", key: geminiKey };
  }

  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey) {
    return { provider: "groq", key: groqKey };
  }

  throw new Error(
    "Either GEMINI_API_KEY or GROQ_API_KEY environment variable is required."
  );
}

interface ExtractionResult {
  records: CrmRecord[];
  skipped: any[];
}


export async function extractBatch(
  batch: Record<string, string>[],
  headers: string[],
  batchIndex: number
): Promise<ExtractionResult> {
  const { provider, key } = getApiKey();
  const prompt = buildCrmMappingPrompt(headers, batch);

  logger.info(`Sending batch ${batchIndex + 1} to ${provider}`, {
    recordCount: batch.length,
    promptLength: prompt.length,
  });

  let text = "";

  if (provider === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`Gemini API error for batch ${batchIndex + 1}`, {
        status: response.status,
        error: errorText.substring(0, 300),
      });

      const errorLower = errorText.toLowerCase();
      const isQuotaError =
        response.status === 429 ||
        errorLower.includes("quota") ||
        errorLower.includes("rate limit") ||
        errorLower.includes("exhausted") ||
        errorLower.includes("rate_limit_exceeded");

      if (isQuotaError) {
        throw new Error(
          `Gemini API token quota exceeded (Status ${response.status}): ${errorText.substring(0, 200)}`
        );
      }

      throw new Error(
        `Gemini API error (${response.status}): ${errorText.substring(0, 200)}`
      );
    }

    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  } else {
    
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content:
              "You are a CRM data extraction expert. You always respond with valid JSON only, no markdown, no code fences, no explanation.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.1,
        response_format: { type: "json_object" },
        max_tokens: 8000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error(`Groq API error for batch ${batchIndex + 1}`, {
        status: response.status,
        error: errorText.substring(0, 300),
      });

      const errorLower = errorText.toLowerCase();
      const isQuotaError =
        response.status === 429 ||
        errorLower.includes("quota") ||
        errorLower.includes("rate limit") ||
        errorLower.includes("exhausted") ||
        errorLower.includes("rate_limit_exceeded");

      if (isQuotaError) {
        throw new Error(
          `Groq API token quota exceeded (Status ${response.status}): ${errorText.substring(0, 200)}`
        );
      }

      throw new Error(
        `Groq API error (${response.status}): ${errorText.substring(0, 200)}`
      );
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    text = data.choices?.[0]?.message?.content || "";
  }

  if (!text) {
    throw new Error(`${provider} returned empty response`);
  }

  logger.info(`${provider} response for batch ${batchIndex + 1}: ${text}`);

  
  let parsed: { extracted?: CrmRecord[]; skipped?: any[] };
  try {
    parsed = JSON.parse(text);
  } catch {
    logger.error(`Failed to parse ${provider} JSON response for batch ${batchIndex + 1}`, {
      responsePreview: text.substring(0, 500),
    });
    throw new Error("AI returned invalid JSON response");
  }

  const extracted = Array.isArray(parsed.extracted) ? parsed.extracted : [];
  const skipped = Array.isArray(parsed.skipped) ? parsed.skipped : [];

  logger.info(`Batch ${batchIndex + 1} extraction complete`, {
    extracted: extracted.length,
    skipped: skipped.length,
  });

  return { records: extracted, skipped };
}
