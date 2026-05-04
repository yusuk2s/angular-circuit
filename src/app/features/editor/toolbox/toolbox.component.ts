import { Component, computed, input, output, signal } from '@angular/core';

import { SymbolType } from '../../../core/models/circuit.model';
import { SYMBOL_LIBRARY } from '../../../core/models/symbol.model';

export type ToolMode = 'select' | 'wire';

@Component({
  selector: 'app-toolbox',
  imports: [],
  templateUrl: './toolbox.component.html',
  styleUrl: './toolbox.component.scss'
})
export class ToolboxComponent {
  readonly activeTool = input<ToolMode>('select');
  readonly hasGnd = input<boolean>(false);

  readonly chooseTool = output<ToolMode>();
  readonly addSymbol = output<SymbolType>();

  readonly symbols = SYMBOL_LIBRARY;
  readonly symbolFilter = signal('');
  readonly filteredSymbols = computed(() => {
    const keyword = this.symbolFilter().trim().toLowerCase();
    if (!keyword) {
      return this.symbols;
    }
    return this.symbols.filter((symbol) => symbol.label.toLowerCase().includes(keyword));
  });

  updateSymbolFilter(value: string): void {
    this.symbolFilter.set(value);
  }
}
