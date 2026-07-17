import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IncidentService, Incident } from '../../services/incident.service';
import { AuthService } from '../../services/auth.service';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';

@Component({
  selector: 'app-reporter-dashboard',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor, NgClass, DatePipe],
  templateUrl: './reporter-dashboard.component.html',
  styleUrl: './reporter-dashboard.component.css',
})
export class ReporterDashboardComponent {
  authService = inject(AuthService);
  private incidentService = inject(IncidentService);

  selectedIncident = signal<Incident | null>(null);

  myIncidents = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return [];
    return this.incidentService.incidents().filter((i) => i.reporterId === user.id);
  });

  getStatCount(status: 'Pending' | 'In Progress' | 'Resolved'): number {
    return this.myIncidents().filter((i) => i.status === status).length;
  }

  selectIncident(incident: Incident) {
    this.selectedIncident.set(incident);
  }

  closeModal() {
    this.selectedIncident.set(null);
  }
}
