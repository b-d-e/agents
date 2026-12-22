# agents

Global instructions and tooling shared by my coding agents. This repo is a submodule of [dotfiles](https://github.com/b-d-e/dotfiles), whose `symlinks.sh` links it into place.

| File | Linked to | Used by |
|---|---|---|
| `AGENTS.md` | `~/.claude/CLAUDE.md`, `~/.codex/AGENTS.md`, `~/.gemini/AGENTS.md` | Claude Code, Codex, Antigravity (`agy`) |
| `settings.json` | merged into a real `~/.claude/settings.json` by `bin/sync-claude-settings` | Claude Code. Shared defaults plus managed hooks; its SessionStart hook runs `agents-sync`. |
| `bin/agents-sync` | `~/.local/bin/agents-sync` | all agents: pulls this repo and dotfiles, re-merges Claude settings, syncs agent notes. Rate-limited to once per 10 min. Run by Claude's SessionStart hook and by the `codex`/`agy` shell wrappers in dotfiles. |
| `bin/agent-note` | `~/.local/bin/agent-note` | all agents: a one-line progress log (see below) |
| `skills/<name>/` | `~/.claude/skills/`, `~/.codex/skills/`, `~/.gemini/config/skills/` via `bin/sync-skills` | all agents: reusable skills (e.g. `paper-report` for ICML/NeurIPS HTML reports) |

`CLAUDE.md` is a compatibility symlink to `AGENTS.md`.

`settings.json` is deliberately **not** symlinked: Claude Code writes machine-specific state into its settings (model, plugins, `autoMode`), and that must not end up in this public repo. `sync-claude-settings` treats `hooks` as managed (the shared definition of each event wins) and every other key as a default that local changes override.

## agent-note
Appends `- HH:MM · agent@host · [[project]] · message` to `YYYY-MM-DD <host>.md` in a git clone of a private notes repo, then pulls and pushes. Each host writes only its own files, so machines never conflict. On a host without a configured log it does nothing and exits 0.

Set up on a host:
```bash
git clone git@github.com:<you>/agent-notes.git ~/.local/share/agent-notes   # any path
mkdir -p ~/.config/agent-notes && echo ~/.local/share/agent-notes > ~/.config/agent-notes/dir
```
On shared machines, prefer a write-scoped deploy key for the notes repo over your personal key. `~/.config/agent-notes/host` (or `$AGENT_NOTES_HOST`) overrides the host label, which defaults to the short hostname; use it only where two machines can never write under the same label at the same time.
