export interface MoveIntent {
  kind: "launch" | "buy" | "sell";
  tokenSymbol: string;
  /** BNB amount for buy/dev-buy, or sell fraction pct for sell. */
  amountBnb: number;
  /** Creator/dev buy as % of supply (launch only). */
  devBuyPct?: number;
  /** Buy/sell tax % if tax token. */
  taxPct?: number;
  /** Seconds after launch the move would execute (anti-snipe window check). */
  secondsAfterLaunch?: number;
  /** Whether the intent was announced publicly before execution. */
  preAnnounced: boolean;
  recipient?: string;
}
export interface Policy {
  maxMoveBnb: number; dailyCapBnb: number; maxDevBuyPct: number;
  maxTaxPct: number; antiSnipeWindowSec: number; killSwitch: boolean;
  allowlist: string[];
}
export const DEFAULT_POLICY: Policy = {
  maxMoveBnb: 0.5, dailyCapBnb: 1.0, maxDevBuyPct: 5, maxTaxPct: 3,
  antiSnipeWindowSec: 60, killSwitch: false, allowlist: [],
};
