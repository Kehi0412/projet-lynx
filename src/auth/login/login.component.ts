import { Component, inject, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerModule } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { finalize, timeout } from 'rxjs';
import { Login } from '../../app/back-end/services/login';
import { environment } from '../../app/environement/environment';
import { connexionDemo } from '../demo-auth';

interface LoginApiResponse {
  token?: string;
  message?: string;
  matricule?: string;
  profil?: string;
  motDePasseAChanger?: boolean;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgxSpinnerModule, NgIf],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private toast = inject(ToastrService);

  isLoading = signal(false);
  afficherMdp = false;
  private storage = localStorage;

  loginForm = new FormGroup({
    matricule: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    motDePasse: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    remember: new FormControl(false, { nonNullable: true }),
  });

  visible = signal(false);
  erreur = signal('');
  redirectionEnCours = signal(false);
  survol = signal(false);
  private minuteur: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private loginService: Login,
    private router: Router,
  ) {}

  private enregistrerSession(payload: {
    token?: string;
    matricule: string;
    profil?: string;
    motDePasseAChanger?: boolean;
    remember: boolean;
  }): void {
    this.storage.setItem('userData', JSON.stringify(payload));
    if (payload.token) {
      this.storage.setItem('token', payload.token);
    }
    if (payload.remember) {
      this.storage.setItem('rememberedMatricule', payload.matricule);
    } else {
      this.storage.removeItem('rememberedMatricule');
    }
  }

  private gererSuccesConnexion(versChangementMdp = false): void {
    this.isLoading.set(false);
    this.erreur.set('');
    this.redirectionEnCours.set(true);
    this.toast.success('Connexion réussie', undefined, {
      positionClass: 'toast-top-right',
      timeOut: 4000,
    });

    const destination = versChangementMdp ? ['/changer-mot-de-passe'] : ['/home/accueil'];
    setTimeout(() => {
      this.router.navigate(destination);
    }, 500);
  }

  connexion(): void {
    if (this.redirectionEnCours() || this.isLoading()) return;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.afficherErreur('Veuillez remplir tous les champs.');
      return;
    }

    const formData = this.loginForm.getRawValue();
    const matriculeClean = formData.matricule.trim();
    const motDePasse = formData.motDePasse;

    if (!matriculeClean || !motDePasse) {
      this.afficherErreur('Veuillez remplir tous les champs.');
      return;
    }

    if (environment.modeDemo) {
      if (connexionDemo(matriculeClean, motDePasse)) {
        this.enregistrerSession({
          token: 'demo',
          matricule: matriculeClean,
          profil: 'ADMINISTRATEUR',
          motDePasseAChanger: false,
          remember: formData.remember,
        });
        this.gererSuccesConnexion(false);
      } else {
        this.afficherErreur('Matricule ou mot de passe incorrect.');
      }
      return;
    }

    this.isLoading.set(true);
    const data = {
      matricule: matriculeClean,
      motDePasse,
    };

    this.loginService
      .login(data)
      .pipe(
        timeout(12000),
        finalize(() => {
          this.isLoading.set(false);
        }),
      )
      .subscribe({
        next: (res: LoginApiResponse) => {
          this.isLoading.set(false);

          if (!res || (!res.token && !res.matricule)) {
            this.afficherErreur('Matricule ou mot de passe incorrect.');
            return;
          }

          this.enregistrerSession({
            token: res.token,
            matricule: res.matricule || matriculeClean,
            profil: res.profil,
            motDePasseAChanger: Boolean(res.motDePasseAChanger),
            remember: formData.remember,
          });

          this.gererSuccesConnexion(Boolean(res.motDePasseAChanger));
        },
        error: (error: any) => {
          this.isLoading.set(false);

          if (error?.name === 'TimeoutError') {
            this.afficherErreur('Le serveur met trop de temps à répondre. Réessayez.');
            return;
          }

          if (error?.status === 500 || error?.status === 502 || error?.status === 503) {
            this.afficherErreur(
              'Erreur interne du serveur (500). Vérifiez les logs API ou la base de données.',
            );
            return;
          }

          if (error?.status === 0) {
            this.afficherErreur('Serveur inaccessible. Vérifiez votre connexion réseau.');
            return;
          }

          const rawError = typeof error?.error === 'string' ? error.error : '';
          const code = String(
            error?.error?.code || error?.error?.error || error?.error?.type || '',
          ).toUpperCase();
          const message = String(
            error?.error?.message ||
            error?.error?.detail ||
            error?.error?.error_description ||
            rawError ||
            error?.message ||
            '',
          ).toLowerCase();

          if (
            code.includes('MOT_DE_PASSE') ||
            code.includes('PASSWORD') ||
            code.includes('PWD') ||
            message.includes('mot de passe') ||
            message.includes('password') ||
            message.includes('mdp')
          ) {
            this.afficherErreur('Mot de passe incorrect.');
            return;
          }

          if (
            code.includes('MATRICULE') ||
            code.includes('USER') ||
            code.includes('USERNAME') ||
            message.includes('matricule') ||
            message.includes('utilisateur')
          ) {
            this.afficherErreur('Matricule incorrect.');
            return;
          }

          if (
            [400, 401, 403, 422].includes(error?.status) ||
            message.includes('identifiant') ||
            message.includes('credentials') ||
            message.includes('incorrect') ||
            message.includes('invalide') ||
            message.includes('invalid')
          ) {
            this.afficherErreur('Matricule ou mot de passe incorrect.');
            return;
          }

          this.afficherErreur('Matricule ou mot de passe incorrect.');
        },
      });
  }

  afficherErreur(msg: string): void {
    this.isLoading.set(false);
    this.redirectionEnCours.set(false);
    this.erreur.set(msg);

    this.toast.warning(msg, undefined, {
      positionClass: 'toast-top-right',
      timeOut: 5000,
    });

    if (this.minuteur) {
      clearTimeout(this.minuteur);
    }
    this.minuteur = setTimeout(() => {
      this.erreur.set('');
    }, 5000);
  }
}
