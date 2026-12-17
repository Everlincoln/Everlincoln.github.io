---
title: "Don't Let AI Recall Codes from Memory: Grounding, with MCCs as the Example"
description: A model can tell you "5812 = restaurants," but "roughly right" is wrong in financial data. Why reference-code facts must come from tool results.
pubDate: 2026-12-13
tags: [LLM, Grounding, Hallucination, Payments]
---

An **MCC (Merchant Category Code)** is the four-digit code card schemes assign to a merchant's line of business: 5812 for restaurants, 5411 for grocery stores, and so on. It affects interchange pricing, risk rules, and sometimes whether certain cards work at that merchant at all. It's a required field during merchant onboarding.

While testing an AI assistant, I asked something simple: "This merchant runs a restaurant. Which MCC should I pick?"

The model answered almost instantly: "5812 Eating Places, Restaurants." **It didn't make a single lookup.**

## The trouble with "roughly right"

5812 isn't wrong, but look closer:

- The name the model gave **doesn't match the wording** in the system's dropdown.
- Food service maps to more than one MCC (fast food has its own), and the model gave one without asking about the business.
- The answer came from training data, whose code list and wording may not match the list the company actually uses.

In casual chat, "roughly right" may be fine. In a financial system, operators **copy what the AI says into real merchant records**. A code that looks right but isn't in the list, or is the wrong pick, flows straight into pricing and risk.

## Why not just "read the page"?

The first instinct is to let the AI read the dropdown. In practice that fails:

- The dropdown closes on blur, so the options may not be in the DOM when the AI takes its snapshot.
- Large lists use **virtual scrolling**, so only a dozen of several hundred options are rendered.
- Options may lack standard accessibility attributes (like `role="option"`), so they're hard to identify reliably.
- Page snapshots usually cap the number of elements.

Reading the UI is how humans work. An AI needs a **structured, complete, queryable source**.

## The fix: a lookup API for large code lists

1. **Build lookups selectively.** Not every dropdown needs one, only large and important lists like MCCs, currencies and time zones, with keyword search.
2. **Expose it as a read-only tool**, so the AI calls it directly without human confirmation.
3. **Require codes to come from tool results.** Any code or ID in an answer must appear verbatim in this turn's tool output or page content.
4. **Fact-check every output, not just the final answer.** Tutorial steps, instructions and summaries go through the same check. The code most likely to slip through is the one mentioned in passing in a step-by-step guide.

## One source of truth

After adding the lookup, you often end up with two lists: one in the frontend dropdown, one behind the API. They match today, but nothing ties them together. Once someone edits only one, the dropdown and the AI disagree.

Two options:

- Point the frontend at the same API (preferred).
- Or add a cross-repo consistency test that fails CI when the lists drift apart.

**Everything you tell users should come from the same data.**

## Beyond MCCs

MCC is one example. Financial systems are full of reference codes: currency codes (ISO 4217), country codes, response codes, clearing bank codes. They have three things in common:

- Models seem to know them, because they appeared in training data.
- The exact version and wording are defined by **your system**.
- A wrong value costs you later, in transactions, reconciliation and compliance, not in the chat.

My rule for this kind of data is short: **AI can help you look it up, but it shouldn't remember it for you.**
