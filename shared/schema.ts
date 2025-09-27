import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const providers = pgTable("providers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  specialty: text("specialty").notNull(),
  licenseNumber: text("license_number").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const patients = pgTable("patients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  dateOfBirth: text("date_of_birth").notNull(),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  insuranceInfo: text("insurance_info"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const visits = pgTable("visits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => patients.id).notNull(),
  providerId: varchar("provider_id").references(() => providers.id).notNull(),
  visitDate: timestamp("visit_date").notNull(),
  visitType: text("visit_type").notNull(), // "consultation", "follow-up", "procedure", etc.
  status: text("status").notNull().default("scheduled"), // "scheduled", "in-progress", "completed", "cancelled"
  chiefComplaint: text("chief_complaint"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dictationSessions = pgTable("dictation_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  visitId: varchar("visit_id").references(() => visits.id).notNull(),
  providerId: varchar("provider_id").references(() => providers.id).notNull(),
  rawTranscription: text("raw_transcription").notNull(),
  duration: integer("duration").notNull(), // in seconds
  startedAt: timestamp("started_at").notNull(),
  completedAt: timestamp("completed_at"),
  status: text("status").notNull().default("recording"), // "recording", "completed", "processing"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const soapNotes = pgTable("soap_notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dictationSessionId: varchar("dictation_session_id").references(() => dictationSessions.id).notNull(),
  visitId: varchar("visit_id").references(() => visits.id).notNull(),
  providerId: varchar("provider_id").references(() => providers.id).notNull(),
  subjective: text("subjective"),
  objective: text("objective"),
  assessment: text("assessment"),
  plan: text("plan"),
  additionalNotes: text("additional_notes"),
  isGenerated: boolean("is_generated").notNull().default(true), // true if AI-generated, false if manually created
  generatedAt: timestamp("generated_at"),
  lastModified: timestamp("last_modified").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Provider schemas
export const insertProviderSchema = createInsertSchema(providers).omit({
  id: true,
  createdAt: true,
});

export type InsertProvider = z.infer<typeof insertProviderSchema>;
export type Provider = typeof providers.$inferSelect;

// Patient schemas
export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
  createdAt: true,
});

export type InsertPatient = z.infer<typeof insertPatientSchema>;
export type Patient = typeof patients.$inferSelect;

// Visit schemas - API input type (strings from JSON)
export const insertVisitApiSchema = z.object({
  patientId: z.string(),
  providerId: z.string(),
  visitDate: z.string(),
  visitType: z.string(),
  status: z.string().optional(),
  chiefComplaint: z.string().optional(),
});

// Visit schemas - internal type (with Date objects)
export const insertVisitSchema = createInsertSchema(visits).omit({
  id: true,
  createdAt: true,
});

export type InsertVisit = z.infer<typeof insertVisitSchema>;
export type Visit = typeof visits.$inferSelect;

// Dictation session schemas - API input type
export const insertDictationSessionApiSchema = z.object({
  visitId: z.string(),
  providerId: z.string(),
  rawTranscription: z.string(),
  duration: z.number(),
  startedAt: z.string(),
  completedAt: z.string().optional(),
  status: z.string().optional(),
});

// Dictation session schemas - internal type
export const insertDictationSessionSchema = createInsertSchema(dictationSessions).omit({
  id: true,
  createdAt: true,
});

export type InsertDictationSession = z.infer<typeof insertDictationSessionSchema>;
export type DictationSession = typeof dictationSessions.$inferSelect;

// SOAP note schemas - API input type
export const insertSoapNoteApiSchema = z.object({
  dictationSessionId: z.string(),
  visitId: z.string(),
  providerId: z.string(),
  subjective: z.string().nullable().optional(),
  objective: z.string().nullable().optional(),
  assessment: z.string().nullable().optional(),
  plan: z.string().nullable().optional(),
  additionalNotes: z.string().nullable().optional(),
  isGenerated: z.boolean().optional(),
  generatedAt: z.string().optional(),
});

// SOAP note schemas - internal type
export const insertSoapNoteSchema = createInsertSchema(soapNotes).omit({
  id: true,
  createdAt: true,
  lastModified: true,
});

export type InsertSoapNote = z.infer<typeof insertSoapNoteSchema>;
export type SoapNote = typeof soapNotes.$inferSelect;
