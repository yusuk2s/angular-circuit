import { SymbolType } from './circuit.model';

export interface SymbolBlueprint {
  type: SymbolType;
  label: string;
  defaultValue: string;
  prefix: string;
  pinOffsets: Array<{ name: string; x: number; y: number }>;
}

export const SYMBOL_LIBRARY: SymbolBlueprint[] = [
  {
    type: 'resistor',
    label: 'Resistor',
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
    defaultValue: 'DC 5',
    prefix: 'V',
    pinOffsets: [
      { name: 'p', x: 0, y: -40 },
      { name: 'n', x: 0, y: 40 }
    ]
  },
  {
    type: 'gnd',
    label: 'Ground',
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
