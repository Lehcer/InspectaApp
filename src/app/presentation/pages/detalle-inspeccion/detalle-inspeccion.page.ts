import {
  Component,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonButton,
  IonCard,
  IonCardContent,
  IonChip,
  IonModal,
  IonSpinner, AlertController
} from '@ionic/angular';

import {
  Inspection
} from '../../../domain/models/inspection.model';

import {
  API_URL
} from '../../../core/config/api.config';

import { InspectionService } from '../../../infrastructure/services/inspection.service';

@Component({
  selector: 'app-detalle-inspeccion',
  standalone: true,
  templateUrl: './detalle-inspeccion.page.html',
  styleUrls: ['./detalle-inspeccion.page.scss'],
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonButton,
    IonCard,
    IonCardContent,
    IonChip,
    IonModal,
    IonSpinner
  ]
})
export class DetalleInspeccionPage {

  private router = inject(Router);
  private alerts = inject(AlertController);
  private service = inject(InspectionService);
  eliminando = false;
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  inspeccion: Inspection | null = null;

  fotos: string[] = [];

  fotoSeleccionada = '';

  modalAbierto = false;
  cargando = true;
  error = '';

  async ngOnInit() {

    await this.cargar();

  }

  async cargar() {

    this.cargando = true;
    this.error = '';

    this.limpiarFotos();

    try {

      const id = this.route.snapshot.paramMap.get('id');

      this.inspeccion = await firstValueFrom(
        this.http.get<Inspection>(
          `${API_URL}/inspecciones/${id}`
        )
      );

      for (const archivo of this.inspeccion.fotografias) {

        try {

          const blob = await firstValueFrom(
            this.http.get(
              `${API_URL}/fotografias/${encodeURIComponent(archivo)}`,
              { responseType: 'blob' }
            )
          );

          this.fotos.push(
            URL.createObjectURL(blob)
          );

        } catch {

          this.error = 'No fue posible cargar alguna fotografía';

        }
      }

    } catch (error: any) {

      this.error = error.error?.mensaje ||
        'No fue posible consultar la inspección';

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();

    }
  }

  abrirFoto(foto: string) {

    this.fotoSeleccionada = foto;
    this.modalAbierto = true;

  }

  cerrarFoto() {

    this.modalAbierto = false;

  }

  limpiarFotos() {

    for (const foto of this.fotos) {

      URL.revokeObjectURL(foto);

    }

    this.fotos = [];

  }

  ngOnDestroy() {

    this.limpiarFotos();

  }

  async confirmarEliminar() {
    if (!this.inspeccion || this.eliminando) return;
    const alert = await this.alerts.create({
      header: 'Eliminar inspección',
      message: '¿Deseas eliminar esta inspección y sus fotografías? Esta acción no se puede deshacer.',
      buttons: [{ text: 'Cancelar', role: 'cancel' }, { text: 'Eliminar', role: 'confirm' }]
    });
    await alert.present();
    const result = await alert.onDidDismiss();
    if (result.role !== 'confirm' || !this.inspeccion || this.eliminando) return;
    this.eliminando = true;
    this.cdr.detectChanges();
    try {
      await firstValueFrom(this.service.delete(this.inspeccion.id));
      this.limpiarFotos();
      this.inspeccion = null;
      await this.router.navigateByUrl('/inspecciones', { replaceUrl: true });
    } catch (error: any) {
      this.error = error.error?.mensaje || 'No fue posible eliminar la inspección';
    } finally {
      this.eliminando = false;
      this.cdr.detectChanges();
    }
  }
}
