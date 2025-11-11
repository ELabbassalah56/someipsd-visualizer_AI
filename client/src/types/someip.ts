export type MessageType = 'Find' | 'Offer' | 'Subscribe' | 'Unsubscribe' | 'StopOffer';

export interface SomeIpMessage {
  line?: number;
  time: string;
  src: string;
  dst: string;
  type: MessageType;
  serviceId?: string;
  instanceId?: string;
  majorVersion?: number;
  minorVersion?: number;
  msg: string;
  isAnomaly?: boolean;
}

export interface Phase {
  start: number;
  end: number;
  name: string;
  color: string;
  description?: string;
}

export interface TraceData {
  messages: SomeIpMessage[];
  phases?: Phase[];
  metadata?: {
    captureDate?: string;
    source?: string;
    description?: string;
  };
}
