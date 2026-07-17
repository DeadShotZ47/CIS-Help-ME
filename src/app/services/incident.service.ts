import { Injectable, signal, computed } from '@angular/core';

export interface StatusLog {
  id: string;
  incidentId: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
  note: string;
  officerName: string;
  timestamp: string;
}

export interface Incident {
  id: string;
  reporterId: string;
  reporterName: string;
  reporterPhone: string;
  type: 'อุบัติเหตุ' | 'เจ็บป่วย' | 'เหตุรุนแรง' | 'ทะเลาะวิวาท' | 'ไฟไหม้' | 'อื่น ๆ';
  details: string;
  location: string;
  coordinates: string;
  imageUrls?: string[];
  status: 'Pending' | 'In Progress' | 'Resolved';
  createdAt: string;
  updatedAt: string;
  logs: StatusLog[];
}

@Injectable({
  providedIn: 'root',
})
export class IncidentService {
  private readonly INCIDENTS_KEY = 'cis_help_me_incidents';
  private incidentsSignal = signal<Incident[]>([]);

  readonly incidents = computed(() => this.incidentsSignal());

  constructor() {
    this.loadIncidents();
  }

  private loadIncidents() {
    const saved = localStorage.getItem(this.INCIDENTS_KEY);
    if (saved) {
      const list = JSON.parse(saved);
      const migrated = list.map((incident: any) => {
        // Convert old single imageUrl into imageUrls array for backward compatibility
        if (incident.imageUrl && !incident.imageUrls) {
          const { imageUrl, ...rest } = incident;
          return {
            ...rest,
            imageUrls: [imageUrl]
          };
        }
        return incident;
      });
      this.incidentsSignal.set(migrated);
    } else {
      // Pre-seed some default incidents for rich visualization
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
      const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString();
      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();

      const defaultIncidents: Incident[] = [
        {
          id: 'INC-7819',
          reporterId: '1',
          reporterName: 'นายสมศักดิ์ รักเรียน',
          reporterPhone: '0812345678',
          type: 'อุบัติเหตุ',
          details: 'รถจักรยานยนต์เฉี่ยวชนกันบริเวณหน้าอาคารเรียนรวม 3 มีผู้ได้รับบาดเจ็บเล็กน้อยที่เข่าและศอก',
          location: 'หน้าอาคารเรียนรวม 3 (SC3)',
          coordinates: '13.7563, 100.5018',
          status: 'Resolved',
          createdAt: threeDaysAgo,
          updatedAt: new Date(now.getTime() - 2.8 * 24 * 60 * 60 * 1000).toISOString(),
          logs: [
            {
              id: 'L-1',
              incidentId: 'INC-7819',
              status: 'Pending',
              note: 'แจ้งเหตุฉุกเฉินเข้าระบบ',
              officerName: 'นายสมศักดิ์ รักเรียน (ผู้แจ้ง)',
              timestamp: threeDaysAgo,
            },
            {
              id: 'L-2',
              incidentId: 'INC-7819',
              status: 'In Progress',
              note: 'เจ้าหน้าที่เวรเปลกำลังเดินทางไปพร้อมชุดปฐมพยาบาลเบื้องต้น',
              officerName: 'เจ้าหน้าที่ สมชาย ฉุกเฉิน',
              timestamp: new Date(new Date(threeDaysAgo).getTime() + 5 * 60 * 1000).toISOString(),
            },
            {
              id: 'L-3',
              incidentId: 'INC-7819',
              status: 'Resolved',
              note: 'ทำแผลปฐมพยาบาล ณ จุดเกิดเหตุ เรียบร้อยแล้ว นักศึกษาสามารถกลับหอพักได้เอง',
              officerName: 'เจ้าหน้าที่ สมชาย ฉุกเฉิน',
              timestamp: new Date(new Date(threeDaysAgo).getTime() + 25 * 60 * 1000).toISOString(),
            },
          ],
        },
        {
          id: 'INC-9012',
          reporterId: '1',
          reporterName: 'นายสมศักดิ์ รักเรียน',
          reporterPhone: '0812345678',
          type: 'เจ็บป่วย',
          details: 'เพื่อนมีอาการหน้ามืด คล้ายจะเป็นลม ล้มลงไปนอนกับพื้นในห้องเรียนชั้น 4',
          location: 'อาคารคณะวิทยาศาสตร์ ห้อง 402',
          coordinates: '13.7580, 100.5030',
          status: 'In Progress',
          createdAt: oneHourAgo,
          updatedAt: new Date(now.getTime() - 45 * 60 * 1000).toISOString(),
          logs: [
            {
              id: 'L-4',
              incidentId: 'INC-9012',
              status: 'Pending',
              note: 'แจ้งเหตุเจ็บป่วยฉุกเฉินในห้องเรียน',
              officerName: 'นายสมศักดิ์ รักเรียน (ผู้แจ้ง)',
              timestamp: oneHourAgo,
            },
            {
              id: 'L-5',
              incidentId: 'INC-9012',
              status: 'In Progress',
              note: 'กำลังประสานงานหน่วยพยาบาลของมหาวิทยาลัยนำเตียงสนามและยาดมเข้าช่วยเหลือ',
              officerName: 'เจ้าหน้าที่ สมชาย ฉุกเฉิน',
              timestamp: new Date(new Date(oneHourAgo).getTime() + 15 * 60 * 1000).toISOString(),
            },
          ],
        },
        {
          id: 'INC-4452',
          reporterId: 'user-temp',
          reporterName: 'นางสาววิภาดา ใจดี',
          reporterPhone: '0854443322',
          type: 'ไฟไหม้',
          details: 'พบกลุ่มควันและประกายไฟพวยพุ่งจากคอมเพรสเซอร์แอร์หลังห้องแล็บวิจัยเคมี',
          location: 'ตึกเคมี ชั้น 2 ห้องปฏิบัติการเคมีอินทรีย์',
          coordinates: '13.7592, 100.5055',
          status: 'Pending',
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
          logs: [
            {
              id: 'L-6',
              incidentId: 'INC-4452',
              status: 'Pending',
              note: 'แจ้งเหตุประกายไฟและควันจากคอมเพรสเซอร์แอร์',
              officerName: 'นางสาววิภาดา ใจดี (ผู้แจ้ง)',
              timestamp: now.toISOString(),
            },
          ],
        },
      ];

      this.incidentsSignal.set(defaultIncidents);
      this.saveIncidents(defaultIncidents);
    }
  }

