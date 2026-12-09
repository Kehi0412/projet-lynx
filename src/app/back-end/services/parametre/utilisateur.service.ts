import { Injectable, inject } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { ApiService } from '../../httpRequetteServices/api.service (1)';

export interface UtilisateurPayload {
  matricule: string;
  motDePasse?: string;
  nom: string;
  prenom: string;
  email: string;
  actif: boolean;
  profilId: number;
  posteId: number;
}

export interface UtilisateurCreeReponse {
  status?: number;
  message?: string;
  date?: string;
  motDePasseProvisoire?: string;
}

export interface UtilisateurView {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  email: string;
  actif: boolean;
  statutProfil?: string;
  libelleCourtPoste?: string;
}

@Injectable({ providedIn: 'root' })
export class UtilisateurService {
  private apiService = inject(ApiService);
  private endpoint = 'api/utilisateurs';

  getAll(): Observable<UtilisateurView[]> {
    return this.apiService._get(this.endpoint).pipe(catchError((err) => throwError(() => err)));
  }

  getById(id: number | string): Observable<UtilisateurView> {
    return this.apiService
      ._get(`${this.endpoint}/${id}`)
      .pipe(catchError((err) => throwError(() => err)));
  }

  create(data: UtilisateurPayload): Observable<UtilisateurCreeReponse> {
    const payload: UtilisateurPayload = {
      matricule: String(data.matricule ?? '').trim(),
      motDePasse: String(data.motDePasse ?? ''),
      nom: String(data.nom ?? '').trim(),
      prenom: String(data.prenom ?? '').trim(),
      email: String(data.email ?? '').trim(),
      actif: Boolean(data.actif),
      profilId: Number(data.profilId),
      posteId: Number(data.posteId),
    };
    return this.apiService
      ._post(this.endpoint, payload)
      .pipe(catchError((err) => throwError(() => err)));
  }

  update(id: number | string, data: UtilisateurPayload): Observable<any> {
    const payload: UtilisateurPayload = {
      matricule: String(data.matricule ?? '').trim(),
      ...(data.motDePasse !== undefined && data.motDePasse !== ''
        ? { motDePasse: String(data.motDePasse) }
        : {}),
      nom: String(data.nom ?? '').trim(),
      prenom: String(data.prenom ?? '').trim(),
      email: String(data.email ?? '').trim(),
      actif: Boolean(data.actif),
      profilId: Number(data.profilId),
      posteId: Number(data.posteId),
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
