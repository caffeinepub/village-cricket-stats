# Village Cricket Stats Tracker

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Player data model: name, matches played, total runs, total wickets
- Calculated fields: batting average (runs/matches), performance score (runs + wickets×20)
- Backend CRUD: add player, update player stats, delete player, list all players
- Leaderboard view: players ranked by performance score descending
- Add/edit player form (mobile-friendly)
- Highlight badges: Top Batsman (highest runs), Top Bowler (highest wickets), Top Performer (highest score)
- Reset/clear all data option

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Motoko backend: Player record type, stable storage, CRUD functions, query for sorted leaderboard
2. Frontend: Leaderboard list, player card with stats, add/edit modal form, badges for top batsman/bowler, clear data button
