export interface RootCause {
  id: string;
  title: string;
  description: string;
  likelihood: 'high' | 'medium' | 'low';
  category: 'timing' | 'configuration' | 'implementation' | 'network';
  autosar_refs: string[];
  diagnostic_steps: string[];
  remediation: string[];
  evidence_indicators: string[];
}

export interface DiagnosticNode {
  id: string;
  question: string;
  yes?: string; // Next node ID
  no?: string;  // Next node ID
  conclusion?: RootCause; // If this is a leaf node
}
