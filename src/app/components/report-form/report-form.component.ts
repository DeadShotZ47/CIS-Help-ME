import { Component, inject, signal, AfterViewInit, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IncidentService } from '../../services/incident.service';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { NgIf, NgFor } from '@angular/common';

declare const L: any;

@Component({
  selector: 'app-report-form',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf, NgFor],
  templateUrl: './report-form.component.html',
  styleUrl: './report-form.component.css',
})
export class ReportFormComponent implements AfterViewInit, OnDestroy {
  selectedType: 'อุบัติเหตุ' | 'เจ็บป่วย' | 'เหตุรุนแรง' | 'ทะเลาะวิวาท' | 'ไฟไหม้' | 'อื่น ๆ' = 'อุบัติเหตุ';
  details = '';
  location = '';
  coordinates = '';
  imagePreviews: string[] = [];
  errorMessage = signal<string | null>(null);
  isDetectingLocation = signal<boolean>(false);

  private map: any;
  private marker: any;

  incidentTypes = [
    { value: 'อุบัติเหตุ', emoji: '🚗' },
    { value: 'เจ็บป่วย', emoji: '🤢' },
    { value: 'เหตุรุนแรง', emoji: '⚔️' },
    { value: 'ทะเลาะวิวาท', emoji: '😡' },
    { value: 'ไฟไหม้', emoji: '🔥' },
    { value: 'อื่น ๆ', emoji: '❓' },
  ] as const;

  private incidentService = inject(IncidentService);
  private authService = inject(AuthService);
  private router = inject(Router);

  ngAfterViewInit() {
    this.initMap();
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap() {
    const defaultLat = 13.7469;
    const defaultLng = 100.5349;

    this.map = L.map('map-container').setView([defaultLat, defaultLng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);

    this.marker = L.marker([defaultLat, defaultLng], {
      draggable: true,
    }).addTo(this.map);

    this.coordinates = `${defaultLat.toFixed(6)}, ${defaultLng.toFixed(6)}`;

    this.map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      this.updateMarker(lat, lng);
    });

    this.marker.on('dragend', () => {
      const position = this.marker.getLatLng();
      this.updateMarker(position.lat, position.lng);
    });

    this.detectCurrentLocation();
  }

  detectCurrentLocation() {
    if (!navigator.geolocation) {
      console.warn('Geolocation is not supported by this browser.');
      return;
    }

    this.isDetectingLocation.set(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        this.map.setView([lat, lng], 17);
        this.updateMarker(lat, lng);
        this.isDetectingLocation.set(false);
      },
      (error) => {
        console.warn('Geolocation error:', error);
        this.isDetectingLocation.set(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 0,
      }
    );
  }

  private updateMarker(lat: number, lng: number) {
    this.coordinates = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    if (this.marker) {
      this.marker.setLatLng([lat, lng]);
    }

    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=th`,
      {
        headers: {
          'User-Agent': 'CISHelpMeApp',
        },
      }
    )
      .then((res) => res.json())
      .then((data) => {
        if (data && data.display_name) {
          const addr = data.address;
          const road = addr.road || addr.pedestrian || addr.suburb || '';
          const neighborhood = addr.neighbourhood || addr.quarter || '';
          const city = addr.city || addr.town || addr.district || '';
          
          let cleanAddress = '';
          if (road) cleanAddress += road;
          if (neighborhood) cleanAddress += (cleanAddress ? ', ' : '') + neighborhood;
          if (city) cleanAddress += (cleanAddress ? ', ' : '') + city;

          this.location = cleanAddress || data.display_name;
        }
      })
      .catch((err) => {
        console.error('Error reverse geocoding:', err);
      });
  }

  onFileChange(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      const files = Array.from(target.files);
      const limit = 5;
      
      // Limit to 5 images to prevent local storage overflow
      const remainingSlots = limit - this.imagePreviews.length;
      if (remainingSlots <= 0) {
        this.errorMessage.set('สามารถอัปโหลดรูปภาพได้สูงสุด 5 ภาพเท่านั้น');
        return;
      }

      const filesToRead = files.slice(0, remainingSlots);

      filesToRead.forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          this.imagePreviews.push(reader.result as string);
        };
        reader.readAsDataURL(file);
      });
    }
  }

  removeImage(index: number) {
    this.imagePreviews.splice(index, 1);
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
    this.errorMessage.set(null);
  }

  onSubmit() {
    this.errorMessage.set(null);

    if (!this.details || !this.location) {
      this.errorMessage.set('กรุณากรอกรายละเอียดและระบุสถานที่เกิดเหตุ');
      return;
    }

    const currentUser = this.authService.currentUser();
    if (!currentUser) {
      this.errorMessage.set('กรุณาเข้าสู่ระบบก่อนดำเนินการ');
      return;
    }

    this.incidentService.addIncident({
      reporterId: currentUser.id,
      reporterName: currentUser.name,
      reporterPhone: currentUser.phone,
      type: this.selectedType,
      details: this.details,
      location: this.location,
      coordinates: this.coordinates || '13.7469, 100.5349 (พิกัดเริ่มต้น)',
      imageUrls: this.imagePreviews,
    });

    this.router.navigate(['/reporter']);
  }
}
