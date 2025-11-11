import { Phase } from '@/types/someip';
import { AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface PhaseIndicatorProps {
  currentPhase?: Phase;
  currentStep: number;
}

export default function PhaseIndicator({ currentPhase, currentStep }: PhaseIndicatorProps) {
  if (!currentPhase) return null;
  
  const isAnomaly = currentPhase.name.toLowerCase().includes('anomaly');
  const isNormal = currentPhase.name.toLowerCase().includes('offer') || 
                   currentPhase.name.toLowerCase().includes('subscribe') ||
                   currentPhase.name.toLowerCase().includes('repetition');
  
  return (
    <div className={`rounded-lg border p-4 ${currentPhase.color}`}>
      <div className="flex items-start gap-3">
        {isAnomaly && <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />}
        {isNormal && !isAnomaly && <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />}
        {!isAnomaly && !isNormal && <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />}
        
        <div className="flex-1">
          <h3 className="font-bold text-lg text-foreground">{currentPhase.name}</h3>
          {currentPhase.description && (
            <p className="text-sm text-muted-foreground mt-1">{currentPhase.description}</p>
          )}
          
          {/* Specific phase messages */}
          {currentPhase.name.includes('Offer & Subscribe') && (
            <div className="mt-3 p-3 bg-green-500/10 rounded border border-green-500/20">
              <p className="text-sm text-green-400 font-semibold">
                ✓ Expected: Client should transition to Main Phase and STOP sending Find messages
              </p>
            </div>
          )}
          
          {isAnomaly && (
            <div className="mt-3 p-3 bg-red-500/10 rounded border border-red-500/20">
              <p className="text-sm text-red-400 font-semibold">
                ✗ Protocol Violation: Client continues sending Find messages after receiving Offer
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                According to AUTOSAR SOME/IP-SD specification, Find messages SHALL stop after corresponding Offer is received
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
