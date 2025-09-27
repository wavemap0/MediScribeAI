import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { openaiService, type PatientContext } from "./lib/openai-service";
import { 
  insertProviderSchema, insertPatientSchema, insertVisitApiSchema, 
  insertDictationSessionApiSchema, insertSoapNoteApiSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Provider routes
  app.get('/api/providers/:id', async (req, res) => {
    try {
      const provider = await storage.getProvider(req.params.id);
      if (!provider) {
        return res.status(404).json({ error: 'Provider not found' });
      }
      res.json(provider);
    } catch (error) {
      console.error('Error fetching provider:', error);
      res.status(500).json({ error: 'Failed to fetch provider' });
    }
  });

  app.get('/api/providers/user/:userId', async (req, res) => {
    try {
      const provider = await storage.getProviderByUserId(req.params.userId);
      if (!provider) {
        return res.status(404).json({ error: 'Provider not found for user' });
      }
      res.json(provider);
    } catch (error) {
      console.error('Error fetching provider by user:', error);
      res.status(500).json({ error: 'Failed to fetch provider' });
    }
  });

  // Patient routes
  app.get('/api/patients', async (req, res) => {
    try {
      const patients = await storage.getPatients();
      res.json(patients);
    } catch (error) {
      console.error('Error fetching patients:', error);
      res.status(500).json({ error: 'Failed to fetch patients' });
    }
  });

  app.get('/api/patients/:id', async (req, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }
      res.json(patient);
    } catch (error) {
      console.error('Error fetching patient:', error);
      res.status(500).json({ error: 'Failed to fetch patient' });
    }
  });

  app.post('/api/patients', async (req, res) => {
    try {
      const validatedData = insertPatientSchema.parse(req.body);
      const patient = await storage.createPatient(validatedData);
      res.status(201).json(patient);
    } catch (error) {
      console.error('Error creating patient:', error);
      res.status(400).json({ error: 'Failed to create patient', details: error });
    }
  });

  // Visit routes
  app.get('/api/visits/provider/:providerId', async (req, res) => {
    try {
      const visits = await storage.getVisitsByProvider(req.params.providerId);
      
      // Enhance visits with patient information
      const visitsWithPatients = await Promise.all(
        visits.map(async (visit) => {
          const patient = await storage.getPatient(visit.patientId);
          return { ...visit, patient };
        })
      );
      
      res.json(visitsWithPatients);
    } catch (error) {
      console.error('Error fetching provider visits:', error);
      res.status(500).json({ error: 'Failed to fetch visits' });
    }
  });

  app.get('/api/visits/patient/:patientId', async (req, res) => {
    try {
      const visits = await storage.getVisitsByPatient(req.params.patientId);
      res.json(visits);
    } catch (error) {
      console.error('Error fetching patient visits:', error);
      res.status(500).json({ error: 'Failed to fetch patient visits' });
    }
  });

  app.get('/api/visits/:id', async (req, res) => {
    try {
      const visit = await storage.getVisit(req.params.id);
      if (!visit) {
        return res.status(404).json({ error: 'Visit not found' });
      }
      
      // Include patient information
      const patient = await storage.getPatient(visit.patientId);
      res.json({ ...visit, patient });
    } catch (error) {
      console.error('Error fetching visit:', error);
      res.status(500).json({ error: 'Failed to fetch visit' });
    }
  });

  app.post('/api/visits', async (req, res) => {
    try {
      const validatedData = insertVisitApiSchema.parse(req.body);
      
      // Convert string dates to Date objects
      const visitData = {
        ...validatedData,
        visitDate: new Date(validatedData.visitDate),
      };
      
      const visit = await storage.createVisit(visitData);
      res.status(201).json(visit);
    } catch (error) {
      console.error('Error creating visit:', error);
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ error: 'Validation failed', details: error.message });
      } else {
        res.status(400).json({ error: 'Failed to create visit', details: error instanceof Error ? error.message : 'Unknown error' });
      }
    }
  });

  app.patch('/api/visits/:id', async (req, res) => {
    try {
      const validatedData = insertVisitApiSchema.partial().parse(req.body);
      
      // Convert string dates to Date objects if present
      const visitData: any = {
        ...validatedData
      };
      if (validatedData.visitDate) {
        visitData.visitDate = new Date(validatedData.visitDate);
      }
      
      const visit = await storage.updateVisit(req.params.id, visitData);
      if (!visit) {
        return res.status(404).json({ error: 'Visit not found' });
      }
      res.json(visit);
    } catch (error) {
      console.error('Error updating visit:', error);
      res.status(400).json({ error: 'Failed to update visit', details: error });
    }
  });

  // Dictation session routes
  app.get('/api/dictation-sessions/visit/:visitId', async (req, res) => {
    try {
      const sessions = await storage.getDictationSessionsByVisit(req.params.visitId);
      res.json(sessions);
    } catch (error) {
      console.error('Error fetching dictation sessions:', error);
      res.status(500).json({ error: 'Failed to fetch dictation sessions' });
    }
  });

  app.get('/api/dictation-sessions/patient/:patientId', async (req, res) => {
    try {
      const sessions = await storage.getDictationSessionsByPatient(req.params.patientId);
      res.json(sessions);
    } catch (error) {
      console.error('Error fetching patient dictation sessions:', error);
      res.status(500).json({ error: 'Failed to fetch patient dictation sessions' });
    }
  });

  app.get('/api/dictation-sessions/:id', async (req, res) => {
    try {
      const session = await storage.getDictationSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: 'Dictation session not found' });
      }
      res.json(session);
    } catch (error) {
      console.error('Error fetching dictation session:', error);
      res.status(500).json({ error: 'Failed to fetch dictation session' });
    }
  });

  app.post('/api/dictation-sessions', async (req, res) => {
    try {
      const validatedData = insertDictationSessionApiSchema.parse(req.body);
      
      // Convert string dates to Date objects
      const sessionData: any = {
        ...validatedData,
        startedAt: new Date(validatedData.startedAt)
      };
      if (validatedData.completedAt) {
        sessionData.completedAt = new Date(validatedData.completedAt);
      }
      
      const session = await storage.createDictationSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      console.error('Error creating dictation session:', error);
      res.status(400).json({ error: 'Failed to create dictation session', details: error });
    }
  });

  app.patch('/api/dictation-sessions/:id', async (req, res) => {
    try {
      const validatedData = insertDictationSessionApiSchema.partial().parse(req.body);
      
      // Convert string dates to Date objects if present
      const sessionData: any = {
        ...validatedData
      };
      if (validatedData.startedAt) {
        sessionData.startedAt = new Date(validatedData.startedAt);
      }
      if (validatedData.completedAt) {
        sessionData.completedAt = new Date(validatedData.completedAt);
      }
      
      const session = await storage.updateDictationSession(req.params.id, sessionData);
      if (!session) {
        return res.status(404).json({ error: 'Dictation session not found' });
      }
      res.json(session);
    } catch (error) {
      console.error('Error updating dictation session:', error);
      res.status(400).json({ error: 'Failed to update dictation session', details: error });
    }
  });

  // SOAP note routes
  app.get('/api/soap-notes/visit/:visitId', async (req, res) => {
    try {
      const notes = await storage.getSoapNotesByVisit(req.params.visitId);
      res.json(notes);
    } catch (error) {
      console.error('Error fetching SOAP notes:', error);
      res.status(500).json({ error: 'Failed to fetch SOAP notes' });
    }
  });

  app.get('/api/soap-notes/provider/:providerId', async (req, res) => {
    try {
      const notes = await storage.getSoapNotesByProvider(req.params.providerId);
      res.json(notes);
    } catch (error) {
      console.error('Error fetching provider SOAP notes:', error);
      res.status(500).json({ error: 'Failed to fetch SOAP notes' });
    }
  });

  app.get('/api/soap-notes/patient/:patientId', async (req, res) => {
    try {
      const notes = await storage.getSoapNotesByPatient(req.params.patientId);
      res.json(notes);
    } catch (error) {
      console.error('Error fetching patient SOAP notes:', error);
      res.status(500).json({ error: 'Failed to fetch patient SOAP notes' });
    }
  });

  app.get('/api/soap-notes/:id', async (req, res) => {
    try {
      const note = await storage.getSoapNote(req.params.id);
      if (!note) {
        return res.status(404).json({ error: 'SOAP note not found' });
      }
      res.json(note);
    } catch (error) {
      console.error('Error fetching SOAP note:', error);
      res.status(500).json({ error: 'Failed to fetch SOAP note' });
    }
  });

  app.post('/api/soap-notes', async (req, res) => {
    try {
      const validatedData = insertSoapNoteApiSchema.parse(req.body);
      
      // Convert string dates to Date objects if present
      const noteData: any = {
        ...validatedData
      };
      if (validatedData.generatedAt) {
        noteData.generatedAt = new Date(validatedData.generatedAt);
      }
      
      const note = await storage.createSoapNote(noteData);
      res.status(201).json(note);
    } catch (error) {
      console.error('Error creating SOAP note:', error);
      res.status(400).json({ error: 'Failed to create SOAP note', details: error });
    }
  });

  app.patch('/api/soap-notes/:id', async (req, res) => {
    try {
      const validatedData = insertSoapNoteApiSchema.partial().parse(req.body);
      
      // Convert string dates to Date objects if present
      const noteData: any = {
        ...validatedData
      };
      if (validatedData.generatedAt) {
        noteData.generatedAt = new Date(validatedData.generatedAt);
      }
      
      const note = await storage.updateSoapNote(req.params.id, noteData);
      if (!note) {
        return res.status(404).json({ error: 'SOAP note not found' });
      }
      res.json(note);
    } catch (error) {
      console.error('Error updating SOAP note:', error);
      res.status(400).json({ error: 'Failed to update SOAP note', details: error });
    }
  });

  // Combined dictation workflow routes
  
  // Complete dictation workflow: save session and generate SOAP note
  app.post('/api/dictation/complete-session', async (req, res) => {
    try {
      const { visitId, providerId, transcription, duration, startedAt } = req.body;
      
      if (!visitId || !providerId || !transcription) {
        return res.status(400).json({ 
          error: 'visitId, providerId, and transcription are required' 
        });
      }

      // 1. Save the dictation session
      const dictationSession = await storage.createDictationSession({
        visitId,
        providerId,
        rawTranscription: transcription,
        duration: duration || 0,
        startedAt: startedAt ? new Date(startedAt) : new Date(),
        completedAt: new Date(),
        status: 'completed'
      });

      // 2. Get patient context for SOAP generation
      const visit = await storage.getVisit(visitId);
      if (!visit) {
        return res.status(404).json({ error: 'Visit not found' });
      }
      
      const patient = await storage.getPatient(visit.patientId);
      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      const patientContext: PatientContext = {
        name: `${patient.firstName} ${patient.lastName}`,
        age: new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear(),
        visitType: visit.visitType,
        chiefComplaint: visit.chiefComplaint || undefined,
        medicalHistory: []
      };

      // 3. Generate SOAP note using AI
      const soapNoteData = await openaiService.generateSOAPNote(transcription, patientContext);
      
      // 4. Save the generated SOAP note
      const soapNote = await storage.createSoapNote({
        dictationSessionId: dictationSession.id,
        visitId,
        providerId,
        subjective: soapNoteData.subjective || null,
        objective: soapNoteData.objective || null,
        assessment: soapNoteData.assessment || null,
        plan: soapNoteData.plan || null,
        additionalNotes: null,
        isGenerated: true,
        generatedAt: new Date()
      });

      // 5. Update visit status
      await storage.updateVisit(visitId, {
        status: 'completed'
      });

      res.status(201).json({
        dictationSession,
        soapNote,
        message: 'Dictation session completed and SOAP note generated successfully'
      });

    } catch (error) {
      console.error('Error in complete dictation session:', error);
      res.status(500).json({ 
        error: 'Failed to complete dictation session',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Start a new dictation session
  app.post('/api/dictation/start-session', async (req, res) => {
    try {
      const { visitId, providerId } = req.body;
      
      if (!visitId || !providerId) {
        return res.status(400).json({ 
          error: 'visitId and providerId are required' 
        });
      }

      // Update visit status to in-progress
      await storage.updateVisit(visitId, {
        status: 'in-progress'
      });

      // Create initial dictation session
      const session = await storage.createDictationSession({
        visitId,
        providerId,
        rawTranscription: '',
        duration: 0,
        startedAt: new Date(),
        status: 'recording'
      });

      res.status(201).json({
        session,
        message: 'Dictation session started successfully'
      });

    } catch (error) {
      console.error('Error starting dictation session:', error);
      res.status(500).json({ 
        error: 'Failed to start dictation session',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Dictation and SOAP note generation routes
  
  // Generate SOAP note from transcription
  app.post('/api/dictation/generate-soap', async (req, res) => {
    try {
      const { transcription, patientContext } = req.body;
      
      if (!transcription || typeof transcription !== 'string') {
        return res.status(400).json({ 
          error: 'Transcription is required and must be a string' 
        });
      }

      console.log('Generating SOAP note for transcription:', transcription.substring(0, 100) + '...');
      
      const soapNote = await openaiService.generateSOAPNote(
        transcription, 
        patientContext as PatientContext
      );
      
      res.json(soapNote);
      
    } catch (error) {
      console.error('Error in SOAP generation endpoint:', error);
      res.status(500).json({ 
        error: 'Failed to generate SOAP note',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Enhance transcription quality
  app.post('/api/dictation/enhance-transcription', async (req, res) => {
    try {
      const { transcription } = req.body;
      
      if (!transcription || typeof transcription !== 'string') {
        return res.status(400).json({ 
          error: 'Transcription is required and must be a string' 
        });
      }

      const enhancedTranscription = await openaiService.enhanceTranscription(transcription);
      
      res.json({ enhancedTranscription });
      
    } catch (error) {
      console.error('Error in transcription enhancement endpoint:', error);
      res.status(500).json({ 
        error: 'Failed to enhance transcription',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Validate transcription
  app.post('/api/dictation/validate-transcription', async (req, res) => {
    try {
      const { transcription } = req.body;
      
      if (!transcription || typeof transcription !== 'string') {
        return res.status(400).json({ 
          error: 'Transcription is required and must be a string' 
        });
      }

      const validation = await openaiService.validateTranscription(transcription);
      
      res.json(validation);
      
    } catch (error) {
      console.error('Error in transcription validation endpoint:', error);
      res.status(500).json({ 
        error: 'Failed to validate transcription',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
