import { Injectable, inject } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { ApiService } from '../../httpRequetteServices/api.service (1)';

export interface AnneeView {
  id: number;
  libelleAnnee: string;
  theme: string;
}

export interface AnneeForm {
  libelleAnnee: string;
  theme: string;
}

export interface MessageReponse {
  status: number;
  message: string;
  date: string;
}

@Injectable({ providedIn: 'root' })
export class AnneeExerciceService {
  private readonly apiService = inject(ApiService);

  // GET /api/annees
  getAllAnnees(): Observable<AnneeView[]> {
    return this.apiService._get(`api/annees`).pipe(catchError(this._handleError)) as Observable<
      AnneeView[]
    >;
  }

  // GET /api/annees/{id}
  getAnneeById(id: number): Observable<AnneeView> {
    return this.apiService
      ._get(`api/annees/${id}`)
      .pipe(catchError(this._handleError)) as Observable<AnneeView>;
  }

  // POST /api/annees
  createAnnee(data: AnneeForm): Observable<MessageReponse> {
    return this.apiService
      ._post(`api/annees`, data)
      .pipe(catchError(this._handleError)) as Observable<MessageReponse>;
  }

  // PUT /api/annees/{id}
  updateAnnee(id: number, data: AnneeForm): Observable<MessageReponse> {
    return this.apiService
      ._put(`api/annees/${id}`, data)
      .pipe(catchError(this._handleError)) as Observable<MessageReponse>;
  }

  // DELETE /api/annees/{id}
  deleteAnnee(id: number): Observable<MessageReponse> {
    return this.apiService
      ._delete(`api/annees/${id}`)
      .pipe(catchError(this._handleError)) as Observable<MessageReponse>;
  }

  private _handleError(error: any): Observable<never> {
    const errMsg =
      error?.error?.message ||
      (error?.message
        ? error.message
        : error?.status
          ? `${error.status} - ${error.statusText}`
          : 'Server error');
    return throwError(() => new Error(errMsg));
  }
}
