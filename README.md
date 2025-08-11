# 🐰🗜️ pygmyapp/ipc-server
Inter-Process Communication (IPC) server for Pygmy back-end components

## Dependencies
**Pygmy is built with Bun!** It doesn't run on node.js alone, [see here to install Bun](https://bun.com/docs/installation) or [here to learn more](https://bun.sh).

`pygmyapp/ipc-server` has no direct dependencies.

All other components (`pygmyapp/rest`, `pygmyapp/gateway`) rely on/utilize an instance of `pygmyapp/ipc-server` running.

## Install

### Manual

- Clone this repository
- Install dependencies with `bun install`

## Running

To start in production mode:

```sh
bun run prod
```

To run in dev mode (reload on file changes):

```sh
bun run dev
```

## Scripts

- `bun run lint`: runs Biome's linting, applies safe fixes, suggests fixes to errors, and auto-organizes imports

## Licence
Copyright (c) 2025 Pygmy & contributors  
All code & assets are licensed under GNU GPL v3 unless stated otherwise.  
See `LICENSE` or [see here](https://www.gnu.org/licenses/gpl-3.0.txt).