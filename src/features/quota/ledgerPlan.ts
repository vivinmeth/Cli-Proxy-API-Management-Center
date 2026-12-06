/**
 * Ledger row plan labels, kept apart from the component so tests and other views can reuse them.
 */

import type { TFunction } from 'i18next';
import type { QuotaCardState } from './providers';
import type { QuotaFileEntry } from './logic';
import { formatCodexPlanLabel } from './providers/codex/data';

/** Plan label of a Ledger row; reads the same fields the Cards view shows. */
export const planLabelFor = (
  entry: QuotaFileEntry,
  quota: QuotaCardState | undefined,
  t: TFunction
): string | null => {
  if (!quota || quota.status !== 'success') return null;
  if (entry.type === 'claude') {
    const planType = (quota as { planType?: string | null }).planType;
    return planType ? t(`claude_quota.${planType}`) : null;
  }
  if (entry.type === 'codex') {
    return formatCodexPlanLabel((quota as { planType?: string | null }).planType, t);
  }
  if (entry.type === 'xai') {
    return (quota as { billing?: { planLabel?: string } | null }).billing?.planLabel ?? null;
  }
  if (entry.type === 'devin') {
    return (quota as { plan?: string | null }).plan ?? null;
  }
  if (entry.type === 'meta') {
    return (quota as { data?: { planName?: string } }).data?.planName ?? null;
  }
  if (entry.type === 'kimi') {
    // Kimi's official user_level_name from /me (upstream v1.27.0); absent when /me failed.
    return (quota as { planName?: string | null }).planName || null;
  }
  return null;
};
