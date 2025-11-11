# SOME/IP-SD Protocol Visualizer

A comprehensive web-based tool for visualizing SOME/IP Service Discovery (SOME/IP-SD) protocol behaviors, including Find, Offer, Subscribe, Unsubscribe, and StopOffer message exchanges with real-time anomaly detection.

## Features

### Core Visualization
- **Interactive Timeline**: Visual representation of message flows between Client, Server, and Multicast endpoints
- **Message Type Support**: Complete support for all SOME/IP-SD message types:
  - **Find**: Client searches for a service
  - **Offer**: Server announces service availability
  - **Subscribe**: Client subscribes to service events
  - **Unsubscribe**: Client unsubscribes from service
  - **StopOffer**: Server stops offering service

### Playback Controls
- Play/Pause animation with adjustable speed (0.5x, 1x, 2x, 4x)
- Step-by-step navigation (forward/backward)
- Progress slider for jumping to specific messages
- Reset functionality to restart visualization

### Analysis Features
- **Anomaly Detection**: Automatically detects protocol violations (e.g., continued Find messages after Offer received)
- **Statistics Dashboard**: Real-time metrics including:
  - Total message counts by type
  - Anomaly count
  - Time span analysis
  - Message rate calculation
- **Phase Detection**: Identifies and highlights different protocol phases:
  - Repetition Phase
  - Offer & Subscribe Phase
  - Anomaly phases
  - Service Stopped phases

### Data Management
- **Import**: Load trace data from JSON files
- **Export**: Save current trace data to JSON format
- **Sample Data**: Pre-loaded example demonstrating protocol violations
- **Reset**: Clear and reload sample data

### Root Cause Analysis with AI Knowledge Base Integration

The visualizer includes an advanced root cause analysis system that automatically detects protocol anomalies and suggests possible causes ranked by likelihood. Each root cause includes:
- Evidence indicators from the trace
- AUTOSAR specification references
- Step-by-step diagnostic procedures
- Remediation guidance

**Integration with NotebookLM**: The tool can be configured to link directly to your AUTOSAR documentation knowledge base in Google NotebookLM. This allows you to leverage AI-powered insights from your uploaded specification documents for deeper analysis.

To use this feature:
1. Upload your AUTOSAR SOME/IP-SD specification PDFs to NotebookLM
2. Update the `notebookLmUrl` prop in `client/src/pages/Home.tsx` with your notebook URL
3. Click "Open Knowledge Base" in the Root Cause tab to access AI-powered analysis

### Sequence Diagram View

In addition to the timeline view, the visualizer provides a UML-style sequence diagram with:
- Vertical lifelines for each participant (Client, Server, Multicast)
- Horizontal message arrows showing direction and timing
- Activation boxes indicating when participants are active
- Color-coded message types
- Anomaly indicators with visual warnings

### User Interface
- **Dark Theme**: Professional technical aesthetic with color-coded message types
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Tabbed Interface**: 
  1. **Timeline**: Horizontal swimlane visualization
  2. **Sequence Diagram**: UML-style sequence diagram with lifelines
  3. **Message Details**: Detailed message table with all fields
  4. **Root Cause**: AI-powered diagnostic analysis with AUTOSAR references
  5. **Legend & Spec**: Message type legend and AUTOSAR specification reference
- **Real-time Updates**: Statistics and phase indicators update as playback progresses

## JSON Data Format

The visualizer accepts trace data in the following JSON format:

```json
{
  "messages": [
    {
      "line": 561,
      "time": "09:00:34.815220",
      "src": "10.20.1.99",
      "dst": "239.20.0.2",
      "type": "Find",
      "serviceId": "0x1234",
      "instanceId": "0xFFFF",
      "majorVersion": 1,
      "minorVersion": 0,
      "msg": "Find Service #1",
      "isAnomaly": false
    }
  ],
  "phases": [
    {
      "start": 0,
      "end": 3,
      "name": "Repetition Phase",
      "color": "bg-blue-500/20",
      "description": "Client searching for service"
    }
  ],
  "metadata": {
    "captureDate": "2024-01-15",
    "source": "Network capture",
    "description": "Description of the trace"
  }
}
```

### Required Fields

**Message Object:**
- `time` (string): Timestamp in HH:MM:SS.ffffff format
- `src` (string): Source IP address
- `dst` (string): Destination IP address
- `type` (string): Message type - one of: "Find", "Offer", "Subscribe", "Unsubscribe", "StopOffer"
- `msg` (string): Human-readable message description

**Optional Fields:**
- `line` (number): Line number from original trace
- `serviceId` (string): SOME/IP Service ID (hex format)
- `instanceId` (string): SOME/IP Instance ID (hex format)
- `majorVersion` (number): Service major version
- `minorVersion` (number): Service minor version
- `isAnomaly` (boolean): Manual anomaly flag (auto-detected if not provided)

**Phases Array (optional):**
- `start` (number): Starting message index
- `end` (number): Ending message index
- `name` (string): Phase name
- `color` (string): Tailwind CSS color class
- `description` (string): Phase description

## AUTOSAR Specification Compliance

The visualizer is based on the AUTOSAR SOME/IP-SD specification and detects violations such as:

1. **Continued Find after Offer**: Client SHALL stop sending Find entries after receiving corresponding Offer entries
2. **State Transition**: Client must jump from Repetition Phase to Main Phase immediately upon receiving Offer
3. **Main Phase Rule**: Cyclic Find messages are NOT allowed in Main Phase

## Use Cases

### Network Debugging
- Identify protocol violations in SOME/IP-SD implementations
- Analyze timing issues and race conditions
- Verify correct state machine transitions

### Education & Training
- Demonstrate SOME/IP-SD protocol behavior
- Visualize message exchange patterns
- Understand AUTOSAR specification requirements

### Testing & Validation
- Validate ECU implementations
- Test service discovery scenarios
- Verify subscription management

## Development

### Technology Stack
- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui
- **Build Tool**: Vite

### Project Structure
```
client/
  src/
    components/       # Reusable UI components
      Timeline.tsx
      SequenceDiagram.tsx
      PlaybackControls.tsx
      PhaseIndicator.tsx
      MessageDetails.tsx
      RootCauseAnalysis.tsx
      Statistics.tsx
      Legend.tsx
      DataManager.tsx
    data/            # Sample data and knowledge base
      sampleData.ts
      rootCauseKnowledge.ts
    lib/             # Utility functions
      messageUtils.ts
    types/           # TypeScript type definitions
      someip.ts
      rootcause.ts
    pages/           # Page components
      Home.tsx
```

### Python Converter Script

Included in the project is `convert_trace_to_json.py`, a standalone Python script that converts Wireshark-style SOME/IP-SD traces to the JSON format required by the visualizer.

**Usage:**
```bash
# Convert from file
python convert_trace_to_json.py input.txt output.json

# Convert from stdin
echo "your trace data" | python convert_trace_to_json.py --stdin > output.json

# Test with built-in example
python convert_trace_to_json.py
```

See `CONVERTER_README.md` for detailed usage instructions.

### Running Locally
```bash
cd client
pnpm install
pnpm dev
```

## License

This tool is provided as-is for educational and debugging purposes.

## Acknowledgments

Based on AUTOSAR SOME/IP Service Discovery specification and inspired by real-world automotive network debugging scenarios.
