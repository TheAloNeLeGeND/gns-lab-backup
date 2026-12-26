# Gns WIFI LAB 3.0 — Backup Repository

Private backup repository for my portable Android Termux + StrykerOSS wireless networking lab.

## Repository Structure

```text
gns-lab-backup/
├── termux/
│   ├── .zshrc                 # Zsh shell configuration & aliases
│   ├── .lab_banner.sh         # Custom terminal startup banner
│   ├── .hud_root.sh           # Root helper for the Web HUD
│   ├── lab-hud.js             # Node.js local Web HUD (127.0.0.1:8080)
│   ├── .termux/               # Termux properties & shell settings
│   ├── bin/
│   │   ├── hydra-lab          # Stryker chroot Hydra wrapper
│   │   ├── stryker-menu       # Unified lab launcher
│   │   └── lab-sync           # 1-command backup & push script
│   ├── lab/                   # Custom lab tools & workspace
│   ├── hydra-logs/            # Local session logs
│   └── pkg-list.txt           # Installed Termux packages manifest
├── stryker/                   # Synced Stryker reports & configs
└── .gitignore                 # Excludes auth tokens, keys, caches & archives
```

## Syncing Updates

Run the built-in sync command from anywhere in Termux to pull the latest configs, scripts, package list, and Stryker data, then push to GitHub:

```bash
lab-sync
```

## Quick Restore (Fresh Setup)

1. Install Termux and authenticate GitHub CLI (`gh auth login`).
2. Clone this repository:
   ```bash
   gh repo clone TheAloNeLeGeND/gns-lab-backup ~/lab-backup
   ```
3. Copy configs and scripts back to `~/` and `$PREFIX/bin/`, then reinstall packages from `termux/pkg-list.txt`.

## Security Notes

- **Private Repository:** Contains personal lab configurations and logs.
- **Excluded Files:** Auth tokens (`~/.config/gh/`), SSH keys (`~/.ssh/`), `node_modules/`, and large chroot images are intentionally excluded via `.gitignore`.
