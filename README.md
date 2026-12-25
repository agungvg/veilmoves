# VeilMoves — Private Moves, Public Memes

Privacy-aware launch & trading guardrails for AI agents on **Four.meme (BNB Chain)**.
Built for the BNB Privacy Hackathon, Four.meme track ($5,000, deadline 15 Jan 2027 23:59 UTC = 16 Jan 06:59 WIB).

![logo](assets/logo.svg) ![desktop](assets/screenshot-desktop.png) ![mobile](assets/screenshot-mobile.png)

## Idea
Memecoin launches leak two things: the agent's intent (size/timing — copy-traded and sniped)
and, inversely, insider terms (dev buy, tax) that *should* be public but often aren't checked.
VeilMoves splits them: **intent stays private until reveal; fairness terms stay public and capped.**

- **Policy guardrails before any network call** — per-move/daily BNB caps, dev-buy ≤5%, tax ≤3%,
  anti-snipe-window warning, recipient allowlist, kill switch. Block = zero requests.
- **Salted intent commitments** — publish `sha256(salt:canonical intent)` pre-launch, reveal after;
  selective-disclosure receipt proves kind+symbol without amount/recipient; nullifier anti-replay.
  *Not zero-knowledge — stated plainly.*
- **Real Four.meme surface, read-only** — TokenManager2 `0x5c952063c7fc8610FFDB798152D69F0B9550762b`
  verified on BSC via allowlisted RPC (`_launchFee()` = 0 wei, fresh demo run block 141,331,004,
  2026-12-25). The meme-api is Cloudflare-gated server-side (HTTP 403 verified) and `createArg`
  is server-signed after browser login — the dry-run launch plan documents the exact
  human-signer steps.
- **On-chain commitment anchor (BSC testnet rehearsal)** — `VeilMovesRegistry`
  `0xFfE8A49d2207c9c52ed701062691A812E818C5E7` (chain 97, block 150,457,460): demo commitment
  published, nullifier claimed, reveal marked; replay claim reverts on-chain. Hashes only —
  no funds, no token. Proof: [docs/deployment.json](docs/deployment.json),
  source [contracts/VeilMovesRegistry.sol](contracts/VeilMovesRegistry.sol).
- **No signer exists in this codebase.** Nothing here can launch a token or move funds.

## Architecture
```mermaid
flowchart LR
  Agent -->|intent| Policy[Guardrails preflight]
  Policy -->|allow/warn| Commit[Salted commitment + receipt]
  Policy -->|block| Stop[Zero network calls]
  Commit --> Plan[Dry-run create plan]
  Commit --> Registry[VeilMovesRegistry anchor, BSC testnet]
  Plan --> Human[Human signer on four.meme]
  RPC[Allowlisted BSC RPC] --> Chain[TokenManager2 reads]
```

## Run
```bash
npm install
npm run demo   # one-command: live chain read + API probe + verdicts + commitment proof + labeled simulation
npm test       # 6/6 vitest
forge test     # 1/1 VeilMovesRegistry (optional, Foundry)
npm run mcp    # MCP stdio, 7 tools
npm run demo:web
```
Evidence: [examples/demo-output.json](examples/demo-output.json) — real run 2026-12-25 ·
[docs/demo.mp4](docs/demo.mp4) — 2–3 min narrated demo · [SUBMISSION-DRAFT.md](SUBMISSION-DRAFT.md)

## Privacy model (track requirement — explicit)
**What stays private:** intent size + timing until reveal; agent↔wallet linkage (commitment
only); recipient until execution; the salt (128-bit random by default — losing it makes reveal
impossible, leaking it makes the commitment brute-forceable).

**What is public:** token metadata + tax config; dev-buy % (disclosed and capped ≤5%); all
settled on-chain trades; the commitment hash, receipt hash, publisher, timestamp and reveal
flag in the registry.

**Who can see what:**
| Actor | Sees | Does not see |
|---|---|---|
| Agent | full intent + salt | — |
| Four.meme platform | token metadata pre-launch (server-signed `createArg`) | agent's pre-commitment intent size/timing beyond the create itself |
| Public / snipers / copy-traders | commitment + receipt hashes, disclosed config, settled trades | intent size/timing/recipient until reveal/execution |
| Registry readers | publisher address, timestamp, reveal flag | intent contents (hashes only) |

**How anyone verifies:**
1. Recompute `sha256(salt:canonical intent)` from the reveal and compare to the published /
   anchored commitment (`entryOf` on the registry).
2. Read TokenManager2 on BSC (code present, `_launchFee()`) via any RPC/explorer.
3. Compare disclosed dev-buy/tax against the on-chain create transaction.
4. Check `nullifierUsed` — a second claim of the same nullifier reverts.

## Honest limits
Commitments are hashes, not ZK. Curve simulation is labeled `SIMULATED_CURVE_NOT_FOURMEME_SETTLEMENT`.
No live launch/trade executed (by design + Lyso tap required). Judging weights as reported by a
competitor entry (Innovation 25 / Integration 25 / Ecosystem 20 / Privacy 20 / Presentation 10) —
re-check signed-in on HackQuest before submit.

MIT · Agung Permana (Lyso)
