# Sequence Diagram — Officer Updates Incident Status

แผนภาพลำดับการทำงานแสดงการปฎิสัมพันธ์เมื่อเจ้าหน้าที่เลือกอัปเดตสถานะของเหตุฉุกเฉินโดยใช้ตัวเลือกข้อความด่วน (Quick Choice)

```mermaid
sequenceDiagram
    actor Officer as เจ้าหน้าที่เวรภัย
    participant View as OfficerDashboard (UI)
    participant AuthService as AuthService (Session)
    participant Service as IncidentService (State)
    participant DB as LocalStorage (DB)

    Officer->>View: คลิกเลือกเหตุฉุกเฉินในรายการ
    View->>View: โหลดพิกัดเปิดแผนที่ Leaflet และปักหมุด
    Officer->>View: คลิกเลือกข้อความด่วน (Quick Choice chip)
    View->>View: เติมข้อความใน Textarea และสลับสถานะอัตโนมัติ (เช่น In Progress)
    Officer->>View: คลิกปุ่ม "บันทึกข้อความอัปเดต"
    
    View->>AuthService: currentUser()
    AuthService-->>View: ดึงชื่อเจ้าหน้าที่ (เช่น "เจ้าหน้าที่ สมชาย")
    
    View->>Service: updateIncidentStatus(id, newStatus, note, officerName)
    
    Service->>Service: สร้างบันทึก StatusLog ใหม่ และอัปเดต Incident ล่าสุด
    Service->>DB: บันทึกข้อมูล JSON (setItem)
    DB-->>Service: สำเร็จ
    
    Service->>Service: อัปเดตสัญญาณ reactive (incidentsSignal)
    Service-->>View: แจ้งการเปลี่ยนสถานะของสัญญาณ (Signal update)
    
    View->>View: คำนวณเหตุการณ์ตามตัวกรองใหม่ (computed)
    View-->>Officer: รีเรนเดอร์หน้าจอ อัปเดตประวัติการดำเนินการ (Logs) ในไทม์ไลน์
```
