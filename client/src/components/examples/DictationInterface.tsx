import DictationInterface from '../DictationInterface';

export default function DictationInterfaceExample() {
  return (
    <DictationInterface 
      onTranscriptionUpdate={(text) => console.log('Transcription updated:', text)}
      onRecordingStateChange={(isRecording) => console.log('Recording state:', isRecording)}
    />
  );
}