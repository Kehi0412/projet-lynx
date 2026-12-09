import { Component, ElementRef, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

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
  reduit?: boolean;
  compact?: boolean;
  valeurParDefaut?: any;
  chiffresUniquement?: boolean;
  maxChiffres?: number;
  conditionnel?: 'constatSeulement';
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
    statut: true,
    champs: [
      {
        cle: 'libelleAnnee',
        label: 'Libellé',
        requis: true,
        chiffresUniquement: true,
        maxChiffres: 4,
      },
      { cle: 'theme', label: 'Thème', requis: true },
    ],
  },
  {
    id: 'categorie',
    label: 'Catégorie',
    champs: [
      { cle: 'nom', label: 'Nom', requis: true },
      {
        cle: 'type',
        label: 'Type',
        type: 'select',
        source: 'typeCategorieListe',
        requis: true,
      },
    ],
  },
  {
    id: 'type',
    label: 'Type de mission',
    champs: [
      {
        cle: 'categorieId',
        label: 'Catégorie',
        type: 'select',
        source: 'categorie',
        requis: true,
      },
      { cle: 'codeTypeMission', label: 'Libellé', requis: true, reduit: true },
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
        requis: true,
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
      {
        cle: 'typePosteId',
        label: 'Type de poste',
        type: 'select',
        source: 'typeposte',
        requis: true,
      },
      { cle: 'codePoste', label: 'Code poste', requis: true, reduit: true },
      { cle: 'libelleCourt', label: 'Libellé court', requis: true },
      {
        cle: 'libelleLong',
        label: 'Libellé long',
        type: 'textarea',
        requis: true,
        pleine: true,
        compact: true,
      },
      {
        cle: 'processusId',
        label: 'Processus',
        type: 'select',
        source: 'processus',
        requis: true,
        pleine: true,
      },
      {
        cle: 'matriculeResponsable',
        label: 'Responsable de poste',
        requis: true,
        pleine: true,
      },
    ],
  },
  {
    id: 'processus',
    label: 'Processus',
    champs: [
      { cle: 'code', label: 'Code', requis: true, reduit: true },
      { cle: 'libelle', label: 'Libellé', requis: true },
      { cle: 'libelleCourt', label: 'Libellé court', requis: true },
      {
        cle: 'libelleLongProcessus',
        label: 'Libellé long',
        type: 'textarea',
        requis: true,
        pleine: true,
      },
      {
        cle: 'posteId',
        label: 'Identifiant du poste',
        type: 'number',
        requis: true,
        chiffresUniquement: true,
      },
      {
        cle: 'typeProcessusId',
        label: 'Identifiant du type de processus',
        type: 'number',
        requis: true,
        chiffresUniquement: true,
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
        requis: true,
        pleine: true,
      },
      {
        cle: 'causeConstat',
        label: 'Cause du constat',
        type: 'textarea',
        requis: true,
        pleine: true,
      },
      {
        cle: 'dateDebut',
        label: 'Date de début',
        type: 'date',
        requis: true,
      },
      {
        cle: 'dateFin',
        label: 'Date de fin',
        type: 'date',
        requis: true,
      },
      {
        cle: 'objectif',
        label: 'Objectif',
        type: 'textarea',
        requis: true,
        pleine: true,
      },
      {
        cle: 'preuveAttendue',
        label: 'Preuve attendue',
        type: 'textarea',
        requis: true,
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
      {
        cle: 'typeFamille',
        label: 'Type famille',
        type: 'select',
        source: 'typeFamille',
        requis: true,
        pleine: true,
      },
      { cle: 'codeFamille', label: 'Code', requis: true, reduit: true },
      {
        cle: 'libelle',
        label: 'Libellé',
        requis: true,
      },
    ],
  },
  {
    id: 'sousfamille',
    label: 'Sous-famille',
    champs: [
      {
        cle: 'idFamille',
        label: 'Famille',
        type: 'select',
        source: 'famille',
        requis: true,
        conditionnel: 'constatSeulement',
      },
      {
        cle: 'processusId',
        label: 'Processus',
        type: 'text',
        requis: true,
        conditionnel: 'constatSeulement',
      },
      {
        cle: 'codeSousFamille',
        label: 'Code',
        requis: true,
        reduit: true,
      },
      {
        cle: 'libelleSousFamille',
        label: 'Libellé',
        requis: true,
      },
    ],
  },
  {
    id: 'typeposte',
    label: 'Type de poste',
    champs: [
      { cle: 'libelleCourtType', label: 'Libellé court', requis: true },
      {
        cle: 'libelleLongType',
        label: 'Libellé long',
        requis: true,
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
  niveauErreur = signal<'aucun' | 'avertissement' | 'critique'>('aucun');
  private timerErreur: ReturnType<typeof setTimeout> | null = null;
  typeSousFamilleSelectionne = signal<'CONSTAT' | 'RISQUE' | ''>('');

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

    typeCategorieListe: [
      { id: 'AUDIT', libelle: 'AUDIT' },
      { id: 'INSPECTION', libelle: 'INSPECTION' },
    ],

    sousFamilleChoix: [
      { id: 'SOUS_FAMILLE_RISQUE', libelle: 'Sous-famille risque' },
      { id: 'SOUS_FAMILLE_CONSTANT', libelle: 'Sous-famille constant' },
    ],

    typeElement: [
      { id: 'SOUS_FAMILLE_CONSTAT', libelle: 'Constat' },
      { id: 'SOUS_FAMILLE_RISQUE', libelle: 'Risque' },
    ],

    typeFamille: [
      { id: 'CONSTAT', libelle: 'Constat' },
      { id: 'RISQUE', libelle: 'Risque' },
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
    categorie: 'nom',
    type: 'codeTypeMission',
    typeCategorieListe: 'libelle',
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
    typeposte: 'libelleCourtType',
  };

  private readonly CLE_ANNEE = 'linx_annee_en_cours';

  anneeEnCoursId = signal<number | null>(
    Number(localStorage.getItem('linx_annee_en_cours')) || null,
  );

  private formaterLibelleFamille(opt: Ligne): string {
    const brut = String(
      opt['typeFamille'] ?? opt['type'] ?? opt['libelle'] ?? opt['libelleFamille'] ?? opt['nom'] ?? '',
    ).trim();

    const upper = brut.toUpperCase();
    if (upper.includes('CONSTAT')) {
      return 'Constat';
    }
    if (upper.includes('RISQUE')) {
      return 'Risque';
    }

    const index = this.options('famille').findIndex((f) => f['id'] == opt['id']);
    if (index === 0) return 'Constat';
    return 'Risque';
  }

  private estFamilleConstat(familleId: any): boolean {
    if (familleId === '' || familleId === null || familleId === undefined) return false;
    const liste = this.options('famille');
    const index = liste.findIndex((f) => f['id'] == familleId);
    const famille = index >= 0 ? liste[index] : undefined;

    if (famille) {
      const marqueur = String(
        famille['typeFamille'] ?? famille['type'] ?? famille['nature'] ?? famille['libelle'] ?? '',
      )
        .trim()
        .toUpperCase();
      if (marqueur.includes('CONSTAT')) return true;
      if (marqueur.includes('RISQUE')) return false;
    }

    return index === 0;
  }

  private estFamilleRisque(familleId: any): boolean {
    if (familleId === '' || familleId === null || familleId === undefined) return false;
    const liste = this.options('famille');
    const index = liste.findIndex((f) => f['id'] == familleId);
    const famille = index >= 0 ? liste[index] : undefined;

    if (famille) {
      const marqueur = String(
        famille['typeFamille'] ?? famille['type'] ?? famille['nature'] ?? famille['libelle'] ?? '',
      )
        .trim()
        .toUpperCase();
      if (marqueur.includes('RISQUE')) return true;
      if (marqueur.includes('CONSTAT')) return false;
    }

    return index > 0;
  }

  champVisible(champ: Champ): boolean {
    if (this.actifId() !== 'sousfamille') return true;
    if (this.typeSousFamilleSelectionne() === 'RISQUE') {
      return champ.cle === 'codeSousFamille' || champ.cle === 'libelleSousFamille';
    }
    return true;
  }

  champsVisiblesCount(): number {
    return this.actif().champs.filter((c) => this.champVisible(c)).length;
  }

  surChangementTypeSousFamille(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.synchroniserChampsConditionnels(select.value);
  }

  private synchroniserChampsConditionnels(valeurFamilleId: any) {
    if (this.actifId() !== 'sousfamille') return;

    const estConstat = this.estFamilleConstat(valeurFamilleId);
    const estRisque = this.estFamilleRisque(valeurFamilleId);

    this.typeSousFamilleSelectionne.set(estConstat ? 'CONSTAT' : estRisque ? 'RISQUE' : '');

    for (const champ of this.actif().champs) {
      if (champ.cle === 'codeSousFamille' || champ.cle === 'libelleSousFamille') continue;
      const ctrl = this.form.get(champ.cle);
      if (!ctrl) continue;

      if (estRisque) {
        ctrl.clearValidators();
        ctrl.setValue('', { emitEvent: false });
      } else {
        ctrl.setValidators(champ.requis ? [Validators.required] : []);
      }
      ctrl.updateValueAndValidity({ emitEvent: false });
    }
  }

  private formaterPayloadAnnee(source: Record<string, any>): {
    libelleAnnee: string;
    theme: string;
  } {
    return {
      libelleAnnee: String(source['libelleAnnee'] ?? '').trim(),
      theme: String(source['theme'] ?? '').trim(),
    };
  }

  private extraireStatut(err: any): number {
    const texte = typeof err === 'string' ? err : String(err?.message ?? '');
    return typeof err === 'object' && err?.status !== undefined
      ? Number(err.status)
      : Number(/:\s*(\d{3})\b/.exec(texte)?.[1] ?? NaN);
  }

  private afficherErreurTemporaire(
    msg: string,
    dureeMs = 4000,
    niveau: 'aucun' | 'avertissement' | 'critique' = 'avertissement',
  ) {
    if (this.timerErreur) {
      clearTimeout(this.timerErreur);
    }
    this.erreurFormulaire.set(msg);
    this.niveauErreur.set(msg ? niveau : 'aucun');
    if (msg) {
      this.timerErreur = setTimeout(() => {
        this.erreurFormulaire.set('');
        this.niveauErreur.set('aucun');
      }, dureeMs);
    }
  }

  private notifierErreur(err: any, defaut: string, titre: string, enregistrement = false) {
    const statut = this.extraireStatut(err);
    const estErreur500 = !Number.isNaN(statut) && statut >= 500;
    const niveau: 'avertissement' | 'critique' = estErreur500 ? 'critique' : 'avertissement';
    const msg = this.messageErreur(err, defaut, enregistrement);

    this.afficherErreurTemporaire(msg, 6000, niveau);

    if (estErreur500) {
      this.toast.error(msg, titre, { toastClass: 'ngx-toastr erreur-500' });
    } else {
      this.toast.warning(msg, titre, { toastClass: 'ngx-toastr erreur-autre' });
    }
  }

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
    const statut = this.extraireStatut(err);

    if (statut === 0) return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
    if (statut === 401 || statut === 403)
      return 'Session expirée ou accès refusé. Reconnectez-vous.';
    if (statut >= 500) return 'Erreur du serveur. Réessayez dans un instant.';

    if (enregistrement && statut === 409) return 'Cette valeur existe déjà.';
    if (enregistrement && statut === 400) {
      return (
        err?.error?.message ??
        "Le serveur a refusé ces données. Vérifiez les champs saisis ou qu'elles n'existent pas déjà."
      );
    }

    return err?.error?.message ?? err?.error?.error ?? defaut;
  }

  options(source: string) {
    return this.donnees()[source] ?? [];
  }

  libelleOption(source: string, opt: Ligne): string {
    if (source === 'processus') {
      const code = opt['code'] != null ? String(opt['code']).trim() : '';
      const lib = String(opt['libelle'] ?? opt['libelleCourt'] ?? opt['libelleLongProcessus'] ?? '').trim();
      if (code && lib) return `${code} - ${lib}`;
      return code || lib || '-';
    }
    if (source === 'famille') {
      return this.formaterLibelleFamille(opt);
    }
    return this.libelle(source, opt['id']);
  }

  libelle(source: string, id: any) {
    const l = this.options(source).find((x) => x['id'] == id);
    if (!l) return '-';
    if (source === 'processus') {
      const code = l['code'] != null ? String(l['code']).trim() : '';
      const lib = String(l['libelle'] ?? l['libelleCourt'] ?? l['libelleLongProcessus'] ?? '').trim();
      if (code && lib) return `${code} - ${lib}`;
      return code || lib || '-';
    }
    if (source === 'famille') {
      return this.formaterLibelleFamille(l);
    }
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
      champ.cle.toLowerCase().includes('libelle') || champ.cle === 'nom',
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

  surSaisieChiffres(cle: string, maxChiffres: number | undefined, event: Event) {
    const input = event.target as HTMLInputElement;
    let propre = input.value.replace(/\D+/g, '');
    if (maxChiffres && propre.length > maxChiffres) {
      propre = propre.slice(0, maxChiffres);
    }
    if (input.value !== propre) {
      input.value = propre;
    }
    this.form.get(cle)?.setValue(propre, { emitEvent: true });
  }

  ouvrir(ligne?: Ligne) {
    if (this.actifId() === 'type' && this.options('categorie').length === 0) {
      this.charger('categorie');
    }
    if (this.actifId() === 'sousfamille' && this.options('famille').length === 0) {
      this.charger('famille');
    }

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
      if (c.maxChiffres) {
        validateurs.push(Validators.minLength(c.maxChiffres), Validators.maxLength(c.maxChiffres));
      }

      controles[c.cle] = [valeurInitiale, validateurs];
    }

    this.form = this.fb.group(controles);
    this.editId.set(ligne ? Number(ligne['id']) : null);

    this.synchroniserChampsConditionnels(this.form.get('idFamille')?.value);

    this.form.get('idFamille')?.valueChanges.subscribe((val) => {
      this.synchroniserChampsConditionnels(val);
    });

    this.afficherErreurTemporaire('');
    this.form.valueChanges.subscribe(() => this.afficherErreurTemporaire(''));

    this.confirmationOuverte.set(false);
    this.modalOuvert.set(true);
    this.modal().nativeElement.showModal();
  }

  fermer() {
    if (this.timerErreur) {
      clearTimeout(this.timerErreur);
    }
    this.modal().nativeElement.close();
    this.modalOuvert.set(false);
    this.confirmationOuverte.set(false);
    this.erreurFormulaire.set('');
    this.niveauErreur.set('aucun');
    this.typeSousFamilleSelectionne.set('');
    this.editId.set(null);
  }

  clicFond(_e: MouseEvent) {
    // La modale reste ouverte en cas de clic à l'extérieur
  }

  clicFondConfirmation(_e: MouseEvent) {
    // La modale de confirmation reste ouverte en cas de clic à l'extérieur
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
        this.afficherErreurTemporaire(`${champ.label} : Entrez seulement des chiffres.`);
        return false;
      }

      if (champ.maxChiffres && valeur && valeur.length !== champ.maxChiffres) {
        this.afficherErreurTemporaire(`Entrez une année de ${champ.maxChiffres} chiffres.`);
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
        this.afficherErreurTemporaire("Cette année d'exercice existe déjà.");
      } else {
        this.afficherErreurTemporaire(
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
      if (!this.champVisible(champ)) {
        delete valeurs[champ.cle];
        continue;
      }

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

    const editId = this.editId();
    const a = this.api[id];

    if (a) {
      const payloadBase = id === 'annee' ? this.formaterPayloadAnnee(valeurs) : valeurs;
      let payload: Record<string, any> = payloadBase;

      if (id === 'type') {
        payload = {
          categorieId: Number(valeurs['categorieId']),
          codeTypeMission: String(valeurs['codeTypeMission'] ?? '').trim(),
        };
      } else if (id === 'categorie') {
        payload = {
          nom: String(valeurs['nom'] ?? '').trim(),
          type: String(valeurs['type'] ?? '').trim(),
        };
      } else if (id === 'processus') {
        payload = {
          code: String(valeurs['code'] ?? '').trim(),
          libelle: String(valeurs['libelle'] ?? '').trim(),
          libelleCourt: String(valeurs['libelleCourt'] ?? '').trim(),
          libelleLongProcessus: String(valeurs['libelleLongProcessus'] ?? '').trim(),
          posteId: Number(valeurs['posteId']),
          typeProcessusId: Number(valeurs['typeProcessusId']),
        };
      } else if (id === 'sousfamille') {
        const estRisque = this.typeSousFamilleSelectionne() === 'RISQUE';
        payload = {
          codeSousFamille: String(valeurs['codeSousFamille'] ?? '').trim(),
          libelleSousFamille: String(valeurs['libelleSousFamille'] ?? '').trim(),
        };
        if (!estRisque) {
          if (valeurs['idFamille'] !== '' && valeurs['idFamille'] != null) {
            payload['idFamille'] = Number(valeurs['idFamille']);
          }
          if (String(valeurs['processusId'] ?? '').trim() !== '') {
            payload['processusId'] = String(valeurs['processusId'] ?? '').trim();
          }
        }
      }

      const requete = editId !== null ? a.update(editId, payload) : a.create(payload);

      requete.subscribe({
        next: () => {
          this.charger(id);
          this.fermer();
          this.toast.success(editId !== null ? 'Modifié avec succès' : 'Ajouté avec succès', titre);
        },
        error: (err: any) => {
          console.error(`Erreur enregistrement ${id}`, err, err?.error);
          this.notifierErreur(err, "L'enregistrement a échoué", titre, true);
        },
      });
    }
  }

  definirEnCours(ligneId: number) {
    this.fixerAnneeEnCours(ligneId);
    this.toast.success('Année en cours définie', this.actif().label);
  }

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
      this.actif().champs.find((c) => c.cle.toLowerCase().includes('libelle') || c.cle === 'nom') ??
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

  clicFondSuppression(_e: MouseEvent) {
    // La modale de suppression reste ouverte en cas de clic à l'extérieur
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
          this.notifierErreur(err, 'La suppression a échoué', titre);
        },
      });
    }
  }

  ouvrirClotureTout() {
    if (this.actifId() !== 'annee') return;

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

  clicFondCloture(_e: MouseEvent) {
    // La modale de clôture reste ouverte en cas de clic à l'extérieur
  }

  confirmerClotureTout() {
    if (this.enClotureTout() || this.actifId() !== 'annee') return;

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

        const payload = this.formaterPayloadAnnee(ligne);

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
            this.notifierErreur(err, 'La clôture a échoué', titre);
          },
        });
      }
    } else {
      this.enClotureTout.set(false);
      this.toast.success('Clôture effectuée', titre);
    }
  }
}
