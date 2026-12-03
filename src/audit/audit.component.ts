import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Observable } from 'rxjs';
import { ApiService } from '../app/back-end/httpRequetteServices/api.service (1)';

export interface AuditLogView {
  id: number;
  entite: string;
  entiteId: number;
  action: string;
  auteur: string;
  dateAction: string;
  ancienneValeur: string;
  nouvelleValeur: string;
}

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './audit.component.html',
  styleUrl: './audit.component.css',
})
export class AuditComponent implements OnInit {
  private readonly apiService = inject(ApiService);

  audits = signal<AuditLogView[]>([]);
  loading = signal<boolean>(false);
  errorMsg = signal<string | null>(null);

  totalCréations = computed(
    () => this.audits().filter((a) => a.action?.toUpperCase().includes('CREAT')).length,
  );

  totalModifications = computed(
    () =>
      this.audits().filter(
        (a) =>
          a.action?.toUpperCase().includes('MODIF') || a.action?.toUpperCase().includes('UPDAT'),
      ).length,
  );

  ngOnInit(): void {
    this.chargerAudits();
  }

  chargerAudits(): void {
    this.loading.set(true);
    this.errorMsg.set(null);

    (this.apiService._get('api/audit') as Observable<AuditLogView[]>).subscribe({
      next: (data) => {
        this.audits.set(data ?? []);
        this.loading.set(false);
      },
      error: (err: any) => {
        const message =
          err?.error?.message || err?.message || 'Erreur lors du chargement de l’audit';
        this.errorMsg.set(message);
        this.loading.set(false);
      },
    });
  }
}
