import type { Audience } from '../enums/audience.enum';
import type { HttpMethod } from '../enums/http-method.enum';
import type { MockContext } from './mock-context.interface';
import type { MockResult } from './mock-result.interface';

export interface MockRoute {
  method: HttpMethod;
  /** Path with :params, e.g. /api/records/:id */
  path: string;
  /** null for public endpoints; otherwise the token's aud must equal this. */
  audience: Audience | null;
  handle: (ctx: MockContext) => MockResult | Promise<MockResult>;
}
