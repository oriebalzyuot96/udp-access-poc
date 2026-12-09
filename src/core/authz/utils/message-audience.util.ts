import { Portal } from '../../data/enums/portal.enum';
import { MessageAudience } from '../enums/message-audience.enum';

/** Staff read the admin portal; customers read the public portal. */
export function audienceOf(portal: Portal): MessageAudience {
  return portal === Portal.Admin ? MessageAudience.Staff : MessageAudience.Customer;
}
