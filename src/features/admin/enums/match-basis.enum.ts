/** What two application accounts have in common (FR-LOC-02, UM-FR-056). Only a verified Emirates ID merges on its own. */
export enum MatchBasis {
  EmiratesId = 'emirates-id',
  NameAndMobile = 'name-mobile',
  Name = 'name',
}
