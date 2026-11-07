export const formatBs = (n: number): string =>
  'Bs ' +
  n.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Category accent colours cycle through the three brand marks. */
const ACCENTS = ['var(--cyan)', 'var(--magenta)', 'var(--yellow)'];
export const accentFor = (index: number): string => ACCENTS[index % ACCENTS.length];
