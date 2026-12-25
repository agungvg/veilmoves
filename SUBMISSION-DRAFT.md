# VeilMoves — HackQuest Submission Draft (Four.meme track)

Status: DRAFT — not submitted. Repo published and website deployed
(owner-approved, 25 Dec 2026); X post and video upload still pending.
No token launched;
no mainnet transaction. Deadline 15 Jan 2027 23:59 UTC.

## Required links

1. Codebase: https://github.com/agungvg/veilmoves
2. Website demo: https://veilmoves.vercel.app
3. X thread/article: `TODO https://x.com/Agv992/status/...`
4. Video (2–3 min): `TODO upload docs/demo.mp4 (YouTube/X) and paste link`

## Short description (≤300 chars, paste-ready)

VeilMoves: private intent, public fairness for AI agents on Four.meme. Guardrails block insider dev-buy/tax before any network call; salted commitments hide size/timing until reveal. Live TokenManager2 reads + BSC testnet registry.

## Long description (paste-ready)

**VeilMoves — Private Moves, Public Memes.** Privacy-aware launch &
trading guardrails for AI agents on Four.meme (BNB Chain).

Memecoin launches leak in two opposite directions: the agent's intent
(size/timing) is public and gets copy-traded and sniped, while insider
terms (dev buy, tax) that should be public often go unchecked. VeilMoves
splits them: **intent stays private until reveal; fairness terms stay
public and capped.**

1. **Policy guardrails before any network call** — per-move (0.5 BNB) and
   daily caps, dev-buy ≤5%, tax ≤3%, 60s anti-snipe-window warning,
   recipient allowlist, kill switch. A block means zero requests leave
   the agent; an allow carries mandatory disclosure duties.
2. **Salted intent commitments** — publish `sha256(salt:canonical
   intent)` before the move, reveal after. A selective-disclosure receipt
   proves kind+symbol without amount/recipient/timing; a nullifier blocks
   replay. This is a hash commitment, **not zero-knowledge** — stated
   plainly everywhere.
3. **Real Four.meme surface, read-only** — TokenManager2
   `0x5c952063c7fc8610FFDB798152D69F0B9550762b` verified live on BSC
   (code present, `_launchFee()` = 0 wei, fresh demo run block
   141,331,004, 25 Dec 2026). The meme-api is Cloudflare-gated
   server-side (HTTP 403, verified) and `createArg` is server-signed
   after browser login — so the dry-run launch plan documents the exact
   human-signer steps. **No signer exists in this codebase; nothing here
   can launch a token or move funds.**
4. **On-chain commitment anchor (BSC testnet rehearsal)** —
   VeilMovesRegistry `0xFfE8A49d2207c9c52ed701062691A812E818C5E7`
   (chain 97, block 150,457,460): demo commitment published, nullifier
   claimed, reveal marked; a replay claim reverts on-chain. Hashes only.
5. **Agent-native** — MCP stdio server, 7 tools (chain_status, api_probe,
   move_preflight, commit_intent, launch_plan, disclosure_manifest,
   simulate_moves). One-command demo, 6/6 tests + 1 Foundry test, tsc
   strict clean, mobile-first demo page.

### What stays private · who can see it · how others verify

| | |
|---|---|
| Stays private | Intent size + timing until reveal; agent↔wallet linkage (commitment only); recipient until execution; the salt |
| Public | Token metadata + tax config; dev-buy % (disclosed, capped); settled on-chain trades; commitment hash + reveal; registry entry (publisher, timestamp, receipt hash, reveal flag) |
| Who can see | Four.meme platform sees metadata pre-launch (server-signed createArg) — disclosed, not hidden. Public/snipers see commitments + disclosed config only. Agent holds full intent + salt |
| How to verify | Recompute `sha256(salt:canonical intent)` vs the published/anchored commitment; read TokenManager2 on BSC (code + `_launchFee`); compare disclosed dev-buy/tax vs the on-chain create tx; check `entryOf`/`nullifierUsed` on the testnet registry |

Honest limits: commitments are salted hashes, not ZK (128-bit random salt
by default; tiny intent spaces need the salt kept secret). Timing still
leaks at execution. Curve simulation is labeled
`SIMULATED_CURVE_NOT_FOURMEME_SETTLEMENT`, never settlement. No live
launch/trade executed — by design; the Four.meme create needs a human
signer.

Roadmap: M2 browser-session create assist + mainnet reveal registry ·
M3 ZK eligibility module · M4 hosted verification badge/API.

## Judging criteria map (weights as reported; re-check signed-in)

| Criterion | VeilMoves |
|---|---|
| Innovation & Originality 25% | Split-privacy model: private intent vs public fairness terms, agent-native MCP |
| Integration & Execution 25% | Live TokenManager2 reads, real API-gating probe, exact dry-run create steps, testnet registry round-trip |
| Ecosystem Fit 20% | Four.meme launch quality + agent-stack drop-in guardrails |
| Privacy Implementation 20% | Commitments, selective disclosure, nullifier, disclosure manifest; non-ZK stated |
| Presentation & Documentation 10% | README/PITCH/DEMO-SCRIPT, web demo, logo, screenshots, demo video, CI |

## X thread draft (each post ≤280 chars)

1/ Your AI agent's launch intent is public — size, timing, everything. Snipers and copy-traders eat it. Meanwhile the dev buy and tax that SHOULD be public go unchecked. Both leaks, opposite directions. 🧵

2/ Meet VeilMoves: private moves, public memes. Guardrails + salted intent commitments for AI agents launching/trading on Four.meme (@BNBCHAIN). Intent private until reveal; fairness terms public and capped.

3/ Guardrails run BEFORE any network call: dev-buy ≤5%, tax ≤3%, 0.5 BNB/move cap, anti-snipe window, kill switch. Block = zero requests. Allow = mandatory disclosure duties attached.

4/ Publish sha256(salt:intent) pre-move, reveal after. Receipt proves kind+symbol, hides amount/recipient/timing. Nullifier blocks replay. Hash commitment, not ZK — we say so plainly.

5/ Real surface, read-only: TokenManager2 0x5c952063…550762b live on BSC, _launchFee = 0. meme-api is Cloudflare-gated (403) and createArg server-signed — platform sees metadata. Disclosed, not hidden.

6/ Anchored on BSC testnet: registry 0xFfE8A49d…18C5E7 — commitment published, nullifier claimed, reveal marked, replay reverts on-chain. Plus an MCP server (7 tools) so agent stacks drop it in.

7/ No signer in the codebase — nothing here can launch a token; a human signs the Four.meme create. Built for the BNB Privacy Hackathon Four.meme track. Code: https://github.com/agungvg/veilmoves · Demo: https://veilmoves.vercel.app · Video: TODO
