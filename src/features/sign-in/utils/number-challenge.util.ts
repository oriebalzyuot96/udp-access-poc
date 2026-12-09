import type { NumberChallenge } from '../interfaces/number-challenge.interface';

const twoDigits = (): number => 10 + Math.floor(Math.random() * 90);

/** A new two-digit code and three different choices for the phone, in random order. */
export function newNumberChallenge(): NumberChallenge {
  const code = twoDigits();
  const choices = new Set([code]);
  while (choices.size < 3) choices.add(twoDigits());
  return { code, choices: [...choices].sort(() => Math.random() - 0.5) };
}
