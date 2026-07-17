# Class Diagram — CIS Help ME!

แผนภาพคลาสแสดงความสัมพันธ์และการออกแบบเชิงโครงสร้างของ Service และ Component ภายในระบบ Angular ของแอปพลิเคชัน CIS Help ME!

```mermaid
classDiagram
    class User {
        +string id
        +string email
        +string studentId
        +string password
        +string name
        +string phone
        +string residence
        +string role
    }

    class StatusLog {
        +string id
        +string incidentId
        +string status
        +string note
        +string officerName
        +string timestamp
    }

    class Incident {
        +string id
        +string reporterId
        +string reporterName
        +string reporterPhone
        +string type
        +string details
        +string location
        +string coordinates
        +string[] imageUrls
        +string status
        +string createdAt
        +string updatedAt
        +StatusLog[] logs
    }

    class AuthService {
        -string USERS_KEY
        -string CURRENT_USER_KEY
        -WritableSignal usersSignal
        +WritableSignal currentUser
        +Signal isLoggedIn
        +Signal userRole
        +register(userData) bool
        +login(email, password) bool
        +logout() void
        +getUsers() User[]
        +updateUserRole(userId, role) void
        +deleteUser(userId) bool
    }

    class IncidentService {
        -string INCIDENTS_KEY
        -WritableSignal incidentsSignal
        +Signal incidents
        +addIncident(incidentData) Incident
        +updateIncidentStatus(incidentId, status, note, officerName) void
        +deleteIncident(id) void
    }

    class LoginComponent {
        +AuthService authService
        +login() void
    }

    class RegisterComponent {
        +AuthService authService
        +register() void
    }

    class ReportFormComponent {
        +IncidentService incidentService
        +AuthService authService
        +selectedType string
        +details string
        +location string
        +coordinates string
        +string[] imagePreviews
        +onSubmit() void
        +detectCurrentLocation() void
    }

    class ReporterDashboardComponent {
        +IncidentService incidentService
        +AuthService authService
        +selectedIncident Signal
        -reporterMap any
        -reporterMarker any
        +selectIncident(incident) void
        +closeModal() void
        -initReporterMap(incident) void
    }

    class OfficerDashboardComponent {
        +IncidentService incidentService
        +AuthService authService
        +selectedIncident Signal
        +quickNotes array
        -officerMap any
        -officerMarker any
        +selectIncident(incident) void
        +selectQuickNote(text) void
        -initOfficerMap(incident) void
        +onUpdateStatus(incident) void
    }

    class AdminDashboardComponent {
        +IncidentService incidentService
        +AuthService authService
        +typeChartOptions Signal
        +statusChartOptions Signal
        +onRoleChange(userId, role) void
        +onDeleteIncident(id) void
        +onDeleteUser(userId) void
    }

    class NavbarComponent {
        +AuthService authService
        +logout() void
    }

    %% Relationships
    Incident "1" *-- "*" StatusLog : composition
    AuthService "1" --> "*" User : manages
    IncidentService "1" --> "*" Incident : manages

    LoginComponent --> AuthService : injects
    RegisterComponent --> AuthService : injects
    NavbarComponent --> AuthService : injects
    
    ReportFormComponent --> AuthService : injects
    ReportFormComponent --> IncidentService : injects
    
    ReporterDashboardComponent --> AuthService : injects
    ReporterDashboardComponent --> IncidentService : injects
    
    OfficerDashboardComponent --> AuthService : injects
    OfficerDashboardComponent --> IncidentService : injects
    
    AdminDashboardComponent --> AuthService : injects
    AdminDashboardComponent --> IncidentService : injects
```
