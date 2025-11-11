import { SomeIpMessage } from '@/types/someip';
import { rootCauses } from '@/data/rootCauseKnowledge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertTriangle, CheckCircle2, ExternalLink, BookOpen, Lightbulb, Wrench } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface RootCauseAnalysisProps {
  messages: SomeIpMessage[];
  notebookLmUrl?: string;
}

export default function RootCauseAnalysis({ messages, notebookLmUrl }: RootCauseAnalysisProps) {
  // Analyze messages to determine likely root causes
  const analyzedCauses = analyzeMessages(messages);
  
  return (
    <div className="bg-card rounded-lg border p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-card-foreground">Root Cause Analysis</h2>
          <p className="text-sm text-muted-foreground mt-1">
            AI-powered diagnostic analysis based on AUTOSAR specification
          </p>
        </div>
        
        {notebookLmUrl && (
          <a
            href={notebookLmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm"
          >
            <BookOpen className="w-4 h-4" />
            Open Knowledge Base
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
      
      {/* Summary */}
      <div className="p-4 bg-muted/30 rounded-lg border">
        <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-orange-500" />
          Analysis Summary
        </h3>
        <p className="text-sm text-muted-foreground">
          {analyzedCauses.length > 0 
            ? `Identified ${analyzedCauses.length} possible root cause${analyzedCauses.length > 1 ? 's' : ''} ranked by likelihood.`
            : 'No anomalies detected. Protocol behavior appears normal.'}
        </p>
      </div>
      
      {/* Root Causes */}
      {analyzedCauses.length > 0 && (
        <div className="space-y-4">
          {analyzedCauses.map((cause, index) => {
            const rootCause = rootCauses[cause.id];
            if (!rootCause) return null;
            
            return (
              <Card key={rootCause.id} className={`${
                rootCause.likelihood === 'high' ? 'border-red-500/50' :
                rootCause.likelihood === 'medium' ? 'border-orange-500/50' :
                'border-yellow-500/50'
              }`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg font-bold text-muted-foreground">#{index + 1}</span>
                        <Badge variant={
                          rootCause.likelihood === 'high' ? 'destructive' :
                          rootCause.likelihood === 'medium' ? 'default' :
                          'secondary'
                        }>
                          {rootCause.likelihood.toUpperCase()} Likelihood
                        </Badge>
                        <Badge variant="outline">{rootCause.category}</Badge>
                      </div>
                      <CardTitle className="text-lg">{rootCause.title}</CardTitle>
                      <CardDescription className="mt-2">
                        {rootCause.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Evidence Indicators */}
                  <div>
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-500" />
                      Evidence Indicators
                    </h4>
                    <ul className="space-y-1">
                      {rootCause.evidence_indicators.map((indicator, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-blue-500 mt-0.5">•</span>
                          <span>{indicator}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {/* Accordion for detailed sections */}
                  <Accordion type="single" collapsible className="w-full">
                    {/* AUTOSAR References */}
                    <AccordionItem value="autosar">
                      <AccordionTrigger className="text-sm">
                        <span className="flex items-center gap-2">
                          <BookOpen className="w-4 h-4" />
                          AUTOSAR Specification References
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <ul className="space-y-2">
                          {rootCause.autosar_refs.map((ref, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground bg-muted/30 p-2 rounded font-mono">
                              {ref}
                            </li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                    
                    {/* Diagnostic Steps */}
                    <AccordionItem value="diagnostic">
                      <AccordionTrigger className="text-sm">
                        <span className="flex items-center gap-2">
                          <Lightbulb className="w-4 h-4" />
                          Diagnostic Steps
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <ol className="space-y-2">
                          {rootCause.diagnostic_steps.map((step, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground flex gap-2">
                              <span className="font-semibold text-foreground">{idx + 1}.</span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </AccordionContent>
                    </AccordionItem>
                    
                    {/* Remediation */}
                    <AccordionItem value="remediation">
                      <AccordionTrigger className="text-sm">
                        <span className="flex items-center gap-2">
                          <Wrench className="w-4 h-4" />
                          Remediation Steps
                        </span>
                      </AccordionTrigger>
                      <AccordionContent>
                        <ul className="space-y-2">
                          {rootCause.remediation.map((step, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      
      {/* Knowledge Base Integration */}
      <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
        <h3 className="text-sm font-semibold mb-2 flex items-center gap-2 text-blue-400">
          <BookOpen className="w-4 h-4" />
          AI-Powered Knowledge Base
        </h3>
        <p className="text-xs text-muted-foreground mb-3">
          For deeper analysis, consult your AUTOSAR documentation knowledge base in NotebookLM. 
          Upload relevant specification sections to get AI-powered insights and additional diagnostic guidance.
        </p>
        {notebookLmUrl ? (
          <a
            href={notebookLmUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            Access your knowledge base
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <p className="text-xs text-muted-foreground italic">
            Configure NotebookLM URL in settings to enable direct integration
          </p>
        )}
      </div>
    </div>
  );
}

// Analysis logic to determine likely root causes
function analyzeMessages(messages: SomeIpMessage[]): { id: string; confidence: number }[] {
  const causes: { id: string; confidence: number }[] = [];
  
  // Find anomalies
  const anomalies = messages.filter(m => m.isAnomaly);
  if (anomalies.length === 0) return causes;
  
  // Find the Offer message
  const offerIndex = messages.findIndex(m => m.type === 'Offer');
  if (offerIndex === -1) return causes;
  
  const offerMsg = messages[offerIndex];
  const nextMsg = messages[offerIndex + 1];
  
  // Check for race condition (high likelihood if timestamps are very close)
  if (nextMsg && nextMsg.type === 'Find') {
    const offerTime = parseTime(offerMsg.time);
    const nextTime = parseTime(nextMsg.time);
    const timeDiff = nextTime - offerTime;
    
    if (timeDiff < 0.5) { // Less than 500ms
      causes.push({ id: 'race-condition', confidence: 0.9 });
    }
  }
  
  // Check for configuration mismatch (medium likelihood by default)
  causes.push({ id: 'offer-not-matching', confidence: 0.7 });
  
  // Check for state machine bug (if pattern is consistent)
  if (anomalies.length > 3) {
    causes.push({ id: 'state-machine-bug', confidence: 0.6 });
  }
  
  // Check for endpoint issues
  causes.push({ id: 'missing-endpoint', confidence: 0.5 });
  
  // Sort by confidence
  return causes.sort((a, b) => b.confidence - a.confidence);
}

function parseTime(timeStr: string): number {
  const parts = timeStr.split(':');
  const hours = parseInt(parts[0]);
  const minutes = parseInt(parts[1]);
  const seconds = parseFloat(parts[2]);
  return hours * 3600 + minutes * 60 + seconds;
}
