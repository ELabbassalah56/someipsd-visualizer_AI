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
    elif '[Subscribe]' in protocol_info and '[SubscribeAck]' not in protocol_info:
        return 'Subscribe'
    elif '[SubscribeAck]' in protocol_info:
        return 'SubscribeAck'
    elif '[Unsubscribe]' in protocol_info or '[StopSubscribe]' in protocol_info:
        return 'Unsubscribe'
    elif '[StopOffer]' in protocol_info:
        return 'StopOffer'
    else:
        return 'Unknown'

def parse_trace_line(line: str, line_count: int) -> Optional[Dict]:
    """Parse a single trace line into a message dictionary."""
    # Support both space and tab separators
    # Pattern: line_num timestamp delta session_id src dst protocol length info
    
    # First try tab-separated format
    parts = line.strip().split('\t')
    if len(parts) >= 9:
        line_num, timestamp, delta, session_id, src, dst, protocol, length = parts[:8]
        info = '\t'.join(parts[8:])  # Rejoin in case info has tabs
    else:
        # Try space-separated format
        pattern = r'(\d+)\s+([\d:\.]+)\s+([\d\.]+s?)\s+(0x[0-9a-fA-F]+)\s+([\d\.]+)\s+([\d\.]+)\s+(\S+)\s+(\d+)\s+(.+)'
        match = re.match(pattern, line.strip())
        
        if not match:
            print(f"Warning: Could not parse line {line_count}: {line[:50]}...", file=sys.stderr)
            return None
        
        line_num, timestamp, delta, session_id, src, dst, protocol, length, info = match.groups()
    
    # Skip non-SOME/IP-SD lines
    if 'SOME/IP' not in protocol:
        return None
    
    msg_type = parse_message_type(info)
    
    # Create message description
    msg_desc = f"{msg_type} Service #{line_count}"
    
    message = {
        "line": int(line_num),
        "time": timestamp,
        "src": src,
        "dst": dst,
        "type": msg_type,
        "msg": msg_desc
    }
    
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
    
    if not messages:
        print("Error: No valid messages parsed from input!", file=sys.stderr)
        sys.exit(1)
    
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
    main()