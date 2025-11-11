import { SomeIpMessage } from '@/types/someip';
import { getMessageColor, getMessageBgColor } from '@/lib/messageUtils';
import { AlertTriangle, ArrowRight } from 'lucide-react';

interface TimelineProps {
  messages: SomeIpMessage[];
  currentStep: number;
}

export default function Timeline({ messages, currentStep }: TimelineProps) {
  const visibleMessages = messages.slice(0, currentStep + 1);
  
  // Get unique endpoints
  const endpoints = Array.from(new Set(messages.flatMap(m => [m.src, m.dst])));
  
  return (
    <div className="bg-card rounded-lg border p-6">
      <h2 className="text-xl font-bold mb-6 text-card-foreground">Message Timeline</h2>
      
      <div className="space-y-6">
        {/* Endpoint lanes */}
        <div className="space-y-4">
          {endpoints.map((endpoint, idx) => (
            <div key={endpoint} className="flex items-center gap-4">
              <div className="w-32 flex-shrink-0">
                <div className="text-sm font-semibold text-foreground">{endpoint.includes('239') ? 'Multicast' : endpoint.includes('.255') ? 'Server' : 'Client'}</div>
                <div className="text-xs text-muted-foreground font-mono">{endpoint}</div>
              </div>
              <div className="flex-1 h-px bg-border"></div>
            </div>
          ))}
        </div>
        
        {/* Messages */}
        <div className="space-y-3 mt-8">
          {visibleMessages.map((msg, idx) => {
            const isFromClient = msg.src.includes('.99');
            const isToMulticast = msg.dst.includes('239');
            const isSubscribe = msg.type === 'Subscribe' || msg.type === 'Unsubscribe';
            
            return (
              <div 
                key={idx} 
                className={`flex items-center gap-3 transition-all duration-300 ${
                  idx === currentStep ? 'scale-105' : 'opacity-80'
                }`}
              >
                {/* Timestamp */}
                <div className="w-32 flex-shrink-0 text-xs text-muted-foreground font-mono">
                  {msg.time}
                </div>
                
                {/* Message visualization */}
                <div className="flex-1 flex items-center gap-2">
                  {/* Source indicator */}
                  <div className={`w-2 h-2 rounded-full ${
                    msg.isAnomaly ? 'bg-red-500' : 
                    msg.type === 'Offer' || msg.type === 'StopOffer' ? 'bg-green-500' :
                    msg.type === 'Subscribe' ? 'bg-cyan-500' :
                    msg.type === 'Unsubscribe' ? 'bg-orange-500' :
                    'bg-blue-500'
                  }`}></div>
                  
                  {/* Arrow */}
                  <div className="flex-1 flex items-center">
                    <div className={`flex-1 h-px ${
                      msg.isAnomaly ? 'bg-red-500/50' :
                      msg.type === 'Offer' || msg.type === 'StopOffer' ? 'bg-green-500/50' :
                      msg.type === 'Subscribe' ? 'bg-cyan-500/50' :
                      msg.type === 'Unsubscribe' ? 'bg-orange-500/50' :
                      'bg-blue-500/50'
                    }`}></div>
                    <ArrowRight className={`w-4 h-4 ${getMessageColor(msg.type, msg.isAnomaly)}`} />
                  </div>
                  
                  {/* Message label */}
                  <div className={`px-3 py-1.5 rounded border text-xs font-medium ${getMessageBgColor(msg.type, msg.isAnomaly)}`}>
                    <span className={getMessageColor(msg.type, msg.isAnomaly)}>{msg.type}</span>
                    <span className="text-muted-foreground ml-2">{msg.msg}</span>
                  </div>
                  
                  {/* Anomaly indicator */}
                  {msg.isAnomaly && (
                    <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
