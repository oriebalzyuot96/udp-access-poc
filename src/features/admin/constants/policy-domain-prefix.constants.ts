import { Domain } from '../../../core/data/enums/domain.enum';

/** The id prefix of a new policy in each domain (B.4 "Identifier": domain prefix, number, version). */
export const POLICY_DOMAIN_PREFIX: Record<Domain, string> = {
  [Domain.AnimalHealth]: 'AH',
  [Domain.Licensing]: 'LIC',
  [Domain.Inspection]: 'INS',
  [Domain.FoodSafety]: 'FS',
  [Domain.Platform]: 'PLAT',
};
