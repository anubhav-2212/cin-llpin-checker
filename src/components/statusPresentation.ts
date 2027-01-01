import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import type { ValidationStatus } from '../types/identifier';

export const STATUS_PRESENTATION = {
  valid: { label: 'Valid format', shortLabel: 'Valid', Icon: CheckCircle2 },
  needs_verification: { label: 'Needs verification', shortLabel: 'Needs verification', Icon: AlertTriangle },
  invalid: { label: 'Invalid', shortLabel: 'Invalid', Icon: XCircle },
} satisfies Record<ValidationStatus, { label: string; shortLabel: string; Icon: typeof CheckCircle2 }>;

export const formatCount = (value: number) => new Intl.NumberFormat('en-IN').format(value);
