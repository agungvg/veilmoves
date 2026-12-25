# Pitch — VeilMoves
**Private moves, public memes.** AI agents launching/trading on Four.meme get sniped on intent
and blamed for insider terms. VeilMoves makes intent private (salted commitments + selective
disclosure) and fairness terms public (capped, disclosed dev-buy/tax), enforced by guardrails
before any network call, with a human signer for the actual Four.meme create.

## Why now / ecosystem fit
Four.meme is BNB Chain's memecoin launchpad; agent-driven launches are growing. A guardrail+MCP
layer drops into any agent stack in minutes and raises launch quality for the whole pad.

## GTM
Free MIT core → hosted preflight/commitment API for launch bots → partnerships with agent
frameworks. Revenue: per-launch verification badge + API tiers. No token.

## Deck outline
1. Problem: intent leakage + insider opacity 2. Split-privacy model 3. Live demo (verdicts,
commitment reveal, TokenManager2 read) 4. Honest limits 5. Roadmap M1–M4 6. Ask: Four.meme track.

## Privacy, explicit (track requirement)
- **Private:** intent size/timing until reveal, agent↔wallet linkage, recipient, salt.
- **Public:** token metadata, tax config, dev-buy % (disclosed, capped ≤5%), settled trades,
  commitment/receipt hashes + reveal flag.
- **Who sees:** Four.meme platform sees metadata pre-launch (server-signed createArg) —
  disclosed, not hidden; public/snipers see hashes + disclosed config only; agent holds salt.
- **Verify:** recompute `sha256(salt:canonical intent)` vs anchored commitment; read
  TokenManager2 on BSC; compare disclosed dev-buy/tax vs create tx; replay nullifier reverts.

## Proof points (25 Dec 2026)
Live TokenManager2 read (block 141,331,004, `_launchFee` = 0), meme-api 403 probe, verdicts
allow/block/warn, commitment verify/tamper/replay, BSC testnet registry
`0xFfE8A49d2207c9c52ed701062691A812E818C5E7` round-trip, MCP 7 tools, 6/6 + 1/1 tests,
demo video `docs/demo.mp4`. No signer in codebase — human signs the Four.meme create.
