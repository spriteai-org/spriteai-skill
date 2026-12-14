---
name: spriteai
description: Make 2D game art with SpriteAI.io from a coding agent — consistent characters, animated sprite sheets (2–16 frames, 1–8 directions), true 16–128 px pixel art, optional synced WAV sound effects, item icons, tilesets, backgrounds and UI kits — and import them into Godot, Unity, Phaser, GameMaker or RPG Maker. Use when the user asks for sprites, a sprite sheet, a walk or attack animation, pixel art, game icons, a tileset or a game UI kit, or wants placeholder art replaced.
---

# SpriteAI.io for coding agents

SpriteAI.io is a hosted MCP server at `https://spriteai.io/api/mcp` (Streamable HTTP). It shares the user's characters, credits and exports with SpriteAI.io Studio. Full reference: https://spriteai.io/agents.md · REST API: https://spriteai.io/developers.md · engine import guides: https://spriteai.io/docs/engines.md

## 1. Make sure the server is connected

Look for SpriteAI.io tools such as `list_options`. If they are missing, connect the server:

- Claude Code: `claude mcp add --transport http --scope user spriteai https://spriteai.io/api/mcp`, then `/mcp` and sign in in the browser (OAuth). No API key is needed.
- Other clients (Cursor, Codex, VS Code, Windsurf, Zed, Gemini CLI, Claude app): follow https://spriteai.io/agents.md.
- Headless or CI: a scoped key from https://spriteai.io/account/api as `Authorization: Bearer <key>`. Read-only keys can list, quote and export; generating needs a generate key. Never write a key into the repository — use an environment variable.

## 2. Work in this order

1. `list_options` — quality tiers, frame ranges, true pixel grid sizes, engine presets, whether synced sound is offered, and the price of every tool. Use these values; do not assume.
2. `list_characters` before `create_character`. Reuse the user's existing hero so the same character stays the same.
3. `estimate_cost`, or `dry_run: true` on the paid tool, before any job over 20 credits. Ask the user before any job over 40 credits, and say the credits.
4. Generate: `create_character` (describe or upload; `pixel_size` 16–128 for true pixel art), then `animate` with the moves, directions and quality. Mirrored directions are free.
5. Wait with `wait_seconds`, or poll `get_job`. A failed job refunds its credits.
6. `export_sheet` with the project's engine preset. Exports and re-exports at another size are free.
7. Retry a request with the same `operation_id`. A repeated request is never charged twice.

## 3. Put the files in the project

- Read the atlas JSON before writing animation code: frame size, order, durations and facings come from it.
- Pixel art: import with nearest-neighbour filtering, no mipmaps, no compression. Unity: Filter Mode Point, Compression None, Pixels Per Unit = cell size. Godot 4: Texture Filter Nearest.
- Godot 4: `AnimatedSprite2D` + the exported `SpriteFrames` (`.tres`). Unity: the exported sheet sliced by cell size, or the `.spriteai` atlas. Phaser: `this.load.atlas(key, png, json)`. RPG Maker MZ/MV: copy `$Name.png` into `img/characters/`.
- Synced sound (when `list_options` offers it, charged once per move across its directions): the export has `audio/<move>.wav`. Play it on the clip's first frame. Its length matches one loop of the animation.
- Check each result’s warnings for frames or pieces to inspect. When get_batch returns partial, read progress, keep all successful files and report only the failed entries. Ask before spending credits on a retry.
- Keep a short note of what was generated (character, moves, credits) in the user's art README or commit message.

## 4. Good requests

- "Make a 48 px true pixel knight with walk and attack in 4 directions, export for Godot 4 and wire it to the player scene."
- "Give the existing hero a sword slash with a synced sound effect and play both in AnimatedSprite2D."
- "Make an RPG Maker MZ walking sheet for the innkeeper and drop it in img/characters."
- "Make a 32 px slime with idle and hop, then 12 matching item icons for the inventory."

## Rules

- Credits are the user's money: quote first, ask above 40 credits, and never loop generations to "try again" without asking.
- Generated files belong to the user. Do not upload source code, secrets or unrelated files.
- If a tool returns an error, show its message to the user. Do not retry a refused or failed paid job on your own.
