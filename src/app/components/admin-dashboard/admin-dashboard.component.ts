import { Component, inject, signal, computed } from '@angular/core';
import { IncidentService, Incident } from '../../services/incident.service';
import { AuthService, User } from '../../services/auth.service';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe, FormsModule, NgApexchartsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css',
})
export class AdminDashboardComponent {
  authService = inject(AuthService);
  incidentService = inject(IncidentService);

  activeTab = signal<'users' | 'incidents'>('users');

  countByStatus(status: 'Pending' | 'In Progress' | 'Resolved'): number {
    return this.incidentService.incidents().filter((i) => i.status === status).length;
  }

  // Reactive donut chart configuration
  typeChartOptions = computed(() => {
    const list = this.incidentService.incidents();
    const categories = ['อุบัติเหตุ', 'เจ็บป่วย', 'เหตุรุนแรง', 'ทะเลาะวิวาท', 'ไฟไหม้', 'อื่น ๆ'];
    const counts = categories.map((cat) => list.filter((i) => i.type === cat).length);

    return {
      series: counts,
      chart: {
        type: 'donut' as const,
        height: 320,
        foreColor: '#94a3b8',
        background: 'transparent'
      },
      labels: categories,
      colors: ['#3b82f6', '#ec4899', '#f43f5e', '#f59e0b', '#ef4444', '#64748b'],
      legend: {
        position: 'bottom' as const,
        labels: { colors: '#94a3b8' }
      },
      dataLabels: {
        enabled: true,
        formatter: function(val: number) {
          return val.toFixed(0) + '%';
        }
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              height: 280
            },
            legend: {
              position: 'bottom' as const
            }
          }
        }
      ]
    };
  });

  // Reactive column chart configuration
  statusChartOptions = computed(() => {
    const list = this.incidentService.incidents();
    const statuses = ['Pending', 'In Progress', 'Resolved'];
    const counts = statuses.map((s) => list.filter((i) => i.status === s).length);

    return {
      series: [
        {
          name: 'จำนวนเหตุการณ์',
          data: counts
        }
      ],
      chart: {
        type: 'bar' as const,
        height: 320,
        foreColor: '#94a3b8',
        background: 'transparent',
        toolbar: { show: false }
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: '50%',
          borderRadius: 6
        }
      },
      xaxis: {
        categories: ['รอรับเรื่อง ⏳', 'กำลังช่วยเหลือ ⚡', 'เสร็จสิ้นภารกิจ ✓'],
        labels: {
          style: { colors: '#94a3b8' }
        }
      },
      colors: ['#f59e0b', '#3b82f6', '#10b981'],
      dataLabels: {
        enabled: true,
        formatter: function(val: number) {
          return val.toString();
        },
        style: {
          colors: ['#fff']
        }
      }
    };
  });

  onRoleChange(userId: string, newRole: 'reporter' | 'officer' | 'admin') {
    this.authService.updateUserRole(userId, newRole);
  }

  onDeleteIncident(incidentId: string) {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบประวัติแจ้งเหตุฉุกเฉินนี้อย่างถาวร?')) {
      this.incidentService.deleteIncident(incidentId);
    }
  }

  onDeleteUser(userId: string) {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบชื่อผู้ใช้งานนี้อย่างถาวร?')) {
      const success = this.authService.deleteUser(userId);
      if (!success) {
        alert('ไม่สามารถลบบัญชีแอดมินหลักหรือบัญชีที่กำลังใช้งานอยู่ได้');
      }
    }
  }
}
