import { TestBed } from '@angular/core/testing';

import { CircuitComponent, Schematic } from '../../../core/models/circuit.model';
import { SchematicCanvasComponent } from './schematic-canvas.component';

function makeComponent(type: CircuitComponent['type']): CircuitComponent {
  if (type === 'diode') {
    return {
      id: 'cmp-diode',
      type,
      ref: 'D1',
      value: 'DMOD',
      x: 120,
      y: 120,
      rotation: 0,
      pins: [
        { id: 'p1', componentId: 'cmp-diode', name: 'a', offsetX: -40, offsetY: 0 },
        { id: 'p2', componentId: 'cmp-diode', name: 'k', offsetX: 40, offsetY: 0 }
      ]
    };
  }

  return {
    id: 'cmp-res',
    type,
    ref: 'R1',
    value: '1k',
    x: 120,
    y: 120,
    rotation: 0,
    pins: [
      { id: 'p1', componentId: 'cmp-res', name: '1', offsetX: -40, offsetY: 0 },
      { id: 'p2', componentId: 'cmp-res', name: '2', offsetX: 40, offsetY: 0 }
    ]
  };
}

describe('SchematicCanvasComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchematicCanvasComponent]
    }).compileComponents();
  });

  it('renders preview image for non-legacy symbol types', () => {
    const fixture = TestBed.createComponent(SchematicCanvasComponent);
    const schematic: Schematic = {
      components: [makeComponent('diode')],
      wires: []
    };

    fixture.componentRef.setInput('schematic', schematic);
    fixture.detectChanges();

    const image = fixture.nativeElement.querySelector('image');
    expect(image).toBeTruthy();
    expect(image.getAttribute('href')).toBe('/symbols/diode.svg');
  });

  it('keeps legacy resistor vector rendering', () => {
    const fixture = TestBed.createComponent(SchematicCanvasComponent);
    const schematic: Schematic = {
      components: [makeComponent('resistor')],
      wires: []
    };

    fixture.componentRef.setInput('schematic', schematic);
    fixture.detectChanges();

    const image = fixture.nativeElement.querySelector('image');
    const polyline = fixture.nativeElement.querySelector('polyline');

    expect(image).toBeNull();
    expect(polyline).toBeTruthy();
  });
});
