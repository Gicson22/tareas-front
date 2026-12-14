import { Injectable } from '@angular/core';
import Swal, { SweetAlertResult } from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class NotificacionService {
  exito(titulo: string, texto?: string): Promise<SweetAlertResult> {
    return Swal.fire({
      icon: 'success',
      title: titulo,
      text: texto,
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#2563eb'
    });
  }

  toastExito(titulo: string): Promise<SweetAlertResult> {
    return Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: titulo,
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true
    });
  }

  error(titulo: string, texto?: string): Promise<SweetAlertResult> {
    return Swal.fire({
      icon: 'error',
      title: titulo,
      text: texto ?? 'Ocurrió un problema inesperado.',
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#dc2626'
    });
  }

  confirmarEliminacion(tituloTarea: string): Promise<SweetAlertResult> {
    return Swal.fire({
      icon: 'warning',
      title: '¿Eliminar tarea?',
      text: `Se eliminará "${tituloTarea}". Esta acción no se puede deshacer.`,
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b'
    });
  }
}