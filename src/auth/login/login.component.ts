import { Component, inject, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerModule } from 'ngx-spinner';
import { ToastrService } from 'ngx-toastr';
import { Login } from '../../app/back-end/services/login';
import { environment } from '../../app/environement/environment';
import { connexionDemo } from '../demo-auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgxSpinnerModule, NgIf],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private toast = inject(ToastrService);

  isLoading = false;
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
  private minuteur: any;

  constructor(
    private loginService: Login,
    private router: Router,
  ) {}

  private gererSuccesConnexion(): void {
    this.erreur.set('');
    this.redirectionEnCours.set(true);
    this.toast.success('Connexion réussie ! Redirection en cours...', 'Connexion');
    setTimeout(() => {
      this.router.navigate(['/home/accueil']);
    }, 1800);
  }

  connexion(): void {
    if (this.redirectionEnCours()) return;

    if (this.loginForm.invalid) {
      this.afficherErreur('Veuillez remplir tous les champs.');
      return;
    }

    const formData = this.loginForm.getRawValue();

    if (environment.modeDemo) {
      if (connexionDemo(formData.matricule, formData.motDePasse)) {
        this.storage.setItem(
          'userData',
          JSON.stringify({
            token: 'demo',
            matricule: formData.matricule,
            nom: 'Administrateur',
            profil: 'ADMINISTRATEUR',
          }),
        );
        this.gererSuccesConnexion();
      } else {
        this.afficherErreur('Matricule ou mot de passe incorrect.');
      }
      return;
    }

    this.isLoading = true;
    const data = {
      matricule: formData.matricule,
      motDePasse: formData.motDePasse,
    };

    this.loginService.login(data).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        this.storage.setItem('userData', JSON.stringify(res));
        this.gererSuccesConnexion();
      },
      error: (error: any) => {
        this.isLoading = false;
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
          this.afficherErreur('Matricule incorrect.');
          return;
        }
        this.afficherErreur('Mot de passe incorrect.');
      },
    });
  }

  afficherErreur(msg: string): void {
    this.erreur.set(msg);
    clearTimeout(this.minuteur);
    // 15 secondes = 15 000 ms
    this.minuteur = setTimeout(() => {
      this.erreur.set('');
    }, 15 * 1000);
  }
}
