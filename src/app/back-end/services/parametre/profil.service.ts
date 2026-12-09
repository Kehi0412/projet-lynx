import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { ApiService } from '../../httpRequetteServices/api.service (1)';

export interface ProfilPayload {
  code: string;
  statutProfil: string;
}

export interface ProfilView {
  id: number;
  code: string;
  statutProfil: string;
}

@Injectable({ providedIn: 'root' })
export class ProfilService {
  private apiService = inject(ApiService);
  private endpoint = 'api/profils';

  getAll(): Observable<ProfilView[]> {
    return this.apiService._get(this.endpoint).pipe(catchError((err) => throwError(() => err)));
  }

  create(data: ProfilPayload): Observable<any> {
    const payload: ProfilPayload = {
      code: String(data.code ?? '').trim(),
      statutProfil: String(data.statutProfil ?? '').trim(),
    };
    return this.apiService
      ._post(this.endpoint, payload)
      .pipe(catchError((err) => throwError(() => err)));
  }

  update(id: number | string, data: ProfilPayload): Observable<any> {
    const payload: ProfilPayload = {
      code: String(data.code ?? '').trim(),
      statutProfil: String(data.statutProfil ?? '').trim(),
    };
    return this.apiService
      ._put(`${this.endpoint}/${id}`, payload)
      .pipe(catchError((err) => throwError(() => err)));
  }

  delete(id: number | string): Observable<any> {
    return this.apiService
      ._delete(`${this.endpoint}/${id}`)
      .pipe(catchError((err) => throwError(() => err)));
  }
}
