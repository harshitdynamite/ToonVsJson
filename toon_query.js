// toon_query.js
import fs from "fs";
import 'dotenv/config';
import OpenAI from "openai";
import { encode as tokenize } from "gpt-tokenizer";
import { encode as toonEncode } from '@toon-format/toon';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Pricing for gpt-4o-mini (USD per 1M tokens)
const INPUT_RATE_PER_M = 0.15;
const OUTPUT_RATE_PER_M = 0.60;

// Load JSON from file
const data = JSON.parse(fs.readFileSync("employees.json", "utf8"));

// Use the `@toon-format/toon` package to encode the employees data
// Wrap the array under the `employees` key, which matches the example usage
const toonString = toonEncode({ employees: data });

// Persist the encoded TOON string for inspection
fs.writeFileSync("toon_query.json", toonString, "utf8");

// Local token estimate for the TOON payload
const localTokens = tokenize(toonString).length;

async function run() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("Missing OPENAI_API_KEY environment variable.");
    process.exit(1);
  }

  const prompt = `
You are an HR analytics assistant.

Here is employee data in TOON format (a compact object representation):

${toonString}

Question:
1. Which department has the highest total salary?
2. What is that total?
3. Answer in one short paragraph.
`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }]
  });

  console.log("\n=== TOON QUERY RESULT ===\n");
  console.log(response.choices[0].message.content);

  // Handle multiple possible usage field names (modern and legacy)
  const usage = response.usage || {};
  const inputTokens = usage.prompt_tokens ?? usage.input_tokens ?? 0;
  const outputTokens = usage.completion_tokens ?? usage.output_tokens ?? 0;
  const totalTokens = usage.total_tokens ?? (inputTokens + outputTokens);

  const inputCost = (inputTokens * INPUT_RATE_PER_M) / 1_000_000;
  const outputCost = (outputTokens * OUTPUT_RATE_PER_M) / 1_000_000;
  const totalCost = inputCost + outputCost;

  console.log("\n--- Token + Cost Info (TOON) ---");
  console.log("Local TOON tokens (approx, payload only):", localTokens);
  console.log("OpenAI input tokens:", inputTokens);
  console.log("OpenAI output tokens:", outputTokens);
  console.log("OpenAI total tokens:", totalTokens);
  console.log(`Estimated input cost (USD):  $${inputCost.toFixed(6)}`);
  console.log(`Estimated output cost (USD): $${outputCost.toFixed(6)}`);
  console.log(`Estimated total cost (USD):  $${totalCost.toFixed(6)}\n`);
}

run().catch(err => {
  console.error("Error in toon_query:", err);
});
