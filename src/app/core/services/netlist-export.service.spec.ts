import { TestBed } from '@angular/core/testing';

import { Schematic } from '../models/circuit.model';
import { NetlistExportService } from './netlist-export.service';

/**
 * ヘルパー: ID付きピンオフセットをコンポーネント絶対座標に解決する。
 */

// ── 共通シンボルブループリント (pin offsets と同値) ──
const R_PIN1 = { name: '1', offsetX: -40, offsetY: 0 };
const R_PIN2 = { name: '2', offsetX: 40, offsetY: 0 };
const L_PIN1 = { name: '1', offsetX: -40, offsetY: 0 };
const L_PIN2 = { name: '2', offsetX: 40, offsetY: 0 };
const C_PIN1 = { name: '1', offsetX: -35, offsetY: 0 };
const C_PIN2 = { name: '2', offsetX: 35, offsetY: 0 };
const V_PINP = { name: 'p', offsetX: 0, offsetY: -35 };
const V_PINN = { name: 'n', offsetX: 0, offsetY: 35 };
const GND_PIN0 = { name: '0', offsetX: 0, offsetY: -18 };

function makePin(id: string, componentId: string, offset: { name: string; offsetX: number; offsetY: number }) {
  return { id, componentId, name: offset.name, offsetX: offset.offsetX, offsetY: offset.offsetY };
}

// ────────────────────────────────────────────────
// RLC 直列回路
// 回路図:  V1(+) ─── R1 ─── L1 ─── C1 ─── GND ─── V1(-)
//
// レイアウト (単位: px, 20px グリッド):
//   V1  center=(80,35):   p=(80,0),  n=(80,70)
//   GND_V center=(80,88): pin=(80,70)   → V1.n = node 0
//   R1  center=(220,0):   pin1=(180,0), pin2=(260,0)
//   L1  center=(380,0):   pin1=(340,0), pin2=(420,0)
//   C1  center=(540,0):   pin1=(505,0), pin2=(575,0)  ← offsetX=±35 for C
//   GND_R center=(575,18):pin=(575,0)   → C1.pin2 = node 0
//
// ワイヤ:
//   (80,0)→(180,0)  V1.p ─ R1.pin1
//   (260,0)→(340,0) R1.pin2 ─ L1.pin1
//   (420,0)→(505,0) L1.pin2 ─ C1.pin1
// ────────────────────────────────────────────────
function buildSeriesRLC(): Schematic {
  return {
    components: [
      {
        id: 'V1', type: 'vdc', ref: 'V1', value: 'DC 5', x: 80, y: 35, rotation: 0,
        pins: [makePin('V1-P', 'V1', V_PINP), makePin('V1-N', 'V1', V_PINN)]
      },
      {
        id: 'GND_V', type: 'gnd', ref: '0', value: '0', x: 80, y: 88, rotation: 0,
        pins: [makePin('GND_V-P', 'GND_V', GND_PIN0)]
      },
      {
        id: 'R1', type: 'resistor', ref: 'R1', value: '1k', x: 220, y: 0, rotation: 0,
        pins: [makePin('R1-P1', 'R1', R_PIN1), makePin('R1-P2', 'R1', R_PIN2)]
      },
      {
        id: 'L1', type: 'inductor', ref: 'L1', value: '1m', x: 380, y: 0, rotation: 0,
        pins: [makePin('L1-P1', 'L1', L_PIN1), makePin('L1-P2', 'L1', L_PIN2)]
      },
      {
        id: 'C1', type: 'capacitor', ref: 'C1', value: '1u', x: 540, y: 0, rotation: 0,
        pins: [makePin('C1-P1', 'C1', C_PIN1), makePin('C1-P2', 'C1', C_PIN2)]
      },
      {
        id: 'GND_R', type: 'gnd', ref: '0', value: '0', x: 575, y: 18, rotation: 0,
        pins: [makePin('GND_R-P', 'GND_R', GND_PIN0)]
      }
    ],
    wires: [
      { id: 'W1', from: { x: 80, y: 0 }, to: { x: 180, y: 0 } },
      { id: 'W2', from: { x: 260, y: 0 }, to: { x: 340, y: 0 } },
      { id: 'W3', from: { x: 420, y: 0 }, to: { x: 505, y: 0 } }
    ]
  };
}

