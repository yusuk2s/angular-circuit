export type SymbolType =
  | 'resistor'
  | 'capacitor'
  | 'inductor'
  | 'vdc'
  | 'idc'
  | 'vcvs'
  | 'vccs'
  | 'cccs'
  | 'ccvs'
  | 'behavioral'
  | 'diode'
  | 'bjt'
  | 'jfet'
  | 'mosfet'
  | 'mesfet'
  | 'sw-v'
  | 'sw-i'
  | 'tline-lossless'
  | 'tline-lossy'
  | 'urc'
  | 'subckt'
  | 'gnd';

export interface Point {
  x: number;
  y: number;
}

export interface Pin {
  id: string;
  componentId: string;
  name: string;
  offsetX: number;
  offsetY: number;
}

export interface CircuitComponent {
  id: string;
  type: SymbolType;
  ref: string;
  value: string;
  x: number;
  y: number;
  rotation: 0 | 90 | 180 | 270;
  pins: Pin[];
}

export interface Wire {
  id: string;
  from: Point;
  to: Point;
}

export interface Schematic {
  components: CircuitComponent[];
  wires: Wire[];
}

export interface ExportValidation {
  valid: boolean;
  errors: string[];
}

export interface ProjectFile {
  schema: 'AngularCircuitV1';
  title: string;
  schematic: Schematic;
  updatedAt: string;
}
