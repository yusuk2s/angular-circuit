import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { CircuitComponent } from '../../../core/models/circuit.model';

@Component({
  selector: 'app-properties-panel',
  imports: [FormsModule],
  templateUrl: './properties-panel.component.html',
  styleUrl: './properties-panel.component.scss'
})
export class PropertiesPanelComponent {
  readonly selected = input<CircuitComponent | null>(null);

  readonly valueChanged = output<string>();
  readonly rotate = output<void>();
  readonly delete = output<void>();
}
