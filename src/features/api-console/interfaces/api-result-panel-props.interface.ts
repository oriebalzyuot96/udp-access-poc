import type { HttpLogEntry } from '../../../core/http/interfaces/http-log-entry.interface';

export interface ApiResultPanelProps {
  entry: HttpLogEntry | null;
  sending: boolean;
  returned: string | null;
  onUseReturned: () => void;
}
