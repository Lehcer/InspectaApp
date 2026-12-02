import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonBackButton,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonToggle,
  IonCard,
  IonCardContent,
  IonSpinner,
  AlertController
} from '@ionic/angular';

import {
  Camera,
  CameraResultType,
  CameraSource
} from '@capacitor/camera';

import { Capacitor } from '@capacitor/core';
import { firstValueFrom } from 'rxjs';

import {
  InspectionService
} from '../../../infrastructure/services/inspection.service';

import {
  InspectionType,
  InspectionStatus,
  Severity
} from '../../../domain/models/inspection.model';

function fechaHoy(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Guatemala',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function fechaNoFutura(
  control: AbstractControl
): ValidationErrors | null {

  if (!control.value) {
    return null;
  }

  return control.value > fechaHoy()
    ? { fechaFutura: true }
    : null;
}

function validarSeguimiento(
  control: AbstractControl
): ValidationErrors | null {

  const seguimiento = control.get('seguimiento')?.value;
  const fecha = control.get('fecha')?.value;
  const fechaSeguimiento =
    control.get('fecha_seguimiento')?.value;

  if (!seguimiento) {
    return null;
  }

  if (!fechaSeguimiento) {
    return { seguimientoRequerido: true };
  }

  if (fechaSeguimiento <= fecha) {
    return { seguimientoInvalido: true };
  }

  return null;
}

@Component({
  selector: 'app-nueva-inspeccion',
  standalone: true,
  templateUrl: './nueva-inspeccion.page.html',
  styleUrls: ['./nueva-inspeccion.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonButtons,
    IonBackButton,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonToggle,
    IonCard,
    IonCardContent,
    IonSpinner
  ]
})
export class NuevaInspeccionPage {

  private fb = inject(FormBuilder);
  private service = inject(InspectionService);
  private router = inject(Router);
  private alertController = inject(AlertController);

  tipos: InspectionType[] = [];

  fotos: {
    preview: string;
    blob: Blob;
    nombre: string;
  }[] = [];

  hoy = fechaHoy();

  loading = false;
  cargandoTipos = true;
  capturando = false;
  error = '';

  form = this.fb.nonNullable.group({

    sitio: [
      '',
      [
        Validators.required,
        Validators.minLength(5),
        Validators.maxLength(60),
        Validators.pattern(/\S/)
      ]
    ],

    tipo_id: [
      0,
      [Validators.required, Validators.min(1)]
    ],

    fecha: [
      this.hoy,
      [Validators.required, fechaNoFutura]
    ],

    estado: this.fb.nonNullable.control<InspectionStatus>(
      'Conforme',
      Validators.required
    ),

    severidad: this.fb.nonNullable.control<Severity | ''>(''),

    observaciones: [''],

    seguimiento: [false],

    fecha_seguimiento: ['']

  }, {
    validators: validarSeguimiento
  });

  async ngOnInit() {

    this.form.controls.estado.valueChanges.subscribe(
      estado => {

        const severidad = this.form.controls.severidad;
        const observaciones = this.form.controls.observaciones;

        if (estado === 'No conforme') {

          severidad.setValidators(Validators.required);

          observaciones.setValidators([
            Validators.required,
            Validators.minLength(20),
            Validators.pattern(/\S/)
          ]);

        } else {

          severidad.clearValidators();
          severidad.setValue('');
          observaciones.clearValidators();

        }

        severidad.updateValueAndValidity();
        observaciones.updateValueAndValidity();

      }
    );

    this.form.controls.seguimiento.valueChanges.subscribe(
      activo => {

        const fecha = this.form.controls.fecha_seguimiento;

        if (activo) {

          fecha.setValidators(Validators.required);

        } else {

          fecha.clearValidators();
          fecha.setValue('');

        }

        fecha.updateValueAndValidity();

      }
    );

    try {

      this.tipos = await firstValueFrom(
        this.service.getTypes()
      );

    } catch {

      this.error = 'No fue posible cargar los tipos de inspección';

    } finally {

      this.cargandoTipos = false;

    }
  }

  invalido(campo: keyof typeof this.form.controls): boolean {

    const control = this.form.controls[campo];

    return control.invalid &&
      (control.touched || control.dirty);

  }

  get minimoFotos(): number {

    return this.form.controls.estado.value === 'No conforme' &&
      this.form.controls.severidad.value === 'Crítica'
      ? 2 : 1;

  }

  async tomarFoto(indice?: number) {

    if (this.capturando || this.loading) {
      return;
    }

    if (indice === undefined && this.fotos.length >= 3) {
      return;
    }

    this.capturando = true;
    this.error = '';

    try {

      if (Capacitor.isNativePlatform()) {

        const permisos = await Camera.checkPermissions();

        if (permisos.camera !== 'granted') {

          const resultado = await Camera.requestPermissions({
            permissions: ['camera']
          });

          if (resultado.camera !== 'granted') {
            this.error = 'Debes permitir el acceso a la cámara';
            return;
          }

        }
      }

      const foto = await Camera.getPhoto({
        quality: 70,
        width: 1280,
        height: 1280,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera
      });

      if (!foto.webPath) {
        return;
      }

      const response = await fetch(foto.webPath);
      const blob = await response.blob();

      if (blob.size > 5 * 1024 * 1024) {
        this.error = 'La fotografía supera los 5 MB';
        return;
      }

      if (!['image/jpeg', 'image/png'].includes(blob.type)) {
        this.error = 'La fotografía debe ser JPEG o PNG';
        return;
      }

      const nuevaFoto = {
        preview: foto.webPath,
        blob,
        nombre: `evidencia-${Date.now()}.${blob.type === 'image/png' ? 'png' : 'jpg'}`
      };

      if (indice !== undefined) {
        this.fotos[indice] = nuevaFoto;
      } else {
        this.fotos.push(nuevaFoto);
      }

    } catch {

      this.error = 'Captura cancelada o cámara no disponible';

    } finally {

      this.capturando = false;

    }
  }

  eliminarFoto(indice: number) {

    this.fotos.splice(indice, 1);

  }

  async guardar() {

    this.form.markAllAsTouched();

    if (
      this.form.invalid ||
      this.fotos.length < this.minimoFotos ||
      this.loading ||
      this.capturando
    ) {
      return;
    }

    this.loading = true;
    this.error = '';

    try {

      const datos = this.form.getRawValue();

      const body = new FormData();

      body.append('sitio', datos.sitio.trim());
      body.append('tipo_id', String(datos.tipo_id));
      body.append('fecha', datos.fecha);
      body.append('estado', datos.estado);
      body.append('severidad', datos.severidad);
      body.append('observaciones', datos.observaciones.trim());
      body.append('seguimiento', String(datos.seguimiento));
      body.append('fecha_seguimiento', datos.fecha_seguimiento);

      for (const foto of this.fotos) {

        body.append(
          'fotografias',
          foto.blob,
          foto.nombre
        );

      }

      const resultado = await firstValueFrom(
        this.service.create(body)
      );

      const alert = await this.alertController.create({

        header: 'Inspección registrada',

        message: `Código generado: ${resultado.codigo}`,

        backdropDismiss: false,

        buttons: [{
          text: 'Aceptar',
          handler: () => {

            this.router.navigateByUrl(
              '/inspecciones',
              { replaceUrl: true }
            );

          }
        }]

      });

      await alert.present();

    } catch (error: any) {

      this.error = error.error?.mensaje ||
        'No fue posible registrar la inspección';

    } finally {

      this.loading = false;

    }
  }
}