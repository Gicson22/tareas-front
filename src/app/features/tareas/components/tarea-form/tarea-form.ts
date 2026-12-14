import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Tarea, TareaRequest } from '../../../../core/models/tarea.model';

@Component({
  selector: 'app-tarea-form',
  imports: [ReactiveFormsModule],
  templateUrl: './tarea-form.html',
  styleUrl: './tarea-form.scss'
})
export class TareaForm {
  private readonly fb = inject(NonNullableFormBuilder);

  @Input() guardando = false;
  @Output() crear = new EventEmitter<TareaRequest>();
  @Output() actualizar = new EventEmitter<{ id: string; payload: { titulo: string; descripcion: string } }>();
  @Output() cancelarEdicion = new EventEmitter<void>();

  tareaActual: Tarea | null = null;

  readonly form = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(120)]],
    descripcion: ['', [Validators.required, Validators.maxLength(500)]]
  });

  @Input() set tareaEditar(tarea: Tarea | null) {
    this.tareaActual = tarea;
    if (tarea) {
      this.form.patchValue({
        titulo: tarea.titulo,
        descripcion: tarea.descripcion
      });
    } else {
      this.form.reset({ titulo: '', descripcion: '' });
    }
  }

  onSubmit(): void {
    // if (this.form.invalid || this.guardando) {
    //   this.form.markAllAsTouched();
    //   return;
    // }

    // const raw = this.form.getRawValue();
    // this.crear.emit({
    //   titulo: raw.titulo.trim(),
    //   descripcion: raw.descripcion.trim()
    // });
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue();
    if (this.tareaActual) {
      this.actualizar.emit({ id: this.tareaActual.id, payload });
    } else {
      this.crear.emit(payload);
    }
  }

  resetearFormulario(): void {
    this.form.reset({ titulo: '', descripcion: '' });
  }
}