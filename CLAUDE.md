# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NextWOL is a Wake-on-LAN utility built with Next.js. It allows users to manage network devices and send WOL magic packets to wake them remotely. Device configuration is stored in YAML files (`config/device.yaml`).

## Development Commands

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
```

Package manager: **pnpm** (not npm or yarn)

## Architecture

### Tech Stack
- **Framework**: Next.js 14 App Router with standalone output (for Docker)
- **UI**: shadcn/ui components + Tailwind CSS + Radix UI primitives
- **Data Fetching**: SWR (hooks in `hooks/` directory)
- **i18n**: next-intl with locales `en-US` and `zh-CN` (messages in `messages/`)
- **Config Storage**: YAML files parsed with `yaml` package

### Key Directories

- `app/api/device/` - REST API routes for device CRUD, wake, and ARP scan operations
- `config/` - Runtime YAML configuration (device.yaml), auto-created from `template/` if missing
- `hooks/` - SWR-based data fetching hooks (useGetDevice, useWakeDevice, useScanLocalDevices, etc.)
- `components/` - React components; `components/ui/` contains shadcn/ui primitives
- `lib/` - Core logic: `wol.ts` (WOL packet + ping), `arp.ts` (ARP scan), `config.ts` (YAML read/write)

### Platform-Specific Code

`lib/wol.ts` and `lib/arp.ts` contain platform-specific implementations:
- **Windows**: Uses `ping -n` and `arp -a`
- **Linux**: Uses `fping` and `arp -an`

Docker image installs `fping` and `net-tools` for Linux support.

### Data Flow

1. Devices stored in `config/device.yaml` as YAML
2. API routes in `app/api/device/route.ts` read/write YAML via `lib/config.ts`
3. Frontend uses SWR hooks (`hooks/use-device.ts`) to fetch/mutate device data
4. Hash-based cache invalidation: `app/api/hash/route.ts` returns config file hash; client compares with localStorage to trigger revalidation

### Docker Deployment

Multi-stage Dockerfile using `node:20-alpine`. Builds with pnpm, produces standalone Next.js output. Requires `network_mode: host` for ARP scanning to work.

## Important Notes

- The `config/` directory is mounted as a Docker volume for persistence
- Default port is 3000, configurable via `PORT` environment variable
- Device names must be unique (enforced in API)
- MAC addresses are auto-formatted to uppercase colon-separated format (e.g., `AA:BB:CC:DD:EE:FF`)
