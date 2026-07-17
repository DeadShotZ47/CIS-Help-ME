import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FormsModule } from '@angular/forms';
import { NgIf, NgFor } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf, NgFor],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  name = '';
  studentId = '';
  email = '';
  phone = '';
  residence = '';
  password = '';

  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  residenceOptions = [
    'หอพักนักศึกษา อาคาร A',
    'หอพักนักศึกษา อาคาร B',
    'หอพักบุคลากร ตึก C',
    'อาคารเรียนรวม 3 (SC3)',
    'อาคารเรียนรวม 5 (SC5)',
    'คณะวิศวกรรมศาสตร์',
    'คณะวิทยาศาสตร์และเทคโนโลยี',
    'กองกลางมหาวิทยาลัย (ตึกอธิการ)',
    'โรงอาหารกลาง 1',
    'หอประชุมใหญ่',
  ];

  private authService = inject(AuthService);
  private router = inject(Router);

  onSubmit() {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (!this.name || !this.email || !this.phone || !this.residence || !this.password) {
      this.errorMessage.set('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const success = this.authService.register({
      name: this.name,
      studentId: this.studentId,
      email: this.email,
      phone: this.phone,
      residence: this.residence,
      password: this.password,
    });

    if (success) {
      this.successMessage.set('สมัครสมาชิกสำเร็จแล้ว! กำลังนำทางไปหน้าเข้าสู่ระบบ...');
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);
    } else {
      this.errorMessage.set('อีเมลนี้ถูกใช้งานในระบบแล้ว');
    }
  }
}
