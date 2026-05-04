import { Injectable, computed, signal } from '@angular/core';

import {
  CircuitComponent,
  ExportValidation,
  Point,
  Schematic,
  SymbolType,
  Wire
} from '../../core/models/circuit.model';
import { getSymbolBlueprint } from '../../core/models/symbol.model';

interface Snapshot {
  schematic: Schematic;
}

@Injectable({
  providedIn: 'root'
})
export class EditorStoreService {
  private readonly gridSize = 20;

  private moving = false;

  private readonly _schematic = signal<Schematic>({ components: [], wires: [] });
  private readonly _selectedComponentId = signal<string | null>(null);
  private readonly _selectedWireId = signal<string | null>(null);
  private readonly _wireStart = signal<Point | null>(null);

  private readonly _undoStack = signal<Snapshot[]>([]);
  private readonly _redoStack = signal<Snapshot[]>([]);

  readonly schematic = this._schematic.asReadonly();
  readonly selectedComponentId = this._selectedComponentId.asReadonly();
  readonly selectedWireId = this._selectedWireId.asReadonly();
  readonly wireStart = this._wireStart.asReadonly();

  readonly selectedComponent = computed(() => {
    const selectedId = this._selectedComponentId();
    return this._schematic().components.find((component) => component.id === selectedId) ?? null;
  });

  readonly canUndo = computed(() => this._undoStack().length > 0);
  readonly canRedo = computed(() => this._redoStack().length > 0);

  readonly hasGnd = computed(() => this._schematic().components.some((c) => c.type === 'gnd'));

  addComponent(type: SymbolType, raw: Point): void {
    const point = this.snap(raw);
    const blueprint = getSymbolBlueprint(type);
    const component = this.createComponent(type, point.x, point.y, blueprint.prefix, blueprint.defaultValue);

    this.pushUndo();
    this._schematic.update((state) => ({
      ...state,
      components: [...state.components, component]
    }));
    this._selectedComponentId.set(component.id);
  }

  selectComponent(id: string | null): void {
    this._selectedComponentId.set(id);
    this._selectedWireId.set(null);
  }

  selectWire(id: string | null): void {
    this._selectedWireId.set(id);
    this._selectedComponentId.set(null);
  }

  updateSelectedValue(value: string): void {
    const selectedId = this._selectedComponentId();
    if (!selectedId) {
      return;
    }
    this.pushUndo();
    this._schematic.update((state) => ({
      ...state,
      components: state.components.map((component) =>
        component.id === selectedId ? { ...component, value } : component
      )
    }));
  }

  rotateSelected(): void {
    const selectedId = this._selectedComponentId();
    if (!selectedId) {
      return;
    }
    this.pushUndo();
    this._schematic.update((state) => ({
      ...state,
      components: state.components.map((component) => {
        if (component.id === selectedId) {
          const nextRotation = ((component.rotation + 90) % 360) as 0 | 90 | 180 | 270;
          return { ...component, rotation: nextRotation };
        }
        return component;
      })
    }));
  }

  moveSelected(raw: Point): void {
    const selectedId = this._selectedComponentId();
    if (!selectedId) {
      return;
    }
    if (!this.moving) {
      this.pushUndo();
      this.moving = true;
    }
    const point = this.snap(raw);
    this._schematic.update((state) => ({
      ...state,
      components: state.components.map((component) =>
        component.id === selectedId
          ? {
              ...component,
              x: point.x,
              y: point.y,
              pins: component.pins.map((pin) => ({ ...pin }))
            }
          : component
      )
    }));
  }

  finalizeMove(): void {
    this.moving = false;
  }

  deleteSelected(): void {
    const selectedCompId = this._selectedComponentId();
    const selectedWireId = this._selectedWireId();
    if (!selectedCompId && !selectedWireId) {
      return;
    }
    this.pushUndo();
    this._schematic.update((state) => {
      let updated = state;
      if (selectedCompId) {
        updated = {
          ...updated,
          components: updated.components.filter((c) => c.id !== selectedCompId)
        };
      }
      if (selectedWireId) {
        updated = {
          ...updated,
          wires: updated.wires.filter((w) => w.id !== selectedWireId)
        };
      }
      return updated;
    });
    this._selectedComponentId.set(null);
    this._selectedWireId.set(null);
  }

  beginWire(point: Point): void {
    this._wireStart.set(this.snap(point));
  }

  commitWire(endPoint: Point): void {
    const start = this._wireStart();
    if (!start) {
      return;
    }
    const end = this.snap(endPoint);
    if (start.x === end.x && start.y === end.y) {
      this._wireStart.set(null);
      return;
    }
    const wire: Wire = {
      id: this.makeId('W'),
      from: start,
      to: end
    };

    this.pushUndo();
    this._schematic.update((state) => ({
      ...state,
      wires: [...state.wires, wire]
    }));
    this._wireStart.set(null);
  }

  cancelWire(): void {
    this._wireStart.set(null);
  }

  loadSchematic(schematic: Schematic): void {
    this._schematic.set(structuredClone(schematic));
    this._selectedComponentId.set(null);
    this._wireStart.set(null);
    this._undoStack.set([]);
    this._redoStack.set([]);
    this.moving = false;
  }

