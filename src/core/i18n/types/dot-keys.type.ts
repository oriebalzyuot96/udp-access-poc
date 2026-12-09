/**
 * Every text in a nested dictionary as one dotted key: { shell: { menu: '…' } } gives 'shell.menu'.
 * A group that also has its own text keeps it under "_": { notFound: { _: '…', text: '…' } } gives
 * 'notFound' and 'notFound.text'.
 */
export type DotKeys<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? K extends '_'
      ? Prefix
      : Prefix extends ''
        ? K
        : `${Prefix}.${K}`
    : DotKeys<T[K], Prefix extends '' ? K : `${Prefix}.${K}`>;
}[keyof T & string];
