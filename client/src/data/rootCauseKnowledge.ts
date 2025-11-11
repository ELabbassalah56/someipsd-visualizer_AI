import { RootCause, DiagnosticNode } from '@/types/rootcause';

export const rootCauses: Record<string, RootCause> = {
  'offer-not-matching': {
    id: 'offer-not-matching',
    title: 'Offer Message Not Matching Find Criteria',
    description: 'The received Offer does not match the Find criteria (Service ID, Instance ID, or Version mismatch), causing the client to ignore it and continue searching.',
    likelihood: 'high',
    category: 'configuration',
    autosar_refs: [
      'AUTOSAR_SWS_ServiceDiscovery - Section 4.1.2.3: Service Entry Matching',
      'PRS_SOMEIPSD_00510: Client SHALL only accept Offers matching Service ID',
      'PRS_SOMEIPSD_00511: Client SHALL check Major Version compatibility',
      'PRS_SOMEIPSD_00512: Instance ID 0xFFFF means ANY instance'
    ],
    diagnostic_steps: [
      'Compare Service ID in Find vs Offer messages',
      'Check Instance ID: Find uses 0xFFFF (ANY) vs Offer specific instance',
      'Verify Major/Minor version compatibility',
      'Check if Endpoint Options are present in Offer'
    ],
    remediation: [
      'Ensure server offers the exact Service ID being searched',
      'Verify version compatibility (Major version must match)',
      'Check that Offer includes valid IPv4/IPv6 Endpoint Options',
      'Review service configuration in ARXML files'
    ],
    evidence_indicators: [
      'Different Service IDs in Find and Offer',
      'Version mismatch (Major version differs)',
      'Missing Endpoint Options in Offer',
      'Instance ID mismatch when client searches for specific instance'
    ]
  },
  
  'race-condition': {
    id: 'race-condition',
    title: 'Race Condition in State Machine',
    description: 'Find message #5 was already scheduled before Offer was processed. The state machine failed to cancel the scheduled transmission.',
    likelihood: 'high',
    category: 'timing',
    autosar_refs: [
      'AUTOSAR_SWS_ServiceDiscovery - Section 4.2.1: Client State Machine',
      'PRS_SOMEIPSD_00520: Client SHALL transition from Repetition to Main Phase',
      'PRS_SOMEIPSD_00521: Scheduled Find messages SHALL be cancelled upon Offer receipt',
      'PRS_SOMEIPSD_00419: Exponential back-off during Repetition Phase'
    ],
    diagnostic_steps: [
      'Check exact timestamps of Find #4, Offer, and Find #5',
      'Verify if they occurred in the same time quantum',
      'Analyze inter-message delays for exponential back-off pattern',
      'Check if timer cancellation logic is implemented'
    ],
    remediation: [
      'Implement atomic state transition with timer cancellation',
      'Add mutex/lock protection for state machine transitions',
      'Cancel all pending Find timers before transitioning to Main Phase',
      'Review timer management in SD module implementation'
    ],
    evidence_indicators: [
      'Offer and subsequent Find have identical or very close timestamps',
      'Only first Find after Offer is anomalous, rest follow pattern',
      'Exponential back-off pattern continues after Offer',
      'Timing suggests pre-scheduled transmission'
    ]
  },
  
  'missing-endpoint': {
    id: 'missing-endpoint',
    title: 'Missing or Invalid Endpoint Option',
    description: 'Offer message lacks required IPv4/IPv6 Endpoint Option, making it impossible for client to establish connection.',
    likelihood: 'medium',
    category: 'configuration',
    autosar_refs: [
      'AUTOSAR_SWS_ServiceDiscovery - Section 4.1.2.4: Endpoint Options',
      'PRS_SOMEIPSD_00530: Offer SHALL include at least one Endpoint Option',
      'PRS_SOMEIPSD_00531: IPv4 Endpoint Option format',
      'PRS_SOMEIPSD_00532: IPv6 Endpoint Option format'
    ],
    diagnostic_steps: [
      'Inspect Offer message payload for Endpoint Options',
      'Verify Option Type (0x04 for IPv4, 0x06 for IPv6)',
      'Check if IP address and port are valid',
      'Confirm transport protocol (TCP/UDP) is correct'
    ],
    remediation: [
      'Add IPv4 or IPv6 Endpoint Option to Offer configuration',
      'Verify network interface configuration on server',
      'Check SOME/IP port configuration in ARXML',
      'Ensure firewall allows configured port'
    ],
    evidence_indicators: [
      'Offer message size smaller than expected',
      'No Endpoint Option visible in packet dissection',
      'Client logs show "no valid endpoint" error',
      'Subscribe messages are never sent'
    ]
  },
  
  'ttl-expired': {
    id: 'ttl-expired',
    title: 'Offer TTL Expired Before Processing',
    description: 'The Offer message had a very short TTL and expired before the client could process it.',
    likelihood: 'low',
    category: 'configuration',
    autosar_refs: [
      'AUTOSAR_SWS_ServiceDiscovery - Section 4.1.2.2: TTL Field',
      'PRS_SOMEIPSD_00540: TTL indicates service availability duration',
      'PRS_SOMEIPSD_00541: TTL=0 means service stopped',
      'PRS_SOMEIPSD_00542: Recommended minimum TTL is 3 seconds'
    ],
    diagnostic_steps: [
      'Check TTL field in Offer message',
      'Verify processing delay on client side',
      'Check if TTL is too short for network conditions',
      'Review service availability configuration'
    ],
    remediation: [
      'Increase TTL value in server configuration (min 3 seconds)',
      'Optimize client processing to reduce latency',
      'Review network delay and jitter',
      'Use appropriate TTL for service stability'
    ],
    evidence_indicators: [
      'TTL field in Offer is very small (< 1 second)',
      'Processing delay visible in timestamps',
      'Client receives Offer but doesn\'t react',
      'No error logs indicating mismatch'
    ]
  },
  
  'state-machine-bug': {
    id: 'state-machine-bug',
    title: 'Client State Machine Implementation Bug',
    description: 'Software bug in client\'s Service Discovery state machine prevents proper transition from Repetition Phase to Main Phase.',
    likelihood: 'medium',
    category: 'implementation',
    autosar_refs: [
      'AUTOSAR_SWS_ServiceDiscovery - Section 4.2: State Machines',
      'PRS_SOMEIPSD_00550: Client state machine phases',
      'PRS_SOMEIPSD_00551: Repetition Phase behavior',
      'PRS_SOMEIPSD_00552: Main Phase behavior (no cyclic Find)'
    ],
    diagnostic_steps: [
      'Review client SD module source code',
      'Check state transition logic upon Offer receipt',
      'Verify flag/variable updates in state machine',
      'Test with different service configurations'
    ],
    remediation: [
      'Fix state machine transition logic',
      'Add proper Offer processing handler',
      'Implement unit tests for state transitions',
      'Review AUTOSAR compliance of SD implementation',
      'Update to latest version of SD stack if available'
    ],
    evidence_indicators: [
      'Pattern repeats across different services',
      'Always same number of anomalous Finds',
      'No correlation with timing or configuration',
      'Other clients work correctly with same server'
    ]
  },
  
  'multicast-filtering': {
    id: 'multicast-filtering',
    title: 'Multicast Filtering or Routing Issue',
    description: 'Network infrastructure filters or drops multicast Offer messages, preventing client from receiving them.',
    likelihood: 'low',
    category: 'network',
    autosar_refs: [
      'AUTOSAR_SWS_ServiceDiscovery - Section 3.1: Multicast Communication',
      'PRS_SOMEIPSD_00560: Default multicast address 239.x.x.x',
      'PRS_SOMEIPSD_00561: IGMP membership required',
      'PRS_SOMEIPSD_00562: Switch must support multicast forwarding'
    ],
    diagnostic_steps: [
      'Capture traffic on both client and server',
      'Check if Offer appears on server side but not client',
      'Verify IGMP membership on client interface',
      'Check switch/router multicast configuration'
    ],
    remediation: [
      'Enable IGMP snooping on network switches',
      'Configure multicast routing properly',
      'Verify client joins multicast group (239.x.x.x)',
      'Check firewall rules for multicast traffic',
      'Use unicast SD as alternative if multicast unavailable'
    ],
    evidence_indicators: [
      'Offer visible on server network capture',
      'Offer not visible on client network capture',
      'Other multicast traffic also affected',
      'Works on direct connection, fails through switch'
    ]
  }
};

