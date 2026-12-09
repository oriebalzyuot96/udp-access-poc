import type { HttpLogEntry } from '../../../core/http/interfaces/http-log-entry.interface';

export interface ConsoleResult {
  entry: HttpLogEntry;
  /** An access token in the answer, offered as the next bearer. */
  returnedToken: string | null;
}
