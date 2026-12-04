# LexForge

Hackathon MVP: spot possible conflicts between data regulations in different jurisdictions while planning a product feature.

**Compliance engineering aid, not legal advice.**

## Demo
1. `bun install && bun run dev`, open http://localhost:8080
2. Click **Load demo: EU + India erasure**.
3. Explore tabs: Comparison, Conflict matrix, Workaround & questions, Simulate change.

## Data honesty
- All rules live in `src/lib/lexforge.ts`. Summaries are paraphrased, never quoted.
- **Source linked**: links to official text (GDPR on EUR-Lex, California AG CCPA page).
- **Needs research**: India DPDP items — unverified; link points to MeitY as a starting point.
- **Mock / sample**: fictional demo rules (financial retention, backup policy).

## Tests
`bunx vitest run`
