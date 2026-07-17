# เอกสารการออกแบบระบบ CIS Help ME! (System Design Document)

เอกสารนี้ระบุรายละเอียดการวิเคราะห์และออกแบบระบบแจ้งเหตุฉุกเฉินและช่วยเหลือภายในมหาวิทยาลัย (CIS Help ME!) ตามข้อกำหนดใน [test.md](file:///D:/Learning/test_practice/test2/test.md)

---

## 1. Use Case Diagram (3 บทบาทหลัก)

ระบบได้รับการวิเคราะห์และออกแบบโดยแบ่งบทบาทผู้ใช้งานออกเป็น 3 บทบาทหลักดังนี้:
1. **ผู้แจ้งเหตุ (Reporter - นักศึกษา / บุคลากร)**: ทำการสมัครสมาชิก เข้าสู่ระบบ รายงานเหตุฉุกเฉินใหม่ (ระบุประเภท รายละเอียด จุดสังเกต พิกัด GPS แนบรูป) และติดตามสถานะประวัติการแจ้งเหตุของตนเอง
2. **เจ้าหน้าที่ (Officer - ผู้เผชิญเหตุ / กู้ชีพ)**: เข้าสู่ระบบเพื่อตรวจสอบเหตุฉุกเฉินที่เกิดขึ้นทั้งหมด รับเรื่องดำเนินการ ช่วยเหลือ และอัปเดตบันทึกการทำงาน/สถานะช่วยเหลือ (รอรับเรื่อง -> กำลังดำเนินการ -> เสร็จสิ้น)
3. **ผู้ดูแลระบบ (Administrator - ผู้ควบคุมระบบ)**: จัดการสิทธิ์การเข้าใช้งานของบัญชีผู้ใช้ในระบบ ดูวิเคราะห์สถิติจำนวนเหตุการณ์ และลบรายการบันทึกที่ไม่ถูกต้องหรือการแจ้งเท็จ

### แผนภาพ Use Case Diagram (Mermaid)

```mermaid
left-to-right direction
actor "ผู้แจ้งเหตุ (นักศึกษา/บุคลากร)" as Reporter
actor "เจ้าหน้าที่ (Officer)" as Officer
actor "ผู้ดูแลระบบ (Admin)" as Admin

rectangle "ระบบ CIS Help ME!" {
  usecase "สมัครสมาชิกและเข้าสู่ระบบ" as UC_Auth
  usecase "แจ้งเหตุฉุกเฉินใหม่" as UC_Report
  usecase "ติดตามสถานะเหตุการณ์ของตนเอง" as UC_TrackOwn
  usecase "ดูรายการแจ้งเหตุทั้งหมด" as UC_ViewAll
  usecase "ปรับปรุงสถานะเหตุการณ์" as UC_UpdateStatus
  usecase "บันทึกการดำเนินการช่วยเหลือ" as UC_RecordNotes
  usecase "จัดการข้อมูลและสิทธิ์ผู้ใช้งาน" as UC_ManageUsers
  usecase "ดูรายงานวิเคราะห์และสถิติการแจ้งเหตุ" as UC_ViewStats
}

Reporter --> UC_Auth
Reporter --> UC_Report
Reporter --> UC_TrackOwn

Officer --> UC_Auth
Officer --> UC_ViewAll
Officer --> UC_UpdateStatus
Officer --> UC_RecordNotes
Officer --> UC_ViewStats

Admin --> UC_Auth
Admin --> UC_ManageUsers
Admin --> UC_ViewAll
Admin --> UC_ViewStats
```

---

## 2. ER Diagram (Entity-Relationship Diagram)

ฐานข้อมูลของระบบถูกออกแบบเพื่อให้สอดคล้องกับฟังก์ชันความต้องการ โดยมีโครงสร้างตารางหลักดังนี้:
1. **USER (ผู้ใช้งาน)**: จัดเก็บข้อมูลบัญชีผู้ใช้ (นักศึกษา, เจ้าหน้าที่, แอดมิน)
2. **INCIDENT (เหตุฉุกเฉิน)**: จัดเก็บรายละเอียดการแจ้งเหตุฉุกเฉินแต่ละรายการ
3. **INCIDENT_STATUS_LOG (ประวัติสถานะ)**: บันทึกการอัปเดตสถานะและคำอธิบายโดยเจ้าหน้าที่ในแต่ละช่วงเวลา (1 เหตุการณ์สามารถมีบันทึกประวัติการดำเนินการได้หลายรายการ)

### แผนภาพ ER Diagram (Mermaid)

```mermaid
erDiagram
    USER {
        string id PK "รหัสผู้ใช้ (สุ่ม/อัตโนมัติ)"
        string email "อีเมลที่ใช้สมัคร"
        string password "รหัสผ่านเข้ารหัส"
        string name "ชื่อ-นามสกุลจริง"
        string phone "เบอร์โทรศัพท์ติดต่อด่วน"
        string studentId "รหัสนักศึกษา/บุคลากร (เฉพาะผู้แจ้งเหตุ)"
        string residence "หอพัก/ตึกสังกัดที่พำนัก"
        string role "ระดับผู้ใช้: reporter | officer | admin"
    }

    INCIDENT {
        string id PK "รหัสการแจ้งเหตุ (เช่น INC-1234)"
        string reporterId FK "เชื่อมโยงกับ USER(id)"
        string type "ประเภทเหตุ: อุบัติเหตุ | เจ็บป่วย | เหตุรุนแรง | ทะเลาะวิวาท | ไฟไหม้ | อื่น ๆ"
        string details "รายละเอียดเหตุการณ์โดยย่อ"
        string location "จุดสังเกต/อาคารเกิดเหตุ"
        string coordinates "พิกัดละติจูด, ลองจิจูด"
        string imageUrl "ภาพถ่ายที่แนบมา (Base64)"
        string status "สถานะ: Pending | In Progress | Resolved"
        timestamp createdAt "เวลาที่สร้างเหตุการณ์"
        timestamp updatedAt "เวลาที่มีการอัปเดตล่าสุด"
    }

    INCIDENT_STATUS_LOG {
        string id PK "รหัสประวัติบันทึก"
        string incidentId FK "เชื่อมโยงกับ INCIDENT(id)"
        string officerName "ชื่อเจ้าหน้าที่ผู้ดำเนินการบันทึก"
        string status "สถานะขณะอัปเดต"
        string note "บันทึกสรุปการช่วยเหลือ"
        timestamp timestamp "วันเวลาที่ดำเนินการบันทึก"
    }

    USER ||--o{ INCIDENT : "แจ้งเหตุ"
    INCIDENT ||--o{ INCIDENT_STATUS_LOG : "มีไทม์ไลน์บันทึก"
```

---

## 3. ความสัมพันธ์ทางข้อมูล (Data Relationship)
* **USER & INCIDENT (1:N)**: ผู้ใช้งาน 1 คน (Reporter) สามารถแจ้งเหตุฉุกเฉินได้หลายครั้งในระบบ แต่การแจ้งเหตุ 1 ครั้งจะผูกพันกับผู้แจ้งคนเดียวเสมอ
* **INCIDENT & INCIDENT_STATUS_LOG (1:N)**: เหตุฉุกเฉิน 1 เหตุการณ์ จะมีบันทึกประวัติความช่วยเหลือได้หลายขั้นตอนตั้งแต่เริ่มรับเรื่อง จนถึงเสร็จสิ้นภารกิจ เพื่อความโปร่งใสและตรวจสอบไทม์ไลน์ได้
