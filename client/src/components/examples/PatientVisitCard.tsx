import PatientVisitCard from '../PatientVisitCard';

export default function PatientVisitCardExample() {
  return (
    <div className="space-y-4 max-w-md">
      <PatientVisitCard
        patientName="Sarah Johnson" 
        patientId="PT-2024-001"
        visitType="Annual Physical"
        appointmentTime={new Date('2024-03-15T10:30:00')}
        chiefComplaint="Routine annual checkup and medication review"
        status="scheduled"
        onStartDictation={() => console.log('Start dictation clicked')}
      />
      
      <PatientVisitCard
        patientName="Michael Chen"
        patientId="PT-2024-002" 
        visitType="Follow-up"
        appointmentTime={new Date('2024-03-15T11:00:00')}
        chiefComplaint="Persistent headaches, follow-up on treatment"
        status="in-progress"
        onStartDictation={() => console.log('Continue dictation clicked')}
      />
      
      <PatientVisitCard
        patientName="Emily Davis"
        patientId="PT-2024-003"
        visitType="Consultation" 
        appointmentTime={new Date('2024-03-14T14:30:00')}
        chiefComplaint="Back pain after lifting injury"
        status="completed"
        onViewNotes={() => console.log('View notes clicked')}
      />
    </div>
  );
}