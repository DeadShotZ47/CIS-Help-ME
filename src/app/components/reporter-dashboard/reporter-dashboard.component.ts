import { Component, inject, signal, computed, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IncidentService, Incident } from '../../services/incident.service';
import { AuthService } from '../../services/auth.service';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';

declare const L: any;

@Component({
  selector: 'app-reporter-dashboard',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor, NgClass, DatePipe],
  templateUrl: './reporter-dashboard.component.html',
  styleUrl: './reporter-dashboard.component.css',
})
export class ReporterDashboardComponent implements OnDestroy {
  authService = inject(AuthService);
  private incidentService = inject(IncidentService);

  selectedIncident = signal<Incident | null>(null);

  private reporterMap: any;
  private reporterMarker: any;

  myIncidents = computed(() => {
    const user = this.authService.currentUser();
    if (!user) return [];
    return this.incidentService.incidents().filter((i) => i.reporterId === user.id);
  });

  getStatCount(status: 'Pending' | 'In Progress' | 'Resolved'): number {
    return this.myIncidents().filter((i) => i.status === status).length;
  }

  ngOnDestroy() {
    if (this.reporterMap) {
      this.reporterMap.remove();
    }
  }

  selectIncident(incident: Incident) {
    this.selectedIncident.set(incident);

    // Load Leaflet map on modal open
    setTimeout(() => {
      this.initReporterMap(incident);
    }, 50);
  }

  closeModal() {
    this.selectedIncident.set(null);
    if (this.reporterMap) {
      this.reporterMap.remove();
      this.reporterMap = null;
      this.reporterMarker = null;
    }
  }

  private initReporterMap(incident: Incident) {
    if (this.reporterMap) {
      this.reporterMap.remove();
      this.reporterMap = null;
      this.reporterMarker = null;
    }

    const container = document.getElementById('reporter-map');
    if (!container) return;

    try {
      const parts = incident.coordinates.split(',');
      const lat = parseFloat(parts[0].trim());
      const lng = parseFloat(parts[1].trim());

      if (isNaN(lat) || isNaN(lng)) return;

      this.reporterMap = L.map('reporter-map').setView([lat, lng], 16);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(this.reporterMap);

      this.reporterMarker = L.marker([lat, lng]).addTo(this.reporterMap);
      this.reporterMarker.bindPopup(`<b>${incident.type}</b><br>${incident.location}`).openPopup();
    } catch (e) {
      console.error('Error rendering reporter incident map:', e);
    }
  }
}
