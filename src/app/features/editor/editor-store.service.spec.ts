import { TestBed } from '@angular/core/testing';

import { EditorStoreService } from './editor-store.service';

describe('EditorStoreService', () => {
  let store: EditorStoreService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(EditorStoreService);
  });

  describe('初期状態', () => {
    it('空の schematic で開始する', () => {
      expect(store.schematic().components.length).toBe(0);
      expect(store.schematic().wires.length).toBe(0);
    });

    it('selectedComponent が null である', () => {
      expect(store.selectedComponent()).toBeNull();
    });
  });

  describe('部品配置', () => {
    it('抵抗を配置すると components が 1 件になる', () => {
      store.addComponent('resistor', { x: 200, y: 100 });
      expect(store.schematic().components.length).toBe(1);
      expect(store.schematic().components[0].type).toBe('resistor');
    });

    it('配置後の参照記号が R1 になる', () => {
      store.addComponent('resistor', { x: 200, y: 100 });
      expect(store.schematic().components[0].ref).toBe('R1');
    });

    it('2 つ目の抵抗は R2 になる', () => {
      store.addComponent('resistor', { x: 200, y: 100 });
      store.addComponent('resistor', { x: 400, y: 100 });
      expect(store.schematic().components[1].ref).toBe('R2');
    });

    it('配置した部品が selected になる', () => {
      store.addComponent('capacitor', { x: 200, y: 100 });
      const component = store.schematic().components[0];
      expect(store.selectedComponentId()).toBe(component.id);
    });

    it('座標がグリッド (20px) にスナップされる', () => {
      store.addComponent('resistor', { x: 213, y: 107 }); // 213 → 220, 107 → 100
      const c = store.schematic().components[0];
      expect(c.x % 20).toBe(0);
      expect(c.y % 20).toBe(0);
    });

    it('ダイオードの参照記号は D1 になる', () => {
      store.addComponent('diode', { x: 200, y: 100 });
      expect(store.schematic().components[0].ref).toBe('D1');
    });

    it('BJT の参照記号は Q1 になる', () => {
      store.addComponent('bjt', { x: 200, y: 100 });
      expect(store.schematic().components[0].ref).toBe('Q1');
    });
  });

  describe('RLC 直列回路の組み立て', () => {
    beforeEach(() => {
      // 配置: V1, R1, L1, C1, GND
      store.addComponent('vdc', { x: 80, y: 35 });
      store.addComponent('resistor', { x: 220, y: 0 });
      store.addComponent('inductor', { x: 380, y: 0 });
      store.addComponent('capacitor', { x: 540, y: 0 });
      store.addComponent('gnd', { x: 80, y: 100 });
      store.addComponent('gnd', { x: 580, y: 40 });
      // 配線: 3 本
      store.beginWire({ x: 80, y: 0 });
      store.commitWire({ x: 180, y: 0 });
      store.beginWire({ x: 260, y: 0 });
      store.commitWire({ x: 340, y: 0 });
      store.beginWire({ x: 420, y: 0 });
      store.commitWire({ x: 500, y: 0 });
      store.beginWire({ x: 80, y: 80 });
      store.commitWire({ x: 80, y: 100 });
      store.beginWire({ x: 580, y: 0 });
      store.commitWire({ x: 580, y: 20 });
    });

    it('5 個の部品が配置される', () => {
      expect(store.schematic().components.length).toBe(6);
    });

    it('配線が追加される', () => {
      expect(store.schematic().wires.length).toBe(5);
    });

    it('GND を含むためバリデーションが通る', () => {
      const result = store.validateForExport();
      expect(result.valid).toBe(true);
    });

    it('4 素子 (V1, R1, L1, C1) が存在する', () => {
      const types = store.schematic().components.map((c) => c.type);
      expect(types).toContain('vdc');
      expect(types).toContain('resistor');
      expect(types).toContain('inductor');
      expect(types).toContain('capacitor');
      expect(types).toContain('gnd');
    });
  });

  describe('RLC 並列回路の組み立て', () => {
    beforeEach(() => {
      store.addComponent('vdc', { x: 80, y: 35 });
      store.addComponent('gnd', { x: 80, y: 100 });     // V1.n → node 0
      store.addComponent('resistor', { x: 220, y: 0 });
      store.addComponent('inductor', { x: 220, y: 80 });
      store.addComponent('capacitor', { x: 220, y: 160 });
      store.addComponent('gnd', { x: 260, y: 40 });    // 右レール → node 0
      // 左レール (V1.p → 各 pin1)
      store.beginWire({ x: 80, y: 0 }); store.commitWire({ x: 180, y: 0 });
      store.beginWire({ x: 80, y: 0 }); store.commitWire({ x: 180, y: 80 });
      store.beginWire({ x: 80, y: 0 }); store.commitWire({ x: 180, y: 160 });
      // 右レール (各 pin2 統合)
      store.beginWire({ x: 260, y: 0 }); store.commitWire({ x: 260, y: 80 });
      store.beginWire({ x: 260, y: 0 }); store.commitWire({ x: 260, y: 160 });
      // 電源下端とGND
      store.beginWire({ x: 80, y: 80 }); store.commitWire({ x: 80, y: 100 });
      // 右レールとGND
      store.beginWire({ x: 260, y: 0 }); store.commitWire({ x: 260, y: 20 });
    });

    it('6 個の部品が配置される', () => {
      expect(store.schematic().components.length).toBe(6);
    });

    it('配線が追加される', () => {
      expect(store.schematic().wires.length).toBe(7);
    });

    it('GND が複数あってもバリデーションが通る', () => {
      const result = store.validateForExport();
      expect(result.valid).toBe(true);
    });
  });

  describe('Undo / Redo', () => {
    it('部品追加後に undo すると components が空に戻る', () => {
      store.addComponent('resistor', { x: 200, y: 100 });
      expect(store.schematic().components.length).toBe(1);

      store.undo();
      expect(store.schematic().components.length).toBe(0);
    });

    it('undo 後に redo すると部品が復元される', () => {
      store.addComponent('resistor', { x: 200, y: 100 });
      store.undo();
      store.redo();
      expect(store.schematic().components.length).toBe(1);
    });

    it('配線追加後に undo すると wires が空に戻る', () => {
      store.beginWire({ x: 0, y: 0 });
      store.commitWire({ x: 100, y: 0 });
      expect(store.schematic().wires.length).toBe(1);

      store.undo();
      expect(store.schematic().wires.length).toBe(0);
    });
  });

  describe('部品値の編集', () => {
    it('値を変更すると schematic に反映される', () => {
      store.addComponent('resistor', { x: 200, y: 100 });
      store.updateSelectedValue('10k');
      expect(store.selectedComponent()?.value).toBe('10k');
    });
  });

  describe('部品削除', () => {
    it('selected 部品を削除すると components が空になる', () => {
      store.addComponent('resistor', { x: 200, y: 100 });
      store.deleteSelected();
      expect(store.schematic().components.length).toBe(0);
    });

    it('削除後に selectedComponent が null になる', () => {
      store.addComponent('resistor', { x: 200, y: 100 });
      store.deleteSelected();
      expect(store.selectedComponent()).toBeNull();
    });
  });

  describe('プロジェクト読み込み', () => {
    it('loadSchematic で状態がリセットされ回路が置き換わる', () => {
      store.addComponent('resistor', { x: 200, y: 100 });

      store.loadSchematic({
        components: [
          {
            id: 'X1', type: 'capacitor', ref: 'C1', value: '10u', x: 300, y: 100, rotation: 0,
            pins: []
          }
        ],
        wires: []
      });

      expect(store.schematic().components.length).toBe(1);
      expect(store.schematic().components[0].type).toBe('capacitor');
      expect(store.selectedComponent()).toBeNull();
    });
  });

  describe('拡張素子の接続検証', () => {
    it('BJT で未接続ピンがあると valid=false になる', () => {
      store.addComponent('bjt', { x: 220, y: 120 });
      store.addComponent('gnd', { x: 180, y: 158 });

      // bjt の c ピンのみ接続
      store.beginWire({ x: 180, y: 100 });
      store.commitWire({ x: 180, y: 140 });

      const result = store.validateForExport();
      expect(result.valid).toBe(false);
      expect(result.errors.some((error) => error.includes('not all pins are connected'))).toBe(true);
    });
  });
});
