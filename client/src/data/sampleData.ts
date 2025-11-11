import { TraceData } from '@/types/someip';

export const sampleTraceData: TraceData = {
  messages: [
    // Initial Find sequence
    { line: 561, time: '09:00:34.815220', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #1' },
    { line: 819, time: '09:00:34.884900', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #2' },
    { line: 1248, time: '09:00:34.982380', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #3' },
    { line: 1698, time: '09:00:35.201450', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #4' },
    
    // Offer received
    { line: 1728, time: '09:00:35.201450', src: '10.20.15.255', dst: '239.20.0.2', type: 'Offer', serviceId: '0x1234', instanceId: '0x0001', majorVersion: 1, minorVersion: 0, msg: 'Offer Service (Should Stop Finds!)' },
    
    // Subscribe to the offered service
    { line: 1850, time: '09:00:35.301200', src: '10.20.1.99', dst: '10.20.15.255', type: 'Subscribe', serviceId: '0x1234', instanceId: '0x0001', msg: 'Subscribe to Service' },
    
    // Anomalous continued Finds
    { line: 2523, time: '09:00:35.642890', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #5 (ANOMALY!)', isAnomaly: true },
    { line: 3120, time: '09:00:36.521880', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #6 (ANOMALY!)', isAnomaly: true },
    { line: 3546, time: '09:00:38.285960', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #7 (ANOMALY!)', isAnomaly: true },
    
    // Unsubscribe
    { line: 3700, time: '09:00:40.100000', src: '10.20.1.99', dst: '10.20.15.255', type: 'Unsubscribe', serviceId: '0x1234', instanceId: '0x0001', msg: 'Unsubscribe from Service' },
    
    // More anomalous Finds
    { line: 3873, time: '09:00:41.805790', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #8 (ANOMALY!)', isAnomaly: true },
    { line: 4206, time: '09:00:48.845890', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #9 (ANOMALY!)', isAnomaly: true },
    
    // Service stops offering
    { line: 4500, time: '09:00:55.000000', src: '10.20.15.255', dst: '239.20.0.2', type: 'StopOffer', serviceId: '0x1234', instanceId: '0x0001', msg: 'Stop Offering Service' },
    
    { line: 4812, time: '09:01:02.924740', src: '10.20.1.99', dst: '239.20.0.2', type: 'Find', serviceId: '0x1234', instanceId: '0xFFFF', msg: 'Find Service #10 (ANOMALY!)', isAnomaly: true }
  ],
  phases: [
    { start: 0, end: 3, name: 'Repetition Phase', color: 'bg-blue-500/20', description: 'Client searching for service' },
    { start: 4, end: 5, name: 'Offer & Subscribe', color: 'bg-green-500/20', description: 'Service discovered and subscribed' },
    { start: 6, end: 9, name: 'Anomaly - Continued Finds', color: 'bg-red-500/20', description: 'Protocol violation: Find continues after Offer' },
    { start: 10, end: 12, name: 'Service Stopped', color: 'bg-orange-500/20', description: 'Service unsubscribed and stopped' },
    { start: 13, end: 13, name: 'Post-Stop Anomaly', color: 'bg-red-500/20', description: 'Continued Find after service stopped' }
  ],
  metadata: {
    captureDate: '2024-01-15',
    source: 'Sample SOME/IP-SD trace',
    description: 'Demonstrates Find/Offer/Subscribe/Unsubscribe behavior with protocol violations'
  }
};
