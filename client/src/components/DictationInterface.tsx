import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Square, Pause, Play, AlertCircle } from "lucide-react";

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
  const [isSupported, setIsSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const intervalRef = useRef<NodeJS.Timeout>();
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isListeningRef = useRef(false);
  const isRecordingRef = useRef(false);
  const isPausedRef = useRef(false);

  // Initialize speech recognition once
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      
      if (!SpeechRecognition) {
        setIsSupported(false);
        setError("Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
        return;
      }
      
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event) => {
        let finalTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          }
        }
        
        if (finalTranscript) {
          setTranscriptionText(prev => {
            const newText = prev + ' ' + finalTranscript;
            onTranscriptionUpdate?.(newText);
            return newText;
          });
        }
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        isListeningRef.current = false;
        
        if (event.error === 'no-speech') {
          setError("No speech detected. Please try speaking closer to the microphone.");
        } else if (event.error === 'not-allowed') {
          setError("Microphone access denied. Please allow microphone access and try again.");
        } else {
          setError(`Speech recognition error: ${event.error}`);
        }
      };
      
      recognition.onend = () => {
        isListeningRef.current = false;
        // Auto-restart recognition if we're still recording and not paused
        if (isRecordingRef.current && !isPausedRef.current) {
          setTimeout(() => {
            if (isRecordingRef.current && !isPausedRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
                isListeningRef.current = true;
              } catch (e) {
                console.warn('Failed to restart recognition:', e);
              }
            }
          }, 100);
        }
      };
      
      recognition.onstart = () => {
        isListeningRef.current = true;
        setError(null);
      };
      
      recognitionRef.current = recognition;
    }
    
    return () => {
      if (recognitionRef.current && isListeningRef.current) {
        recognitionRef.current.stop();
        isListeningRef.current = false;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []); // Empty dependency array - initialize only once

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    if (!isSupported || !recognitionRef.current) {
      setError("Speech recognition is not available");
      return;
    }
    
    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      console.log('Starting dictation recording');
      setError(null);
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);
      setTranscriptionText("");
      
      // Update refs for stable state access
      isRecordingRef.current = true;
      isPausedRef.current = false;
      
      // Start timer
      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      // Start speech recognition if not already listening
      if (!isListeningRef.current) {
        try {
          recognitionRef.current.start();
        } catch (error) {
          console.warn('Recognition already started or error:', error);
        }
      }
      
      onRecordingStateChange?.(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      setError("Microphone access denied. Please allow microphone access and try again.");
      setIsRecording(false);
    }
  };

  const pauseRecording = () => {
    console.log('Pausing dictation recording');
    setIsPaused(true);
    isPausedRef.current = true;
    
    // Stop timer
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Stop speech recognition
    if (recognitionRef.current && isListeningRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.warn('Error stopping recognition:', error);
      }
    }
  };

  const resumeRecording = () => {
    if (!recognitionRef.current || !isRecording) return;
    
    console.log('Resuming dictation recording');
    setIsPaused(false);
    isPausedRef.current = false;
    setError(null);
    
    // Resume timer
    intervalRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
    
    // Resume speech recognition if not already listening
    if (!isListeningRef.current) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.warn('Error resuming recognition:', error);
        setError("Failed to resume recording. Please try again.");
      }
    }
  };

  const stopRecording = () => {
    console.log('Stopping dictation recording');
    setIsRecording(false);
    setIsPaused(false);
    
    // Update refs to stop auto-restart
    isRecordingRef.current = false;
    isPausedRef.current = false;
    
    // Stop timer
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Stop speech recognition
    if (recognitionRef.current && isListeningRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.warn('Error stopping recognition:', error);
      }
    }
    
    onRecordingStateChange?.(false);
  };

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

        {/* Error Display */}
        {error && (
          <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-4 w-4" />
              <p className="text-sm font-medium">Recording Error</p>
            </div>
            <p className="text-sm text-destructive/80 mt-1" data-testid="text-error-message">{error}</p>
          </div>
        )}

        {/* Browser Support Warning */}
        {!isSupported && (
          <div className="p-4 bg-warning/10 border border-warning/20 rounded-md">
            <div className="flex items-center gap-2 text-warning">
              <AlertCircle className="h-4 w-4" />
              <p className="text-sm font-medium">Browser Not Supported</p>
            </div>
            <p className="text-sm text-warning/80 mt-1">
              Speech recognition requires Chrome, Edge, or Safari. Firefox is not supported.
            </p>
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