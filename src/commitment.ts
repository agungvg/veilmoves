import { createHash, randomBytes } from "node:crypto";
import type { MoveIntent } from "./types.js";

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const canonical = (i: MoveIntent) => JSON.stringify(i, Object.keys(i).sort());

/** Salted commitment: publish hash now (proves intent existed, hides size/timing), reveal later. NOT zero-knowledge — stated plainly. */
export function commitIntent(intent: MoveIntent, saltHex = randomBytes(16).toString("hex")) {
  return { commitment: sha(`${saltHex}:${canonical(intent)}`), saltHex, scheme: "sha256-salted-commitment (not ZK)" };
}
export function verifyReveal(intent: MoveIntent, saltHex: string, commitment: string): boolean {
  return sha(`${saltHex}:${canonical(intent)}`) === commitment;
}
/** Selective-disclosure receipt: prove symbol+kind without revealing amount/recipient. */
export function disclosureReceipt(intent: MoveIntent, saltHex: string, commitment: string) {
  return { commitment, disclosed: { kind: intent.kind, tokenSymbol: intent.tokenSymbol },
    hidden: ["amountBnb", "recipient", "secondsAfterLaunch"],
    receiptHash: sha(`${commitment}:${intent.kind}:${intent.tokenSymbol}:${saltHex}`) };
}
const seen = new Set<string>();
export function claimNullifier(commitment: string): { ok: boolean; nullifier: string } {
  const nullifier = sha(`nullifier:${commitment}`);
  if (seen.has(nullifier)) return { ok: false, nullifier };
  seen.add(nullifier); return { ok: true, nullifier };
}
