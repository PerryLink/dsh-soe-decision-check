import { describe, it, expect } from 'vitest';
import {
  evaluateSoeDecision,
  checkRuleFreshness,
  SOE_DECISION_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-soe-decision-check v2 compliance module', () => {
  it('passes compliant offline SOE decision record', () => {
    const res = evaluateSoeDecision(
      {
        matterCategory: 'major_project',
        partyCommitteePreStudied: true,
        quorumMet: true,
        legalReviewAttached: true,
        minutesSigned: true,
        externalTransmissionRequested: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.offlineOnly).toBe(true);
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('blocks external transmission and missing pre-study or legal review', () => {
    const res = evaluateSoeDecision(
      {
        matterCategory: 'large_fund',
        partyCommitteePreStudied: false,
        quorumMet: true,
        legalReviewAttached: false,
        minutesSigned: false,
        externalTransmissionRequested: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error')).toHaveLength(3);
  });

  it('flags stale high-volatility governance rules beyond 90 days', () => {
    const warnings = checkRuleFreshness(SOE_DECISION_RULES, new Date('2027-04-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('90');
  });
});
