# Database Design — CIS Help ME!

การจัดเก็บข้อมูลโครงสร้างของระบบจำลองฐานข้อมูลผ่าน LocalStorage ของเว็บเบราว์เซอร์ โดยมีตาราง/อินเตอร์เฟสหลัก 3 ส่วน ได้แก่ USER, INCIDENT และ STATUS_LOG

```mermaid
erDiagram
    USER ||--o{ INCIDENT : reports
    INCIDENT ||--|{ STATUS_LOG : has
    USER {
        string id PK
        string email
        string studentId
        string password
        string name
        string phone
        string residence
        string role
    }
    INCIDENT {
        string id PK
        string reporterId FK
        string reporterName
        string reporterPhone
        string type
        string details
        string location
        string coordinates
        string[] imageUrls
        string status
        string createdAt
        string updatedAt
    }
    STATUS_LOG {
        string id PK
        string incidentId FK
        string status
        string note
        string officerName
        string timestamp
    }
```

## Tables

### USER
เก็บข้อมูลโปรไฟล์ผู้ใช้งานและบทบาทสิทธิ์การเข้าถึงระบบ

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | string | PK, unique, not null | ไอดีสุ่ม หรือไอดีเริ่มต้น |
| email | string | unique, not null | อีเมลที่ใช้ลงทะเบียน/ล็อกอิน |
| studentId | string | optional | รหัสนักศึกษาหรือบุคลากร |
| password | string | optional | รหัสผ่าน (ถอดออกในเซสชัน) |
| name | string | not null | ชื่อ-นามสกุลจริง |
| phone | string | not null | เบอร์โทรศัพท์สำหรับติดต่อกลับ |
| residence | string | not null | หอพักหรือหน่วยงานที่สังกัด |
| role | string | not null | สิทธิ์ผู้ใช้: `'reporter' \| 'officer' \| 'admin'` |

### INCIDENT
เก็บข้อมูลเหตุการณ์แจ้งฉุกเฉินและรายละเอียดการนำส่งพิกัดแผนที่จริง

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | string | PK, unique, not null | รหัสเหตุการณ์ (เช่น `INC-1234`) |
| reporterId | string | FK (USER.id) | ไอดีผู้รายงานเหตุ |
| reporterName | string | not null | ชื่อผู้แจ้งเหตุ (คัดลอกจาก USER เพื่อลดการ Join) |
| reporterPhone | string | not null | เบอร์โทรศัพท์ติดต่อกลับของผู้แจ้ง |
| type | string | not null | ประเภทภัย: `'อุบัติเหตุ' \| 'เจ็บป่วย' \| 'เหตุรุนแรง' \| 'ทะเลาะวิวาท' \| 'ไฟไหม้' \| 'อื่น ๆ'` |
| details | string | not null | คำอธิบายรายละเอียดเหตุการณ์ |
| location | string | not null | ข้อความบอกสถานที่/จุดสังเกต (รวมถึงค่าแปลงจากพิกัดแผนที่) |
| coordinates | string | not null | พิกัดจริงละติจูด/ลองจิจูด (เช่น `13.7469, 100.5349`) |
| imageUrls | string[] | optional | รูปถ่ายเหตุการณ์ในรูปแบบ Base64 (สูงสุด 5 รูป) |
| status | string | not null | สถานะความช่วยเหลือ: `'Pending' \| 'In Progress' \| 'Resolved'` |
| createdAt | string | not null | วันที่และเวลาสร้างรายงาน (ISO string) |
| updatedAt | string | not null | วันที่และเวลาอัปเดตสถานะล่าสุด (ISO string) |

### STATUS_LOG
บันทึกประวัติการปรับปรุงสถานะและการดำเนินการแก้ไขเหตุการณ์โดยเจ้าหน้าที่

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | string | PK, unique, not null | ไอดีล็อกประวัติเหตุการณ์ |
| incidentId | string | FK (INCIDENT.id) | รหัสเหตุการณ์อ้างอิง |
| status | string | not null | สถานะที่มีการปรับปรุง: `'Pending' \| 'In Progress' \| 'Resolved'` |
| note | string | not null | ข้อความหรือบันทึกรายละเอียดของเจ้าหน้าที่ (หรือจาก Quick Choices) |
| officerName | string | not null | ชื่อเจ้าหน้าที่ผู้บันทึก หรือระบุเป็นชื่อผู้แจ้งเหตุตอนสร้างแรกเริ่ม |
| timestamp | string | not null | วันเวลาที่บันทึกข้อมูล (ISO string) |
