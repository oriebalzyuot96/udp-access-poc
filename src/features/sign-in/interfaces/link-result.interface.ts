/** The answer of POST /api/legacy/link. */
export interface LinkResult {
  linked: boolean;
  person_id: string;
  udp_cid: string;
  udp_apps: string[];
  methods: string[];
  loa: Record<string, string>;
  audit: string;
}
