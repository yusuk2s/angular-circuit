import { Injectable } from '@angular/core';

import { CircuitComponent, Point, Schematic } from '../models/circuit.model';

@Injectable({
  providedIn: 'root'
})
export class NetlistExportService {
  toNgspiceNetlist(schematic: Schematic, title = 'AngularCircuit'): string {
    const { nodeResolver } = this.buildNodeResolver(schematic);
    const lines: string[] = [`.title ${title}`];

    for (const component of schematic.components) {
      if (component.type === 'gnd') {
        continue;
      }
      const pins = component.pins.map((pin) => ({
        name: pin.name,
        point: {
          x: component.x + pin.offsetX,
          y: component.y + pin.offsetY
        }
      }));

      const n1 = nodeResolver(pins[0]?.point);
      const n2 = nodeResolver(pins[1]?.point);

      if (!n1 || !n2) {
        continue;
      }

      if (component.type === 'resistor') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'capacitor') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'inductor') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'vdc') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      }
    }

    lines.push('.end');
    return lines.join('\n');
  }

  private buildNodeResolver(schematic: Schematic): { nodeResolver: (point: Point | undefined) => string | null } {
    const parent = new Map<string, string>();

    const find = (key: string): string => {
      const root = parent.get(key);
      if (!root) {
        parent.set(key, key);
        return key;
      }
      if (root === key) {
        return key;
      }
      const resolved = find(root);
      parent.set(key, resolved);
      return resolved;
    };

    const union = (a: string, b: string): void => {
      const ra = find(a);
      const rb = find(b);
      if (ra !== rb) {
        parent.set(rb, ra);
      }
    };

    for (const wire of schematic.wires) {
      const a = this.key(wire.from);
      const b = this.key(wire.to);
      find(a);
      find(b);
      union(a, b);
    }

    for (const component of schematic.components) {
      for (const pin of component.pins) {
        const key = this.key({ x: component.x + pin.offsetX, y: component.y + pin.offsetY });
        find(key);
      }
    }

    const groupToNode = new Map<string, string>();
    let nextNode = 1;

    for (const component of schematic.components) {
      if (component.type !== 'gnd') {
        continue;
      }
      const pin = component.pins[0];
      if (!pin) {
        continue;
      }
      const k = this.key({ x: component.x + pin.offsetX, y: component.y + pin.offsetY });
      groupToNode.set(find(k), '0');
    }

    return {
      nodeResolver: (point: Point | undefined): string | null => {
        if (!point) {
          return null;
        }
        const key = this.key(point);
        const root = find(key);
        const existing = groupToNode.get(root);
        if (existing) {
          return existing;
        }
        const nodeName = `N${nextNode.toString().padStart(3, '0')}`;
        nextNode += 1;
        groupToNode.set(root, nodeName);
        return nodeName;
      }
    };
  }

  private key(point: Point): string {
    return `${point.x},${point.y}`;
  }
}