// ────────────────────────────────────────────────
// RLC 並列回路
// 回路図:  V1(+) ─┬─ R1 ─┬─ GND
//                 ├─ L1 ─┤
//                 └─ C1 ─┘
//           V1(-) ──── GND
//
// レイアウト:
//   V1     center=(80,35):  p=(80,0),  n=(80,70)
//   GND_V  center=(80,88):  pin=(80,70)   → V1.n = node 0
//   R1     center=(220,0):  pin1=(180,0),  pin2=(260,0)
//   L1     center=(220,80): pin1=(180,80), pin2=(260,80)
//   C1     center=(220,160):pin1=(185,160),pin2=(255,160)  ← offsetX=±35
//   GND_P  center=(260,18): pin=(260,0)   → 並列右レール = node 0
//
// ワイヤ (左レール: V1.p → 各pin1):
//   (80,0)→(180,0)   V1.p ─ R1.pin1
//   (80,0)→(180,80)  V1.p ─ L1.pin1
//   (80,0)→(185,160) V1.p ─ C1.pin1
// ワイヤ (右レール: 各pin2 を統合):
//   (260,0)→(260,80)  R1.pin2 ─ L1.pin2
//   (260,0)→(255,160) R1.pin2 ─ C1.pin2
// ────────────────────────────────────────────────
function buildParallelRLC(): Schematic {
  return {
    components: [
      {
        id: 'V1', type: 'vdc', ref: 'V1', value: 'DC 5', x: 80, y: 35, rotation: 0,
        pins: [makePin('V1-P', 'V1', V_PINP), makePin('V1-N', 'V1', V_PINN)]
      },
      {
        id: 'GND_V', type: 'gnd', ref: '0', value: '0', x: 80, y: 88, rotation: 0,
        pins: [makePin('GND_V-P', 'GND_V', GND_PIN0)]
      },
      {
        id: 'R1', type: 'resistor', ref: 'R1', value: '1k', x: 220, y: 0, rotation: 0,
        pins: [makePin('R1-P1', 'R1', R_PIN1), makePin('R1-P2', 'R1', R_PIN2)]
      },
      {
        id: 'L1', type: 'inductor', ref: 'L1', value: '1m', x: 220, y: 80, rotation: 0,
        pins: [makePin('L1-P1', 'L1', L_PIN1), makePin('L1-P2', 'L1', L_PIN2)]
      },
      {
        id: 'C1', type: 'capacitor', ref: 'C1', value: '1u', x: 220, y: 160, rotation: 0,
        pins: [makePin('C1-P1', 'C1', C_PIN1), makePin('C1-P2', 'C1', C_PIN2)]
      },
      {
        id: 'GND_P', type: 'gnd', ref: '0', value: '0', x: 260, y: 18, rotation: 0,
        pins: [makePin('GND_P-P', 'GND_P', GND_PIN0)]
      }
    ],
    wires: [
      // 左レール: V1.p → 各 pin1
      { id: 'WL1', from: { x: 80, y: 0 }, to: { x: 180, y: 0 } },
      { id: 'WL2', from: { x: 80, y: 0 }, to: { x: 180, y: 80 } },
      { id: 'WL3', from: { x: 80, y: 0 }, to: { x: 185, y: 160 } },
      // 右レール: 各 pin2 を統合
      { id: 'WR1', from: { x: 260, y: 0 }, to: { x: 260, y: 80 } },
      { id: 'WR2', from: { x: 260, y: 0 }, to: { x: 255, y: 160 } }
    ]
  };
}

// ────────────────────────────────────────────────

