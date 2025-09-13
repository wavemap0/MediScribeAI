import SOAPNoteFormatter from '../SOAPNoteFormatter';

export default function SOAPNoteFormatterExample() {
  const mockTranscription = "Patient complains of headache for 3 days, throbbing pain, 7 out of 10 severity. Blood pressure elevated. Physical exam normal. Recommend ibuprofen and follow up.";
  
  return (
    <SOAPNoteFormatter 
      rawTranscription={mockTranscription}
      patientName="Sarah Johnson"
      visitDate={new Date()}
    />
  );
}