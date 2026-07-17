# Use Case Diagram — CIS Help ME!

แผนภาพแสดงสิทธิ์การเข้าถึงและการใช้งานฟังก์ชันต่าง ๆ ภายในระบบ CIS Help ME! โดยจำแนกตามบทบาทผู้ใช้งาน (Actors) ทั้ง 3 กลุ่ม

```mermaid
flowchart LR
    %% Actors Definition
    subgraph Actors [ผู้ใช้งานระบบ]
        Reporter["👤 ผู้แจ้งเหตุ\n(นักศึกษา / บุคลากร)"]
        Officer["🚒 เจ้าหน้าที่กู้ชีพ-กู้ภัย"]
        Admin["⚙️ ผู้ดูแลระบบ (Admin)"]
    end

    %% Use Cases Definition
    subgraph Common [ฟังก์ชันทั่วไป]
        UC_Auth("([เข้าสู่ระบบ / ออกจากระบบ])")
        UC_Reg("([ลงทะเบียนสมัครสมาชิกใหม่])")
    end

    subgraph ReporterUC [ส่วนผู้แจ้งเหตุ]
        UC_Report("([ส่งรายงานแจ้งเหตุฉุกเฉินใหม่])")
        UC_GPS("([ปักหมุดพิกัดแผนที่จริง & Geolocation])")
        UC_Photo("([แนบรูปถ่ายสถานที่เกิดเหตุ])")
        UC_Timeline("([ติดตามไทม์ไลน์สถานะการช่วยเหลือ])")
        UC_MapRep("([ดูแผนที่ปักหมุดพิกัดคดีของตนเอง])")
    end

    subgraph OfficerUC [ส่วนเจ้าหน้าที่กู้ภัย]
        UC_List("([ดูรายการรายงานแจ้งเหตุทั้งหมด])")
        UC_Nav("([ดูแผนที่ปักหมุดนำทางช่วยเหลือ])")
        UC_QuickNote("([บันทึกประวัติการปฎิบัติการ\nด้วยข้อความด่วน Quick Choice])")
        UC_Status("([อัปเดตสถานะการช่วยเหลือ])")
    end

    subgraph AdminUC [ส่วนผู้ดูแลระบบ]
        UC_Charts("([ดูชาร์ตวิเคราะห์สถิติสรุปเหตุฉุกเฉิน])")
        UC_Roles("([จัดการปรับเปลี่ยนสิทธิ์ผู้ใช้งาน])")
        UC_Delete("([ลบข้อมูลรายงานแจ้งเหตุฉุกเฉิน])")
        UC_DeleteUser("([ลบข้อมูลบัญชีผู้ใช้งานในระบบ])")
    end

    %% Actor Connections to Use Cases
    Reporter --> UC_Auth
    Reporter --> UC_Reg
    Reporter --> UC_Report
    Reporter --> UC_Timeline
    
    %% Relations inside reporter actions
    UC_Report -.->|includes| UC_GPS
    UC_Report -.->|optional| UC_Photo
    UC_Timeline -.->|includes| UC_MapRep

    Officer --> UC_Auth
    Officer --> UC_List
    Officer --> UC_Nav
    Officer --> UC_Status
    
    %% Relations inside officer actions
    UC_Status -.->|includes| UC_QuickNote

    Admin --> UC_Auth
    Admin --> UC_Charts
    Admin --> UC_Roles
    Admin --> UC_Delete
    Admin --> UC_DeleteUser
    
    %% Styling
    classDef actorStyle fill:#1e293b,stroke:#475569,stroke-width:2px,color:#fff,font-weight:bold;
    classDef commonStyle fill:#312e81,stroke:#4f46e5,stroke-width:2px,color:#fff;
    classDef repStyle fill:#064e3b,stroke:#059669,stroke-width:2px,color:#fff;
    classDef offStyle fill:#7c2d12,stroke:#ea580c,stroke-width:2px,color:#fff;
    classDef admStyle fill:#581c87,stroke:#9333ea,stroke-width:2px,color:#fff;

    class Reporter,Officer,Admin actorStyle;
    class UC_Auth,UC_Reg commonStyle;
    class UC_Report,UC_GPS,UC_Photo,UC_Timeline,UC_MapRep repStyle;
    class UC_List,UC_Nav,UC_QuickNote,UC_Status offStyle;
    class UC_Charts,UC_Roles,UC_Delete,UC_DeleteUser admStyle;
```