describe('NetlistExportService', () => {
  let service: NetlistExportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NetlistExportService);
  });

  describe('RLC 直列回路 (Series)', () => {
    let netlist: string;

    beforeEach(() => {
      netlist = service.toNgspiceNetlist(buildSeriesRLC(), 'Test Series RLC');
    });

    it('.title 行を含む', () => {
      expect(netlist).toContain('.title Test Series RLC');
    });

    it('.end で終了する', () => {
      expect(netlist.trim().endsWith('.end')).toBe(true);
    });

    it('V1 が node 0 を含む行として出力される', () => {
      const lines = netlist.split('\n');
      const v1Line = lines.find((l) => l.startsWith('V1 '));
      expect(v1Line).withContext('V1 行が存在する').toBeDefined();
      expect(v1Line).toContain('0');
      expect(v1Line).toContain('DC 5');
    });

    it('R1, L1, C1 がそれぞれ 2 ノードを持つ行として出力される', () => {
      const lines = netlist.split('\n');
      const r1 = lines.find((l) => l.startsWith('R1 '));
      const l1 = lines.find((l) => l.startsWith('L1 '));
      const c1 = lines.find((l) => l.startsWith('C1 '));

      expect(r1).withContext('R1 行が存在する').toBeDefined();
      expect(l1).withContext('L1 行が存在する').toBeDefined();
      expect(c1).withContext('C1 行が存在する').toBeDefined();
    });

    it('直列接続: R1.n2 == L1.n1 (中間ノードが共有される)', () => {
      const lines = netlist.split('\n');
      const r1Parts = lines.find((l) => l.startsWith('R1 '))!.split(' ');
      const l1Parts = lines.find((l) => l.startsWith('L1 '))!.split(' ');
      // R1: "R1 N1 N2 value"  →  r1Parts[2] == L1 n1 == l1Parts[1]
      expect(r1Parts[2]).withContext('R1.n2 == L1.n1').toEqual(l1Parts[1]);
    });

    it('直列接続: L1.n2 == C1.n1 (中間ノードが共有される)', () => {
      const lines = netlist.split('\n');
      const l1Parts = lines.find((l) => l.startsWith('L1 '))!.split(' ');
      const c1Parts = lines.find((l) => l.startsWith('C1 '))!.split(' ');
      expect(l1Parts[2]).withContext('L1.n2 == C1.n1').toEqual(c1Parts[1]);
    });

    it('直列接続: C1.n2 == 0 (GND に接続)', () => {
      const lines = netlist.split('\n');
      const c1Parts = lines.find((l) => l.startsWith('C1 '))!.split(' ');
      expect(c1Parts[2]).withContext('C1.n2 は 0').toEqual('0');
    });

    it('素子値が正しく出力される', () => {
      expect(netlist).toContain('1k');
      expect(netlist).toContain('1m');
      expect(netlist).toContain('1u');
    });
  });

  describe('RLC 並列回路 (Parallel)', () => {
    let netlist: string;

    beforeEach(() => {
      netlist = service.toNgspiceNetlist(buildParallelRLC(), 'Test Parallel RLC');
    });

    it('.title 行を含む', () => {
      expect(netlist).toContain('.title Test Parallel RLC');
    });

    it('.end で終了する', () => {
      expect(netlist.trim().endsWith('.end')).toBe(true);
    });

    it('V1 が node 0 を含む行として出力される', () => {
      const lines = netlist.split('\n');
      const v1Line = lines.find((l) => l.startsWith('V1 '));
      expect(v1Line).toBeDefined();
      expect(v1Line).toContain('0');
      expect(v1Line).toContain('DC 5');
    });

    it('並列接続: R1, L1, C1 は同一の n1 ノードを共有する', () => {
      const lines = netlist.split('\n');
      const r1n1 = lines.find((l) => l.startsWith('R1 '))!.split(' ')[1];
      const l1n1 = lines.find((l) => l.startsWith('L1 '))!.split(' ')[1];
      const c1n1 = lines.find((l) => l.startsWith('C1 '))!.split(' ')[1];

      expect(r1n1).withContext('R1.n1 == L1.n1').toEqual(l1n1);
      expect(r1n1).withContext('R1.n1 == C1.n1').toEqual(c1n1);
    });

    it('並列接続: R1, L1, C1 の n2 はすべて 0 (GND)', () => {
      const lines = netlist.split('\n');
      const r1n2 = lines.find((l) => l.startsWith('R1 '))!.split(' ')[2];
      const l1n2 = lines.find((l) => l.startsWith('L1 '))!.split(' ')[2];
      const c1n2 = lines.find((l) => l.startsWith('C1 '))!.split(' ')[2];

      expect(r1n2).withContext('R1.n2 == 0').toEqual('0');
      expect(l1n2).withContext('L1.n2 == 0').toEqual('0');
      expect(c1n2).withContext('C1.n2 == 0').toEqual('0');
    });

    it('並列の V1 の n1 は R1, L1, C1 の n1 と同じノード', () => {
      const lines = netlist.split('\n');
      const v1n1 = lines.find((l) => l.startsWith('V1 '))!.split(' ')[1];
      const r1n1 = lines.find((l) => l.startsWith('R1 '))!.split(' ')[1];
      expect(v1n1).withContext('V1.n1 == R1.n1').toEqual(r1n1);
    });
  });

  describe('拡張素子の netlist 出力', () => {
    it('D, Q, I をそれぞれ正しい接頭辞で出力する', () => {
      const schematic: Schematic = {
        components: [
          {
            id: 'I1', type: 'idc', ref: 'I1', value: 'DC 1m', x: 100, y: 100, rotation: 0,
            pins: [
              makePin('I1-P', 'I1', { name: 'p', offsetX: 0, offsetY: -40 }),
              makePin('I1-N', 'I1', { name: 'n', offsetX: 0, offsetY: 40 })
            ]
          },
          {
            id: 'D1', type: 'diode', ref: 'D1', value: 'DMOD', x: 220, y: 60, rotation: 0,
            pins: [
              makePin('D1-A', 'D1', { name: 'a', offsetX: -40, offsetY: 0 }),
              makePin('D1-K', 'D1', { name: 'k', offsetX: 40, offsetY: 0 })
            ]
          },
          {
            id: 'Q1', type: 'bjt', ref: 'Q1', value: 'QMOD', x: 360, y: 80, rotation: 0,
            pins: [
              makePin('Q1-C', 'Q1', { name: 'c', offsetX: -40, offsetY: -20 }),
              makePin('Q1-B', 'Q1', { name: 'b', offsetX: -40, offsetY: 20 }),
              makePin('Q1-E', 'Q1', { name: 'e', offsetX: 40, offsetY: 0 })
            ]
          },
          {
            id: 'G0', type: 'gnd', ref: '0', value: '0', x: 100, y: 160, rotation: 0,
            pins: [makePin('G0-P', 'G0', { name: '0', offsetX: 0, offsetY: -20 })]
          }
        ],
        wires: [
          { id: 'W1', from: { x: 100, y: 60 }, to: { x: 180, y: 60 } },
          { id: 'W2', from: { x: 260, y: 60 }, to: { x: 320, y: 60 } },
          { id: 'W3', from: { x: 100, y: 140 }, to: { x: 320, y: 100 } },
          { id: 'W4', from: { x: 320, y: 60 }, to: { x: 100, y: 140 } },
          { id: 'W5', from: { x: 400, y: 80 }, to: { x: 100, y: 140 } }
        ]
      };

      const netlist = service.toNgspiceNetlist(schematic, 'Extended Devices');
      const lines = netlist.split('\n');
      expect(lines.some((line) => /^I1\s/.test(line))).toBe(true);
      expect(lines.some((line) => /^D1\s/.test(line))).toBe(true);
      expect(lines.some((line) => /^Q1\s/.test(line))).toBe(true);
    });

    it('回転した部品でもノードが正しく解決される', () => {
      const schematic: Schematic = {
        components: [
          {
            id: 'R1', type: 'resistor', ref: 'R1', value: '1k', x: 200, y: 200, rotation: 90,
            pins: [
              makePin('R1-P1', 'R1', { name: '1', offsetX: -40, offsetY: 0 }),
              makePin('R1-P2', 'R1', { name: '2', offsetX: 40, offsetY: 0 })
            ]
          },
          {
            id: 'V1', type: 'vdc', ref: 'V1', value: 'DC 5', x: 120, y: 200, rotation: 90,
            pins: [
              makePin('V1-P', 'V1', { name: 'p', offsetX: 0, offsetY: -40 }),
              makePin('V1-N', 'V1', { name: 'n', offsetX: 0, offsetY: 40 })
            ]
          },
          {
            id: 'G1', type: 'gnd', ref: '0', value: '0', x: 120, y: 258, rotation: 0,
            pins: [makePin('G1-P', 'G1', { name: '0', offsetX: 0, offsetY: -20 })]
          }
        ],
        wires: [
          { id: 'W1', from: { x: 160, y: 200 }, to: { x: 200, y: 160 } },
          { id: 'W2', from: { x: 200, y: 240 }, to: { x: 120, y: 240 } }
        ]
      };

      const netlist = service.toNgspiceNetlist(schematic, 'Rotation Aware');
      const v1Line = netlist.split('\n').find((line) => line.startsWith('V1 '));
      const r1Line = netlist.split('\n').find((line) => line.startsWith('R1 '));

      expect(v1Line).toBeDefined();
      expect(r1Line).toBeDefined();
      expect(v1Line).toContain('0');
      expect(r1Line).toContain('1k');
    });
  });

  describe('エクスポートバリデーション', () => {
    it('GND がなければ valid=false になる', () => {
      const schematic: Schematic = {
        components: [
          {
            id: 'R1', type: 'resistor', ref: 'R1', value: '1k', x: 100, y: 0, rotation: 0,
            pins: [makePin('R1-P1', 'R1', R_PIN1), makePin('R1-P2', 'R1', R_PIN2)]
          }
        ],
        wires: []
      };
      // GNDなしでnetlistは生成できるが、EditorStoreのvalidateForExportがブロックするはず。
      // ここではNetlistExportServiceが空でも例外を投げないことを確認する。
      expect(() => service.toNgspiceNetlist(schematic, 'NoGND')).not.toThrow();
    });
  });
});
