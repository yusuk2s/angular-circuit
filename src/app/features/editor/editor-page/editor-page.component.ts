import { Component, signal, computed, HostListener } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import { NetlistExportService } from '../../../core/services/netlist-export.service';
import { ProjectStorageService } from '../../../core/services/project-storage.service';
import { Point, SymbolType } from '../../../core/models/circuit.model';
import { EditorStoreService } from '../editor-store.service';
import { PropertiesPanelComponent } from '../properties-panel/properties-panel.component';
import { SchematicCanvasComponent } from '../schematic-canvas/schematic-canvas.component';
import { ToolMode, ToolboxComponent } from '../toolbox/toolbox.component';

@Component({
  selector: 'app-editor-page',
  standalone: true,
  imports: [ToolboxComponent, SchematicCanvasComponent, PropertiesPanelComponent, MatIconModule, MatTooltipModule],
  templateUrl: './editor-page.component.html',
  styleUrl: './editor-page.component.scss'
})
export class EditorPageComponent {
  readonly toolMode = signal<ToolMode>('select');
  readonly status = signal('Ready');

  readonly connectedPinsSignal = computed(() => this.store.getConnectedPins());

  private spawnIndex = 0;

  constructor(
    readonly store: EditorStoreService,
    private readonly netlistExport: NetlistExportService,
    private readonly projectStorage: ProjectStorageService
  ) {}

  addSymbol(type: SymbolType): void {
    // 1-2: GND は回路に1つのみ許容
    if (type === 'gnd' && this.store.hasGnd()) {
      this.status.set('GND already exists. Only one GND symbol is allowed per circuit.');
      return;
    }

    // ワイヤーモード中でも安全に素子を追加できるよう select モードへ戻す
    this.toolMode.set('select');
    this.store.cancelWire();

    // すべてのコンポーネントを同一水平ラインに配置（y=120）
    // これにより vdc（縦向き）と resistor（横向き）が自然に繋がる
    const x = 240 + this.spawnIndex * 140;
    const y = 120;
    this.spawnIndex += 1;

    this.store.addComponent(type, { x, y });
    this.status.set(`${type} added.`);
  }

  onValueChanged(value: string): void {
    // 1-4: 値編集時にステータスバーへフィードバック
    this.store.updateSelectedValue(value);
    const ref = this.store.selectedComponent()?.ref ?? '';
    this.status.set(`${ref} value updated to "${value}".`);
  }

  setTool(mode: ToolMode): void {
    this.toolMode.set(mode);
    this.store.cancelWire();
    this.status.set(`Tool: ${mode}`);
  }

  onCanvasAction(point: Point): void {
    if (this.toolMode() === 'wire') {
      if (this.store.wireStart()) {
        this.store.commitWire(point);
        this.status.set('Wire committed.');
      } else {
        this.store.beginWire(point);
        this.status.set('Pick end point for wire.');
      }
      return;
    }

    this.store.selectComponent(null);
  }

  onComponentMove(event: { id: string; point: Point }): void {
    this.store.selectComponent(event.id);
    this.store.moveSelected(event.point);
  }

  onComponentMoveCompleted(): void {
    this.store.finalizeMove();
  }

  exportNetlist(): void {
    const validation = this.store.validateForExport();
    if (!validation.valid) {
      this.status.set(validation.errors.join(' | '));
      return;
    }

    const netlist = this.netlistExport.toNgspiceNetlist(this.store.schematic(), 'AngularCircuitMVP');
    this.projectStorage.downloadText('circuit.net', netlist);
    this.status.set('Netlist downloaded.');
  }

  saveProject(): void {
    this.projectStorage.saveToLocalStorage('Angular Circuit', this.store.schematic());
    this.status.set('Project saved in local storage.');
  }

  loadProject(): void {
    const project = this.projectStorage.loadFromLocalStorage();
    if (!project) {
      this.status.set('No valid local project found.');
      return;
    }

    this.store.loadSchematic(project.schematic);
    this.status.set(`Project loaded: ${project.title}`);
  }

  @HostListener('window:keydown.delete')
  onDeleteKey(): void {
    this.store.deleteSelected();
  }

  @HostListener('window:keydown.control.z', ['$event'])
  onUndo(event: Event): void {
    event.preventDefault();
    this.store.undo();
  }

  @HostListener('window:keydown.control.y', ['$event'])
  onRedo(event: Event): void {
    event.preventDefault();
    this.store.redo();
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.store.wireStart()) {
      this.store.cancelWire();
      this.status.set('Wire cancelled.');
    }
  }
}
