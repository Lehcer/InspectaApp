import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonChip,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonButtons
} from '@ionic/angular';

import {
  InspectionService
} from '../../../infrastructure/services/inspection.service';

import {
  AuthService
} from '../../../infrastructure/services/auth.service';

import {
  Inspection
} from '../../../domain/models/inspection.model';

@Component({
  selector: 'app-inspecciones',
  standalone: true,
  templateUrl: './inspecciones.page.html',
  styleUrls: ['./inspecciones.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonChip,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonRefresher,
    IonRefresherContent,
    IonSpinner,
    IonButtons
  ]
})
export class InspeccionesPage {

  private service = inject(InspectionService);
  private auth = inject(AuthService);
  private router = inject(Router);

  inspecciones: Inspection[] = [];

  fotos: Record<number, string> = {};

  inspector = '';
  carne = '';

  busqueda = '';
  filtro = 'Todas';

  loading = false;
  error = '';

  async ngOnInit() {
  await this.cargar();
}

async ionViewWillEnter() {
  await this.cargar();
}

  async cargar(event?: any) {

    this.loading = true;
    this.error = '';

    try {

      this.inspecciones = await firstValueFrom(
        this.service.getAll()
      );

      try {

        const user = await firstValueFrom(
          this.auth.getProfile()
        );

        this.inspector = user.nombre_completo;
        this.carne = user.carne;

      } catch {

        this.inspector = 'Inspector';

      }

      this.fotos = {};

      await Promise.all(
        this.inspecciones.map(async item => {

          if (!item.fotografias.length) {
            return;
          }

          try {

            const blob = await firstValueFrom(
              this.service.getPhoto(
                item.fotografias[0]
              )
            );

            const reader = new FileReader();

            reader.onload = () => {

              this.fotos[item.id] =
                reader.result as string;

            };

            reader.readAsDataURL(blob);

          } catch {

            // El listado sigue disponible si falla una foto.

          }

        })
      );

    } catch (error: any) {

      this.error =
        error.error?.mensaje ||
        'No fue posible cargar las inspecciones';

    } finally {

      this.loading = false;
      event?.target?.complete();

    }
  }

  get filtradas(): Inspection[] {

    const texto = this.busqueda.toLowerCase().trim();

    return this.inspecciones.filter(item => {

      const coincideTexto =
        item.sitio.toLowerCase().includes(texto) ||
        item.codigo.toLowerCase().includes(texto);

      const coincideEstado =
        this.filtro === 'Todas' ||
        item.estado === this.filtro;

      return coincideTexto && coincideEstado;

    });
  }

  nueva() {

    this.router.navigate(['/nueva-inspeccion']);

  }

  detalle(id: number) {

    this.router.navigate(['/detalle-inspeccion', id]);

  }

  perfil() {

    this.router.navigate(['/perfil']);

  }

  async salir() {

    await this.auth.logout();

    await this.router.navigateByUrl(
      '/login',
      { replaceUrl: true }
    );

  }
}
