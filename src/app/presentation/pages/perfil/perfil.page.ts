import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonInput,
  IonButton,
  IonCard,
  IonCardContent,
  LoadingController,
  ToastController
} from '@ionic/angular';

import {
  AuthService
} from '../../../infrastructure/services/auth.service';

import {
  User
} from '../../../domain/models/user.model';

@Component({
  selector: 'app-perfil',
  standalone: true,
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonInput,
    IonButton,
    IonCard,
    IonCardContent
  ]
})
export class PerfilPage {

  private auth = inject(AuthService);
  private loadingCtrl = inject(LoadingController);
  private toastCtrl = inject(ToastController);

  usuario: User | null = null;
  guardando = false;

  async ngOnInit() {

    const loading = await this.loadingCtrl.create({
      message: 'Cargando perfil...'
    });

    await loading.present();

    try {

      this.usuario = await firstValueFrom(
        this.auth.getProfile()
      );

    } catch {

      await this.mensaje(
        'No fue posible cargar el perfil',
        'danger'
      );

    } finally {

      await loading.dismiss();

    }
  }

  async guardar() {

    if (!this.usuario || this.guardando) {
      return;
    }

    this.guardando = true;

    const loading = await this.loadingCtrl.create({
      message: 'Guardando cambios...'
    });

    await loading.present();

    try {

      const respuesta = await firstValueFrom(
        this.auth.updateProfile({
          nombre_completo: this.usuario.nombre_completo.trim(),
          telefono: this.usuario.telefono.trim(),
          cargo: this.usuario.cargo.trim(),
          zona: this.usuario.zona.trim()
        })
      );

      this.usuario = respuesta.usuario;

      await this.mensaje(
        'Perfil actualizado correctamente',
        'success'
      );

    } catch (error: any) {

      await this.mensaje(
        error.error?.mensaje ||
        'Error al actualizar el perfil',
        'danger'
      );

    } finally {

      this.guardando = false;
      await loading.dismiss();

    }
  }

  async mensaje(texto: string, color: string) {

    const toast = await this.toastCtrl.create({
      message: texto,
      duration: 2500,
      color,
      position: 'bottom'
    });

    await toast.present();
  }
}