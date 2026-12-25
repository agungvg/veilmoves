#!/usr/bin/env node
import { claimNullifier, commitIntent, disclosureReceipt, verifyReveal } from "./commitment.js";
import { apiProbe, chainStatus, launchPlan } from "./fourmeme.js";
import { SAMPLE, serveMcp } from "./mcp.js";
import { preflight } from "./policy.js";
import { disclosureManifest, simulateMoves } from "./sim.js";

const cmd = process.argv[2] ?? "demo";
if (cmd === "mcp") serveMcp();
else if (cmd === "demo") {
  const out: Record<string, unknown> = {};
  out.chain = await chainStatus().catch((e: Error) => ({ error: e.message }));
  out.apiProbe = await apiProbe();
  out.preflightGood = preflight(SAMPLE);
  out.preflightBad = preflight({ ...SAMPLE, devBuyPct: 20, taxPct: 10, amountBnb: 2 });
  out.preflightSnipe = preflight({ kind: "buy", tokenSymbol: "VEIL", amountBnb: 0.1, secondsAfterLaunch: 5, preAnnounced: false });
  const c = commitIntent(SAMPLE, "demo-salt-0001");
  out.commitment = { ...c, verifyReveal: verifyReveal(SAMPLE, c.saltHex, c.commitment),
    tamperVerify: verifyReveal({ ...SAMPLE, amountBnb: 9 }, c.saltHex, c.commitment),
    receipt: disclosureReceipt(SAMPLE, c.saltHex, c.commitment),
    nullifierFirst: claimNullifier(c.commitment), nullifierReplay: claimNullifier(c.commitment) };
  out.launchPlan = launchPlan("VEIL", 0.2);
  out.simulation = simulateMoves();
  out.disclosure = disclosureManifest();
  console.log(JSON.stringify(out, null, 2));
} else { console.error("usage: veilmoves [demo|mcp]"); process.exit(1); }
