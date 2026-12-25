import { describe, expect, it } from "vitest";
import { claimNullifier, commitIntent, verifyReveal } from "../src/commitment.js";
import { launchPlan, TOKEN_MANAGER2 } from "../src/fourmeme.js";
import { preflight } from "../src/policy.js";
import { simulateMoves } from "../src/sim.js";
import type { MoveIntent } from "../src/types.js";

const good: MoveIntent = { kind: "launch", tokenSymbol: "VEIL", amountBnb: 0.2, devBuyPct: 3, taxPct: 1, preAnnounced: true };
describe("policy", () => {
  it("allows compliant launch with disclosure duties", () => {
    const v = preflight(good); expect(v.decision).toBe("allow"); expect(v.disclosure.length).toBeGreaterThan(0);
  });
  it("blocks excessive dev buy + tax + amount", () => {
    expect(preflight({ ...good, devBuyPct: 20 }).decision).toBe("block");
    expect(preflight({ ...good, taxPct: 10 }).decision).toBe("block");
    expect(preflight({ ...good, amountBnb: 2 }).decision).toBe("block");
    expect(preflight(good, undefined, 0.9).decision).toBe("block"); // daily cap
  });
  it("warns on unannounced snipe-window buy", () => {
    expect(preflight({ kind: "buy", tokenSymbol: "VEIL", amountBnb: 0.1, secondsAfterLaunch: 5, preAnnounced: false }).decision).toBe("warn");
  });
});
describe("commitment", () => {
  it("reveal verifies, tamper fails, replay blocked", () => {
    const c = commitIntent(good, "salt-1");
    expect(verifyReveal(good, "salt-1", c.commitment)).toBe(true);
    expect(verifyReveal({ ...good, amountBnb: 9 }, "salt-1", c.commitment)).toBe(false);
    expect(claimNullifier(c.commitment).ok).toBe(true);
    expect(claimNullifier(c.commitment).ok).toBe(false);
  });
});
describe("fourmeme surface", () => {
  it("launch plan is dry-run and cannot launch", () => {
    const p = launchPlan("VEIL", 0.2);
    expect(p.canLaunch).toBe(false); expect(p.steps.join(" ")).toContain(TOKEN_MANAGER2);
  });
  it("simulation is labeled", () => { expect(simulateMoves().label).toContain("SIMULATED"); });
});
