import {
  Component,
  ElementRef,
  OnInit,
  WritableSignal,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ApiService } from '../../../back-end/httpRequetteServices/api.service (1)';

export type OngletMission = 'INSPECTION' | 'AUDIT';

export interface Mission {
  id: number;
  code: string;
  dateDebut: string;
  dateFin: string;
  localisation: string;
  matriculeChefPoste: string;
  chefPoste: string;
  objet: string;
  idAnnee: number;
  libelleAnnee: string;
  idPoste: number;
  codePoste: string;
  idTypeMission: number;
  codeTypeMission: string;
}

function datesValides(g: AbstractControl): ValidationErrors | null {
  const d1 = g.get('dateDebut')?.value;
  const d2 = g.get('dateFin')?.value;
  return d1 && d2 && d2 < d1 ? { datesInvalides: true } : null;
}

function extraire(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

@Component({
  selector: 'app-missions',
  imports: [ReactiveFormsModule],
  templateUrl: './missions.html',
  styleUrl: './missions.css',
})
export class Missions implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);

  modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  modalSuppression = viewChild.required<ElementRef<HTMLDialogElement>>('modalSuppression');

  missions = signal<Mission[]>([]);
  annees = signal<any[]>([]);
  postes = signal<any[]>([]);
  typesMission = signal<any[]>([]);

  activeTab = signal<OngletMission>('INSPECTION');
  editId = signal<number | null>(null);
  deleteId = signal<number | null>(null);
  erreurEnregistrement = signal<string>('');

  form = this.fb.nonNullable.group(
    {
      codeMission: ['', Validators.required],
      localisation: ['', Validators.required],
      dateDebut: ['', Validators.required],
      dateFin: ['', Validators.required],
      chefPoste: ['', Validators.required],
      matriculeChefPoste: [''],
      objet: ['', Validators.required],
      idAnnee: [0, Validators.min(1)],
      idPoste: [0, Validators.min(1)],
      idTypeMission: [0, Validators.min(1)],
    },
    { validators: datesValides },
  );

  filteredMissions = computed(() =>
    this.missions().filter((m) => this.categorieDe(m) === this.activeTab()),
  );

  nbInspections = computed(
    () => this.missions().filter((m) => this.categorieDe(m) === 'INSPECTION').length,
  );
  nbAudits = computed(() => this.missions().filter((m) => this.categorieDe(m) === 'AUDIT').length);

  ngOnInit() {
    this.chargerMissions();
    this.chargerListes();
  }

  selectTab(tab: OngletMission) {
    this.activeTab.set(tab);
  }

  categorieDe(m: Mission): OngletMission {
    const type = this.typesMission().find((t) => Number(t['id']) === Number(m.idTypeMission));
    const texte = String(type?.['categorieMission'] ?? m.codeTypeMission ?? '').toLowerCase();
    return texte.includes('audit') ? 'AUDIT' : 'INSPECTION';
  }

  etiquette(o: any, ...champs: string[]): string {
    for (const c of champs) {
      if (o?.[c]) return o[c];
    }
    return `#${o?.['id']}`;
  }

  chargerMissions() {
    this.api._get('api/missions').subscribe({
      next: (data: any) => {
        console.log('Réponse API missions :', data);
        this.missions.set(extraire(data));
      },
      error: (err: any) => console.error('Erreur chargement missions', err),
    });
  }

  private anneesParDefaut = [
    { libelleAnnee: '2026', themeAnnee: 'Exercice 2026' },
    { libelleAnnee: '2027', themeAnnee: 'Exercice 2027' },
  ];

  private typesParDefaut = [
    { codeTypeMission: 'INS', categorieMission: 'Inspection' },
    { codeTypeMission: 'AUD', categorieMission: 'Audit' },
  ];

  private postesParDefaut = [
    { codePoste: 'TG-BOUAKE', libellePoste: 'Trésorerie Générale de Bouaké' },
    { codePoste: 'PERC-DALOA', libellePoste: 'Perception de Daloa' },
    { codePoste: 'RF-ABENGOUROU', libellePoste: "Recette des Finances d'Abengourou" },
    { codePoste: 'TG-SANPEDRO', libellePoste: 'Trésorerie Générale de San-Pedro' },
  ];

  private dejaTente = new Set<string>();

  chargerListes() {
    this.chargerListe(
      'api/annees',
      this.annees,
      this.anneesParDefaut,
      'libelleAnnee',
      false,
    );
    this.chargerListe(
      'api/type-missions',
      this.typesMission,
      this.typesParDefaut,
      'categorieMission',
    );
    this.chargerListe('api/postes', this.postes, this.postesParDefaut, 'codePoste', true);
  }

  private chargerListe(
    adresse: string,
    cible: WritableSignal<any[]>,
    defauts: any[],
    cleUnique: string,
    siVideSeulement = false,
  ) {
    this.api._get(adresse).subscribe({
      next: (data: any) => {
        const liste = extraire(data);
        console.log(adresse, ':', liste);
        cible.set(liste);

        if (adresse === 'api/annees' && this.editId() === null && liste.length > 0) {
          const annee2026 =
            liste.find((a) => String(a['libelleAnnee']) === '2026') ?? liste[0];
          if (annee2026?.['id'] && Number(this.form.controls.idAnnee.value) <= 0) {
            this.form.patchValue({ idAnnee: annee2026['id'] });
          }
        }

        if (adresse === 'api/type-missions' && this.editId() === null && liste.length > 0) {
          const motCle = this.activeTab() === 'AUDIT' ? 'audit' : 'inspect';
          const type = liste.find((t) =>
            String(t['categorieMission'] ?? t['codeTypeMission'] ?? '')
              .toLowerCase()
              .includes(motCle),
          );
          if (type?.['id'] && Number(this.form.controls.idTypeMission.value) <= 0) {
            this.form.patchValue({ idTypeMission: type['id'] });
          }
        }

        this.creerManquants(adresse, cible, liste, defauts, cleUnique, siVideSeulement);
      },
      error: (err: any) => {
        console.error('Erreur chargement', adresse, err);
      },
    });
  }

  private creerManquants(
    adresse: string,
    cible: WritableSignal<any[]>,
    existants: any[],
    defauts: any[],
    cleUnique: string,
    siVideSeulement: boolean,
  ) {
    if (this.dejaTente.has(adresse)) return;

    const manquants = siVideSeulement
      ? existants.length === 0
        ? defauts
        : []
      : defauts.filter(
        (d) =>
          !existants.some(
            (e) =>
              String(e[cleUnique] ?? '').toLowerCase() === String(d[cleUnique]).toLowerCase(),
          ),
      );
    if (manquants.length === 0) return;

    this.dejaTente.add(adresse);
    let restants = manquants.length;

    for (const element of manquants) {
      this.api._post(adresse, element).subscribe({
        next: () => {
          if (--restants === 0) {
            this.api._get(adresse).subscribe((data: any) => {
              const rechargee = extraire(data);
              if (rechargee.length > 0) {
                cible.set(rechargee);
                if (adresse === 'api/annees' && this.editId() === null) {
                  const annee2026 =
                    rechargee.find((a) => String(a['libelleAnnee']) === '2026') ?? rechargee[0];
                  if (annee2026?.['id'] && Number(this.form.controls.idAnnee.value) <= 0) {
                    this.form.patchValue({ idAnnee: annee2026['id'] });
                  }
                }
              }
            });
          }
        },
        error: (err: any) => {
          restants--;
          console.error('Erreur création', adresse, element, err);
        },
      });
    }
  }

  ouvrir(mission?: Mission) {
    this.erreurEnregistrement.set('');

    const listeAnnees = this.annees();
    const anneeParDefaut =
      listeAnnees.find((a) => String(a['libelleAnnee']) === '2026') ?? listeAnnees[0];

    this.form.reset({
      codeMission: '',
      localisation: '',
      dateDebut: '',
      dateFin: '',
      chefPoste: '',
      matriculeChefPoste: '',
      objet: '',
      idAnnee: anneeParDefaut?.['id'] ?? 0,
      idPoste: 0,
      idTypeMission: 0,
    });

    if (mission) {
      this.form.patchValue({
        codeMission: mission.code,
        localisation: mission.localisation,
        dateDebut: mission.dateDebut,
        dateFin: mission.dateFin,
        chefPoste: mission.chefPoste,
        matriculeChefPoste: mission.matriculeChefPoste,
        objet: mission.objet,
        idAnnee: mission.idAnnee,
        idPoste: mission.idPoste,
        idTypeMission: mission.idTypeMission,
      });
    } else {
      const motCle = this.activeTab() === 'AUDIT' ? 'audit' : 'inspect';
      const type = this.typesMission().find((t) =>
        String(t['categorieMission'] ?? t['codeTypeMission'] ?? '')
          .toLowerCase()
          .includes(motCle),
      );
      if (type) {
        this.form.patchValue({ idTypeMission: type['id'] });
      }
    }

    this.editId.set(mission ? mission.id : null);
    this.chargerListes();
    this.modal().nativeElement.showModal();
  }

  fermer() {
    this.erreurEnregistrement.set('');
    this.modal().nativeElement.close();
    this.editId.set(null);
  }

  enregistrer() {
    this.erreurEnregistrement.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const idAnnee = Number(v.idAnnee);
    const idTypeMission = Number(v.idTypeMission);

    if (idAnnee <= 0 || idTypeMission <= 0) {
      this.form.markAllAsTouched();
      this.erreurEnregistrement.set(
        "Veuillez sélectionner une année d'exercice et un type de mission valides.",
      );
      return;
    }

    const donnees = {
      codeMission: String(v.codeMission ?? '').trim(),
      dateDebut: String(v.dateDebut ?? '').trim(),
      dateFin: String(v.dateFin ?? '').trim(),
      localisation: String(v.localisation ?? '').trim(),
      objet: String(v.objet ?? '').trim(),
      idAnnee,
      idTypeMission,
    };

    const editId = this.editId();
    const requete =
      editId !== null
        ? this.api._put(`api/missions/${editId}`, donnees)
        : this.api._post('api/missions', donnees);

    requete.subscribe({
      next: () => {
        this.erreurEnregistrement.set('');
        this.chargerMissions();
        this.fermer();
      },
      error: (err: any) => {
        const msgBackend = err?.error?.message ?? err?.message;
        if (err?.status === 409) {
          this.erreurEnregistrement.set(
            msgBackend || 'Conflit (409) : ce code de mission existe déjà ou viole une contrainte côté serveur.',
          );
        } else {
          this.erreurEnregistrement.set(
            msgBackend || "Erreur lors de l'enregistrement de la mission.",
          );
        }
        console.error('Erreur enregistrement mission :', {
          status: err?.status,
          payload: donnees,
          erreur: err?.error ?? err,
        });
      },
    });
  }

  demanderSuppression(id: number) {
    this.deleteId.set(id);
    this.modalSuppression().nativeElement.showModal();
  }

  annulerSuppression() {
    this.modalSuppression().nativeElement.close();
    this.deleteId.set(null);
  }

  confirmerSuppression() {
    const id = this.deleteId();
    if (id === null) return;

    this.api._delete(`api/missions/${id}`).subscribe({
      next: () => {
        this.chargerMissions();
        this.annulerSuppression();
      },
      error: (err: any) => {
        console.error('Erreur suppression mission', err);
        this.annulerSuppression();
      },
    });
  }

  clicFond(e: MouseEvent) {
    if (e.target === this.modal().nativeElement) this.fermer();
  }

  clicFondSuppression(e: MouseEvent) {
    if (e.target === this.modalSuppression().nativeElement) this.annulerSuppression();
  }
}
