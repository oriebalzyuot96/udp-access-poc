/** The only operators a condition may use (B.4 "Operators"). */
export enum PolicyOperator {
  Equals = 'equals',
  IsNot = 'is-not',
  IsIn = 'is-in',
  IsNotIn = 'is-not-in',
  Before = 'before',
  After = 'after',
  WithinDays = 'within-days',
  Exists = 'exists',
}
