import { TestBed } from '@angular/core/testing';

import { SYMBOL_LIBRARY } from '../../../core/models/symbol.model';
import { ToolboxComponent } from './toolbox.component';

describe('ToolboxComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToolboxComponent]
    }).compileComponents();
  });

  it('shows all symbols when filter is empty', () => {
    const fixture = TestBed.createComponent(ToolboxComponent);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.symbol-btn');
    expect(buttons.length).toBe(SYMBOL_LIBRARY.length);
  });

  it('filters symbols by label', () => {
    const fixture = TestBed.createComponent(ToolboxComponent);
    fixture.detectChanges();

    const input: HTMLInputElement = fixture.nativeElement.querySelector('.symbol-filter');
    input.value = 'diode';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.symbol-btn');
    expect(buttons.length).toBe(1);
    expect(buttons[0].getAttribute('aria-label')).toBe('Diode (D)');
  });
});
