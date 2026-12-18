---
name: spriteai
description: Create, quote, and export 2D game assets through SpriteAI.io. Use for character designs, sprite animations, pixel art, inventory sets, tilesets, textures, backgrounds, UI kits, or engine import with the user's SpriteAI.io workspace.
---

# SpriteAI.io

## Connect and inspect

Use the hosted Streamable HTTP server at `https://spriteai.io/api/mcp`. For Claude Code run `claude mcp add --transport http --scope user spriteai https://spriteai.io/api/mcp` when the user wants to connect. Sign in with OAuth using the client's normal flow. For other clients see [connection instructions](https://spriteai.io/agents.md).

Use `get_account.billing` (REST `GET /api/v1/account`) to distinguish available and reserved credits, the paid period (`period`, `paid_until`), and the next expiring lot (`next_expiry`, null when none). When `next_action` calls for a payment review, direct the owner to [Plan & billing](https://spriteai.io/account/billing). Only use that first-party URL. The owner confirms payment, upgrades and renewal changes in the browser. Never request payment details, open a checkout on their behalf, or assume a return visit means payment cleared. Recheck the account and estimate before resuming any requested work.

Start with `tools/list`, `list_options` and `get_account`. The live schema defines accepted arguments. Use `list_motions` for the full preset library and any saved custom moves. To design from one to three uploaded references, use `create_character` with `words` and ordered `reference_file_ids`. Preserve the user’s image numbers in the brief. Import an original unchanged with `file_id` alone. For a new teammate, send the approved original file as `style_file_id` with a new description. See [workflow details](references/workflows.md) for grid inheritance, RPG west views, layered backgrounds and included texture maps. Prices and supported choices come from options. If tools look stale, refresh the connection and compare against [the live directory](https://spriteai.io/api/v1/tools). Run `node scripts/check.mjs` from this skill for a no-spend diagnostic. An optional scoped API key in `SPRITEAI_KEY` also checks authenticated MCP and REST quotes.

For [REST](https://spriteai.io/developers.md), use `https://spriteai.io/api/v1` and an API key from [Account](https://spriteai.io/account/api). Supply `Authorization: Bearer …` only to the matching SpriteAI.io endpoint. OAuth grants stay on the MCP resource, including its files and exports. Keep secrets out of chat, projects, logs and URLs. If the client hides its bearer token, use an authorized file-capable client or Studio for transfers.

## Control spending

- Quote **every** paid action with `dry_run: true` or `estimate_cost` using the same tool and arguments. The former wraps the quote in `estimate`. Check `credits`, `balance_after`, `executable` and `blockers`. Resolve missing approvals or insufficient credits first.
- Respect the user's total budget. Ask before spending more than 40 credits unless already authorized for that amount. Credits and dollars are different units. Never buy credits or repeat failed generations without authorization.
- For a new write, including free edits, view approval and export, create a fresh UUID. Use `operation_id` on MCP or `Idempotency-Key` on REST. On timeout, retry with the same ID and unchanged arguments. An uncertain submission is still pending. Avoid a second purchase.
- Read-only access supports reads, quotes and exports. Uploads and workspace edits require generate access. A quote alone never grants permission.

## Build an animation

1. Check `list_characters`, `get_character`, `list_styles` and `list_motions` before creating assets. Reuse the intended character and look. Use returned IDs, including for custom motions.
2. For a new design, quote `create_character`. Choose `fast` for a lower-cost draft or `pro` for detail. Optional `camera_angle` (`auto`, `side`, `top`, `iso`) sets projection independently of later direction choices. Check the actual quote before ordering. Studio's first-design promotion may differ from the API price.

```json
{"name":"Moss","words":"Round green forest courier with a yellow satchel","style":"pixel","pixel_size":32,"candidates":1,"quality":"pro","dry_run":true}
```

3. Submit with a UUID after approval, removing `dry_run`. For four candidates, inspect each returned look before choosing one. For existing artwork, follow [uploads](references/workflows.md#uploads).
4. Wait for the image, then fetch the latest character. Omit `facings` for a single animation using the current image. Use `source_image` to pick a ready image within the chosen look. No approval is needed for the original. See [directions and frames](references/workflows.md#directions-and-frames) for other directions.
5. Quote `animate` using `character`, optional `look`, a valid `motion`, and optional `facings`. Use `quality` of `fast` or `pro`, integer `frames` and millisecond `duration` per frame. Omit optional fields for API defaults. See [sound, batches and RPG walks](references/workflows.md#animation-options) for their constraints.
6. Use `wait_seconds` or follow the returned `next` calls. Prefer one `get_job` for the aggregate order or run. Poll separate jobs only when no aggregate covers them. Wait at least `poll_after_seconds` between checks. Fetch `get_character` after delivery or when a decision needs refreshed views. Check `isError` even on HTTP 200. Follow [recovery and spending](references/workflows.md#recovery-and-spending) for reauthorization, 429, 503 and resumed downloads. Stop on failure, cancellation or partial delivery and report what was delivered and refunded. For a partial batch, read each entry in `get_batch.progress` and keep the successful files. A `job.succeeded` webhook can still carry `data.status = "partial"`. Check that field and ask before spending credits on any retry. A completed job can precede its appearance in the workspace. If the receipt succeeded but the asset is still queued, refresh the asset for up to a minute. Keep the receipt ID and stop if the two still disagree. Never export unfinished clips. Check audio separately when requested.
7. Use `export_sheet` with `animations` containing the animation IDs, `engine` from options and a fresh UUID. Prefer the ZIP. Download only the returned ZIP URL or the listed files[].url using the same authorization on the matching host. For individual frames, follow [the returned frame list](references/workflows.md#frame-downloads). Never probe for the next frame. `save_to_project` returns instructions. Write files locally, validating paths and avoiding overwrites. Inspect atlas frame order, sizes, timings and alpha before wiring them into the game. Use nearest-neighbor filtering for pixel art. See [engine guides](https://spriteai.io/docs/engines.md).

For items, backgrounds, textures, tilesets or UI kits, use [asset workflows](references/workflows.md#items-and-world-assets). Report delivered paths, operation IDs, credits charged and any remaining issues.
