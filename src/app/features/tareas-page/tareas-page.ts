import { Component, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { TareaService } from '../../core/services/tarea.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { Tarea, TareaEstadoRequest, TareaRequest } from '../../core/models/tarea.model';
import { TareaForm } from '../tareas/components/tarea-form/tarea-form';
import { TareaList } from '../tareas/components/tarea-list/tarea-list';

@Component({
  selector: 'app-tareas-page',
  imports: [AsyncPipe, TareaForm, TareaList],
  templateUrl: './tareas-page.html',
  styleUrl: './tareas-page.scss'
})
export class TareasPage implements OnInit, OnDestroy {
  private readonly tareaService = inject(TareaService);
  private readonly notificacionService = inject(NotificacionService);
  private readonly destroy$ = new Subject<void>();

  @ViewChild(TareaForm) tareaForm?: TareaForm;

  readonly tareas$ = this.tareaService.tareas$;
  cargando = false;
  guardando = false;
  errorMensaje = '';
  tareaEnEdicion: Tarea | null = null;

  ngOnInit(): void {
    this.obtenerTareas();
  }

  obtenerTareas(): void {
    this.cargando = true;
    this.errorMensaje = '';

    this.tareaService
      .listarTareas()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.cargando = false;
        },
        error: (err: Error) => {
          this.cargando = false;
          this.errorMensaje = err.message;
          void this.notificacionService.error('Error al cargar tareas', err.message);
        }
      });
  }

  onCrearTarea(request: TareaRequest): void {
    this.guardando = true;
    this.errorMensaje = '';

    this.tareaService
      .crearTarea(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.guardando = false;
          this.tareaForm?.resetearFormulario();
          void this.notificacionService.exito('Tarea guardada', 'La tarea se registró correctamente.');
        },
        error: (err: Error) => {
          this.guardando = false;
          this.errorMensaje = err.message;
          void this.notificacionService.error('No se pudo guardar', err.message);
        }
      });
  }

  onEditarTarea(tarea: Tarea): void {
    this.tareaEnEdicion = tarea;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onCancelarEdicion(): void {
    this.tareaEnEdicion = null;
    this.tareaForm?.resetearFormulario();
  }

  onActualizarTarea(evento: { id: string; payload: TareaRequest }): void {
    this.guardando = true;
    this.errorMensaje = '';

    this.tareaService
      .actualizar(evento.id, evento.payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.guardando = false;
          this.tareaEnEdicion = null;
          this.tareaForm?.resetearFormulario();
          void this.notificacionService.exito('Tarea actualizada', 'Los cambios se guardaron correctamente.');
        },
        error: (err: Error) => {
          this.guardando = false;
          this.errorMensaje = err.message;
          void this.notificacionService.error('No se pudo actualizar', err.message);
        }
      });
  }

  onToggleCompletada(evento: { id: string; payload: TareaEstadoRequest }): void {
    this.errorMensaje = '';

    this.tareaService
      .actualizarEstadoCompletada(evento.id, evento.payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (actualizada) => {
          const estadoTexto = actualizada.completada
            ? 'Tarea marcada como completada.'
            : 'Tarea marcada como pendiente.';
          void this.notificacionService.toastExito(estadoTexto);
        },
        error: (err: Error) => {
          this.errorMensaje = err.message;
          void this.notificacionService.error('Error al actualizar estado', err.message);
        }
      });
  }

  onEliminarTarea(tarea: Tarea): void {
    this.errorMensaje = '';

    void this.notificacionService.confirmarEliminacion(tarea.titulo).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      this.tareaService
        .eliminarTarea(tarea.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            if (this.tareaEnEdicion?.id === tarea.id) {
              this.tareaEnEdicion = null;
              this.tareaForm?.resetearFormulario();
            }
            void this.notificacionService.exito('Tarea eliminada', 'El registro fue eliminado.');
          },
          error: (err: Error) => {
            this.errorMensaje = err.message;
            void this.notificacionService.error('No se pudo eliminar', err.message);
          }
        });
    });
  }

  contarPendientes(tareas: Tarea[]): number {
    return tareas.filter((t) => !t.completada).length;
  }

  contarCompletadas(tareas: Tarea[]): number {
    return tareas.filter((t) => t.completada).length;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}