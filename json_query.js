// json_query.js
import fs from "fs";
import 'dotenv/config';
import OpenAI from "openai";
import { encode as tokenize } from "gpt-tokenizer";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Pricing for gpt-4-mini (USD per 1M tokens)
const INPUT_RATE_PER_M = 0.15;
const OUTPUT_RATE_PER_M = 0.60;

// Load JSON from file
const data = JSON.parse(fs.readFileSync("employees.json", "utf8"));
const jsonString = JSON.stringify(data, null, 2);

// Local token estimate for the JSON payload (not whole prompt, but still useful)
const localTokens = tokenize(jsonString).length;

async function run() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("Missing OPENAI_API_KEY environment variable.");
    process.exit(1);
  }

  const prompt = `
You are an HR analytics assistant.

Here is employee data in JSON:

${jsonString}

Question:
1. Which department has the highest lowest salary?
2. What is that total?
`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }]
  });

  console.log("\n=== JSON QUERY RESULT ===\n");
  console.log(response.choices[0].message.content);

  // Different OpenAI SDKs/response types expose usage with different keys.
  // Common names: `prompt_tokens`, `completion_tokens`, `total_tokens`.
  // Older examples / other SDKs sometimes use `input_tokens` / `output_tokens`.
  const usage = response.usage || {};
  const inputTokens = usage.prompt_tokens ?? usage.input_tokens ?? 0;
  const outputTokens = usage.completion_tokens ?? usage.output_tokens ?? 0;
  const totalTokens = usage.total_tokens ?? (inputTokens + outputTokens);

  const inputCost = (inputTokens * INPUT_RATE_PER_M) / 1_000_000;
  const outputCost = (outputTokens * OUTPUT_RATE_PER_M) / 1_000_000;
  const totalCost = inputCost + outputCost;

  console.log("\n--- Token + Cost Info (JSON) ---");
  console.log("Local JSON tokens (approx, payload only):", localTokens);
  console.log("OpenAI input tokens:", inputTokens);
  console.log("OpenAI output tokens:", outputTokens);
  console.log("OpenAI total tokens:", totalTokens);
  console.log(`Estimated input cost (USD):  $${inputCost.toFixed(6)}`);
  console.log(`Estimated output cost (USD): $${outputCost.toFixed(6)}`);
  console.log(`Estimated total cost (USD):  $${totalCost.toFixed(6)}\n`);
}

run().catch(err => {
  console.error("Error in json_query:", err);
});
