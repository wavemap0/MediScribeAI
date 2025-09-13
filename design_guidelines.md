# Healthcare Dictation Platform Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from modern healthcare platforms like Epic MyChart and Cerner, combined with productivity tools like Notion for clean documentation interfaces. The design prioritizes clinical workflow efficiency while maintaining HIPAA-compliant visual standards.

## Core Design Elements

### Color Palette
**Primary Colors:**
- Light mode: 220 15% 25% (deep blue-gray for trust and professionalism)
- Dark mode: 220 15% 85% (light blue-gray text)

**Background Colors:**
- Light mode: 0 0% 98% (clinical white with warmth)
- Dark mode: 220 15% 8% (deep professional dark)

**Accent Colors:**
- Success/Active: 142 76% 36% (medical green for recording states)
- Warning: 25 95% 53% (amber for attention states)
- Error: 0 84% 60% (medical red for critical alerts)

### Typography
**Primary Font**: Inter (Google Fonts) for excellent readability in clinical contexts
**Sizes**: text-sm for labels, text-base for body, text-lg for headings, text-2xl for page titles
**Weights**: font-medium for emphasis, font-semibold for headers

### Layout System
**Spacing Units**: Tailwind units of 2, 4, 6, and 8 (p-4, m-6, gap-8)
**Grid**: 12-column responsive grid with consistent gutters
**Containers**: max-w-7xl for main content, max-w-2xl for forms

### Component Library

**Navigation**: 
- Persistent sidebar with medical record access
- Top header with provider info and dictation status indicator

**Dictation Interface**:
- Large, prominent record button (red when recording, green when paused)
- Waveform visualization during active recording
- Time counter and session status indicators
- Quick action buttons for common medical phrases

**Documentation Editor**:
- Split-pane layout: raw transcription left, formatted SOAP note right
- Auto-save indicators and version history
- Template selection dropdown for different visit types
- Export options for EHR integration

**Forms & Inputs**:
- Rounded corners (rounded-md) with subtle shadows
- Clear focus states with accent color borders
- Inline validation with medical context awareness

**Data Display**:
- Card-based layout for patient information
- Timeline view for visit history
- Clean tables for structured medical data

### Clinical-Specific Design Considerations

**Recording States**:
- Idle: Subtle blue glow on record button
- Recording: Pulsing red indicator with waveform
- Processing: Loading animation with transcription preview
- Complete: Green checkmark with formatted output

**SOAP Note Formatting**:
- Clear section dividers (Subjective, Objective, Assessment, Plan)
- Collapsible sections for lengthy transcriptions
- Highlight important medical terms and dosages
- Quick edit capabilities for provider corrections

**Security Indicators**:
- HIPAA compliance badges
- Encrypted session indicators
- Patient consent status displays
- Audit trail timestamps

### Responsive Behavior
- Mobile: Stack dictation controls vertically, simplified interface
- Tablet: Side-by-side transcription and formatting panels
- Desktop: Full multi-pane layout with expanded toolbars

### Accessibility
- High contrast mode support for clinical environments
- Keyboard shortcuts for hands-free operation during examinations
- Screen reader optimization for transcribed content
- Large touch targets for mobile dictation controls

This design system balances clinical professionalism with modern usability, ensuring providers can efficiently document patient visits while maintaining the trusted, secure feeling essential in healthcare applications.