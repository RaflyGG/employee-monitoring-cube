# DESIGN.md — CUBE Architectural Ledger

## Visual World
**Architectural Ledger & Swiss Timecard** paired with the **original CUBE brand palette** — a light-first operational system for bright daytime office environments. It combines a committed CUBE Navy navigation rail (`#060057`), warm sage-ivory ground (`#F6F8F1`), crisp white ledger sheets (`#FFFFFF`), CUBE Orange primary CTAs (`#D74D0D`), CUBE Gold warning highlights (`#E9B501`), and CUBE Red alert signals (`#C92121`).

## Color Tokens

### Primary Light Mode (Default — CUBE Brand Palette)
| Token | Value | Role |
|---|---|---|
| `--canvas` | `#F6F8F1` | Page ground (CUBE sage-ivory) |
| `--surface` | `#FFFFFF` | Ledger sheets, tables, forms |
| `--surface-subtle` | `#ECEFE5` | Table headers, segmented wells, quiet pills |
| `--rail` | `#060057` | Committed Admin sidebar rail & desktop auth brand column |
| `--rail-surface` | `#0E086E` | Raised containers inside the rail |
| `--rail-ink` | `#F6F8F1` | Primary text on rail |
| `--ink` | `#060057` | Primary headings & data (CUBE Navy) |
| `--ink-secondary` | `#464378` | Body copy & metadata |
| `--ink-muted` | `#686691` | Table headers, placeholders, tertiary labels |
| `--border` | `rgba(6, 0, 87, 0.14)` | Structural 1px rules |
| `--accent` | `#D74D0D` | Primary CTA, active nav, active filter (CUBE Orange) |
| `--signal-ok` | `#15803D` | On-time, inside geofence, completed |
| `--signal-warn` | `#8F6A00` / `#E9B501` bg tint | Late, in-progress, high severity (CUBE Gold) |
| `--signal-danger` | `#C92121` | Out-of-area, blocked, critical severity (CUBE Red) |
| `--signal-info` | `#0369A1` | Leave, medium severity, map links |

### Optional Dark Mode (`.dark` — CUBE Night Palette)
- Canvas `#0B0E17`, Surface `#141926`, Subtle `#1B2234`, Rail `#070A12`, Ink `#F6F8F1`, Accent `#FF6B2B`, Warning `#FCD34D`, Danger `#EF4444`.

## Typography
- **UI & Display**: `Hanken Grotesk` (`400`, `500`, `600`, `700`) via `next/font/google`.
- **Data & Timecards**: `JetBrains Mono` with `tabular-nums` for live clocks, timestamps, durations, KPI counters, employee IDs, and GPS coordinates.

## Layout & Elevation
- **Elevation**: Flat hairline discipline — `1px solid var(--border)` + surface stepping, zero box-shadows.
- **Radii**: `12px` (`rounded-xl`) for sheets/panels, `8px` (`rounded-lg`) for controls/inputs, `6px` (`rounded-md`) for compact status badges.
