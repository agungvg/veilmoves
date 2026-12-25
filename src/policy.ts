import { DEFAULT_POLICY, type MoveIntent, type Policy } from "./types.js";

export interface Verdict { decision: "allow" | "warn" | "block"; reasons: string[]; disclosure: string[]; }

/**
 * Privacy-aware guardrails evaluated BEFORE any network call.
 * Privacy here means: intent size/timing/identity linkage stays off public
 * channels until execution; fairness means dev-buy/tax are disclosed, capped.
 */
export function preflight(intent: MoveIntent, policy: Policy = DEFAULT_POLICY, spentTodayBnb = 0): Verdict {
  const reasons: string[] = []; const disclosure: string[] = []; let block = false; let warn = false;
  if (policy.killSwitch) { block = true; reasons.push("kill switch engaged"); }
  if (!(intent.amountBnb > 0)) { block = true; reasons.push("amount must be > 0"); }
  if (intent.amountBnb > policy.maxMoveBnb) { block = true; reasons.push(`amount ${intent.amountBnb} BNB > per-move cap ${policy.maxMoveBnb}`); }
  if (spentTodayBnb + intent.amountBnb > policy.dailyCapBnb) { block = true; reasons.push("daily cap exceeded"); }
  if (intent.kind === "launch") {
    const dev = intent.devBuyPct ?? 0;
    if (dev > policy.maxDevBuyPct) { block = true; reasons.push(`dev buy ${dev}% > cap ${policy.maxDevBuyPct}% (undisclosed insider allocation risk)`); }
    disclosure.push(`dev buy ${dev}% of supply must be published in launch post`);
    const tax = intent.taxPct ?? 0;
    if (tax > policy.maxTaxPct) { block = true; reasons.push(`tax ${tax}% > cap ${policy.maxTaxPct}%`); }
    if (tax > 0) disclosure.push(`tax token: ${tax}% buy/sell tax + recipient split must be published`);
  }
  if (intent.kind !== "launch" && (intent.secondsAfterLaunch ?? 9999) < policy.antiSnipeWindowSec && !intent.preAnnounced) {
    warn = true; reasons.push(`move inside ${policy.antiSnipeWindowSec}s anti-snipe window without pre-announcement: sniper/copy-trade exposure + fairness flag`);
  }
  if (intent.recipient && policy.allowlist.length && !policy.allowlist.includes(intent.recipient.toLowerCase())) {
    block = true; reasons.push("recipient not in allowlist");
  }
  if (!reasons.length) reasons.push("within policy caps");
  return { decision: block ? "block" : warn ? "warn" : "allow", reasons, disclosure };
}
