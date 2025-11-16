# ToonVsJson Demo

This repository shows a small demo comparing sending raw JSON vs a TOON-encoded payload to OpenAI. It includes two scripts:

- `json_query.js` — sends the employees JSON to OpenAI and prints the answer and token/cost info.
- `toon_query.js` — encodes the same data using `@toon-format/toon`, sends that payload to OpenAI, and prints comparable info.

**Prerequisites**
- Node.js (recommended >= 18, tested on Node v22.x)
- An OpenAI API key with permissions to use the model referenced in the scripts.

**Files of interest**
- `employees.json` — sample dataset.
- `json_query.js` — JSON prompt flow.
- `toon_query.js` — TOON encode + prompt flow.
- `.env` — environment file (should contain `OPENAI_API_KEY`, see below).

**Security note**
- Do NOT commit your API key. This repo includes `.gitignore` with `.env` — keep it that way.

**Set your API key (project-level, recommended for local dev)**
1. Create `.env` in the project root with the following content (replace the placeholder):

```
OPENAI_API_KEY=sk-REPLACE_WITH_YOUR_KEY
```

2. Ensure `.env` is listed in `.gitignore` (this repo already adds it).

Alternatively, you can set the key for a single run without creating files:

```bash
OPENAI_API_KEY="sk-REPLACE_WITH_YOUR_KEY" node json_query.js
```

**Install dependencies**

Run from the project root:

```bash
npm install
```

This installs `openai`, `gpt-tokenizer`, `@toon-format/toon` and `dotenv` (the project already lists these as dependencies).

**Run the scripts**

1. Run the JSON-based query:

```bash
node json_query.js
```

2. Run the TOON-based query:

```bash
node toon_query.js
```

Each script will print:
- The model's short answer.
- Local token estimate for the payload.
- OpenAI usage tokens and an estimated cost (USD).

**Quick verification**
- After `npm install` and adding your key to `.env`, run both scripts. The expected answer for the bundled sample data is that the AI department has the highest total salary ($290,000).

**Troubleshooting**
- `ERR_MODULE_NOT_FOUND: Cannot find package 'dotenv'` — run `npm install`.
- `Missing OPENAI_API_KEY environment variable.` — set your key in `.env` or export it before running.
- `model_not_found` or `404` — your account may not have access to the model used; update the `model` field in the script to a model your account can access.

**Optional improvements**
- Add an `npm` script in `package.json` for convenience, e.g.:

```json
"scripts": {
  "start:json": "node json_query.js",
  "start:toon": "node toon_query.js"
}
```

- Create `compare_queries.js` to run both scripts sequentially and print a side-by-side summary.

**How to contribute**
- Open a PR with improvements or bug fixes.
- Do not add secrets to commits; use `.env` locally.

**License**
- MIT (or choose your preferred license)
