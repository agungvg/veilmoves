# POC Report — VeilMoves (Four.meme track)
Date: 2026-12-25 · Local only: no register/submit/push/deploy/post, no token launch.

## Track verified
Four.meme "Private Moves, Public Memes" $5,000: privacy app/tool/mechanism on BNB Chain for
launching/trading/owning memecoins or Stock Meme assets; must explain what stays private, who can
see it, how others verify. Deadline 15 Jan 2027 23:59 UTC. Submit: codebase, website, social
intro, video pitch. Sources: bnbchain.org hackathon announcement; HackQuest page (signed-in rubric
UNCHECKED — weights below as reported by competitor entry, re-verify before submit).

## Real evidence (2026-12-25)
- TokenManager2 `0x5c952063c7fc8610FFDB798152D69F0B9550762b` has code on BSC; `_launchFee()` = 0 wei
  (cast + JSON-RPC, block 141,323,387). Create flow: browser login signature → image/metadata →
  server-signed `createArg` → `createToken(createArg, signature)` (third-party integrator docs).
- meme-api `GET /v1/public/token/ranking` → HTTP 403 Cloudflare server-side (verified twice).
- Demo: verdicts allow/block/warn; commitment verify true, tamper false, replay blocked;
  simulation labeled. `examples/demo-output.json`.
- Tests 6/6, tsc strict clean, MCP stdio smoke (initialize/tools/list/tools/call), screenshots
  desktop+mobile viewed (mobile clean, no overflow).

## Criteria coverage
| Criterion (reported weight) | Evidence |
|---|---|
| Innovation & Originality 25% | Split-privacy model: private intent vs public fairness terms, agent-native MCP |
| Integration & Execution 25% | Live TokenManager2 reads, real API-gating probe, exact dry-run create steps |
| Ecosystem Fit 20% | Four.meme launch quality + agent stack drop-in |
| Privacy Implementation 20% | Commitments, selective disclosure, nullifier, disclosure manifest; non-ZK stated |
| Presentation & Documentation 10% | README/PITCH/DEMO-SCRIPT, web demo, logo, screenshots, CI |

## Threat model
Sniper/copy-trader (intent hidden pre-reveal; timing metadata still leaks at execution);
insider dev (caps + mandatory disclosure); platform visibility (Four.meme sees metadata —
disclosed, not hidden); salt loss (reveal impossible — back up salt); hash commitment ≠ ZK
(brute-forceable if intent space tiny — salt is 128-bit random by default).

## Comparison
vs public launch (intent+terms both exposed), vs mixer-only (hides funds, not fairness),
vs ZK fair-launch (stronger privacy, heavier; roadmap M3). VeilMoves: deployable today, honest scope.

## Roadmap
M1 (now) guardrails+commitments+MCP · M2 browser-session create assist + reveal registry ·
M3 ZK eligibility module · M4 hosted verification badge/API.

## Gaps before submit (need Lyso tap)
Publish repo, deploy web, record video, X post, re-check HackQuest rubric signed-in, submit.
Optional live launch demo: human signer + funds — never agent-signed.

## Update 2026-12-25 (improvement pass)
- Fresh demo run: BSC block 141,331,004, TokenManager2 code present, `_launchFee()` = 0 wei,
  meme-api 403, verdicts allow/block/warn, commitment verify true / tamper false / replay
  blocked, simulation label unchanged (`SIMULATED_CURVE_NOT_FOURMEME_SETTLEMENT`).
  `examples/demo-output.json` refreshed.
- **BSC testnet rehearsal deployed** (chain 97, no mainnet, no token):
  `VeilMovesRegistry` `0xFfE8A49d2207c9c52ed701062691A812E818C5E7`, block 150,457,460,
  1,094 code bytes. Deploy `0x4ebec704…b351334`, publish `0x468540fa…32bd57`,
  claimNullifier `0xf64deda7…11645c8a9`, markRevealed `0xe78d543e…1aef5a8`.
  Verified by RPC reads: `entryOf` publisher = deployer, revealed = true;
  `nullifierUsed` = true; replay `claimNullifier` reverts (`0x29c7e534`) via eth_call.
  Full hashes in `docs/deployment.json`. Registry stores hashes only — intent contents and
  salt never go on-chain; anyone verifies a reveal by recomputing the salted hash.
- Demo video `docs/demo.mp4` (English TTS + burned captions, real screenshots/evidence) and
  `SUBMISSION-DRAFT.md` (258-char description, 4 link placeholders, X thread ≤280/post) added.
- Privacy split (what private / who sees / how verify) made explicit in README, PITCH and
  SUBMISSION-DRAFT. Still NOT published/deployed/submitted — owner tap required.
