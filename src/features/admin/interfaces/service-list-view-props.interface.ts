import type { RefObject } from 'react';
import type { ServiceRegistryData } from './service-registry-data.interface';

export interface ServiceListViewProps {
  registry: ServiceRegistryData;
  selected: string | null;
  onSelect: (id: string) => void;
  /** The registration log is for platform admins (B.6.9). */
  showLog: boolean;
  detailRef: RefObject<HTMLDivElement | null>;
}
