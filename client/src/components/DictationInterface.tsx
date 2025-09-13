import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Square, Pause, Play } from "lucide-react";

interface DictationInterfaceProps {
  onTranscriptionUpdate?: (text: string) => void;
  onRecordingStateChange?: (isRecording: boolean) => void;
}

export default function DictationInterface({ 
  onTranscriptionUpdate, 
  onRecordingStateChange 
}: DictationInterfaceProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [transcriptionText, setTranscriptionText] = useState("");
  const intervalRef = useRef<NodeJS.Timeout>();

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = () => {
    console.log('Starting dictation recording');
    setIsRecording(true);
    setIsPaused(false);
    setRecordingTime(0);
    setTranscriptionText("");
    
    // Mock transcription updates
    intervalRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
      
      // Simulate real-time transcription //todo: remove mock functionality
      if (Math.random() > 0.7) {
        const mockPhrases = [
          "Patient presents with chief complaint of...",
          "Blood pressure is elevated at...",
          "Physical examination reveals...",
          "Assessment shows signs of...",
          "Plan includes medication adjustment..."
        ];
        const newText = transcriptionText + " " + mockPhrases[Math.floor(Math.random() * mockPhrases.length)];
        setTranscriptionText(newText);
        onTranscriptionUpdate?.(newText);
      }
    }, 1000);
    
    onRecordingStateChange?.(true);
  };

  const pauseRecording = () => {
    console.log('Pausing dictation recording');
    setIsPaused(true);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const resumeRecording = () => {
    console.log('Resuming dictation recording');
    setIsPaused(false);
    intervalRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  };

  const stopRecording = () => {
    console.log('Stopping dictation recording');
    setIsRecording(false);
    setIsPaused(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    onRecordingStateChange?.(false);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Mic className="h-5 w-5" />
          Clinical Dictation
        </CardTitle>
        <div className="flex items-center justify-center gap-4">
          <Badge 
            variant={isRecording ? (isPaused ? "secondary" : "destructive") : "outline"}
            data-testid="status-recording"
          >
            {isRecording ? (isPaused ? "Paused" : "Recording") : "Ready"}
          </Badge>
          <span className="text-lg font-mono text-muted-foreground" data-testid="text-recording-time">
            {formatTime(recordingTime)}
          </span>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Recording Controls */}
        <div className="flex items-center justify-center gap-4">
          {!isRecording ? (
            <Button
              size="lg"
              onClick={startRecording}
              className="h-16 w-16 rounded-full bg-destructive hover:bg-destructive/90"
              data-testid="button-start-recording"
            >
              <Mic className="h-6 w-6" />
            </Button>
          ) : (
            <div className="flex items-center gap-4">
              <Button
                size="lg"
                variant="outline"
                onClick={isPaused ? resumeRecording : pauseRecording}
                className="h-12 w-12 rounded-full"
                data-testid="button-pause-resume"
              >
                {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </Button>
              
              <Button
                size="lg"
                variant="outline"
                onClick={stopRecording}
                className="h-12 w-12 rounded-full"
                data-testid="button-stop-recording"
              >
                <Square className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Visual Feedback */}
        {isRecording && !isPaused && (
          <div className="flex items-center justify-center space-x-1" data-testid="waveform-display">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="bg-destructive rounded-full animate-pulse"
                style={{
                  width: '4px',
                  height: `${Math.random() * 20 + 10}px`,
                  animationDelay: `${i * 100}ms`
                }}
              />
            ))}
          </div>
        )}

        {/* Live Transcription */}
        {transcriptionText && (
          <div className="p-4 bg-muted rounded-md">
            <p className="text-sm text-muted-foreground mb-2">Live Transcription:</p>
            <p className="text-sm" data-testid="text-live-transcription">{transcriptionText}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}