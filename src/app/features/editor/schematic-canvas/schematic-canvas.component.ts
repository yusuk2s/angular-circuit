import { Component, ElementRef, input, output, viewChild } from '@angular/core';

import { CircuitComponent, Point, Schematic, SymbolType } from '../../../core/models/circuit.model';
import { ToolMode } from '../toolbox/toolbox.component';

@Component({
  selector: 'app-schematic-canvas',
  imports: [],
  templateUrl: './schematic-canvas.component.html',
  styleUrl: './schematic-canvas.component.scss'
})
export class SchematicCanvasComponent {
  readonly schematic = input.required<Schematic>();
  readonly selectedComponentId = input<string | null>(null);
  readonly selectedWireId = input<string | null>(null);
  readonly toolMode = input<ToolMode>('select');
  readonly wireStart = input<Point | null>(null);
  readonly connectedPins = input<Set<{ componentId: string; pinId: string }> | null>(null);

  readonly canvasAction = output<Point>();
  readonly componentSelected = output<string>();
  readonly wireSelected = output<string>();
  readonly componentMoved = output<{ id: string; point: Point }>();
  readonly componentMoveCompleted = output<void>();

  protected readonly svgRef = viewChild<ElementRef<SVGSVGElement>>('svgRef');

  private draggingId: string | null = null;

  onCanvasClick(event: MouseEvent): void {
    const raw = this.toCanvasPoint(event);
    if (!raw) {
      return;
    }
    const point = this.toolMode() === 'wire' ? (this.nearestPin(raw) ?? raw) : raw;
    this.canvasAction.emit(point);
  }

  onComponentClick(event: MouseEvent, id: string): void {
    event.stopPropagation();
    if (this.toolMode() === 'wire') {
      const raw = this.toCanvasPoint(event);
      if (raw) {
        this.canvasAction.emit(this.nearestPin(raw) ?? raw);
      }
      return;
    }
    this.componentSelected.emit(id);
  }

  onDragStart(event: MouseEvent, id: string): void {
    if (this.toolMode() !== 'select') {
      event.stopPropagation();
      return;
    }
    event.stopPropagation();
    this.draggingId = id;
    this.componentSelected.emit(id);
  }

  /** wireモード時にピン位置へスナップ。threshold は SVG座標ピクセル */
  private nearestPin(point: Point, threshold = 24): Point | null {
    let best: Point | null = null;
    let bestDist = threshold;
    for (const comp of this.schematic().components) {
      for (const pin of comp.pins) {
        const px = comp.x + pin.offsetX;
        const py = comp.y + pin.offsetY;
        const dist = Math.hypot(point.x - px, point.y - py);
        if (dist < bestDist) {
          bestDist = dist;
          best = { x: px, y: py };
        }
      }
    }
    return best;
  }

  onMouseMove(event: MouseEvent): void {
    if (!this.draggingId) {
      return;
    }
    const point = this.toCanvasPoint(event);
    if (!point) {
      return;
    }
    this.componentMoved.emit({ id: this.draggingId, point });
  }

  onMouseUp(): void {
    if (this.draggingId) {
      this.componentMoveCompleted.emit();
    }
    this.draggingId = null;
  }

  symbolStroke(type: SymbolType): string {
    switch (type) {
      case 'vdc':
        return '#1b6ec2';
      case 'gnd':
        return '#4c5f76';
      default:
        return '#283447';
    }
  }

  isSelected(component: CircuitComponent): boolean {
    return component.id === this.selectedComponentId();
  }

  isWireSelected(wireId: string): boolean {
    return wireId === this.selectedWireId();
  }

  pinColor(component: CircuitComponent, pin: { id: string }): string {
    const connected = this.connectedPins();
    if (connected && Array.from(connected).some((p) => p.componentId === component.id && p.pinId === pin.id)) {
      return '#10b981'; // 接続済み = 緑
    }
    return '#9ca3af'; // 未接続 = グレー
  }

  pinPosition(component: CircuitComponent, pinIndex: number): Point {
    const pin = component.pins[pinIndex];
    return {
      x: component.x + (pin?.offsetX ?? 0),
      y: component.y + (pin?.offsetY ?? 0)
    };
  }

  private toCanvasPoint(event: MouseEvent): Point | null {
    const svg = this.svgRef()?.nativeElement;
    if (!svg) {
      return null;
    }

    const bounds = svg.getBoundingClientRect();
    const scaleX = svg.viewBox.baseVal.width / bounds.width;
    const scaleY = svg.viewBox.baseVal.height / bounds.height;

    return {
      x: (event.clientX - bounds.left) * scaleX,
      y: (event.clientY - bounds.top) * scaleY
    };
  }
}
