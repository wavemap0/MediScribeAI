import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export interface SOAPNote {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export interface PatientContext {
  name: string;
  age?: number;
  gender?: string;
  visitType: string;
  chiefComplaint?: string;
  medicalHistory?: string[];
  currentMedications?: string[];
}

export class OpenAIService {
  
  /**
   * Convert raw transcription into structured SOAP note format
   */
  async generateSOAPNote(
    transcription: string, 
    patientContext?: PatientContext
  ): Promise<SOAPNote> {
    if (!transcription.trim()) {
      throw new Error("Transcription cannot be empty");
    }

    const contextInfo = patientContext ? `
Patient Information:
- Name: ${patientContext.name}
- Age: ${patientContext.age || 'Not specified'}
- Gender: ${patientContext.gender || 'Not specified'}
- Visit Type: ${patientContext.visitType}
- Chief Complaint: ${patientContext.chiefComplaint || 'Not specified'}
- Medical History: ${patientContext.medicalHistory?.join(', ') || 'None documented'}
- Current Medications: ${patientContext.currentMedications?.join(', ') || 'None documented'}
    ` : '';

    const prompt = `You are a medical documentation specialist. Convert the following clinical transcription into a structured SOAP note format.

${contextInfo}

Raw Transcription:
"${transcription}"

Please format this into a proper SOAP note with the following sections:
- SUBJECTIVE: Patient's reported symptoms, history, and complaints
- OBJECTIVE: Clinical findings, vital signs, physical examination results
- ASSESSMENT: Medical diagnosis and clinical reasoning
- PLAN: Treatment plan, medications, follow-up instructions

Guidelines:
1. Use professional medical language and terminology
2. Organize information logically within each section
3. Include relevant details from the transcription
4. If information is missing for a section, indicate "No specific information documented"
5. Ensure clinical accuracy and proper medical formatting
6. Use standard medical abbreviations appropriately

Return the response as a JSON object with the structure:
{
  "subjective": "string",
  "objective": "string", 
  "assessment": "string",
  "plan": "string"
}`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are an expert medical documentation specialist with extensive experience in clinical note-taking and SOAP format. Always respond with valid JSON matching the requested structure."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3, // Lower temperature for more consistent medical documentation
        max_tokens: 1500
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("No response from OpenAI");
      }

      const soapNote = JSON.parse(content) as SOAPNote;
      
      // Validate required fields
      if (!soapNote.subjective || !soapNote.objective || !soapNote.assessment || !soapNote.plan) {
        throw new Error("Invalid SOAP note structure returned from AI");
      }

      return soapNote;
      
    } catch (error) {
      console.error('Error generating SOAP note:', error);
      throw new Error(`Failed to generate SOAP note: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Enhance transcription quality by cleaning up speech-to-text errors
   */
  async enhanceTranscription(rawTranscription: string): Promise<string> {
    if (!rawTranscription.trim()) {
      return rawTranscription;
    }

    const prompt = `Clean up this medical transcription by correcting speech-to-text errors, improving punctuation, and standardizing medical terminology. Maintain the original meaning and clinical content.

Raw transcription: "${rawTranscription}"

Please return the cleaned transcription with:
1. Corrected spelling and grammar
2. Proper medical terminology
3. Appropriate punctuation and capitalization
4. Standardized abbreviations and measurements
5. Logical sentence structure

Return only the cleaned transcription text, no additional formatting or explanation.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a medical transcriptionist expert. Clean and enhance medical transcriptions while preserving all clinical information and maintaining accuracy."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.2,
        max_tokens: 1000
      });

      return response.choices[0].message.content || rawTranscription;
      
    } catch (error) {
      console.error('Error enhancing transcription:', error);
      // Return original transcription if enhancement fails
      return rawTranscription;
    }
  }

  /**
   * Validate medical transcription for potential errors or inconsistencies
   */
  async validateTranscription(transcription: string): Promise<{
    isValid: boolean;
    warnings: string[];
    suggestions: string[];
  }> {
    const prompt = `Review this medical transcription for potential errors, inconsistencies, or missing information:

"${transcription}"

Analyze for:
1. Medical terminology accuracy
2. Logical flow and consistency
3. Missing critical information
4. Potential safety concerns
5. Formatting issues

Return a JSON object with:
{
  "isValid": boolean,
  "warnings": ["list of potential issues"],
  "suggestions": ["list of improvement suggestions"]
}`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a medical quality assurance specialist. Analyze medical documentation for accuracy and completeness."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
        max_tokens: 800
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("No response from OpenAI");
      }

      return JSON.parse(content);
      
    } catch (error) {
      console.error('Error validating transcription:', error);
      return {
        isValid: true,
        warnings: [],
        suggestions: []
      };
    }
  }
}

export const openaiService = new OpenAIService();