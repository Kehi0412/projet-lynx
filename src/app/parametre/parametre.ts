import { Component, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

// SERVICES
import { AnneeExerciceService } from '../back-end/services/parametre/anneeExercice.service';
import { AgentService } from '../back-end/services/parametre/agent.service';
import { CategorieService } from '../back-end/services/parametre/categorie.service';
import { FamilleService } from '../back-end/services/parametre/famille.service';
import { PosteService } from '../back-end/services/parametre/poste.service';
import { ProcessusService } from '../back-end/services/parametre/processus.service';
import { RecomandationService } from '../back-end/services/parametre/recomandation.service';
import { SousFamilleService } from '../back-end/services/parametre/sousFamille.service';
import { TypeMissionService } from '../back-end/services/parametre/typeMission.service';
import { TypePosteService } from '../back-end/services/parametre/typePoste.service';

interface Champ {
  cle: string;
  label: string;
  type?: 'text' | 'date' | 'textarea' | 'select' | 'password' | 'number';
  source?: string;
  requis?: boolean;
  pleine?: boolean;
  valeurParDefaut?: any;
  chiffresUniquement?: boolean;
}

interface Param {
  id: string;
  label: string;
  champs: Champ[];
  statut?: boolean;
}

type Ligne = Record<string, any>;

export const PARAMS: Param[] = [
  {
    id: 'annee',
    label: "Année d'exercice",
    statut: false,
    champs: [
      { cle: 'libelleAnnee', label: 'Libellé', requis: true, chiffresUniquement: true },
      { cle: 'theme', label: 'Thème' },
    ],
  },
  {
    id: 'categorie',
    label: 'Catégorie',
    champs: [
      { cle: 'nom', label: 'Nom', requis: true },
      { cle: 'type', label: 'Type' },
      {
        cle: 'idTypeMission',
        label: 'Type de mission',
        type: 'select',
        source: 'type',
        requis: true,
      },
    ],
  },
  {
    id: 'type',
    label: 'Type de mission',
    champs: [
      { cle: 'codeTypeMission', label: 'Code type de mission', requis: true },
      { cle: 'categorieMission', label: 'Catégorie de mission', requis: true },
    ],
  },
  {
    id: 'agent',
    label: 'Agent',
    champs: [
      { cle: 'nom', label: 'Nom', requis: true },
      { cle: 'prenom', label: 'Prénom', requis: true },
      { cle: 'matricule', label: 'Matricule', requis: true },
      {
        cle: 'motDePasse',
        label: 'Mot de passe',
        type: 'password',
      },
      {
        cle: 'dateNaissance',
        label: 'Date de naissance',
        type: 'date',
        requis: true,
      },
    ],
  },
  {
    id: 'poste',
    label: 'Poste',
    champs: [
      { cle: 'codePoste', label: 'Code poste', requis: true },
      { cle: 'libelleCourt', label: 'Libellé court', requis: true },
      {
        cle: 'libelleLong',
        label: 'Libellé long',
        type: 'textarea',
        requis: true,
        pleine: true,
      },
      {
        cle: 'matriculeResponsable',
        label: 'Matricule du responsable',
      },
      {
        cle: 'typePosteId',
        label: 'Type de poste',
        type: 'select',
        source: 'typeposte',
        requis: true,
      },
      {
        cle: 'processusId',
        label: 'Processus',
        type: 'select',
        source: 'processus',
        requis: true,
      },
    ],
  },
  {
    id: 'processus',
    label: 'Processus',
    champs: [
      { cle: 'code', label: 'Code', requis: true },
      { cle: 'libelle', label: 'Libellé', requis: true },
      { cle: 'libelleCourt', label: 'Libellé court' },
      {
        cle: 'libelleLongProcessus',
        label: 'Libellé long',
        type: 'textarea',
        pleine: true,
      },
    ],
  },
  {
    id: 'recommandation',
    label: 'Recommandation',
    champs: [
      {
        cle: 'libelle',
        label: 'Libellé',
        requis: true,
        pleine: true,
      },
      {
        cle: 'constat',
        label: 'Constat',
        type: 'textarea',
        pleine: true,
      },
      {
        cle: 'causeConstat',
        label: 'Cause du constat',
        type: 'textarea',
        pleine: true,
      },
      {
        cle: 'dateDebut',
        label: 'Date de début',
        type: 'date',
      },
      {
        cle: 'dateFin',
        label: 'Date de fin',
        type: 'date',
      },
      {
        cle: 'objectif',
        label: 'Objectif',
        type: 'textarea',
        pleine: true,
      },
      {
        cle: 'preuveAttendue',
        label: 'Preuve attendue',
        type: 'textarea',
        pleine: true,
      },
      {
        cle: 'idSousFamille',
        label: 'Identifiant de sous-famille',
        type: 'select',
        source: 'sousFamilleChoix',
        requis: true,
      },
      {
        cle: 'idMission',
        label: 'Identifiant de mission',
        type: 'number',
        requis: true,
        chiffresUniquement: true,
      },
    ],
  },
  {
    id: 'famille',
    label: 'Famille',
    champs: [
      { cle: 'codeFamille', label: 'Code', requis: true },
      {
        cle: 'libelle',
        label: 'Libellé',
        requis: true,
        valeurParDefaut: 'Constant',
      },
      {
        cle: 'type',
        label: 'Type',
        type: 'select',
        source: 'typeFamille',
        valeurParDefaut: 'Risque',
      },
      { cle: 'nature', label: 'Nature' },
      {
        cle: 'idSousFamille',
        label: 'Sous-famille',
        type: 'select',
        source: 'sousfamille',
        requis: true,
      },
    ],
  },
  {
    id: 'sousfamille',
    label: 'Sous-famille',
    champs: [
      { cle: 'codeSousFamille', label: 'Code', requis: true },
      { cle: 'libelleSousFamille', label: 'Libellé', requis: true },
      {
        cle: 'typeSousFamille',
        label: 'Type',
        type: 'select',
        source: 'typeElement',
      },
    ],
  },
  {
    id: 'typeposte',
    label: 'Type de poste',
    champs: [
      {
        cle: 'codeTypePoste',
        label: 'Code',
        type: 'select',
        source: 'typePosteListe',
        requis: true,
      },
      { cle: 'libelleCourtType', label: 'Libellé court', requis: true },
      {
        cle: 'libelleLongType',
        label: 'Libellé long',
        type: 'textarea',
        pleine: true,
      },
    ],
  },
];

@Component({
  selector: 'app-parametre',
  imports: [ReactiveFormsModule],
  templateUrl: './parametre.html',
  styleUrl: './parametre.css',
})
export class Parametre implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastrService);
  erreurFormulaire = signal('');

  private anneeService = inject(AnneeExerciceService);
  private agentService = inject(AgentService);
  private categorieService = inject(CategorieService);
  private familleService = inject(FamilleService);
  private posteService = inject(PosteService);
  private processusService = inject(ProcessusService);
  private recommandationService = inject(RecomandationService);
  private sousFamilleService = inject(SousFamilleService);
  private typeMissionService = inject(TypeMissionService);
  private typePosteService = inject(TypePosteService);

  private api: Record<string, any> = {
    annee: {
      getAll: () => this.anneeService.getAllAnnees(),
      create: (d: any) => this.anneeService.createAnnee(d),
      update: (id: any, d: any) => this.anneeService.updateAnnee(id, d),
      delete: (id: any) => this.anneeService.deleteAnnee(id),
    },
    categorie: {
      getAll: () => this.categorieService.getAll(),
      create: (d: any) => this.categorieService.create(d),
      update: (id: any, d: any) => this.categorieService.update(id, d),
      delete: (id: any) => this.categorieService.delete(id),
    },
    type: {
      getAll: () => this.typeMissionService.getAllTypeMissions(),
      create: (d: any) => this.typeMissionService.createTypeMission(d),
      update: (id: any, d: any) => this.typeMissionService.updateTypeMission(id, d),
      delete: (id: any) => this.typeMissionService.deleteTypeMission(id),
    },
    agent: {
      getAll: () => this.agentService.getAll(),
      create: (d: any) => this.agentService.create(d),
      update: (id: any, d: any) => this.agentService.update(id, d),
      delete: (id: any) => this.agentService.delete(id),
    },
    typeposte: {
      getAll: () => this.typePosteService.getAll(),
      create: (d: any) => this.typePosteService.create(d),
      update: (id: any, d: any) => this.typePosteService.update(id, d),
      delete: (id: any) => this.typePosteService.delete(id),
    },
    poste: {
      getAll: () => this.posteService.getAll(),
      create: (d: any) => this.posteService.create(d),
      update: (id: any, d: any) => this.posteService.update(id, d),
      delete: (id: any) => this.posteService.delete(id),
    },
    processus: {
      getAll: () => this.processusService.getAll(),
      create: (d: any) => this.processusService.create(d),
      update: (id: any, d: any) => this.processusService.update(id, d),
      delete: (id: any) => this.processusService.delete(id),
    },
    famille: {
      getAll: () => this.familleService.getAll(),
      create: (d: any) => this.familleService.create(d),
      update: (id: any, d: any) => this.familleService.update(id, d),
      delete: (id: any) => this.familleService.delete(id),
    },
    sousfamille: {
      getAll: () => this.sousFamilleService.getAll(),
      create: (d: any) => this.sousFamilleService.create(d),
      update: (id: any, d: any) => this.sousFamilleService.update(id, d),
      delete: (id: any) => this.sousFamilleService.delete(id),
    },
    recommandation: {
      getAll: () => this.recommandationService.getAll(),
      create: (d: any) => this.recommandationService.create(d),
      update: (id: any, d: any) => this.recommandationService.update(id, d),
      delete: (id: any) => this.recommandationService.delete(id),
    },
  };

  params = PARAMS;

  modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  confirmationModal = viewChild.required<ElementRef<HTMLDialogElement>>('confirmationModal');
  suppressionModal = viewChild.required<ElementRef<HTMLDialogElement>>('suppressionModal');
  clotureModal = viewChild.required<ElementRef<HTMLDialogElement>>('clotureModal');

  modalOuvert = signal(false);
  confirmationOuverte = signal(false);
  suppressionOuverte = signal(false);
  clotureOuverte = signal(false);
  enClotureTout = signal(false);

  elementASupprimer = signal('');
  private idASupprimer: number | null = null;

  editId = signal<number | null>(null);
  modeEdition = computed(() => this.editId() !== null);

  actifId = signal('annee');
  actif = computed(() => this.params.find((p) => p.id === this.actifId()) ?? this.params[0]);

  donnees = signal<Record<string, Ligne[]>>({
    annee: [],
    categorie: [],
    type: [],
    agent: [],
    poste: [],
    processus: [],
    recommandation: [],
    famille: [],
    sousfamille: [],
    typeposte: [],

    sousFamilleChoix: [
      { id: 'SOUS_FAMILLE_RISQUE', libelle: 'Sous-famille risque' },
      { id: 'SOUS_FAMILLE_CONSTANT', libelle: 'Sous-famille constant' },
    ],

    typeElement: [
      { id: 'SOUS_FAMILLE_RISQUE', libelle: 'Sous-famille risque' },
      { id: 'SOUS_FAMILLE_CONSTAT', libelle: 'Sous-famille constat' },
    ],

    typeFamille: [
      { id: 'Risque', libelle: 'Risque' },
      { id: 'Constant', libelle: 'Constant' },
    ],

    typePosteListe: [
      { id: 'CG', libelle: 'CG' },
      { id: 'TG', libelle: 'TG' },
      { id: 'TP', libelle: 'TP' },
      { id: 'T', libelle: 'T' },
      { id: 'EPN', libelle: 'EPN' },
      { id: 'ACCD', libelle: 'ACCD' },
    ],
  });

  lignes = computed(() => this.donnees()[this.actifId()] ?? []);
  anneeEnCours = computed(() => this.donnees()['annee'].find((l) => l['enCours']));

  form: FormGroup = this.fb.group({});

  libelleCle: Record<string, string> = {
    type: 'categorieMission',
    famille: 'libelle',
    sousfamille: 'libelleSousFamille',
    typeElement: 'libelle',
    typeFamille: 'libelle',
    typePosteListe: 'libelle',
    typeposte: 'libelleCourtType',
    processus: 'libelle',
    sousFamilleChoix: 'libelle',
  };

  private readonly cleUnique: Record<string, string> = {
    annee: 'libelleAnnee',
    categorie: 'nom',
    type: 'codeTypeMission',
    agent: 'matricule',
    poste: 'codePoste',
    processus: 'code',
    famille: 'codeFamille',
    sousfamille: 'codeSousFamille',
    typeposte: 'codeType',
  };

  private readonly CLE_ANNEE = 'linx_annee_en_cours';
  private libelleEnAttente: string | null = null;

  anneeEnCoursId = signal<number | null>(
    Number(localStorage.getItem('linx_annee_en_cours')) || null,
  );

  private fixerAnneeEnCours(id: number | null) {
    this.anneeEnCoursId.set(id);

    if (id === null) localStorage.removeItem(this.CLE_ANNEE);
    else localStorage.setItem(this.CLE_ANNEE, String(id));

    this.donnees.update((d) => ({
      ...d,
      annee: d['annee'].map((l) => ({ ...l, enCours: l['id'] === id })),
    }));
  }

  ngOnInit() {
    this.route.queryParamMap.subscribe((queryParams) => {
      const module = queryParams.get('module');
      if (module && this.params.some((param) => param.id === module)) {
        this.actifId.set(module);
      }
    });

    for (const key of Object.keys(this.api)) {
      this.charger(key);
    }
  }

  charger(id: string) {
    const a = this.api[id];
    if (!a) return;

    a.getAll().subscribe({
      next: (data: any) => {
        let liste = Array.isArray(data) ? data : (data?.content ?? data?.data ?? []);

        if (id === 'annee') {
          if (this.libelleEnAttente) {
            const trouvee = liste
              .filter((l: any) => l['libelleAnnee'] === this.libelleEnAttente)
              .sort((x: any, y: any) => y['id'] - x['id'])[0];

            this.libelleEnAttente = null;

            if (trouvee) {
              this.anneeEnCoursId.set(trouvee['id']);
              localStorage.setItem(this.CLE_ANNEE, String(trouvee['id']));
            }
          }

          const courante = this.anneeEnCoursId();
          liste = liste.map((l: any) => ({ ...l, enCours: l['id'] === courante }));
        }

        this.donnees.update((d) => ({
          ...d,
          [id]: liste,
        }));
      },
      error: (err: any) => {
        console.error(`Erreur chargement ${id}`, err);
      },
    });
  }

  private messageErreur(err: any, defaut: string, enregistrement = false): string {
    const texte = typeof err === 'string' ? err : String(err?.message ?? '');

    const statut: number =
      typeof err === 'object' && err?.status !== undefined
        ? Number(err.status)
        : Number(/:\s*(\d{3})\b/.exec(texte)?.[1] ?? NaN);

    if (statut === 0) return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
    if (statut === 401 || statut === 403) return 'Session expirée ou accès refusé. Reconnectez-vous.';
    if (statut >= 500) return 'Erreur du serveur. Réessayez dans un instant.';

    if (enregistrement && statut === 409) return 'Cette valeur existe déjà.';
    if (enregistrement && statut === 400) {
      return "Le serveur a refusé ces données. Vérifiez qu'elles n'existent pas déjà.";
    }

    return err?.error?.message ?? err?.error?.error ?? defaut;
  }

  options(source: string) {
    return this.donnees()[source] ?? [];
  }

  libelle(source: string, id: any) {
    const l = this.options(source).find((x) => x['id'] == id);
    if (!l) return '-';
    return (
      l[this.libelleCle[source]] ?? l['libelle'] ?? l['libelleLong'] ?? l['libelleCourt'] ?? '-'
    );
  }

  valeurConfirmation(champ: Champ): string {
    const valeur = this.form.get(champ.cle)?.value;

    if (champ.type === 'password') return valeur ? '••••••' : '-';
    if (champ.type === 'select') {
      return this.libelle(champ.source!, valeur);
    }

    return valeur === null || valeur === undefined || valeur === '' ? '-' : String(valeur);
  }

  libelleConfirmation(): string {
    const champLibelle = this.actif().champs.find((champ) =>
      champ.cle.toLowerCase().includes('libelle'),
    );
    const champAffiche = champLibelle ?? this.actif().champs[0];
    return champAffiche ? this.valeurConfirmation(champAffiche) : '-';
  }

  nomElementConfirmation(): string {
    const noms: Record<string, string> = {
      annee: 'l’année',
      categorie: 'la catégorie',
      type: 'le type de mission',
      agent: 'l’agent',
      poste: 'le poste',
      processus: 'le processus',
      recommandation: 'la recommandation',
      famille: 'la famille',
      sousfamille: 'la sous-famille',
      typeposte: 'le type de poste',
    };

    return noms[this.actifId()] ?? this.actif().label.toLowerCase();
  }

  choisir(id: string) {
    this.actifId.set(id);
    this.charger(id);
  }

  ouvrir(ligne?: Ligne) {
    const p = this.actif();
    const controles: Record<string, any> = {};

    for (const c of p.champs) {
      const valeurInitiale = ligne?.[c.cle] ?? c.valeurParDefaut ?? '';
      const validateurs = [];

      if (c.requis) {
        validateurs.push(Validators.required);
      }
      if (c.chiffresUniquement) {
        validateurs.push(Validators.pattern(/^\d+$/));
      }

      controles[c.cle] = [valeurInitiale, validateurs];
    }

    if (p.statut) {
      controles['enCours'] = [ligne?.['enCours'] ?? false];
    }

    this.form = this.fb.group(controles);
    this.editId.set(ligne ? Number(ligne['id']) : null);

    this.erreurFormulaire.set('');
    this.form.valueChanges.subscribe(() => this.erreurFormulaire.set(''));

    this.confirmationOuverte.set(false);
    this.modalOuvert.set(true);
    this.modal().nativeElement.showModal();
  }

  fermer() {
    this.modal().nativeElement.close();
    this.modalOuvert.set(false);
    this.confirmationOuverte.set(false);
    this.erreurFormulaire.set('');
    this.editId.set(null);
  }

  clicFond(e: MouseEvent) {
    if (e.target === this.modal().nativeElement) {
      this.fermer();
    }
  }

  clicFondConfirmation(e: MouseEvent) {
    if (e.target === this.confirmationModal().nativeElement) {
      this.annulerConfirmation();
    }
  }

  demanderConfirmation() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.confirmationOuverte.set(true);
    this.confirmationModal().nativeElement.showModal();
  }

  annulerConfirmation() {
    this.confirmationModal().nativeElement.close();
    this.confirmationOuverte.set(false);
  }

  private verifierChiffresUniquement(): boolean {
    const champsChiffres = this.actif().champs.filter((c) => c.chiffresUniquement);
    if (champsChiffres.length === 0) return true;

    for (const champ of champsChiffres) {
      const control = this.form.get(champ.cle);
      const valeur = String(control?.value ?? '').trim();

      if (valeur && !/^\d+$/.test(valeur)) {
        this.erreurFormulaire.set(`${champ.label} : Entrez seulement des chiffres`);
        return false;
      }
    }

    return true;
  }

  private doublon(): string | null {
    const cle = this.cleUnique[this.actifId()];
    if (!cle) return null;

    const saisie = String(this.form.get(cle)?.value ?? '').trim();
    if (!saisie) return null;

    const existe = this.lignes().some(
      (l) =>
        l['id'] !== this.editId() &&
        String(l[cle] ?? '')
          .trim()
          .toLowerCase() === saisie.toLowerCase(),
    );

    return existe ? saisie : null;
  }

  enregistrer() {
    if (!this.verifierChiffresUniquement()) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valeurDoublon = this.doublon();

    if (valeurDoublon) {
      if (this.actifId() === 'annee') {
        this.erreurFormulaire.set("Cette année d'exercice existe déjà.");
      } else {
        this.erreurFormulaire.set(
          `« ${valeurDoublon} » existe déjà dans « ${this.actif().label} ». Veuillez saisir une autre valeur.`,
        );
      }
      return;
    }

    if (this.editId() === null) {
      this.demanderConfirmation();
      return;
    }

    this.enregistrerDefinitivement();
  }

  confirmerEnregistrement() {
    this.annulerConfirmation();
    this.enregistrerDefinitivement();
  }

  private enregistrerDefinitivement() {
    const id = this.actifId();
    const titre = this.actif().label;

    const valeurs: Record<string, any> = {
      ...this.form.getRawValue(),
    };

    for (const champ of this.actif().champs) {
      const val = valeurs[champ.cle];
      if (val === '' || val === null || val === undefined) continue;

      if (champ.type === 'number') {
        const num = Number(val);
        if (!Number.isNaN(num)) valeurs[champ.cle] = num;
      } else if (champ.type === 'select' && typeof val === 'number') {
        valeurs[champ.cle] = val;
      } else if (champ.type === 'select' && typeof val === 'string' && /^\d+$/.test(val.trim())) {
        valeurs[champ.cle] = Number(val);
      }
    }

    const enCours = !!valeurs['enCours'];
    delete valeurs['enCours'];

    const editId = this.editId();
    const a = this.api[id];

    if (a) {
      const requete = editId !== null ? a.update(editId, valeurs) : a.create(valeurs);

      requete.subscribe({
        next: (response: any) => {
          if (id === 'annee') {
            const idAnnee = editId ?? response?.id ?? null;

            if (enCours) {
              if (idAnnee !== null) {
                this.anneeEnCoursId.set(idAnnee);
                localStorage.setItem(this.CLE_ANNEE, String(idAnnee));
              } else {
                this.libelleEnAttente = String(valeurs['libelleAnnee']);
              }
            } else if (editId !== null && editId === this.anneeEnCoursId()) {
              this.fixerAnneeEnCours(null);
            }
          }

          this.charger(id);
          this.fermer();
          this.toast.success(editId !== null ? 'Modifié avec succès' : 'Ajouté avec succès', titre);
        },
        error: (err: any) => {
          console.error(`Erreur enregistrement ${id}`, err);
          this.erreurFormulaire.set(this.messageErreur(err, "L'enregistrement a échoué", true));
        },
      });
    }
  }

  definirEnCours(ligneId: number) {
    this.fixerAnneeEnCours(ligneId);
    this.toast.success('Année en cours définie', this.actif().label);
  }

  // ---------- SUPPRESSION ----------

  supprimer(ligneId: number) {
    const id = this.actifId();

    if (id === 'annee' && ligneId === this.anneeEnCoursId()) {
      this.toast.warning(
        "Impossible de supprimer l'année en cours. Définissez d'abord une autre année en cours.",
        this.actif().label,
      );
      return;
    }

    const ligne = this.lignes().find((l) => l['id'] === ligneId);
    const champ =
      this.actif().champs.find((c) => c.cle.toLowerCase().includes('libelle')) ??
      this.actif().champs[0];

    this.elementASupprimer.set(ligne && champ ? String(ligne[champ.cle] ?? '-') : '-');
    this.idASupprimer = ligneId;

    this.suppressionOuverte.set(true);
    this.suppressionModal().nativeElement.showModal();
  }

  annulerSuppression() {
    this.suppressionModal().nativeElement.close();
    this.suppressionOuverte.set(false);
    this.idASupprimer = null;
  }

  clicFondSuppression(e: MouseEvent) {
    if (e.target === this.suppressionModal().nativeElement) {
      this.annulerSuppression();
    }
  }

  confirmerSuppression() {
    const ligneId = this.idASupprimer;
    this.annulerSuppression();

    if (ligneId === null) return;

    const id = this.actifId();
    const titre = this.actif().label;
    const a = this.api[id];

    if (a) {
      a.delete(ligneId).subscribe({
        next: () => {
          this.charger(id);
          this.toast.success('Supprimé avec succès', titre);
        },
        error: (err: any) => {
          console.error(`Erreur suppression ${id}`, err);
          this.toast.error(this.messageErreur(err, 'La suppression a échoué'), titre);
        },
      });
    }
  }

  // ---------- CLÔTURE GLOBALE ----------

  ouvrirClotureTout() {
    if (this.lignes().length === 0) {
      this.toast.warning('Aucun élément à clôturer.', this.actif().label);
      return;
    }

    this.clotureOuverte.set(true);
    this.clotureModal().nativeElement.showModal();
  }

  annulerClotureTout() {
    this.clotureModal().nativeElement.close();
    this.clotureOuverte.set(false);
  }

  clicFondCloture(e: MouseEvent) {
    if (e.target === this.clotureModal().nativeElement) {
      this.annulerClotureTout();
    }
  }

  confirmerClotureTout() {
    if (this.enClotureTout()) return;

    const id = this.actifId();
    const titre = this.actif().label;
    const a = this.api[id];
    const liste = this.lignes();

    this.annulerClotureTout();
    this.enClotureTout.set(true);

    if (a?.update) {
      let traites = 0;

      for (const ligne of liste) {
        if (ligne['id'] == null) {
          traites++;
          continue;
        }

        const payload = { ...ligne, cloture: true };

        a.update(ligne['id'], payload).subscribe({
          next: () => {
            traites++;
            if (traites === liste.length) {
              this.enClotureTout.set(false);
              this.charger(id);
              this.toast.success('Tout a été clôturé avec succès', titre);
            }
          },
          error: (err: any) => {
            console.error(`Erreur clôture ${id}`, err);
            this.enClotureTout.set(false);
            this.toast.error(this.messageErreur(err, 'La clôture a échoué'), titre);
          },
        });
      }
    } else {
      this.enClotureTout.set(false);
      this.toast.success('Clôture effectuée', titre);
    }
  }
}
