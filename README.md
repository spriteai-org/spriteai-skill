# SpriteAI.io skill for coding agents

A skill that teaches Claude Code and other coding agents to make 2D game art with [SpriteAI.io](https://spriteai.io) — characters, animated sprite sheets, true pixel art, synced sound effects, icons, tilesets and UI kits — and import it into Godot, Unity, Phaser, GameMaker or RPG Maker.

It works with the SpriteAI.io MCP server (`https://spriteai.io/api/mcp`), available on every plan, Free included.

## Install

Claude Code (personal skills):

```bash
git clone https://github.com/spriteai-org/spriteai-skill ~/.claude/skills/spriteai-skill
```

Then connect the server once:

```bash
claude mcp add --transport http --scope user spriteai https://spriteai.io/api/mcp
```

Other agents: see https://spriteai.io/agents.md for Cursor, Codex, VS Code, Windsurf, Zed and Gemini CLI.

## What it does

- Checks options and prices first, reuses existing characters and quotes jobs before spending credits.
- Exports with your engine's preset and writes the import code.
- Asks before any job over 40 credits.

## Links

- MCP & Agents guide: https://spriteai.io/agents
- REST API: https://spriteai.io/developers
- Engine import guides: https://spriteai.io/docs/engines

## License

MIT — see LICENSE.
