import { Injectable } from '@angular/core';

import { ProjectFile, Schematic } from '../models/circuit.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectStorageService {
  private readonly storageKey = 'angular-circuit-project-v1';

  saveToLocalStorage(title: string, schematic: Schematic): void {
    const project: ProjectFile = {
      schema: 'AngularCircuitV1',
      title,
      schematic,
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(this.storageKey, JSON.stringify(project));
  }

  loadFromLocalStorage(): ProjectFile | null {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as ProjectFile;
      if (parsed.schema !== 'AngularCircuitV1') {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  downloadText(filename: string, content: string): void {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }

  downloadProject(filename: string, project: ProjectFile): void {
    this.downloadText(filename, JSON.stringify(project, null, 2));
  }
}
