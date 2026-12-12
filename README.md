# SpriteAI.io skill for coding agents

A skill that teaches Claude Code and other coding agents to make 2D game art with [SpriteAI.io](https://spriteai.io) — characters, animated sprite sheets, true pixel art, synced sound effects, icons, tilesets and UI kits — and import it into Godot, Unity, Phaser, GameMaker or RPG Maker.

It works with the SpriteAI.io MCP server (`https://spriteai.io/api/mcp`), available on every plan, Free included.

## Install

Claude Code (personal skills):

```bash
git clone https://github.com/spriteai-org/spriteai-skill ~/.claude/skills/spriteai
```

Then connect the server once:

```bash
claude mcp add --transport http --scope user spriteai https://spriteai.io/api/mcp
```

Other agents: see https://spriteai.io/agents.md for Cursor, Codex, VS Code, Windsurf, Zed and Gemini CLI.

## What it does

- Checks options and prices first, reuses existing characters and quotes jobs before spending credits.
- Exports with your engine's preset and writes the import code.
- Asks before spending over 40 credits unless that amount is already authorized.

## Check the live connection

Run `node scripts/check.mjs` from this folder with Node 20 or later. The public checks verify OAuth discovery and match the live tool directory against supported options. With a read-only API key available as `SPRITEAI_KEY`, the script also checks MCP initialization, every published input schema and a no-charge quote over both transports. It never submits a generation.

Use the [live tool directory](https://spriteai.io/api/v1/tools) to check arguments and [options](https://spriteai.io/api/v1/options) for current prices. Read [workflow details](references/workflows.md) for original images, direction approvals, item sheets, and exports.

## Links

- MCP & Agents guide: https://spriteai.io/agents
- REST API: https://spriteai.io/developers
- Engine import guides: https://spriteai.io/docs/engines

## License

MIT — see LICENSE.
