import type { BatchResult } from '../types/identifier';

/** Worker messages contain engine results, not a second validation model. */
export type BatchWorkerResponse =
  | { ok: true; batch: BatchResult }
  | { ok: false; message: string };
