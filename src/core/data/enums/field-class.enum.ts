/** The four data classes (FRS-UDP-UM UM-FR-046, SRS-SS-IAMAUTH FR-DP-01). Protected fields are personal or sensitive. */
export enum FieldClass {
  Public = 'public',
  Internal = 'internal',
  Personal = 'personal',
  Sensitive = 'sensitive',
}
