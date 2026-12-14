import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, of, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Tarea, TareaEstadoRequest, TareaRequest } from '../models/tarea.model';

@Injectable({
    providedIn: 'root'
})
export class TareaService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = environment.apiUrl;

    private readonly tareasSubject = new BehaviorSubject<Tarea[]>([]);
    readonly tareas$: Observable<Tarea[]> = this.tareasSubject.asObservable();

    listarTareas(): Observable<Tarea[]> {
        return this.http.get<Tarea[]>(this.baseUrl).pipe(
            tap((tareas) => this.tareasSubject.next(tareas)),
            catchError((error: HttpErrorResponse) => {
                console.warn('No se pudo cargar tareas desde el backend:', error.message);
                this.tareasSubject.next([]);
                return of([]);
            })
        );
    }

    obtenerPorId(id: string): Observable<Tarea> {
        return this.http.get<Tarea>(`${this.baseUrl}/${id}`).pipe(
            catchError(this.manejarError)
        );
    }

    crearTarea(request: TareaRequest): Observable<Tarea> {
        return this.http.post<Tarea>(this.baseUrl, request).pipe(
            tap((creada) => {
                const actuales = this.tareasSubject.getValue();
                this.tareasSubject.next([creada, ...actuales]);
            }),
            catchError(this.manejarError)
        );
    }

    actualizar(id: string, payload: TareaRequest): Observable<Tarea> {
        return this.http.put<Tarea>(`${this.baseUrl}/${id}`, payload).pipe(
            tap((actualizada) => {
                const lista = this.tareasSubject.getValue().map((item) =>
                    item.id === id ? actualizada : item
                );
                this.tareasSubject.next([...lista]);
            }),
            catchError(this.manejarError)
        );
    }

    actualizarEstadoCompletada(id: string, request: TareaEstadoRequest): Observable<Tarea> {
        return this.http.patch<Tarea>(`${this.baseUrl}/${id}/completada`, request).pipe(
            tap((actualizada) => {
                const lista = this.tareasSubject.getValue().map((item) =>
                    item.id === id ? actualizada : item
                );
                this.tareasSubject.next(lista);
            }),
            catchError(this.manejarError)
        );
    }

    eliminarTarea(id: string): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
            tap(() => {
                const filtradas = this.tareasSubject.getValue().filter((item) => item.id !== id);
                this.tareasSubject.next(filtradas);
            }),
            catchError(this.manejarError)
        );
    }

    private manejarError(error: HttpErrorResponse) {
        const mensaje =
            error.error?.message ||
            error.error?.error ||
            'No se pudo completar la operación con el servidor de tareas.';
        return throwError(() => new Error(mensaje));
    }
}