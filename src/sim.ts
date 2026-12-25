/** SIMULATED bonding-curve moves — labeled everywhere, never presented as Four.meme settlement. */
export function simulateMoves() {
  // Constant-product style curve sketch: price rises with cumulative buy.
  let reserveBnb = 10, supplyM = 800; const log: object[] = [];
  for (const [actor, bnb] of [["agent(private intent)", 0.2], ["sniper(public)", 0.5], ["agent(private intent)", 0.1]] as const) {
    const priceBefore = reserveBnb / supplyM;
    const tokensM = supplyM * (bnb / (reserveBnb + bnb));
    reserveBnb += bnb; supplyM -= tokensM;
    log.push({ actor, buyBnb: bnb, tokensM: +tokensM.toFixed(3), priceBnbPerM: +(reserveBnb / supplyM).toFixed(6),
      priceImpactPct: +(((reserveBnb / supplyM) / priceBefore - 1) * 100).toFixed(2) });
  }
  return { label: "SIMULATED_CURVE_NOT_FOURMEME_SETTLEMENT", log };
}
export function disclosureManifest() {
  return {
    staysPrivate: ["agent intent size + timing until reveal", "link between agent identity and move wallet (commitment only)", "recipient until execution"],
    public: ["token metadata + tax config", "dev-buy % (disclosed, capped)", "all on-chain trades after execution", "commitment hash + reveal"],
    whoCanSee: { fourMemePlatform: "metadata pre-launch (server-signed createArg)", public: "commitments, disclosed config, settled trades", agent: "full intent + salt" },
    verifyHow: ["recompute sha256(salt:canonical intent) vs published commitment", "read TokenManager2 on BSC (code + _launchFee)", "compare disclosed dev-buy/tax vs on-chain create tx"],
  };
}
