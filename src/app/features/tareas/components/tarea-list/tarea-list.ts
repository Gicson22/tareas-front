import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { Tarea, TareaEstadoRequest } from '../../../../core/models/tarea.model';

@Component({
  selector: 'app-tarea-list',
  imports: [ScrollingModule],
  templateUrl: './tarea-list.html',
  styleUrl: './tarea-list.scss'
})
export class TareaList {
  @Input() tareas: Tarea[] = [];
  @Input() cargando = false;
  @Output() toggleCompletada = new EventEmitter<{ id: string; payload: TareaEstadoRequest }>();
  @Output() eliminar = new EventEmitter<Tarea>();
  @Output() editar = new EventEmitter<Tarea>();

  trackById(_index: number, tarea: Tarea): string {
    return tarea.id;
  }

  onToggle(tarea: Tarea): void {
    this.toggleCompletada.emit({
      id: tarea.id,
      payload: { completada: !tarea.completada }
    });
  }

  onEditar(tarea: Tarea): void {
    this.editar.emit(tarea);
  }

  onEliminar(tarea: Tarea): void {
    this.eliminar.emit(tarea);
  }
}