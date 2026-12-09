import type { HttpError } from '../services/http-error';

export interface ApiQuery<T> {
  data: T | null;
  error: HttpError | null;
  loading: boolean;
  reload: () => void;
}
