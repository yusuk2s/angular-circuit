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
  readonly toolMode = input<ToolMode>('select');
  readonly wireStart = input<Point | null>(null);

  readonly canvasAction = output<Point>();
  readonly componentSelected = output<string>();
  readonly componentMoved = output<{ id: string; point: Point }>();
  readonly componentMoveCompleted = output<void>();

  protected readonly svgRef = viewChild<ElementRef<SVGSVGElement>>('svgRef');

  private draggingId: string | null = null;

  onCanvasClick(event: MouseEvent): void {
    const point = this.toCanvasPoint(event);
    if (!point) {
      return;
    }
    this.canvasAction.emit(point);
  }

  onComponentClick(event: MouseEvent, id: string): void {
    event.stopPropagation();
    this.componentSelected.emit(id);
  }

  onDragStart(event: MouseEvent, id: string): void {
    if (this.toolMode() !== 'select') {
      return;
    }
    event.stopPropagation();
    this.draggingId = id;
    this.componentSelected.emit(id);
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
