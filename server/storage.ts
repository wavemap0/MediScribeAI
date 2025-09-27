import { 
  type User, type InsertUser,
  type Provider, type InsertProvider,
  type Patient, type InsertPatient,
  type Visit, type InsertVisit,
  type DictationSession, type InsertDictationSession,
  type SoapNote, type InsertSoapNote
} from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Provider methods
  getProvider(id: string): Promise<Provider | undefined>;
  getProviderByUserId(userId: string): Promise<Provider | undefined>;
  createProvider(provider: InsertProvider): Promise<Provider>;
  
  // Patient methods
  getPatient(id: string): Promise<Patient | undefined>;
  getPatients(): Promise<Patient[]>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient | undefined>;
  
  // Visit methods
  getVisit(id: string): Promise<Visit | undefined>;
  getVisitsByProvider(providerId: string): Promise<Visit[]>;
  getVisitsByPatient(patientId: string): Promise<Visit[]>;
  createVisit(visit: InsertVisit): Promise<Visit>;
  updateVisit(id: string, visit: Partial<InsertVisit>): Promise<Visit | undefined>;
  
  // Dictation session methods
  getDictationSession(id: string): Promise<DictationSession | undefined>;
  getDictationSessionsByVisit(visitId: string): Promise<DictationSession[]>;
  createDictationSession(session: InsertDictationSession): Promise<DictationSession>;
  updateDictationSession(id: string, session: Partial<InsertDictationSession>): Promise<DictationSession | undefined>;
  
  // SOAP note methods
  getSoapNote(id: string): Promise<SoapNote | undefined>;
  getSoapNotesByVisit(visitId: string): Promise<SoapNote[]>;
  getSoapNoteByDictationSession(dictationSessionId: string): Promise<SoapNote | undefined>;
  createSoapNote(note: InsertSoapNote): Promise<SoapNote>;
  updateSoapNote(id: string, note: Partial<InsertSoapNote>): Promise<SoapNote | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private providers: Map<string, Provider>;
  private patients: Map<string, Patient>;
  private visits: Map<string, Visit>;
  private dictationSessions: Map<string, DictationSession>;
  private soapNotes: Map<string, SoapNote>;

  constructor() {
    this.users = new Map();
    this.providers = new Map();
    this.patients = new Map();
    this.visits = new Map();
    this.dictationSessions = new Map();
    this.soapNotes = new Map();
    this.seedTestData();
  }

  // Seed with test data for development
  private seedTestData() {
    // Create test provider user
    const testUser: User = {
      id: "test-user-1",
      username: "dr.smith",
      password: "hashedpassword"
    };
    this.users.set(testUser.id, testUser);

    // Create test provider
    const testProvider: Provider = {
      id: "provider-1",
      userId: testUser.id,
      firstName: "John",
      lastName: "Smith",
      specialty: "Internal Medicine",
      licenseNumber: "MD123456",
      createdAt: new Date(),
    };
    this.providers.set(testProvider.id, testProvider);

    // Create test patients
    const testPatients: Patient[] = [
      {
        id: "patient-1",
        firstName: "Sarah",
        lastName: "Johnson",
        dateOfBirth: "1985-03-15",
        phone: "(555) 123-4567",
        email: "sarah.johnson@email.com",
        address: "123 Main St, Anytown, ST 12345",
        insuranceInfo: "Blue Cross Blue Shield",
        createdAt: new Date(),
      },
      {
        id: "patient-2",
        firstName: "Michael",
        lastName: "Davis",
        dateOfBirth: "1978-11-22",
        phone: "(555) 987-6543",
        email: "michael.davis@email.com",
        address: "456 Oak Ave, Somewhere, ST 67890",
        insuranceInfo: "Aetna",
        createdAt: new Date(),
      }
    ];

    testPatients.forEach(patient => this.patients.set(patient.id, patient));

    // Create test visits
    const testVisits: Visit[] = [
      {
        id: "visit-1",
        patientId: "patient-1",
        providerId: "provider-1",
        visitDate: new Date(),
        visitType: "Annual Physical",
        status: "scheduled",
        chiefComplaint: "Routine checkup",
        createdAt: new Date(),
      },
      {
        id: "visit-2",
        patientId: "patient-2",
        providerId: "provider-1",
        visitDate: new Date(Date.now() + 3600000), // 1 hour from now
        visitType: "Follow-up",
        status: "scheduled",
        chiefComplaint: "Follow up on blood pressure",
        createdAt: new Date(),
      }
    ];

    testVisits.forEach(visit => this.visits.set(visit.id, visit));
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Provider methods
  async getProvider(id: string): Promise<Provider | undefined> {
    return this.providers.get(id);
  }

  async getProviderByUserId(userId: string): Promise<Provider | undefined> {
    return Array.from(this.providers.values()).find(
      (provider) => provider.userId === userId,
    );
  }

  async createProvider(insertProvider: InsertProvider): Promise<Provider> {
    const id = randomUUID();
    const provider: Provider = { 
      ...insertProvider, 
      id, 
      createdAt: new Date() 
    };
    this.providers.set(id, provider);
    return provider;
  }

  // Patient methods
  async getPatient(id: string): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async getPatients(): Promise<Patient[]> {
    return Array.from(this.patients.values());
  }

  async createPatient(insertPatient: InsertPatient): Promise<Patient> {
    const id = randomUUID();
    const patient: Patient = { 
      ...insertPatient, 
      id, 
      createdAt: new Date(),
      phone: insertPatient.phone ?? null,
      email: insertPatient.email ?? null,
      address: insertPatient.address ?? null,
      insuranceInfo: insertPatient.insuranceInfo ?? null
    };
    this.patients.set(id, patient);
    return patient;
  }

  async updatePatient(id: string, updates: Partial<InsertPatient>): Promise<Patient | undefined> {
    const existing = this.patients.get(id);
    if (!existing) return undefined;
    
    const updated: Patient = { ...existing, ...updates };
    this.patients.set(id, updated);
    return updated;
  }

  // Visit methods
  async getVisit(id: string): Promise<Visit | undefined> {
    return this.visits.get(id);
  }

  async getVisitsByProvider(providerId: string): Promise<Visit[]> {
    return Array.from(this.visits.values()).filter(
      (visit) => visit.providerId === providerId,
    );
  }

  async getVisitsByPatient(patientId: string): Promise<Visit[]> {
    return Array.from(this.visits.values()).filter(
      (visit) => visit.patientId === patientId,
    );
  }

  async createVisit(insertVisit: InsertVisit): Promise<Visit> {
    const id = randomUUID();
    const visit: Visit = { 
      ...insertVisit, 
      id, 
      createdAt: new Date(),
      chiefComplaint: insertVisit.chiefComplaint ?? null,
      status: insertVisit.status ?? "scheduled"
    };
    this.visits.set(id, visit);
    return visit;
  }

  async updateVisit(id: string, updates: Partial<InsertVisit>): Promise<Visit | undefined> {
    const existing = this.visits.get(id);
    if (!existing) return undefined;
    
    const updated: Visit = { ...existing, ...updates };
    this.visits.set(id, updated);
    return updated;
  }

  // Dictation session methods
  async getDictationSession(id: string): Promise<DictationSession | undefined> {
    return this.dictationSessions.get(id);
  }

  async getDictationSessionsByVisit(visitId: string): Promise<DictationSession[]> {
    return Array.from(this.dictationSessions.values()).filter(
      (session) => session.visitId === visitId,
    );
  }

  async getDictationSessionsByPatient(patientId: string): Promise<DictationSession[]> {
    // Get all visits for this patient first
    const patientVisits = await this.getVisitsByPatient(patientId);
    const visitIds = patientVisits.map(visit => visit.id);
    
    // Get all dictation sessions for these visits
    return Array.from(this.dictationSessions.values()).filter(
      (session) => visitIds.includes(session.visitId),
    );
  }

  async createDictationSession(insertSession: InsertDictationSession): Promise<DictationSession> {
    const id = randomUUID();
    const session: DictationSession = { 
      ...insertSession, 
      id, 
      createdAt: new Date(),
      completedAt: insertSession.completedAt ?? null,
      status: insertSession.status ?? "recording"
    };
    this.dictationSessions.set(id, session);
    return session;
  }

  async updateDictationSession(id: string, updates: Partial<InsertDictationSession>): Promise<DictationSession | undefined> {
    const existing = this.dictationSessions.get(id);
    if (!existing) return undefined;
    
    const updated: DictationSession = { ...existing, ...updates };
    this.dictationSessions.set(id, updated);
    return updated;
  }

  // SOAP note methods
  async getSoapNote(id: string): Promise<SoapNote | undefined> {
    return this.soapNotes.get(id);
  }

  async getSoapNotesByVisit(visitId: string): Promise<SoapNote[]> {
    return Array.from(this.soapNotes.values()).filter(
      (note) => note.visitId === visitId,
    );
  }

  async getSoapNoteByDictationSession(dictationSessionId: string): Promise<SoapNote | undefined> {
    return Array.from(this.soapNotes.values()).find(
      (note) => note.dictationSessionId === dictationSessionId,
    );
  }

  async getSoapNotesByProvider(providerId: string): Promise<SoapNote[]> {
    return Array.from(this.soapNotes.values()).filter(
      (note) => note.providerId === providerId,
    );
  }

  async getSoapNotesByPatient(patientId: string): Promise<SoapNote[]> {
    // Get all visits for this patient first
    const patientVisits = await this.getVisitsByPatient(patientId);
    const visitIds = patientVisits.map(visit => visit.id);
    
    // Get all SOAP notes for these visits
    return Array.from(this.soapNotes.values()).filter(
      (note) => visitIds.includes(note.visitId),
    );
  }

  async createSoapNote(insertNote: InsertSoapNote): Promise<SoapNote> {
    const id = randomUUID();
    const note: SoapNote = { 
      ...insertNote, 
      id, 
      lastModified: new Date(),
      createdAt: new Date(),
      subjective: insertNote.subjective ?? null,
      objective: insertNote.objective ?? null,
      assessment: insertNote.assessment ?? null,
      plan: insertNote.plan ?? null,
      additionalNotes: insertNote.additionalNotes ?? null,
      generatedAt: insertNote.generatedAt ?? null,
      isGenerated: insertNote.isGenerated ?? true
    };
    this.soapNotes.set(id, note);
    return note;
  }

  async updateSoapNote(id: string, updates: Partial<InsertSoapNote>): Promise<SoapNote | undefined> {
    const existing = this.soapNotes.get(id);
    if (!existing) return undefined;
    
    const updated: SoapNote = { 
      ...existing, 
      ...updates, 
      lastModified: new Date() 
    };
    this.soapNotes.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
