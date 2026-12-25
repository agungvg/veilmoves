import { createInterface } from "node:readline";
import { commitIntent, disclosureReceipt } from "./commitment.js";
import { apiProbe, chainStatus, launchPlan } from "./fourmeme.js";
import { preflight } from "./policy.js";
import { disclosureManifest, simulateMoves } from "./sim.js";
import type { MoveIntent } from "./types.js";

const SAMPLE: MoveIntent = { kind: "launch", tokenSymbol: "VEIL", amountBnb: 0.2, devBuyPct: 3, taxPct: 1, preAnnounced: true };
const TOOLS = [
  { name: "chain_status", description: "Live read-only BSC + Four.meme TokenManager2 check via allowlisted RPC", inputSchema: { type: "object", properties: {} } },
  { name: "api_probe", description: "Probe Four.meme meme-api gating honestly (403 = browser session required)", inputSchema: { type: "object", properties: {} } },
  { name: "move_preflight", description: "Privacy/fairness guardrails verdict for a launch/buy/sell intent", inputSchema: { type: "object", properties: { intent: { type: "object" } } } },
  { name: "commit_intent", description: "Salted commitment + selective-disclosure receipt for an intent (not ZK)", inputSchema: { type: "object", properties: { intent: { type: "object" } } } },
  { name: "launch_plan", description: "Dry-run Four.meme create steps. No signer, cannot launch.", inputSchema: { type: "object", properties: { symbol: { type: "string" }, devBuyBnb: { type: "number" } } } },
  { name: "disclosure_manifest", description: "What stays private / public / verifiable", inputSchema: { type: "object", properties: {} } },
  { name: "simulate_moves", description: "Labeled simulated bonding-curve moves", inputSchema: { type: "object", properties: {} } },
];
async function call(name: string, args: Record<string, unknown>): Promise<unknown> {
  const intent = (args.intent as MoveIntent | undefined) ?? SAMPLE;
  switch (name) {
    case "chain_status": return chainStatus();
    case "api_probe": return apiProbe();
    case "move_preflight": return preflight(intent);
    case "commit_intent": { const c = commitIntent(intent); return { ...c, receipt: disclosureReceipt(intent, c.saltHex, c.commitment) }; }
    case "launch_plan": return launchPlan(String(args.symbol ?? "VEIL"), Number(args.devBuyBnb ?? 0.2));
    case "disclosure_manifest": return disclosureManifest();
    case "simulate_moves": return simulateMoves();
    default: throw new Error(`unknown tool ${name}`);
  }
}
export function serveMcp(): void {
  const rl = createInterface({ input: process.stdin });
  rl.on("line", async (line) => {
    if (!line.trim()) return;
    const req = JSON.parse(line) as { id?: number; method: string; params?: { name?: string; arguments?: Record<string, unknown> } };
    const reply = (result: unknown) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id ?? null, result }) + "\n");
    try {
      if (req.method === "initialize") reply({ protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "veilmoves", version: "0.1.0" } });
      else if (req.method === "tools/list") reply({ tools: TOOLS });
      else if (req.method === "tools/call") reply({ content: [{ type: "text", text: JSON.stringify(await call(req.params?.name ?? "", req.params?.arguments ?? {}), null, 2) }] });
      else if (req.id !== undefined) reply({});
    } catch (e) { process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id ?? null, error: { code: -32000, message: (e as Error).message } }) + "\n"); }
  });
}
export { SAMPLE };
