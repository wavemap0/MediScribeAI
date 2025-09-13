import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Download, Copy, Wand2 } from "lucide-react";

interface SOAPNote {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

interface SOAPNoteFormatterProps {
  rawTranscription: string;
  patientName?: string;
  visitDate?: Date;
}

export default function SOAPNoteFormatter({ 
  rawTranscription, 
  patientName = "John Doe", 
  visitDate = new Date() 
}: SOAPNoteFormatterProps) {
  const [soapNote, setSOAPNote] = useState<SOAPNote | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Mock SOAP note generation //todo: remove mock functionality
  const generateSOAPNote = async () => {
    if (!rawTranscription.trim()) return;
    
    setIsProcessing(true);
    console.log('Generating SOAP note from transcription');
    
    // Simulate API processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock formatted SOAP note
    const mockSOAP: SOAPNote = {
      subjective: "Patient presents with chief complaint of persistent headaches for the past 3 days. Describes pain as throbbing, located in bilateral temporal regions. Rates pain as 7/10. Reports associated nausea but no vomiting. No visual changes or aura noted.",
      objective: "Vital signs: BP 132/84, HR 78, RR 16, Temp 98.6°F. Patient appears comfortable, alert and oriented x3. HEENT: PERRLA, no neck stiffness. Neurologic exam grossly normal. No focal deficits noted.",
      assessment: "Primary diagnosis: Tension-type headache. Differential includes migraine without aura, medication overuse headache. Blood pressure slightly elevated, consider monitoring.",
      plan: "1. Ibuprofen 600mg TID x 5 days\n2. Recommend headache diary\n3. RTC in 1 week if no improvement\n4. Follow-up BP check in 2 weeks\n5. Patient education on headache triggers"
    };
    
    setSOAPNote(mockSOAP);
    setIsProcessing(false);
  };

  const copyToClipboard = async () => {
    if (!soapNote) return;
    
    const formatted = `SOAP Note - ${patientName}\nDate: ${visitDate.toLocaleDateString()}\n\nSUBJECTIVE:\n${soapNote.subjective}\n\nOBJECTIVE:\n${soapNote.objective}\n\nASSESSMENT:\n${soapNote.assessment}\n\nPLAN:\n${soapNote.plan}`;
    
    await navigator.clipboard.writeText(formatted);
    console.log('SOAP note copied to clipboard');
  };

  const exportNote = () => {
    console.log('Exporting SOAP note to EHR system');
  };

  useEffect(() => {
    if (rawTranscription) {
      generateSOAPNote();
    }
  }, [rawTranscription]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            SOAP Note
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" data-testid="text-patient-name">
              {patientName}
            </Badge>
            <Badge variant="secondary" data-testid="text-visit-date">
              {visitDate.toLocaleDateString()}
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {!rawTranscription ? (
          <div className="text-center py-8 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p data-testid="text-no-transcription">Start dictating to generate SOAP note</p>
          </div>
        ) : isProcessing ? (
          <div className="text-center py-8">
            <Wand2 className="h-8 w-8 mx-auto mb-4 animate-spin text-primary" />
            <p className="text-muted-foreground" data-testid="text-processing">
              Processing transcription into SOAP format...
            </p>
          </div>
        ) : soapNote ? (
          <div className="space-y-6">
            {/* SOAP Sections */}
            <ScrollArea className="h-96 pr-4">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-primary mb-2">SUBJECTIVE</h3>
                  <p className="text-sm leading-relaxed" data-testid="text-subjective">
                    {soapNote.subjective}
                  </p>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="font-semibold text-primary mb-2">OBJECTIVE</h3>
                  <p className="text-sm leading-relaxed" data-testid="text-objective">
                    {soapNote.objective}
                  </p>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="font-semibold text-primary mb-2">ASSESSMENT</h3>
                  <p className="text-sm leading-relaxed" data-testid="text-assessment">
                    {soapNote.assessment}
                  </p>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="font-semibold text-primary mb-2">PLAN</h3>
                  <div className="text-sm leading-relaxed whitespace-pre-line" data-testid="text-plan">
                    {soapNote.plan}
                  </div>
                </div>
              </div>
            </ScrollArea>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={generateSOAPNote}
                data-testid="button-regenerate"
              >
                <Wand2 className="h-4 w-4 mr-2" />
                Regenerate
              </Button>
              
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={copyToClipboard}
                  data-testid="button-copy"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy
                </Button>
                <Button 
                  size="sm" 
                  onClick={exportNote}
                  data-testid="button-export"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export to EHR
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}