  undo(): void {
    const undoStack = this._undoStack();
    if (undoStack.length === 0) {
      return;
    }
    const current = this.snapshot();
    const previous = undoStack[undoStack.length - 1];
    this._undoStack.set(undoStack.slice(0, -1));
    this._redoStack.update((stack) => [...stack, current]);
    this._schematic.set(structuredClone(previous.schematic));
    this._selectedComponentId.set(null);
    this._wireStart.set(null);
    this.moving = false;
  }

  redo(): void {
    const redoStack = this._redoStack();
    if (redoStack.length === 0) {
      return;
    }
    const current = this.snapshot();
    const next = redoStack[redoStack.length - 1];
    this._redoStack.set(redoStack.slice(0, -1));
    this._undoStack.update((stack) => [...stack, current]);
    this._schematic.set(structuredClone(next.schematic));
    this._selectedComponentId.set(null);
    this._wireStart.set(null);
    this.moving = false;
  }

  validateForExport(): ExportValidation {
    const errors: string[] = [];
    const refs = new Set<string>();

    for (const component of this._schematic().components) {
      if (!component.ref.trim()) {
        errors.push('Reference designator is empty.');
      }
      if (component.type !== 'gnd' && refs.has(component.ref)) {
        errors.push(`Duplicate reference: ${component.ref}`);
      }
      if (component.type !== 'gnd') {
        refs.add(component.ref);
      }
      if (component.type !== 'gnd' && !component.value.trim()) {
        errors.push(`Component ${component.ref} has empty value.`);
      }
    }

    // GND シンボルが必要
    const hasGnd = this._schematic().components.some((component) => component.type === 'gnd');
    if (!hasGnd) {
      errors.push('GND symbol is required for ngspice export.');
    }

    // GND が接続されているか確認
    if (hasGnd && !this.isGndConnected()) {
      errors.push('GND symbol must be connected to at least one wire.');
    }

    // 未接続ピンの確認（受動素子と VDC は両端子必須）
    const connectedPins = this.getConnectedPins();
    for (const component of this._schematic().components) {
      if (component.type === 'gnd') continue;

      const bothPinsRequired = ['resistor', 'capacitor', 'inductor', 'vdc'].includes(component.type);
      if (bothPinsRequired && component.pins.length > 0) {
        const connectedCount = component.pins.filter((pin) =>
          Array.from(connectedPins).some((p) => p.componentId === component.id && p.pinId === pin.id)
        ).length;

        if (connectedCount < component.pins.length) {
          errors.push(`${component.ref}: not all pins are connected (${connectedCount}/${component.pins.length}).`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  private createComponent(type: SymbolType, x: number, y: number, prefix: string, defaultValue: string): CircuitComponent {
    const count = this._schematic().components.filter((component) => component.type === type).length + 1;
    const componentId = this.makeId('C');
    const blueprint = getSymbolBlueprint(type);

    return {
      id: componentId,
      type,
      ref: type === 'gnd' ? '0' : `${prefix}${count}`,
      value: defaultValue,
      x,
      y,
      rotation: 0,
      pins: blueprint.pinOffsets.map((offset, index) => ({
        id: `${componentId}-P${index + 1}`,
        componentId,
        name: offset.name,
        offsetX: offset.x,
        offsetY: offset.y
      }))
    };
  }

  private makeId(prefix: string): string {
    return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private snap(point: Point): Point {
    return {
      x: Math.round(point.x / this.gridSize) * this.gridSize,
      y: Math.round(point.y / this.gridSize) * this.gridSize
    };
  }

  private snapshot(): Snapshot {
    return {
      schematic: structuredClone(this._schematic())
    };
  }

  private pushUndo(): void {
    this._undoStack.update((stack) => [...stack, this.snapshot()]);
    this._redoStack.set([]);
  }

  /**
   * ピンのオフセット座標を回転角度に基づいて計算
   * 回転は反時計方向（standard math convention）
   */
  private getRotatedPinOffset(
    offsetX: number,
    offsetY: number,
    rotation: number
  ): { x: number; y: number } {
    const rad = (rotation * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return {
      x: Math.round(offsetX * cos - offsetY * sin),
      y: Math.round(offsetX * sin + offsetY * cos)
    };
  }

  /**
   * すべての接続済みピン位置を返す
   * ワイヤーの端点と一致するピンが「接続済み」と判定される
   * 回転されたコンポーネントでも正しく計算される
   */
  getConnectedPins(): Set<{ componentId: string; pinId: string }> {
    const connected = new Set<{ componentId: string; pinId: string }>();
    for (const wire of this._schematic().wires) {
      for (const comp of this._schematic().components) {
        for (const pin of comp.pins) {
          const rotated = this.getRotatedPinOffset(pin.offsetX, pin.offsetY, comp.rotation);
          const pinX = comp.x + rotated.x;
          const pinY = comp.y + rotated.y;
          if ((pinX === wire.from.x && pinY === wire.from.y) ||
              (pinX === wire.to.x && pinY === wire.to.y)) {
            connected.add({ componentId: comp.id, pinId: pin.id });
          }
        }
      }
    }
    return connected;
  }

  /**
   * GNDシンボルで実際に接続されているピンがあるか確認
   */
  isGndConnected(): boolean {
    const connected = this.getConnectedPins();
    const gndComponents = this._schematic().components.filter((c) => c.type === 'gnd');
    for (const gnd of gndComponents) {
      for (const pin of gnd.pins) {
        if (Array.from(connected).some((p) => p.componentId === gnd.id && p.pinId === pin.id)) {
          return true;
        }
      }
    }
    return false;
  }
}
