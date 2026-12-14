export interface Tarea {
  id: string;
  titulo: string;
  descripcion: string;
  completada: boolean;
  fechaCreacion: string;
  horaCreacion: string;
}

export interface TareaRequest {
  titulo: string;
  descripcion: string;
}

export interface TareaEstadoRequest {
  completada: boolean;
}