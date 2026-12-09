import type { HttpMethod } from '../../../core/http/enums/http-method.enum';
import type { LocalText } from '../../../core/i18n/interfaces/local-text.interface';
import type { EndpointGroup } from '../enums/endpoint-group.enum';

/** One entry of public/data/{en,ar}/endpoints.json. */
export interface EndpointPreset {
  id: string;
  group: EndpointGroup;
  method: HttpMethod;
  path: string;
  /** Public endpoint: sent without a token whatever the bearer choice. */
  anonymous?: boolean;
  srs: string;
  title: LocalText;
  note: LocalText;
  body: unknown;
}
