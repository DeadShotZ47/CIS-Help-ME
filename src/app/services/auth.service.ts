import { Injectable, signal, computed } from '@angular/core';

export interface User {
  id: string;
  email: string;
  studentId?: string;
  password?: string;
  name: string;
  phone: string;
  residence: string;
  role: 'reporter' | 'officer' | 'admin';
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly USERS_KEY = 'cis_help_me_users';
  private readonly CURRENT_USER_KEY = 'cis_help_me_current_user';

  private usersSignal = signal<User[]>([]);
  readonly currentUser = signal<User | null>(null);

  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly userRole = computed(() => this.currentUser()?.role || null);

  constructor() {
    this.loadUsers();
    this.loadCurrentUser();
  }

  private loadUsers() {
    const saved = localStorage.getItem(this.USERS_KEY);
    if (saved) {
      this.usersSignal.set(JSON.parse(saved));
    } else {
      // Pre-seed default accounts
      const defaultUsers: User[] = [
        {
          id: '1',
          email: 'student@cis.com',
          studentId: '66010912345',
          password: 'password',
          name: 'นายสมศักดิ์ รักเรียน',
          phone: '0812345678',
          residence: 'หอพักนักศึกษา อาคาร A',
          role: 'reporter',
        },
        {
          id: '2',
          email: 'officer@cis.com',
          password: 'password',
          name: 'เจ้าหน้าที่ สมชาย ฉุกเฉิน',
          phone: '0898765432',
          residence: 'ศูนย์วิทยุและรับแจ้งเหตุ',
          role: 'officer',
        },
        {
          id: '3',
          email: 'admin@cis.com',
          password: 'password',
          name: 'ผู้ดูแลระบบ สารสนเทศ',
          phone: '0800000000',
          residence: 'กองกลางสารสนเทศ CIS',
          role: 'admin',
        },
      ];
      this.usersSignal.set(defaultUsers);
      this.saveUsers(defaultUsers);
    }
  }

  private loadCurrentUser() {
    const saved = localStorage.getItem(this.CURRENT_USER_KEY);
    if (saved) {
      this.currentUser.set(JSON.parse(saved));
    }
  }

  private saveUsers(users: User[]) {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  register(userData: Omit<User, 'id' | 'role'>): boolean {
    const users = this.usersSignal();
    const exists = users.some((u) => u.email === userData.email);
    if (exists) {
      return false;
    }

    const newUser: User = {
      ...userData,
      id: Math.random().toString(36).substr(2, 9),
      role: 'reporter', // Default registered role is reporter
    };

    const updated = [...users, newUser];
    this.usersSignal.set(updated);
    this.saveUsers(updated);
    return true;
  }

  login(email: string, password?: string): boolean {
    const users = this.usersSignal();
    const user = users.find((u) => u.email === email && u.password === password);
    if (user) {
      const { password, ...safeUser } = user; // strip password
      this.currentUser.set(safeUser as User);
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(safeUser));
      return true;
    }
    return false;
  }

  logout() {
    this.currentUser.set(null);
    localStorage.removeItem(this.CURRENT_USER_KEY);
  }

  getUsers(): User[] {
    return this.usersSignal();
  }

  updateUserRole(userId: string, role: 'reporter' | 'officer' | 'admin') {
    const updatedUsers = this.usersSignal().map((user) => {
      if (user.id === userId) {
        return { ...user, role };
      }
      return user;
    });
    this.usersSignal.set(updatedUsers);
    this.saveUsers(updatedUsers);

    // If the updated user is the current user, update their session too
    const current = this.currentUser();
    if (current && current.id === userId) {
      const updatedCurrent = { ...current, role };
      this.currentUser.set(updatedCurrent);
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(updatedCurrent));
    }
  }

  deleteUser(userId: string): boolean {
    const currentUser = this.currentUser();
    // Do not allow deleting pre-seeded admin user (id: '3') or current logged-in user
    if (userId === '3' || (currentUser && currentUser.id === userId)) {
      return false;
    }

    const updated = this.usersSignal().filter((u) => u.id !== userId);
    this.usersSignal.set(updated);
    this.saveUsers(updated);
    return true;
  }
}
