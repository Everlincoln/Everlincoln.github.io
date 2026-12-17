---
title: "Making AI Agents Read Less: Field Selection vs. Programmatic Tool Calling"
description: When an agent calls back-office APIs, too much data means truncation, latency and wasted tokens. What each fix solves, and how to choose.
pubDate: 2026-12-16
tags: [AI Agent, LLM, Tool Use, Fintech]
---

While building an AI assistant for a payments operations console, the first engineering problem I hit wasn't "is the model smart enough?" It was that **the model was reading far too much data**.

## Where the problem comes from

Most of the APIs the assistant calls were originally built to render tables in the web UI. A merchant-list endpoint may return dozens of fields per row: ID, name, category code, city, currency, contact, fee rates and so on. The page needs all of them. An answer usually needs two or three.

Every extra column lands in the model's context, which has three costs:

- **Latency**: longer input, slower first token.
- **Cost**: every turn pays for columns nobody uses.
- **Correctness**: oversized results get truncated, the rows the model needed fall off the end, and it either makes more calls or answers wrongly.

## Fix #1: a `fields` parameter

The direct fix is to let the endpoint return only selected columns:

```http
GET /merchants?page=0&size=20&fields=code,name
```

A few design rules:

1. **Omitted means unchanged.** The frontend never sends it, so pages behave exactly as before, guarded by a regression test.
2. **Write the column filter once** as a shared helper that other endpoints can reuse.
3. **Reject unknown column names and return the valid ones.** Silently returning nulls is the worst outcome. A model that reads `undefined` doesn't throw an error. It just reaches a wrong conclusion.
4. **Document the selectable columns in the tool description.** The model never sees backend code. It only reads the spec.

This is cheap and makes every call smaller, but it has two blind spots:

- It picks **which columns**, not **which rows**.
- It makes each page thinner, but **not fewer**. 500 merchants at 20 per page is still 25 calls, all in context.

## Fix #2: Programmatic Tool Calling

The other approach: instead of having the model read page after page, let it **write a short program** that calls tools, paginates, filters and aggregates inside a sandbox, and **only returns the final result to the context**.

An analogy: today the model is a manager who gets handed a report one page at a time and does all the math himself. It's slow and error-prone. Programmatic tool calling gives him an assistant who flips the pages, adds things up, and hands over one slip with the answer.

It shines exactly where field selection can't help:

| Scenario | Example |
|---|---|
| Across many calls | Walk all 25 pages, then compute |
| Across endpoints | Join merchants with transactions |
| Arbitrary computation | "Top 10 merchants by volume last month": sum, sort, take N |

## Sandbox boundaries (non-negotiable in finance)

Running model-written code on your servers sounds risky because it is. My baseline:

- **Read-only**: only read tools are exposed inside the sandbox. Writes keep the "draft a confirmation card, a human clicks confirm" flow and are unreachable from code.
- **No egress**: no network, no filesystem, no timers, no state between runs.
- **Hard limits**: CPU time, memory, tool calls per program, output size.
- **Same identity**: tool calls carry the operator's own permissions and trace ID. The sandbox never escalates privilege.
- **Same redaction on the way out**: program output still goes through card-number masking. Code and traces may embed data as literals, so logs are masked too.
- **Data stays in-process**: never ship data to a third-party code-execution service for convenience.

For the runtime, a WebAssembly build of QuickJS fits well: no native deps, runs on ARM64 containers, supports memory limits and interrupts. Node's built-in `vm` module is **not** a security boundary and must not be used to isolate untrusted code.

## Prove it with an experiment

Programmatic calling isn't free: model-written code fails sometimes and needs a run-error-rewrite loop, and the extra step can add latency. So I'd run a controlled experiment before shipping:

- **Arms**: current setup vs. current setup + code tool, with the same model and the same tools.
- **Eval set**: about 20 real operator questions covering single-table filters, paginated aggregation, cross-endpoint joins and business-day bucketing, each run 5 times.
- **Metrics**: accuracy, tokens per turn, steps, P50/P95 latency, truncation count, consistency across runs, and code failure rate.
- **Gates**: zero card-number leaks and zero write bypasses. Without those, no other metric matters.

## Takeaways

It's not either/or:

- **Field selection** is the foundation. It's cheap and predictable, so start with the most-called, widest endpoints.
- **Programmatic tool calling** handles pagination, joins and computation, but only after the sandbox and the evals are solid.

For AI in finance, reading less isn't just a performance tweak. The less the model reads, the fewer chances it has to get things wrong or leak data.
