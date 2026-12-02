import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { API_URL } from '../../core/config/api.config';

import {
  Inspection,
  InspectionType,
  InspectionResponse
} from '../../domain/models/inspection.model';

@Injectable({
  providedIn: 'root'
})
export class InspectionService {

  private http = inject(HttpClient);

  getTypes() {

    return this.http.get<InspectionType[]>(
      `${API_URL}/tipos-inspeccion`
    );

  }

  getAll() {

    return this.http.get<Inspection[]>(
      `${API_URL}/inspecciones`
    );

  }

  getById(id: number) {

    return this.http.get<Inspection>(
      `${API_URL}/inspecciones/${id}`
    );

  }

  create(data: FormData) {

    return this.http.post<InspectionResponse>(
      `${API_URL}/inspecciones`,
      data
    );

  }

  getPhoto(filename: string) {

    return this.http.get(
      `${API_URL}/fotografias/${encodeURIComponent(filename)}`,
      { responseType: 'blob' }
    );

  }

  delete(id: number) {
    return this.http.delete<{ mensaje: string }>(`${API_URL}/inspecciones/${id}`);
  }
}