export const diagnosticTree: DiagnosticNode[] = [
  {
    id: 'start',
    question: 'Does the Offer message appear in the network capture?',
    yes: 'offer-received',
    no: 'offer-not-sent'
  },
  {
    id: 'offer-received',
    question: 'Do Service IDs match between Find and Offer?',
    yes: 'service-id-match',
    no: 'service-id-mismatch'
  },
  {
    id: 'service-id-mismatch',
    question: 'Is this expected behavior (searching for different service)?',
    yes: 'no-issue',
    conclusion: rootCauses['offer-not-matching']
  },
  {
    id: 'service-id-match',
    question: 'Do the timestamps of Offer and next Find occur at nearly the same time?',
    yes: 'timing-issue',
    no: 'not-timing'
  },
  {
    id: 'timing-issue',
    question: 'Was Find #5 likely pre-scheduled before Offer arrived?',
    yes: 'race-condition-likely',
    no: 'not-timing'
  },
  {
    id: 'race-condition-likely',
    question: 'Does the exponential back-off pattern continue after Offer?',
    yes: 'race-confirmed',
    conclusion: rootCauses['race-condition']
  },
  {
    id: 'not-timing',
    question: 'Does the Offer message include valid Endpoint Options?',
    yes: 'endpoint-present',
    no: 'endpoint-missing'
  },
  {
    id: 'endpoint-missing',
    question: 'Can you verify Endpoint Option in packet dissection?',
    conclusion: rootCauses['missing-endpoint']
  },
  {
    id: 'endpoint-present',
    question: 'Is the Offer TTL very short (< 1 second)?',
    yes: 'ttl-issue',
    no: 'implementation-issue'
  },
  {
    id: 'ttl-issue',
    question: 'Is there processing delay on client side?',
    conclusion: rootCauses['ttl-expired']
  },
  {
    id: 'implementation-issue',
    question: 'Does this issue occur with multiple different services?',
    yes: 'systematic-bug',
    no: 'specific-config'
  },
  {
    id: 'systematic-bug',
    question: 'Do other clients work correctly with the same server?',
    yes: 'client-bug',
    conclusion: rootCauses['state-machine-bug']
  },
  {
    id: 'offer-not-sent',
    question: 'Is Offer visible on server-side capture but not client-side?',
    yes: 'network-issue',
    no: 'server-not-offering'
  },
  {
    id: 'network-issue',
    question: 'Is multicast routing configured correctly?',
    conclusion: rootCauses['multicast-filtering']
  }
];
