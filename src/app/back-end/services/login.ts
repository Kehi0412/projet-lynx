import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { ApiService } from '../httpRequetteServices/api.service (1)';

export interface LoginCredentials {
  matricule: string;
  motDePasse: string;
}

export interface ChangerMotDePassePayload {
  ancienMotDePasse: string;
  nouveauMotDePasse: string;
}

export interface LoginResponse {
  token?: string;
  message?: string;
  matricule?: string;
  profil?: string;
  motDePasseAChanger?: boolean;
  [key: string]: any;
}

@Injectable({ providedIn: 'root' })
export class Login {
  private apiService = inject(ApiService);

  login(data: LoginCredentials): Observable<LoginResponse> {
    const payload: LoginCredentials = {
      matricule: String(data.matricule ?? '').trim(),
      motDePasse: String(data.motDePasse ?? ''),
    };

    return this.apiService
      ._post('api/auth/login', payload)
      .pipe(catchError((err) => throwError(() => err)));
  }

  changerMotDePasse(data: ChangerMotDePassePayload): Observable<any> {
    return this.apiService
      ._put('api/auth/mot-de-passe', data)
      .pipe(catchError((err) => throwError(() => err)));
  }
}
