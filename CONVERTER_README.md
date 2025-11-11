# SOME/IP-SD Trace Converter

Python script to convert Wireshark-style SOME/IP-SD trace data into JSON format for the visualizer.

## Features

- Parses Wireshark text export format
- Automatically detects message types (Find, Offer, Subscribe, Unsubscribe, StopOffer)
- Automatically detects protocol phases
- Identifies anomalies (Find messages after Offer)
- Generates JSON compatible with the visualizer

## Usage

### Convert from file:
```bash
python convert_trace_to_json.py input.txt output.json
```

### Convert from stdin:
```bash
cat trace.txt | python convert_trace_to_json.py --stdin > output.json
```

### Test with example data:
```bash
python convert_trace_to_json.py
# Generates example_output.json
```

## Input Format

The script expects Wireshark-style trace lines with the following format:

```
line_num timestamp delta session_id src_ip dst_ip protocol length description
```

Example:
```
561 09:00:34.81522 0.00000 0x000e 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find]
1728 09:00:35.20145 0.00000 0x000e 10.20.15.255 239.20.0.2 SOME/IP-SD 102 SOME/IP Service Discovery Protocol [Offer]
```

## Output Format

Generates JSON with the following structure:

```json
{
  "messages": [
    {
      "line": 561,
      "time": "09:00:34.81522",
      "src": "10.20.1.99",
      "dst": "239.20.0.2",
      "type": "Find",
      "msg": "Find Service #1"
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
    "captureDate": "2025-11-10",
    "source": "Converted from Wireshark trace",
    "description": "Trace with 11 messages"
  }
}
```

## Exporting from Wireshark

1. Open your pcap file in Wireshark
2. Apply filter: `someip.messageid == 0xffff8100` (for SOME/IP-SD)
3. Go to File → Export Packet Dissections → As Plain Text
4. Select "All packets" and "Packet summary line"
5. Save as .txt file
6. Run the converter script on the exported file

## Supported Message Types

- **Find**: Client searching for a service
- **Offer**: Server announcing service availability
- **Subscribe**: Client subscribing to service events
- **Unsubscribe**: Client unsubscribing from service
- **StopOffer**: Server stopping service offering

## Phase Detection

The script automatically detects three phases:

1. **Repetition Phase**: Find messages before Offer
2. **Offer Received**: When the Offer message is received
3. **Continued Finds (Anomaly)**: Find messages after Offer (protocol violation)

## Requirements

- Python 3.6 or higher
- No external dependencies (uses only standard library)
