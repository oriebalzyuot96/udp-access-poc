/** What the person has typed for one endpoint; kept while they switch between endpoints. */
export interface RequestDraft {
  path: string;
  body: string;
}
