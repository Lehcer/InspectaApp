import {
  Component,
  inject,
  ChangeDetectorRef
} from '@angular/core';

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
  private toastCtrl = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);

  usuario: User | null = null;
  guardando = false;
  cargando = true;
  error = '';

  async ngOnInit() {
    await this.cargar();
  }

  async cargar() {

    this.cargando = true;
    this.error = '';

    try {

      this.usuario = await firstValueFrom(
        this.auth.getProfile()
      );

      console.log('Perfil cargado correctamente');

    } catch (error: any) {

      console.error('Error perfil:', error.status);

      this.error = error.error?.mensaje ||
        'No fue posible cargar el perfil';

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();

    }
  }

  async guardar() {

    if (!this.usuario || this.guardando) {
      return;
    }

    this.guardando = true;
    this.error = '';

    try {

      const respuesta = await firstValueFrom(
        this.auth.updateProfile({
          nombre_completo:
            this.usuario.nombre_completo.trim(),
          telefono:
            this.usuario.telefono.trim(),
          cargo:
            this.usuario.cargo.trim(),
          zona:
            this.usuario.zona.trim()
        })
      );

      this.usuario = respuesta.usuario;

      const toast = await this.toastCtrl.create({
        message: 'Perfil actualizado correctamente',
        duration: 2500,
        color: 'success',
        position: 'bottom'
      });

      await toast.present();

    } catch (error: any) {

      this.error = error.error?.mensaje ||
        'Error al actualizar el perfil';

    } finally {

      this.guardando = false;
      this.cdr.detectChanges();

    }
  }
}