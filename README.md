<p align="center">
  <a href="https://opencode.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="OpenCode logo">
    </picture>
  </a>
</p>
<p align="center">The open source AI coding agent.</p>
<p align="center">
  <a href="https://opencode.ai/discord"><img alt="Discord" src="https://img.shields.io/discord/1391832426048651334?style=flat-square&label=discord" /></a>
  <a href="https://www.npmjs.com/package/@opencode/cli"><img alt="npm" src="https://img.shields.io/npm/v/@opencode/cli?style=flat-square" /></a>
  <a href="https://github.com/anomalyco/opencode/actions/workflows/release.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/anomalyco/opencode/release.yml?style=flat-square&branch=dev" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a> |
  <a href="README.vi.md">Tiếng Việt</a>
</p>

> [!NOTE]
> **This is a personal fork** of [anomalyco/opencode](https://github.com/anomalyco/opencode), tracking upstream. Everything not listed below matches upstream.

## What this fork adds

**A2A protocol v1.0 support.** OpenCode sessions act as A2A agents over HTTP. The server publishes an agent card at `/.well-known/agent-card.json` and accepts JSON-RPC `SendMessage` at `/api/experimental/a2a`. OpenCode maps each peer's `contextId` to a session ID in `~/.local/share/opencode/a2a.db`, so a remote peer such as a Hermes agent keeps one thread across calls instead of one-shot requests. A2A sessions run unattended and auto-allow every permission, so nobody has to approve their edits. When a thread's session is archived or deleted, the next message creates a fresh session that starts with a notice naming the earlier session, so the agent knows it continues prior work.

Enable with `OPENCODE_FLAGS=a2a` or `experimental.a2a` in config; the local and dev channels have it on by default. Outbound peers are configured under `experimental.a2a.peers`.

**Per-session auto-approve (yolo mode).** Each tab can flip between asking permission and auto-approving edits and commands. Run `/yolo` in the TUI, press `<leader>y`, or start with `opencode --yolo`. The setting applies per session, reverts on relaunch, and covers background tabs and subagent descendants. It never overrides an explicit `deny` rule. In headless `opencode run --yolo`, the runner auto-approves permission asks, cancels any question to the user, and tells the model to continue without an answer and state its assumptions, so autonomous runs never hang.

**Dropping the V1 legacy store.** The migration `20261126143000_drop_v1_legacy_tables` deletes the dead V1 tables (`session`, `message`, `part`, `todo`, `session_share`) once the `migration.v1-v2` import is recorded complete in `kv`; a database that has not imported its V1 history yet keeps every table and the migration is a no-op that says so. The first boot that runs the drop holds the database for roughly ten seconds with about 2.5GB reclaimed to the freelist - stop other opencode instances for that boot. Like all deletions, the file only shrinks after a `VACUUM`; expect the database file to settle around the size of its retained transcripts until then.

**Smaller TUI conveniences:**
- Thinking badge in the prompt metadata
- `<leader>[` and `<leader>]` navigate between user messages
- `<leader>o` goes back in tab history
- `@` mentions complete across the whole filesystem
- Clicking an inline image reveals its temp-file path

[![OpenCode Terminal UI](services/site/public/v1/docs/assets/lander/screenshot.png)](https://opencode.ai)

---

### Installation

```bash
# YOLO
curl -fsSL https://opencode.ai/v2/install | bash

# Package managers
npm i -g @opencode/cli@latest      # or bun/pnpm/yarn
brew install anomalyco/tap/opencode-v2 # macOS and Linux (recommended, always up to date)
brew install opencode              # macOS and Linux (official brew formula, updated less)
sudo pacman -S opencode            # Arch Linux (Stable)
paru -S opencode-beta              # Arch Linux (Latest from AUR)
mise use -g opencode               # Any OS
nix run github:anomalyco/opencode  # Nix
```

> [!TIP]
> Remove versions older than 0.1.x before installing.

### Desktop App (BETA)

OpenCode is also available as a desktop application. Download it from [opencode.ai/download](https://opencode.ai/download).

| Platform              | Download                           |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `opencode-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `opencode-desktop-mac-x64.dmg`     |
| Windows               | `opencode-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm`, or `.AppImage`     |

```bash
# macOS (Homebrew)
brew install --cask opencode-desktop
```

#### Installation Directory

The install script installs OpenCode to `$HOME/.opencode/bin`.

### Agents

OpenCode includes two built-in agents you can switch between with the `Tab` key.

- **build** - Default, full-access agent for development work
- **plan** - Read-only agent for analysis and code exploration
  - Denies file edits by default
  - Asks permission before running bash commands
  - Ideal for exploring unfamiliar codebases or planning changes

Also included is a **general** subagent for complex searches and multistep tasks.
This is used internally and can be invoked using `@general` in messages.

Learn more about [agents](https://opencode.ai/docs/agents).

### Documentation

For more info on how to configure OpenCode, [**head over to our docs**](https://opencode.ai/docs).

### Contributing

If you're interested in contributing to OpenCode, please read our [contributing docs](./CONTRIBUTING.md) before submitting a pull request.

### Building on OpenCode

If you are working on a project that's related to OpenCode and is using "opencode" as part of its name, for example "opencode-dashboard" or "opencode-mobile", please add a note to your README to clarify that it is not built by the OpenCode team and is not affiliated with us in any way.

---

**Join our community** [Discord](https://discord.gg/opencode) | [X.com](https://x.com/opencode)
