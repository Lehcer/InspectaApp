import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  IonContent,
  IonInput,
  IonButton,
  IonIcon,
  IonSpinner
} from '@ionic/angular';

import { addIcons } from 'ionicons';

import {
  clipboardOutline,
  mailOutline,
  lockClosedOutline
} from 'ionicons/icons';

import {
  AuthService
} from '../../../infrastructure/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonInput,
    IonButton,
    IonIcon,
    IonSpinner
  ]
})
export class LoginPage {

  private auth = inject(AuthService);
  private router = inject(Router);

  correo = '';
  password = '';
  loading = false;
  error = '';

  constructor() {

    addIcons({
      clipboardOutline,
      mailOutline,
      lockClosedOutline
    });

  }

  async login() {

    if (!this.correo || !this.password || this.loading) {
      return;
    }

    this.loading = true;
    this.error = '';

    try {

      await this.auth.login({
        correo: this.correo.trim(),
        password: this.password
      });

      await this.router.navigateByUrl(
        '/inspecciones',
        { replaceUrl: true }
      );

    } catch (error: any) {

      this.error =
        error.error?.mensaje ||
        'No fue posible conectar con el servidor';

    } finally {

      this.loading = false;

    }
  }
}
