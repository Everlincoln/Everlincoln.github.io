---
title: Where Card Numbers Leak in Payment LLM Apps
description: The mask-then-restore trap, tool parameters, error logs, and full-width or Chinese-numeral bypasses. Notes for engineers building AI in finance.
pubDate: 2026-12-14
tags: [PCI DSS, LLM, Data Security, Payments]
---

Any AI product that touches payments runs into one hard line: **PCI DSS**. A card number (PAN) may be shown or logged with at most the first six digits (the BIN) and the last four. CVV, track data and PINs are never stored.

In traditional systems that rule lives mostly at the database and logging layers. Add an LLM and a card number suddenly has several new ways to travel. Here are the leak points I mapped while building an AI assistant for a payments operations console.

> Every card number below is a public scheme test number, e.g. `4111 1111 1111 1111`.

## Leak 1: mask, then restore

A natural design: when a user message arrives, replace long numbers with placeholders (say `[[num_1]]`) before the model sees them. When the model calls a tool, swap the placeholder back so the tool finds the right record.

The bug is that **the restore step never checks for card numbers again**:

- The model quotes `[[num_1]]` in its answer, it gets restored for display, and the full PAN is echoed back.
- The model puts the placeholder in a tool argument, it gets restored, and the real PAN is forwarded downstream.

**Principle: restoring is a new exit, and every exit needs its own check.** "We masked it on the way in" doesn't make it safe on the way out.

## Leak 2: read-only tools carry card numbers too

Many safeguards only watch write tools, because writes change data. But free-text parameters on read tools (a search `q`, say) can carry a PAN downstream just as well, and less visibly:

- A query passes through gateways and proxies before reaching the service, and **any hop may write access logs**.
- When forwarding fails, proxies often log the **full URL**, query string included.

Lesson: **validate at the first hop.** If only the final service checks, the earlier hops have already logged the number. A "proxies stay thin, no business logic" rule can have a narrow exception here: a data-protection check isn't business logic.

## Leak 3: digits that don't look like digits

Matching `\d{13,19}` is nowhere near enough. Users, or models, may write:

- Full-width digits: `４１１１１１１１…`
- Digits split by spaces, dashes, letters or zero-width characters: `4111-1111 1111x1111`
- Digits from other scripts, or circled numbers (①②③)
- Chinese numerals, including the formal financial forms: `四一一一…`, `肆壹壹壹…`

A more robust approach:

1. Unicode-normalise every digit form to `0-9`.
2. Strip separators and invisible characters, then evaluate.
3. Prefer strict rules, e.g. reject five or more consecutive digits, or more than 11 digits in total.
4. **Never echo the input in the rejection.** Otherwise the error response itself leaks.

If several services run the check, **share one set of test cases** so every layer agrees.

## Leak 4: observability itself

When debugging agents, it's tempting to dump the whole prompt, tool arguments and tool results into traces. In finance that's dangerous:

- Traces and logs are in PCI scope too, so **mask them too**.
- Log BIN + last four only, and never CVV, track data or PIN.
- Use structured JSON logs so redaction can be applied per field, instead of regex-scanning free text.

## A checklist

| Where | Question to ask |
|---|---|
| Input | Are long numbers masked before the model sees them? |
| Restore | Is the restored value re-checked for PANs? |
| Tool args | Are free-text params on read tools checked too? |
| First hop | Does validation happen at the very first hop? |
| Error paths | Can failure logs include full URLs or bodies? |
| Echo | Can rejection messages include the raw input? |
| Observability | Are traces and logs masked as well? |

## Takeaways

In an LLM app, data no longer follows a single request → database → response line. It moves between the model, tools, proxies and logs. Every new exit needs another check. In financial AI, security can't be bolted on at the end. It has to be part of how you design the data flow.
