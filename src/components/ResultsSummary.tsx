import { ListChecks } from 'lucide-react';
import type { BatchSummary } from '../types/identifier';
import { formatCount, STATUS_PRESENTATION } from './statusPresentation';

export function ResultsSummary({ summary }: { summary: BatchSummary }) {
  const metrics = [
    { key: 'total', label: 'Total checked', value: summary.total, Icon: ListChecks },
    { key: 'valid', label: 'Valid', value: summary.valid, Icon: STATUS_PRESENTATION.valid.Icon },
    { key: 'needs_verification', label: 'Needs verification', value: summary.needsVerification, Icon: STATUS_PRESENTATION.needs_verification.Icon },
    { key: 'invalid', label: 'Invalid', value: summary.invalid, Icon: STATUS_PRESENTATION.invalid.Icon },
  ] as const;

  return (
    <section className="summary surface" aria-label="Validation summary">
      <dl className="summary-grid">
        {metrics.map(({ key, label, value, Icon }) => (
          <div className={`summary-metric summary-metric--${key}`} key={key} data-testid={`summary-${key}`}>
            <dt><Icon size={17} strokeWidth={1.9} aria-hidden="true" /> <span>{label}</span></dt>
            <dd>{formatCount(value)}</dd>
          </div>
        ))}
      </dl>
      {(summary.blankLines > 0 || summary.duplicates > 0) && (
        <div className="summary-note">
          {summary.blankLines > 0 && <span>{formatCount(summary.blankLines)} blank {summary.blankLines === 1 ? 'line' : 'lines'} ignored.</span>}
          {summary.duplicates > 0 && <span>{formatCount(summary.duplicates)} duplicate {summary.duplicates === 1 ? 'entry' : 'entries'} retained.</span>}
        </div>
      )}
    </section>
  );
}
