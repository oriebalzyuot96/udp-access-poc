/** Number matching: the browser shows `code`; the phone offers `choices` (one of them is the code). */
export interface NumberChallenge {
  code: number;
  choices: number[];
}
