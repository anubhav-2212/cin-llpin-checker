import { AlertTriangle, CircleAlert } from 'lucide-react';
import type { DecodedDetails, ValidationIssue, ValidationResult } from '../types/identifier';
import { formatCount, STATUS_PRESENTATION } from './statusPresentation';

const DISPLAY_LIMIT = 160;

/** Display-only bounds for malformed, extremely long lines. Raw values stay in the engine result. */
function IdentifierText({ value }: { value: string }) {
  const shortened = value.length > DISPLAY_LIMIT;
  return (
    <>
      <code className="identifier-text">{shortened ? `${value.slice(0, DISPLAY_LIMIT)}…` : value}</code>
      {shortened && <span className="identifier-length">Showing first {DISPLAY_LIMIT} of {formatCount(value.length)} characters.</span>}
    </>
  );
}

function Detail({ label, value, code }: { label: string; value: string | number; code?: string | null }) {
  return (
    <div className="detail">
      <dt>{label}</dt>
      <dd>{value}{code && <span className="detail-code">{code}</span>}</dd>
    </div>
  );
}

function DecodedFields({ decoded }: { decoded: DecodedDetails }) {
  if (decoded.entity === 'LLP') {
    return (
      <div className="llp-details">
        <dl className="detail-grid detail-grid--llp">
          <Detail label="Entity type" value={decoded.companyType} />
          <Detail label="Listing status" value="Not applicable" />
        </dl>
        <p className="llp-note">State and incorporation year are not encoded in LLPINs.</p>
      </div>
    );
  }

  return (
    <dl className="detail-grid">
      <Detail label="State" value={decoded.state ?? 'Not confirmed'} code={decoded.stateCode} />
      <Detail label="Incorporation year" value={decoded.incorporationYear ?? 'Not available'} />
      <Detail label="Company type" value={decoded.companyType} code={decoded.companyTypeCode} />
      <Detail label="Listing status" value={decoded.listingStatus ?? 'Not available'} />
      <Detail label="Industry code" value={decoded.industryCode ?? 'Not available'} />
      <Detail label="Registration number" value={decoded.registrationNumber ?? 'Not available'} />
    </dl>
  );
}

function IssueList({ issues, kind }: { issues: ValidationIssue[]; kind: 'error' | 'warning' }) {
  if (!issues.length) return null;
  const Icon = kind === 'error' ? CircleAlert : AlertTriangle;
  return (
    <div className={`issue-panel issue-panel--${kind}`}>
      <h4><Icon size={17} strokeWidth={1.9} aria-hidden="true" />
        {kind === 'error' ? 'What needs fixing' : 'What needs verification'}
        <span className="issue-count">({issues.length})</span>
      </h4>
      <ul>
        {issues.map((issue, index) => <li key={`${issue.code}-${index}`}>{issue.message}</li>)}
      </ul>
    </div>
  );
}

export function ResultCard({ result }: { result: ValidationResult }) {
  const { label, Icon } = STATUS_PRESENTATION[result.status];
  const typeLabel = result.decoded?.entity === 'Company'
    ? 'Company · CIN'
    : result.decoded?.entity === 'LLP'
      ? 'LLP · LLPIN'
      : result.entityType === 'UNKNOWN'
        ? 'Unrecognised identifier'
        : `Possible ${result.entityType}`;

  return (
    <article className="result-card surface" data-testid="result-card" data-status={result.status} aria-labelledby={`result-id-${result.lineNumber}`}>
      <div className="result-card__heading">
        <div className="result-identity">
          <p className="result-meta"><span>Line {formatCount(result.lineNumber)}</span><span className="meta-dot" aria-hidden="true" /> <span>{typeLabel}</span></p>
          <h3 id={`result-id-${result.lineNumber}`}><IdentifierText value={result.normalizedInput} /></h3>
        </div>
        <span className={`status-badge status-badge--${result.status}`}>
          <Icon size={16} strokeWidth={2} aria-hidden="true" /> {label}
        </span>
      </div>

      {result.originalInput !== result.normalizedInput && (
        <p className="original-input">Original input: <IdentifierText value={result.originalInput} /></p>
      )}

      {result.decoded && <DecodedFields decoded={result.decoded} />}

      <IssueList issues={result.errors} kind="error" />
      <IssueList issues={result.warnings} kind="warning" />

      {result.duplicateOfLine !== null && (
        <p className="duplicate-note">Also entered on line {formatCount(result.duplicateOfLine)}.</p>
      )}
    </article>
  );
}
