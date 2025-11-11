import { SomeIpMessage, MessageType } from '@/types/someip';

export function getDelayFromPrevious(messages: SomeIpMessage[], index: number): number {
  if (index === 0) return 0;
  
  const curr = parseTime(messages[index].time);
  const prev = parseTime(messages[index - 1].time);
  
  return (curr - prev) / 1000; // Return in seconds
}

export function parseTime(timeStr: string): number {
  // Parse HH:MM:SS.ffffff format
  const parts = timeStr.split(':');
  const hours = parseInt(parts[0]);
  const minutes = parseInt(parts[1]);
  const seconds = parseFloat(parts[2]);
  
  return hours * 3600 + minutes * 60 + seconds;
}

export function formatDelay(seconds: number): string {
  if (seconds < 0.001) return `${(seconds * 1000000).toFixed(0)}μs`;
  if (seconds < 1) return `${(seconds * 1000).toFixed(2)}ms`;
  return `${seconds.toFixed(3)}s`;
}

export function getMessageColor(type: MessageType, isAnomaly?: boolean): string {
  if (isAnomaly) return 'text-red-400';
  
  switch (type) {
    case 'Find':
      return 'text-blue-400';
    case 'Offer':
      return 'text-green-400';
    case 'Subscribe':
      return 'text-cyan-400';
    case 'Unsubscribe':
      return 'text-orange-400';
    case 'StopOffer':
      return 'text-purple-400';
    default:
      return 'text-gray-400';
  }
}

export function getMessageBgColor(type: MessageType, isAnomaly?: boolean): string {
  if (isAnomaly) return 'bg-red-500/20 border-red-500';
  
  switch (type) {
    case 'Find':
      return 'bg-blue-500/20 border-blue-500';
    case 'Offer':
      return 'bg-green-500/20 border-green-500';
    case 'Subscribe':
      return 'bg-cyan-500/20 border-cyan-500';
    case 'Unsubscribe':
      return 'bg-orange-500/20 border-orange-500';
    case 'StopOffer':
      return 'bg-purple-500/20 border-purple-500';
    default:
      return 'bg-gray-500/20 border-gray-500';
  }
}

export function detectAnomalies(messages: SomeIpMessage[]): SomeIpMessage[] {
  const result = [...messages];
  let offerReceived = false;
  let offerIndex = -1;
  
  for (let i = 0; i < result.length; i++) {
    const msg = result[i];
    
    // Track when Offer is received
    if (msg.type === 'Offer') {
      offerReceived = true;
      offerIndex = i;
    }
    
    // Mark Find messages after Offer as anomalies
    if (msg.type === 'Find' && offerReceived && i > offerIndex) {
      result[i] = { ...msg, isAnomaly: true };
    }
    
    // Reset if StopOffer is received
    if (msg.type === 'StopOffer') {
      offerReceived = false;
    }
  }
  
  return result;
}

export function calculateBackoffPattern(messages: SomeIpMessage[]): { expected: number; actual: number; matches: boolean }[] {
  const pattern: { expected: number; actual: number; matches: boolean }[] = [];
  let findCount = 0;
  let lastFindTime = 0;
  
  // Typical exponential backoff: 10ms, 20ms, 40ms, 80ms, 160ms, etc.
  const baseDelay = 0.01; // 10ms
  
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    
    if (msg.type === 'Find') {
      if (findCount > 0) {
        const actual = getDelayFromPrevious(messages, i);
        const expected = baseDelay * Math.pow(2, findCount - 1);
        const matches = Math.abs(actual - expected) < expected * 0.5; // 50% tolerance
        
        pattern.push({ expected, actual, matches });
      }
      findCount++;
      lastFindTime = parseTime(msg.time);
    }
  }
  
  return pattern;
}
