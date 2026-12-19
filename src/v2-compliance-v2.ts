export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface SoeDecisionPayload {
  matterCategory?: 'major_decision' | 'key_personnel' | 'major_project' | 'large_fund';
  partyCommitteePreStudied?: boolean;
  quorumMet?: boolean;
  legalReviewAttached?: boolean;
  minutesSigned?: boolean;
  externalTransmissionRequested?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-soe-decision-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: true;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const SOE_DECISION_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'SOE-001',
    title: '三重一大事项前置研究与集体决策法定人数校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
  {
    ruleId: 'SOE-002',
    title: '合规法务审查意见与决策材料离线保密校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateSoeDecision(
  payload: SoeDecisionPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (payload.externalTransmissionRequested) {
    findings.push({
      ruleId: 'SOE-002',
      title: '合规法务审查意见与决策材料离线保密校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'externalTransmissionRequested',
      message: '国企三重一大决策材料属于内部敏感治理档案，强制启用 offlineOnly 模式，禁止外传。',
    });
  }

  if (!payload.partyCommitteePreStudied || !payload.quorumMet) {
    findings.push({
      ruleId: 'SOE-001',
      title: '三重一大事项前置研究与集体决策法定人数校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'partyCommitteePreStudied',
      message: '缺少党委前置研究讨论记录，或决策会议到会人数未达到章程规定法定人数。',
    });
  }

  if (!payload.legalReviewAttached || !payload.minutesSigned) {
    findings.push({
      ruleId: 'SOE-002',
      title: '合规法务审查意见与决策材料离线保密校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'legalReviewAttached',
      message: '缺少法务/合规审查书面意见，或会议纪要签批程序尚未完成。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-soe-decision-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: true,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(SOE_DECISION_RULES, now),
    findings,
    disclaimer: '本结果仅为国企治理决策程序形式预检参考，不替代纪检监察、国资监管或总法律顾问正式审查结论。',
  };
}
