import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { API_URL } from '../../core/config/api.config';

import {
  LoginRequest,
  LoginResponse,
  User,
  UpdateProfile
} from '../../domain/models/user.model';

import { SessionService } from './session.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private session = inject(SessionService);

  async login(data: LoginRequest): Promise<LoginResponse> {

    const response = await firstValueFrom(
      this.http.post<LoginResponse>(
        `${API_URL}/auth/login`,
        data
      )
    );

    await this.session.saveToken(response.token);

    return response;
  }

  getProfile() {

    return this.http.get<User>(
      `${API_URL}/perfil`
    );

  }

  updateProfile(data: UpdateProfile) {

    return this.http.put<{
      mensaje: string;
      usuario: User;
    }>(
      `${API_URL}/perfil`,
      data
    );

  }

  async logout(): Promise<void> {

    await this.session.logout();

  }
}