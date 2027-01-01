import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BatchResult, ValidationStatus } from '../types/identifier';
import { ResultCard } from './ResultCard';
import { EmptyState } from './EmptyState';
import { formatCount, STATUS_PRESENTATION } from './statusPresentation';

export const PAGE_SIZE = 20;
type Filter = 'all' | ValidationStatus;

interface PaginationProps {
  page: number;
  pageCount: number;
  start: number;
  end: number;
  total: number;
  onPage: (page: number) => void;
  bottom?: boolean;
}

function Pagination({ page, pageCount, start, end, total, onPage, bottom = false }: PaginationProps) {
  return (
    <div className={`pagination${bottom ? ' pagination--bottom' : ''}`}>
      <p className="pagination__range" aria-live={bottom ? undefined : 'polite'}>
        Showing <strong>{formatCount(start + 1)}–{formatCount(end)}</strong> of {formatCount(total)}
      </p>
      {pageCount > 1 && (
        <nav className="pagination__controls" aria-label={bottom ? 'Results pagination, bottom' : 'Results pagination'}>
          <button className="button button--secondary page-button" type="button" disabled={page === 0} onClick={() => onPage(page - 1)}>
            <ChevronLeft size={17} aria-hidden="true" /><span>Previous</span>
          </button>
          <span className="page-number">Page {formatCount(page + 1)} of {formatCount(pageCount)}</span>
          <button className="button button--secondary page-button" type="button" disabled={page + 1 === pageCount} onClick={() => onPage(page + 1)}>
            <span>Next</span><ChevronRight size={17} aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}

export function ResultsList({ batch }: { batch: BatchResult }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const filtered = useMemo(
    () => filter === 'all' ? batch.results : batch.results.filter(result => result.status === filter),
    [batch.results, filter],
  );

  const filters = [
    { value: 'all', label: 'All', count: batch.summary.total },
    { value: 'valid', label: STATUS_PRESENTATION.valid.shortLabel, count: batch.summary.valid },
    { value: 'needs_verification', label: STATUS_PRESENTATION.needs_verification.shortLabel, count: batch.summary.needsVerification },
    { value: 'invalid', label: STATUS_PRESENTATION.invalid.shortLabel, count: batch.summary.invalid },
  ] as const;

  const pageCount = Math.ceil(filtered.length / PAGE_SIZE);
  const start = page * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, filtered.length);
  const pageResults = filtered.slice(start, end);

  function selectFilter(next: Filter) {
    setFilter(next);
    setPage(0);
  }

  function changePage(next: number, scroll = false) {
    setPage(next);
    if (scroll) {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: 'start' });
    }
  }

  const pagination = { page, pageCount, start, end, total: filtered.length };

  return (
    <section className="results-section" aria-labelledby="results-heading">
      <div className="results-heading">
        <h2 id="results-heading" ref={headingRef} tabIndex={-1}>Results</h2>
        <span className="result-heading-count">{formatCount(batch.summary.total)} checked</span>
      </div>
      <div className="filter-group" role="group" aria-label="Filter results">
        {filters.map(({ value, label, count }) => (
          <button type="button" key={value} className="filter-button" aria-pressed={filter === value} aria-controls="result-list"
            onClick={() => selectFilter(value)}>
            {label}<span className="filter-count">{formatCount(count)}</span>
          </button>
        ))}
      </div>

      {filtered.length > 0 && <Pagination {...pagination} onPage={changePage} />}
      <div className="result-list" id="result-list" data-testid="result-list">
        {pageResults.map(result => <ResultCard key={result.lineNumber} result={result} />)}
        {!filtered.length && <EmptyState filtered />}
      </div>
      {pageCount > 1 && <Pagination {...pagination} bottom onPage={next => changePage(next, true)} />}
    </section>
  );
}
