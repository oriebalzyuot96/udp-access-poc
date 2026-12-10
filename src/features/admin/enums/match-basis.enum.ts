/** What two application accounts have in common (FR-LOC-02; FRS-UDP-UM V1.0 UM-FR-065, UM-FR-066). Never a merge on its own (BR-UM-20). */
export enum MatchBasis {
  EmiratesId = 'emirates-id',
  NameAndMobile = 'name-mobile',
  Name = 'name',
}
