export interface ApiErrorBody {
  error: string;
  message?: string;
  [extra: string]: unknown;
}
