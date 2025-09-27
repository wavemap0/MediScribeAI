import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { openaiService, type PatientContext } from "./lib/openai-service";

export async function registerRoutes(app: Express): Promise<Server> {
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
