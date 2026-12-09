export interface MockResult {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}
