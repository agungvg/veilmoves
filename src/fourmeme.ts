/** Read-only Four.meme surface. No signer exists in this codebase. */
export const TOKEN_MANAGER2 = "0x5c952063c7fc8610FFDB798152D69F0B9550762b";
export const RPC_ALLOWLIST = [
  "https://bsc-dataseed1.bnbchain.org", "https://bsc-dataseed2.bnbchain.org",
  "https://bsc-rpc.publicnode.com", "https://bsc-dataseed.binance.org",
];
async function rpc(method: string, params: unknown[]): Promise<unknown> {
  let last: Error | undefined;
  for (const url of RPC_ALLOWLIST) {
    try {
      const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }), signal: AbortSignal.timeout(8000) });
      const j = (await r.json()) as { result?: unknown; error?: { message: string } };
      if (j.error) throw new Error(j.error.message);
      return j.result;
    } catch (e) { last = e as Error; }
  }
  throw last ?? new Error("all RPCs failed");
}
export async function chainStatus() {
  const [blockHex, code, feeHex] = await Promise.all([
    rpc("eth_blockNumber", []), rpc("eth_getCode", [TOKEN_MANAGER2, "latest"]),
    rpc("eth_call", [{ to: TOKEN_MANAGER2, data: "0x009523a2" }, "latest"]).catch(() => null), // _launchFee()
  ]);
  return { chainId: 56, block: parseInt(blockHex as string, 16), tokenManager2: TOKEN_MANAGER2,
    tokenManager2HasCode: typeof code === "string" && code.length > 2,
    launchFeeWei: typeof feeHex === "string" ? BigInt(feeHex).toString() : null };
}
/** Four.meme REST API is Cloudflare-gated server-side (403 verified 2026-12-25); create flow needs browser login signature. */
export async function apiProbe() {
  try {
    const r = await fetch("https://four.meme/meme-api/v1/public/token/ranking", { signal: AbortSignal.timeout(8000) });
    return { url: "https://four.meme/meme-api/v1/public/token/ranking", httpStatus: r.status,
      interpretation: r.status === 403 ? "Cloudflare-gated for server-side clients; browser session required (documented by third-party integrators)" : "reachable" };
  } catch (e) { return { httpStatus: null, interpretation: `unreachable: ${(e as Error).message}` }; }
}
/** Dry-run create plan: exact steps a human signer would take. Cannot launch. */
export function launchPlan(symbol: string, devBuyBnb: number) {
  return { dryRun: true, canLaunch: false, symbol, devBuyBnb,
    steps: ["1. Browser login on four.meme (wallet signature) — human only",
      "2. Upload token image + metadata via meme-api (session-gated)",
      "3. API returns signed createArg + signature (preSale = dev buy inside createArg)",
      `4. Human signs TokenManager2.createToken(createArg, signature) at ${TOKEN_MANAGER2} with value = launchFee + preSale + trading fee`,
      "5. Publish disclosure manifest + intent commitment reveal"],
    privacyNote: "createArg is server-signed: Four.meme sees metadata pre-launch; commitment hides agent intent from public/snipers, not from platform" };
}