  private saveIncidents(incidents: Incident[]) {
    localStorage.setItem(this.INCIDENTS_KEY, JSON.stringify(incidents));
  }

  addIncident(
    incidentData: Omit<Incident, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'logs'>
  ): Incident {
    const now = new Date().toISOString();
    const id = `INC-${Math.floor(1000 + Math.random() * 9000)}`;

    const newIncident: Incident = {
      ...incidentData,
      id,
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
      logs: [
        {
          id: `L-${Math.random().toString(36).substr(2, 9)}`,
          incidentId: id,
          status: 'Pending',
          note: 'แจ้งเหตุฉุกเฉินเข้าสู่ระบบ',
          officerName: `${incidentData.reporterName} (ผู้แจ้ง)`,
          timestamp: now,
        },
      ],
    };

    const updated = [newIncident, ...this.incidentsSignal()];
    this.incidentsSignal.set(updated);
    this.saveIncidents(updated);
    return newIncident;
  }

  updateIncidentStatus(
    incidentId: string,
    status: 'Pending' | 'In Progress' | 'Resolved',
    note: string,
    officerName: string
  ) {
    const now = new Date().toISOString();
    const updated = this.incidentsSignal().map((incident) => {
      if (incident.id === incidentId) {
        const newLog: StatusLog = {
          id: `L-${Math.random().toString(36).substr(2, 9)}`,
          incidentId,
          status,
          note,
          officerName,
          timestamp: now,
        };

        return {
          ...incident,
          status,
          updatedAt: now,
          logs: [...incident.logs, newLog],
        };
      }
      return incident;
    });

    this.incidentsSignal.set(updated);
    this.saveIncidents(updated);
  }

  deleteIncident(id: string) {
    const updated = this.incidentsSignal().filter((inc) => inc.id !== id);
    this.incidentsSignal.set(updated);
    this.saveIncidents(updated);
  }
}
