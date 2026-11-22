import { CATEGORY_ORDER, categoryOf } from './categories';

describe('categoryOf', () => {
  it.each([
    ['TONER HP', 'TONER HP CF217A BLACK', 'Tóner'],
    ['TONER JHOROMI', 'TONER JHOROMI JCF217A BLACK', 'Tóner'],
    ['TONER BROTHER', 'TONER BROTHER TN 221 BLACK', 'Tóner'],
    ['TONER CANON', 'TONER CANON GPR22 BLACK', 'Tóner'],
    ['TONER SAMSUNG', 'TONER SAMSUNG ML-101S BLACK', 'Tóner'],
    ['TONER XEROX', 'TONER XEROX 106R03585', 'Tóner'],
    ['HP TONER', 'TONER HP CE505A', 'Tóner'],
    ['POLVO', 'POLVO PARA TONER BLACK JHOROMI', 'Tóner'],
    ['TINTA EPSON', 'TINTA EPSON T504 120 BLACK', 'Tinta y cartuchos'],
    ['TINTA JHOROMI INK', 'TINTA JHOROMI INK EPSON 100 ML BLACK', 'Tinta y cartuchos'],
    ['TINTA CANON', 'TINTA CANON GI-11 BLACK', 'Tinta y cartuchos'],
    ['TINTA HP', 'TINTA HP M0H54AL CYAN GT52', 'Tinta y cartuchos'],
    ['TINTA BROTHER', 'TINTA BROTHER BT5001C', 'Tinta y cartuchos'],
    ['CARTRIDGE HP', 'CARTRIDGE HP CZ129A BLACK', 'Tinta y cartuchos'],
    ['CARTRIDGE CANON', 'CARTRIDGE CANON PG-40 BLACK', 'Tinta y cartuchos'],
    ['CARTRIDGE JHOROMI', 'CARTRIDGE FOR PLOTTER HP C4810A', 'Tinta y cartuchos'],
    ['CANON CARTRIDGE', 'CARTRIDGE CANON PG-40 BLACK', 'Tinta y cartuchos'],
    ['IMPRESORA LASER HP', 'IMPRESORA HP 432 FDN', 'Impresoras y escáneres'],
    ['SCANER', 'HP SCANJET 3000 S4', 'Impresoras y escáneres'],
    ['CINTA EPSON', 'CINTA EPSON PARA FX-890 BLACK', 'Repuestos y cintas'],
    ['CINTA JHOROMI', 'CINTA JHOROMI EPSON S015337', 'Repuestos y cintas'],
    ['CILINDRO', 'CILINDRO ORIGINAL 36A', 'Repuestos y cintas'],
    ['MOUSE', 'MOUSE Q3 NEGRO CON CABLE', 'Accesorios'],
    ['TECLADO', 'TECLADO negro t-Q', 'Accesorios'],
    ['COMBO', 'Combo T(negro t-Q) M(negro)', 'Accesorios'],
    ['CONTROL', 'CONTROL PLOMO CON PILAS', 'Accesorios'],
    ['MICROFONO', 'MICROFONO NEGRO CON BASE 3.5MM', 'Accesorios'],
    ['MATERIAL DE ESCRITORIO', 'PAPEL JHOROMI A4 180GR MATE PQ DE 100U', 'Papelería y oficina'],
    ['OTROS', 'PS5 SLIM DISC FORNITE BUNDLE US', 'Otros'],
    ['OTROS', 'MANDO Z8 NEGRO CON ROJO', 'Accesorios'],
    ['OTROS', 'SPEAKERS INALAMBRICOS 2 PARLANTES ESFERICOS NEGROS', 'Accesorios'],
    ['OTROS', 'ADAPTADOR INALAMBRICO USB N 150 Mbps', 'Accesorios'],
    ['OTROS', 'KIT DE MANTENIMIENTO L360', 'Repuestos y cintas'],
    ['OTROS', 'SISTEMA CONTINUO EPSON T25-TX135 S/TINTA', 'Repuestos y cintas'],
    ['Test Electronics', 'Laptop', 'Otros'],
  ])('%s / %s -> %s', (group, name, expected) => {
    expect(categoryOf(group, name)).toBe(expected);
  });

  it('files drums, printheads and fuser units under parts even inside a toner/ink group', () => {
    expect(categoryOf('TONER HP', 'TONER HP CE314A DRUM')).toBe('Repuestos y cintas');
    expect(categoryOf('TONER CANON', 'DRUM CANON GPR 22')).toBe('Repuestos y cintas');
    expect(categoryOf('TONER HP', 'TONER FUSOR DE IMAGEN DRUM HP CF232A BLACK')).toBe('Repuestos y cintas');
    expect(categoryOf('CARTRIDGE HP', 'CABEZAL HP DESIGNJET 713')).toBe('Repuestos y cintas');
    expect(categoryOf('TINTA CANON', 'CANON CABEZAL BH-10 11 NEGRO+ COLOR')).toBe('Repuestos y cintas');
    expect(categoryOf('TINTA JHOROMI INK', 'LIMPIA CABEZAL 100ML')).toBe('Repuestos y cintas');
  });

  it('classifies products without a group by name', () => {
    expect(categoryOf(null, 'TECLADO OMEGA USB CON CABLE')).toBe('Accesorios');
    expect(categoryOf(null, 'Algo desconocido')).toBe('Otros');
  });

  it('always returns one of the known categories', () => {
    for (const g of [null, '', 'XYZ', 'TONER HP']) {
      expect(CATEGORY_ORDER).toContain(categoryOf(g, 'x'));
    }
  });
});
