/**
 * Public site categories. The ERP has ~34 very specific product groups ("TONER HP", "TINTA JHOROMI INK",
 * "CARTRIDGE CANON"...). The website shows a few general categories instead, derived here from the
 * ERP group name and, for products filed in the wrong/misc group, from the product name.
 * The ERP groups are never modified.
 */
export const CATEGORY_ORDER = [
  'Tóner',
  'Tinta y cartuchos',
  'Impresoras y escáneres',
  'Repuestos y cintas',
  'Accesorios',
  'Papelería y oficina',
  'Otros',
] as const;

export type Category = (typeof CATEGORY_ORDER)[number];

// Parts and consumables filed under another group by the ERP (e.g. a drum inside "TONER HP")
const PARTS_BY_NAME = /\b(drum|cilindro|fusor|cabezal|limpia cabezal|kit de mantenimiento|sistema continuo)\b/i;
const ACCESSORY_BY_NAME = /^\s*(mouse|penmouse|teclado|combo|control|microfono|mando|speakers|adaptador)\b/i;

export function categoryOf(groupName: string | null, productName: string): Category {
  if (PARTS_BY_NAME.test(productName)) return 'Repuestos y cintas';

  const g = (groupName ?? '').trim();
  if (/^(toner|hp toner|polvo)\b/i.test(g)) return 'Tóner';
  if (/\b(tinta|cartridge)\b/i.test(g)) return 'Tinta y cartuchos';
  if (/(impresora|scaner|escaner)/i.test(g)) return 'Impresoras y escáneres';
  if (/\b(cinta|cilindro)\b/i.test(g)) return 'Repuestos y cintas';
  if (/\b(mouse|teclado|combo|control|microfono)\b/i.test(g)) return 'Accesorios';
  if (/material de escritorio/i.test(g)) return 'Papelería y oficina';

  // No usable group (or generic "OTROS"): decide by name
  if (ACCESSORY_BY_NAME.test(productName)) return 'Accesorios';
  return 'Otros';
}
