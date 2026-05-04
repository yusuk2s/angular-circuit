import { SymbolType } from './circuit.model';

export interface SymbolBlueprint {
  type: SymbolType;
  label: string;
  previewImage: string;
  defaultValue: string;
  prefix: string;
  pinOffsets: Array<{ name: string; x: number; y: number }>;
}

export const SYMBOL_LIBRARY: SymbolBlueprint[] = [
  {
    type: 'resistor',
    label: 'Resistor',
    previewImage: '/symbols/resistor.webp',
    defaultValue: '1k',
    prefix: 'R',
    pinOffsets: [
      { name: '1', x: -40, y: 0 },
      { name: '2', x: 40, y: 0 }
    ]
  },
  {
    type: 'capacitor',
    label: 'Capacitor',
    previewImage: '/symbols/capacitor.webp',
    defaultValue: '1u',
    prefix: 'C',
    pinOffsets: [
      { name: '1', x: -40, y: 0 },
      { name: '2', x: 40, y: 0 }
    ]
  },
  {
    type: 'inductor',
    label: 'Inductor',
    previewImage: '/symbols/inductor.webp',
    defaultValue: '1m',
    prefix: 'L',
    pinOffsets: [
      { name: '1', x: -40, y: 0 },
      { name: '2', x: 40, y: 0 }
    ]
  },
  {
    type: 'vdc',
    label: 'DC Voltage Source',
    previewImage: '/symbols/vdc.webp',
    defaultValue: 'DC 5',
    prefix: 'V',
    pinOffsets: [
      { name: 'p', x: 0, y: -40 },
      { name: 'n', x: 0, y: 40 }
    ]
  },
  {
    type: 'idc',
    label: 'DC Current Source',
    previewImage: '/symbols/idc.svg',
    defaultValue: 'DC 1m',
    prefix: 'I',
    pinOffsets: [
      { name: 'p', x: 0, y: -40 },
      { name: 'n', x: 0, y: 40 }
    ]
  },
  {
    type: 'vcvs',
    label: 'VCVS (E)',
    previewImage: '/symbols/vcvs.svg',
    defaultValue: '1',
    prefix: 'E',
    pinOffsets: [
      { name: 'n+', x: -40, y: -20 },
      { name: 'n-', x: -40, y: 20 },
      { name: 'nc+', x: 40, y: -20 },
      { name: 'nc-', x: 40, y: 20 }
    ]
  },
  {
    type: 'vccs',
    label: 'VCCS (G)',
    previewImage: '/symbols/vccs.svg',
    defaultValue: '1m',
    prefix: 'G',
    pinOffsets: [
      { name: 'n+', x: -40, y: -20 },
      { name: 'n-', x: -40, y: 20 },
      { name: 'nc+', x: 40, y: -20 },
      { name: 'nc-', x: 40, y: 20 }
    ]
  },
  {
    type: 'cccs',
    label: 'CCCS (F)',
    previewImage: '/symbols/cccs.svg',
    defaultValue: 'VSENSE 1',
    prefix: 'F',
    pinOffsets: [
      { name: 'n+', x: -40, y: 0 },
      { name: 'n-', x: 40, y: 0 }
    ]
  },
  {
    type: 'ccvs',
    label: 'CCVS (H)',
    previewImage: '/symbols/ccvs.svg',
    defaultValue: 'VSENSE 1k',
    prefix: 'H',
    pinOffsets: [
      { name: 'n+', x: -40, y: 0 },
      { name: 'n-', x: 40, y: 0 }
    ]
  },
  {
    type: 'behavioral',
    label: 'Behavioral Source (B)',
    previewImage: '/symbols/behavioral.svg',
    defaultValue: 'V=0',
    prefix: 'B',
    pinOffsets: [
      { name: 'n+', x: -40, y: 0 },
      { name: 'n-', x: 40, y: 0 }
    ]
  },
  {
    type: 'diode',
    label: 'Diode (D)',
    previewImage: '/symbols/diode.svg',
    defaultValue: 'DMOD',
    prefix: 'D',
    pinOffsets: [
      { name: 'a', x: -40, y: 0 },
      { name: 'k', x: 40, y: 0 }
    ]
  },
  {
    type: 'bjt',
    label: 'BJT (Q)',
    previewImage: '/symbols/bjt.svg',
    defaultValue: 'QMOD',
    prefix: 'Q',
    pinOffsets: [
      { name: 'c', x: -40, y: -20 },
      { name: 'b', x: -40, y: 20 },
      { name: 'e', x: 40, y: 0 }
    ]
  },
  {
    type: 'jfet',
    label: 'JFET (J)',
    previewImage: '/symbols/jfet.svg',
    defaultValue: 'JMOD',
    prefix: 'J',
    pinOffsets: [
      { name: 'd', x: -40, y: -20 },
      { name: 'g', x: -40, y: 20 },
      { name: 's', x: 40, y: 0 }
    ]
  },
  {
    type: 'mosfet',
    label: 'MOSFET (M)',
    previewImage: '/symbols/mosfet.svg',
    defaultValue: 'MMOD',
    prefix: 'M',
    pinOffsets: [
      { name: 'd', x: -40, y: -30 },
      { name: 'g', x: -40, y: 30 },
      { name: 's', x: 40, y: -30 },
      { name: 'b', x: 40, y: 30 }
    ]
  },
  {
    type: 'mesfet',
    label: 'MESFET (Z)',
    previewImage: '/symbols/mesfet.svg',
    defaultValue: 'ZMOD',
    prefix: 'Z',
    pinOffsets: [
      { name: 'd', x: -40, y: -20 },
      { name: 'g', x: -40, y: 20 },
      { name: 's', x: 40, y: 0 }
    ]
  },
  {
    type: 'sw-v',
    label: 'V-Switch (S)',
    previewImage: '/symbols/sw-v.svg',
    defaultValue: 'SMOD',
    prefix: 'S',
    pinOffsets: [
      { name: 'n+', x: -40, y: -20 },
      { name: 'n-', x: -40, y: 20 },
      { name: 'nc+', x: 40, y: -20 },
      { name: 'nc-', x: 40, y: 20 }
    ]
  },
  {
    type: 'sw-i',
    label: 'I-Switch (W)',
    previewImage: '/symbols/sw-i.svg',
    defaultValue: 'VSENSE SMOD',
    prefix: 'W',
    pinOffsets: [
      { name: 'n+', x: -40, y: 0 },
      { name: 'n-', x: 40, y: 0 }
    ]
  },
  {
    type: 'tline-lossless',
    label: 'Lossless TLine (T)',
    previewImage: '/symbols/tline-lossless.svg',
    defaultValue: 'Z0=50 TD=1n',
    prefix: 'T',
    pinOffsets: [
      { name: 'n1', x: -40, y: -20 },
      { name: 'n2', x: -40, y: 20 },
      { name: 'n3', x: 40, y: -20 },
      { name: 'n4', x: 40, y: 20 }
    ]
  },
  {
    type: 'tline-lossy',
    label: 'Lossy TLine (O)',
    previewImage: '/symbols/tline-lossy.svg',
    defaultValue: 'LTRA_MOD',
    prefix: 'O',
    pinOffsets: [
      { name: 'n1', x: -40, y: -20 },
      { name: 'n2', x: -40, y: 20 },
      { name: 'n3', x: 40, y: -20 },
      { name: 'n4', x: 40, y: 20 }
    ]
  },
  {
    type: 'urc',
    label: 'URC Line (U)',
    previewImage: '/symbols/urc.svg',
    defaultValue: 'URCMOD L=1u',
    prefix: 'U',
    pinOffsets: [
      { name: 'n1', x: -40, y: -20 },
      { name: 'n2', x: -40, y: 20 },
      { name: 'n3', x: 40, y: 0 }
    ]
  },
  {
    type: 'subckt',
    label: 'Subcircuit (X)',
    previewImage: '/symbols/subckt.svg',
    defaultValue: 'SUBCKT_NAME',
    prefix: 'X',
    pinOffsets: [
      { name: '1', x: -40, y: 0 },
      { name: '2', x: 40, y: 0 }
    ]
  },
  {
    type: 'gnd',
    label: 'Ground',
    previewImage: '/symbols/gnd.webp',
    defaultValue: '0',
    prefix: '0',
    pinOffsets: [{ name: '0', x: 0, y: -20 }]
  }
];

export function getSymbolBlueprint(type: SymbolType): SymbolBlueprint {
  const found = SYMBOL_LIBRARY.find((item) => item.type === type);
  if (!found) {
    throw new Error(`Unknown symbol type: ${type}`);
  }
  return found;
}
