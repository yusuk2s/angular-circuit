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
      const pins = component.pins.map((pin) => {
        const rotated = this.getRotatedPinOffset(pin.offsetX, pin.offsetY, component.rotation);
        return {
          name: pin.name,
          point: {
            x: component.x + rotated.x,
            y: component.y + rotated.y
          }
        };
      });
      const nodes = pins.map((pin) => nodeResolver(pin.point));

      if (nodes.some((node) => !node)) {
        continue;
      }

      const resolvedNodes = nodes as string[];
      const n1 = resolvedNodes[0];
      const n2 = resolvedNodes[1];
      const n3 = resolvedNodes[2];
      const n4 = resolvedNodes[3];

      if (component.type === 'resistor') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'capacitor') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'inductor') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'vdc') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'idc') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'diode') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'cccs') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'ccvs') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'behavioral') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'jfet') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${component.value}`);
      } else if (component.type === 'bjt') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${component.value}`);
      } else if (component.type === 'mesfet') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${component.value}`);
      } else if (component.type === 'mosfet') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${n4} ${component.value}`);
      } else if (component.type === 'vcvs') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${n4} ${component.value}`);
      } else if (component.type === 'vccs') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${n4} ${component.value}`);
      } else if (component.type === 'sw-v') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${n4} ${component.value}`);
      } else if (component.type === 'sw-i') {
        lines.push(`${component.ref} ${n1} ${n2} ${component.value}`);
      } else if (component.type === 'tline-lossless') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${n4} ${component.value}`);
      } else if (component.type === 'tline-lossy') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${n4} ${component.value}`);
      } else if (component.type === 'urc') {
        lines.push(`${component.ref} ${n1} ${n2} ${n3} ${component.value}`);
      } else if (component.type === 'subckt') {
        lines.push(`${component.ref} ${resolvedNodes.join(' ')} ${component.value}`);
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
        const rotated = this.getRotatedPinOffset(pin.offsetX, pin.offsetY, component.rotation);
        const key = this.key({ x: component.x + rotated.x, y: component.y + rotated.y });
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
      const rotated = this.getRotatedPinOffset(pin.offsetX, pin.offsetY, component.rotation);
      const k = this.key({ x: component.x + rotated.x, y: component.y + rotated.y });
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

  private getRotatedPinOffset(offsetX: number, offsetY: number, rotation: number): { x: number; y: number } {
    const rad = (rotation * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    return {
      x: Math.round(offsetX * cos - offsetY * sin),
      y: Math.round(offsetX * sin + offsetY * cos)
    };
  }
}
