import { Component, inject, signal, computed, OnDestroy } from '@angular/core';
import { IncidentService, Incident } from '../../services/incident.service';
import { AuthService } from '../../services/auth.service';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

declare const L: any;

@Component({
  selector: 'app-officer-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe, FormsModule],
  templateUrl: './officer-dashboard.component.html',
  styleUrl: './officer-dashboard.component.css',
})
export class OfficerDashboardComponent implements OnDestroy {
  authService = inject(AuthService);
  private incidentService = inject(IncidentService);

  selectedIncident = signal<Incident | null>(null);
  selectedFilter = signal<'All' | 'Pending' | 'In Progress' | 'Resolved'>('All');

  newStatus: 'Pending' | 'In Progress' | 'Resolved' = 'Pending';
  actionNote = '';

  private officerMap: any;
  private officerMarker: any;

  statusFilters = [
    { label: 'ทั้งหมด', value: 'All' },
    { label: 'รอรับเรื่อง ⏳', value: 'Pending' },
    { label: 'กำลังช่วย ⚡', value: 'In Progress' },
    { label: 'เสร็จสิ้น ✓', value: 'Resolved' },
  ] as const;

  quickNotes = [
    { icon: '🏃', text: 'เจ้าหน้าที่กู้ชีพกำลังเร่งเดินทางไปยังจุดเกิดเหตุ' },
    { icon: '🏥', text: 'ทำการปฐมพยาบาลและทำแผลเบื้องต้น ณ จุดเกิดเหตุเรียบร้อยแล้ว' },
    { icon: '🚑', text: 'นำส่งตัวผู้ได้รับบาดเจ็บไปยังศูนย์แพทย์มหาวิทยาลัย/โรงพยาบาลแล้ว' },
    { icon: '🚨', text: 'เข้าควบคุมสถานการณ์/พื้นที่ และประสานงานดับเพลิงเรียบร้อยแล้ว' },
    { icon: '🛡️', text: 'ระงับเหตุทะเลาะวิวาทและแยกตัวผู้ก่อเหตุเรียบร้อยแล้ว' },
    { icon: '📦', text: 'เจ้าหน้าที่เข้าตรวจสอบพื้นที่และเคลียร์สถานที่เรียบร้อยแล้ว' },
    { icon: '✓', text: 'ความช่วยเหลือเสร็จสิ้น ปิดเคสและอนุมัติให้จบภารกิจช่วยเหลือ' },
  ] as const;

  filteredIncidents = computed(() => {
    const list = this.incidentService.incidents();
    const filter = this.selectedFilter();
    if (filter === 'All') return list;
    return list.filter((i) => i.status === filter);
  });

  countByStatus(status: 'Pending' | 'In Progress' | 'Resolved'): number {
    return this.incidentService.incidents().filter((i) => i.status === status).length;
  }

  ngOnDestroy() {
    if (this.officerMap) {
      this.officerMap.remove();
    }
  }

  selectIncident(incident: Incident) {
    this.selectedIncident.set(incident);
    this.newStatus = incident.status;
    this.actionNote = '';

    // Initialize or update Leaflet map on selection
    setTimeout(() => {
      this.initOfficerMap(incident);

      // Auto scroll to detail panel on tablet & mobile viewports
      if (window.innerWidth <= 992) {
        const panel = document.querySelector('.detail-panel');
        if (panel) {
          panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 50);
  }

  private initOfficerMap(incident: Incident) {
    if (this.officerMap) {
      this.officerMap.remove();
      this.officerMap = null;
      this.officerMarker = null;
    }

    const container = document.getElementById('officer-map');
    if (!container) return;

    try {
      // Parse coordinates (e.g. "13.7563, 100.5018")
      const parts = incident.coordinates.split(',');
      const lat = parseFloat(parts[0].trim());
      const lng = parseFloat(parts[1].trim());

      if (isNaN(lat) || isNaN(lng)) return;

      this.officerMap = L.map('officer-map').setView([lat, lng], 16);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(this.officerMap);

      this.officerMarker = L.marker([lat, lng]).addTo(this.officerMap);
      this.officerMarker.bindPopup(`<b>${incident.id}: ${incident.type}</b><br>${incident.location}`).openPopup();
    } catch (e) {
      console.error('Error rendering officer map:', e);
    }
  }

  selectQuickNote(text: string) {
    this.actionNote = text;
    // Auto-switch status based on keyword logic
    if (text.includes('กำลัง') || text.includes('กู้ชีพกำลัง') || text.includes('นำส่ง') || text.includes('ประสานงาน')) {
      this.newStatus = 'In Progress';
    } else if (text.includes('เรียบร้อยแล้ว') || text.includes('เสร็จสิ้น') || text.includes('ปิดเคส') || text.includes('จบภารกิจ')) {
      this.newStatus = 'Resolved';
    }
  }

  onUpdateStatus(incident: Incident) {
    if (!this.actionNote.trim()) return;
    
    const officerName = this.authService.currentUser()?.name || 'เจ้าหน้าที่';
    
    // Save to service
    this.incidentService.updateIncidentStatus(
      incident.id,
      this.newStatus,
      this.actionNote,
      officerName
    );

    // Refresh selected incident details
    const updatedIncident = this.incidentService.incidents().find((i) => i.id === incident.id);
    if (updatedIncident) {
      this.selectedIncident.set(updatedIncident);
      // Refresh popup note
      if (this.officerMarker) {
        this.officerMarker.setPopupContent(`<b>${updatedIncident.id}: ${updatedIncident.type}</b><br>สถานะ: ${updatedIncident.status === 'Pending' ? 'รอรับเรื่อง' : updatedIncident.status === 'In Progress' ? 'กำลังช่วย' : 'เสร็จสิ้น'}`).openPopup();
      }
    }
    
    this.actionNote = '';
  }
}
