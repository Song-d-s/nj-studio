# Cross-Platform Setup Guide

This guide covers installing the core prerequisites for **NJ Studio** on Windows, macOS, and Linux, plus running a quick first check.

## Prerequisites

- **Node.js** 18+ (includes `npm`)
- **Python** 3.10+ (CI tests with Python 3.12)
- **FFmpeg** available on `PATH`

## Windows (PowerShell)

Using [winget](https://learn.microsoft.com/windows/package-manager/winget/):

```powershell
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Python.Python.3.12 -e
winget install --id Gyan.FFmpeg -e
```

Restart your terminal so updated `PATH` entries take effect, then verify:

```powershell
node -v
npm -v
python --version
ffmpeg -version
```

## macOS

Using [Homebrew](https://brew.sh/):

```bash
brew install node@20 python@3.12 ffmpeg
```

> If `node` is not found after installing `node@20`, follow Homebrew's post-install message to add it to your `PATH` (or install the current release with `brew install node`).

Verify:

```bash
node -v
npm -v
python3 --version
ffmpeg -version
```

## Linux (Ubuntu / Debian)

Install Python and FFmpeg from `apt`:

```bash
sudo apt update
sudo apt install -y python3 python3-pip ffmpeg curl
```

Install Node.js 20 LTS (or newer; distro `apt` packages can be older than Node 18) via [NodeSource](https://github.com/nodesource/distributions):

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

Verify:

```bash
node -v
npm -v
python3 --version
ffmpeg -version
```

## Clone & Install Dependencies

```bash
git clone https://github.com/nikhiljangid120/nj-studio.git
cd nj-studio
npm install
```

## First Check

Run the same Python syntax check used in CI (use `python` on Windows, or `python3` on macOS/Linux):

```bash
python3 -m compileall -q engine/
```

On Windows PowerShell:

```powershell
python -m compileall -q engine/
```

No output with exit code `0` means all Python files under `engine/` compiled cleanly.

For expected local media folder structure (`assets/`), see [`../assets/README.md`](../assets/README.md).
