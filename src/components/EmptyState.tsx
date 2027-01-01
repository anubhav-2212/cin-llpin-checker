import { FileSearch, ListFilter } from 'lucide-react';

export function EmptyState({ filtered = false }: { filtered?: boolean }) {
  const Icon = filtered ? ListFilter : FileSearch;
  return (
    <div className="empty-state" data-testid={filtered ? 'empty-filter' : 'empty-results'}>
      <span className="empty-state__icon"><Icon size={24} strokeWidth={1.7} aria-hidden="true" /></span>
      <h3>{filtered ? 'No matching results' : 'No results yet'}</h3>
      <p>{filtered ? 'Choose another filter to see your results.' : 'Check your list to see decoded identifiers and any issues.'}</p>
    </div>
  );
}
