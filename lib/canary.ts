/**
 * The release rules of the GitOps EKS project, as a small state machine:
 * a canary at 20%, 60%, then 100% of traffic, each step checked against a
 * 5% error limit. Two failed checks in a row send everyone back to version 1.
 */
export const STEPS = [20, 60, 100] as const;
export const ERROR_LIMIT = 0.05;
const FAILED_CHECKS_TO_ABORT = 2;

export type Canary = {
  phase: "stable" | "running" | "aborted" | "promoted";
  /** Share of traffic on version 2, in percent. */
  weight: number;
  step: number;
  failedChecks: number;
  /** Last measured error rate of version 2, 0 to 1. */
  measured: number | null;
};

export const STABLE: Canary = { phase: "stable", weight: 0, step: 0, failedChecks: 0, measured: null };

export function release(): Canary {
  return { phase: "running", weight: STEPS[0], step: 0, failedChecks: 0, measured: null };
}

export function check(state: Canary, measured: number): Canary {
  if (state.phase !== "running") return state;
  if (measured > ERROR_LIMIT) {
    const failedChecks = state.failedChecks + 1;
    return failedChecks >= FAILED_CHECKS_TO_ABORT
      ? { ...state, phase: "aborted", weight: 0, failedChecks, measured }
      : { ...state, failedChecks, measured };
  }
  const next = STEPS[state.step + 1];
  return next === undefined
    ? { ...state, phase: "promoted", failedChecks: 0, measured }
    : { ...state, step: state.step + 1, weight: next, failedChecks: 0, measured };
}

/** What Prometheus would see: the failures among a sample of requests. */
export function measure(failureRate: number, requests = 200, random: () => number = Math.random): number {
  let failed = 0;
  for (let i = 0; i < requests; i++) if (random() < failureRate) failed++;
  return failed / requests;
}
