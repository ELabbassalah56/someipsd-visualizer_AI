#!/usr/bin/env python3
"""
SOME/IP-SD Trace Converter
Converts Wireshark-style SOME/IP-SD trace data to JSON format for the visualizer.

Usage:
    python convert_trace_to_json.py input.txt output.json
    python convert_trace_to_json.py --stdin > output.json
"""

import re
import json
import sys
from datetime import datetime
from typing import List, Dict, Optional

def parse_message_type(protocol_info: str) -> str:
    """Extract message type from protocol information."""
    if '[Find]' in protocol_info:
        return 'Find'
    elif '[Offer]' in protocol_info:
        return 'Offer'
    elif '[Subscribe]' in protocol_info:
        return 'Subscribe'
    elif '[Unsubscribe]' in protocol_info or '[StopSubscribe]' in protocol_info:
        return 'Unsubscribe'
    elif '[StopOffer]' in protocol_info:
        return 'StopOffer'
    else:
        return 'Find'  # Default

def parse_trace_line(line: str, line_count: int) -> Optional[Dict]:
    """Parse a single trace line into a message dictionary."""
    # Pattern: line_num timestamp delta session_id src dst protocol length info
    # Example: 561 09:00:34.81522 0.00000 0x000e 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find]
    
    pattern = r'(\d+)\s+([\d:\.]+)\s+([\d\.]+)\s+(0x[0-9a-fA-F]+)\s+([\d\.]+)\s+([\d\.]+)\s+(\S+)\s+(\d+)\s+(.+)'
    match = re.match(pattern, line.strip())
    
    if not match:
        return None
    
    line_num, timestamp, delta, session_id, src, dst, protocol, length, info = match.groups()
    
    msg_type = parse_message_type(info)
    
    # Create message description
    msg_desc = f"{msg_type} Service #{line_count}"
    
    # Detect if this is likely an anomaly (Find after Offer)
    # This will be done by the visualizer's detectAnomalies function
    
    message = {
        "line": int(line_num),
        "time": timestamp,
        "src": src,
        "dst": dst,
        "type": msg_type,
        "msg": msg_desc
    }
    
    # Add optional fields if available
    # You can extend this to parse service ID, instance ID from the trace if available
    
    return message

def detect_phases(messages: List[Dict]) -> List[Dict]:
    """Automatically detect phases in the message sequence."""
    phases = []
    
    if not messages:
        return phases
    
    # Find the first Offer
    offer_index = -1
    for i, msg in enumerate(messages):
        if msg['type'] == 'Offer':
            offer_index = i
            break
    
    if offer_index == -1:
        # No offer found, all is repetition phase
        phases.append({
            "start": 0,
            "end": len(messages) - 1,
            "name": "Repetition Phase",
            "color": "bg-blue-500/20",
            "description": "Client searching for service"
        })
    else:
        # Before offer: Repetition phase
        if offer_index > 0:
            phases.append({
                "start": 0,
                "end": offer_index - 1,
                "name": "Repetition Phase",
                "color": "bg-blue-500/20",
                "description": "Client searching for service"
            })
        
        # Offer received
        phases.append({
            "start": offer_index,
            "end": offer_index,
            "name": "Offer Received",
            "color": "bg-green-500/20",
            "description": "Service discovered (Should stop Finds!)"
        })
        
        # After offer: Check for anomalies
        finds_after_offer = []
        for i in range(offer_index + 1, len(messages)):
            if messages[i]['type'] == 'Find':
                finds_after_offer.append(i)
        
        if finds_after_offer:
            phases.append({
                "start": finds_after_offer[0],
                "end": len(messages) - 1,
                "name": "Continued Finds (Anomaly)",
                "color": "bg-red-500/20",
                "description": "Protocol violation: Find continues after Offer"
            })
    
    return phases

def convert_trace_to_json(trace_text: str, output_file: Optional[str] = None) -> Dict:
    """Convert trace text to JSON format."""
    lines = trace_text.strip().split('\n')
    messages = []
    
    for i, line in enumerate(lines, 1):
        if not line.strip():
            continue
        
        message = parse_trace_line(line, i)
        if message:
            messages.append(message)
    
    # Detect phases
    phases = detect_phases(messages)
    
    # Create the trace data structure
    trace_data = {
        "messages": messages,
        "phases": phases,
        "metadata": {
            "captureDate": datetime.now().strftime("%Y-%m-%d"),
            "source": "Converted from Wireshark trace",
            "description": f"Trace with {len(messages)} messages"
        }
    }
    
    # Output to file or stdout
    json_output = json.dumps(trace_data, indent=2)
    
    if output_file:
        with open(output_file, 'w') as f:
            f.write(json_output)
        print(f"✓ Converted {len(messages)} messages to {output_file}", file=sys.stderr)
    else:
        print(json_output)
    
    return trace_data

def main():
    """Main entry point."""
    if len(sys.argv) < 2:
        print("Usage: python convert_trace_to_json.py <input_file> [output_file]", file=sys.stderr)
        print("       python convert_trace_to_json.py --stdin > output.json", file=sys.stderr)
        sys.exit(1)
    
    if sys.argv[1] == '--stdin':
        trace_text = sys.stdin.read()
        output_file = None
    else:
        input_file = sys.argv[1]
        output_file = sys.argv[2] if len(sys.argv) > 2 else input_file.replace('.txt', '.json')
        
        try:
            with open(input_file, 'r') as f:
                trace_text = f.read()
        except FileNotFoundError:
            print(f"Error: File '{input_file}' not found", file=sys.stderr)
            sys.exit(1)
    
    convert_trace_to_json(trace_text, output_file)

if __name__ == '__main__':
    # Example trace data (can be used for testing)
    EXAMPLE_TRACE = """
561 09:00:34.81522 0.00000 0x000e 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find] 
819 09:00:34.88490 0.00000 0x0041 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find] 
1248 09:00:34.98238 0.00000 0x00a9 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find] 
1698 09:00:35.20145 0.00000 0x010e 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find] 
1728 09:00:35.20145 0.00000 0x000e 10.20.15.255 239.20.0.2 SOME/IP-SD 102 SOME/IP Service Discovery Protocol [Offer] 
2523 09:00:35.64289 0.00000 0x0178 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find] 
3120 09:00:36.52188 0.00000 0x01d8 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find] 
3546 09:00:38.28596 0.00000 0x0231 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find] 
3873 09:00:41.80579 0.00000 0x028d 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find] 
4206 09:00:48.84589 0.00000 0x02e9 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find] 
4812 09:01:02.92474 0.00000 0x0346 10.20.1.99 239.20.0.2 SOME/IP-SD 90 SOME/IP Service Discovery Protocol [Find]
"""
    
    # If run directly with no arguments, process the example
    if len(sys.argv) == 1:
        print("Processing example trace data...", file=sys.stderr)
        convert_trace_to_json(EXAMPLE_TRACE, "example_output.json")
    else:
        main()
