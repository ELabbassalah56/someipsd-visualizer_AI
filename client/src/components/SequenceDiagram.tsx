import { SomeIpMessage } from '@/types/someip';
import { getMessageColor } from '@/lib/messageUtils';
import { AlertTriangle } from 'lucide-react';
import { useMemo } from 'react';

interface SequenceDiagramProps {
  messages: SomeIpMessage[];
  currentStep: number;
}

interface Participant {
  id: string;
  label: string;
  type: 'client' | 'server' | 'multicast';
}

export default function SequenceDiagram({ messages, currentStep }: SequenceDiagramProps) {
  const visibleMessages = messages.slice(0, currentStep + 1);
  
  // Extract unique participants
  const participants = useMemo(() => {
    const participantMap = new Map<string, Participant>();
    
    messages.forEach(msg => {
      if (!participantMap.has(msg.src)) {
        participantMap.set(msg.src, {
          id: msg.src,
          label: msg.src.includes('239') ? 'Multicast' : msg.src.includes('.255') ? 'Server' : 'Client',
          type: msg.src.includes('239') ? 'multicast' : msg.src.includes('.255') ? 'server' : 'client'
        });
      }
      if (!participantMap.has(msg.dst)) {
        participantMap.set(msg.dst, {
          id: msg.dst,
          label: msg.dst.includes('239') ? 'Multicast' : msg.dst.includes('.255') ? 'Server' : 'Client',
          type: msg.dst.includes('239') ? 'multicast' : msg.dst.includes('.255') ? 'server' : 'client'
        });
      }
    });
    
    return Array.from(participantMap.values());
  }, [messages]);
  
  // Calculate positions
  const participantWidth = 200;
  const participantSpacing = 100;
  const messageHeight = 80;
  const headerHeight = 120;
  const footerHeight = 60;
  
  const totalWidth = participants.length * participantWidth + (participants.length - 1) * participantSpacing;
  const totalHeight = headerHeight + (visibleMessages.length * messageHeight) + footerHeight;
  
  const getParticipantX = (participantId: string) => {
    const index = participants.findIndex(p => p.id === participantId);
    return index * (participantWidth + participantSpacing) + participantWidth / 2;
  };
  
  const getParticipantColor = (type: string) => {
    switch (type) {
      case 'client': return '#3b82f6'; // blue
      case 'server': return '#10b981'; // green
      case 'multicast': return '#8b5cf6'; // purple
      default: return '#6b7280'; // gray
    }
  };
  
  return (
    <div className="bg-card rounded-lg border p-6">
      <h2 className="text-xl font-bold mb-6 text-card-foreground">Sequence Diagram</h2>
      
      <div className="overflow-x-auto">
        <svg 
          width={Math.max(totalWidth + 100, 800)} 
          height={totalHeight}
          className="mx-auto"
        >
          {/* Participant headers */}
          {participants.map((participant, idx) => {
            const x = getParticipantX(participant.id);
            const color = getParticipantColor(participant.type);
            
            return (
              <g key={participant.id}>
                {/* Header box */}
                <rect
                  x={x - 80}
                  y={20}
                  width={160}
                  height={60}
                  fill={color}
                  fillOpacity={0.2}
                  stroke={color}
                  strokeWidth={2}
                  rx={8}
                />
                <text
                  x={x}
                  y={45}
                  textAnchor="middle"
                  className="fill-foreground font-semibold text-sm"
                >
                  {participant.label}
                </text>
                <text
                  x={x}
                  y={65}
                  textAnchor="middle"
                  className="fill-muted-foreground font-mono text-xs"
                >
                  {participant.id}
                </text>
                
                {/* Vertical lifeline */}
                <line
                  x1={x}
                  y1={80}
                  x2={x}
                  y2={totalHeight - footerHeight}
                  stroke={color}
                  strokeWidth={2}
                  strokeDasharray="5,5"
                  opacity={0.5}
                />
                
                {/* Footer box */}
                <rect
                  x={x - 80}
                  y={totalHeight - footerHeight}
                  width={160}
                  height={40}
                  fill={color}
                  fillOpacity={0.2}
                  stroke={color}
                  strokeWidth={2}
                  rx={8}
                />
              </g>
            );
          })}
          
          {/* Messages */}
          {visibleMessages.map((msg, idx) => {
            const y = headerHeight + (idx * messageHeight);
            const srcX = getParticipantX(msg.src);
            const dstX = getParticipantX(msg.dst);
            const isRightward = dstX > srcX;
            const midX = (srcX + dstX) / 2;
            
            // Determine arrow color
            const arrowColor = msg.isAnomaly ? '#ef4444' : 
                              msg.type === 'Find' ? '#3b82f6' :
                              msg.type === 'Offer' ? '#10b981' :
                              msg.type === 'Subscribe' ? '#06b6d4' :
                              msg.type === 'Unsubscribe' ? '#f97316' :
                              '#a855f7';
            
            const isCurrent = idx === currentStep;
            
            return (
              <g key={idx} opacity={isCurrent ? 1 : 0.7}>
                {/* Message arrow */}
                <defs>
                  <marker
                    id={`arrowhead-${idx}`}
                    markerWidth="10"
                    markerHeight="10"
                    refX="9"
                    refY="3"
                    orient="auto"
                  >
                    <polygon
                      points="0 0, 10 3, 0 6"
                      fill={arrowColor}
                    />
                  </marker>
                </defs>
                
                {/* Activation box on source */}
                <rect
                  x={srcX - 8}
                  y={y - 10}
                  width={16}
                  height={20}
                  fill={arrowColor}
                  fillOpacity={0.3}
                  stroke={arrowColor}
                  strokeWidth={1}
                />
                
                {/* Arrow line */}
                <line
                  x1={srcX + (isRightward ? 8 : -8)}
                  y1={y}
                  x2={dstX - (isRightward ? 8 : -8)}
                  y2={y}
                  stroke={arrowColor}
                  strokeWidth={isCurrent ? 3 : 2}
                  markerEnd={`url(#arrowhead-${idx})`}
                />
                
                {/* Message label background */}
                <rect
                  x={midX - 100}
                  y={y - 30}
                  width={200}
                  height={24}
                  fill="oklch(0.21 0.006 285.885)"
                  fillOpacity={0.95}
                  stroke={arrowColor}
                  strokeWidth={1}
                  rx={4}
                />
                
                {/* Message type */}
                <text
                  x={midX}
                  y={y - 18}
                  textAnchor="middle"
                  className="font-semibold text-xs"
                  fill={arrowColor}
                >
                  {msg.type}
                </text>
                
                {/* Message description */}
                <text
                  x={midX}
                  y={y - 6}
                  textAnchor="middle"
                  className="fill-muted-foreground text-xs"
                >
                  {msg.msg.length > 30 ? msg.msg.substring(0, 30) + '...' : msg.msg}
                </text>
                
                {/* Timestamp */}
                <text
                  x={20}
                  y={y + 4}
                  className="fill-muted-foreground font-mono text-xs"
                >
                  {msg.time}
                </text>
                
                {/* Anomaly indicator */}
                {msg.isAnomaly && (
                  <g>
                    <circle
                      cx={midX + 110}
                      cy={y - 18}
                      r={10}
                      fill="#ef4444"
                      fillOpacity={0.2}
                      stroke="#ef4444"
                      strokeWidth={2}
                    />
                    <text
                      x={midX + 110}
                      y={y - 14}
                      textAnchor="middle"
                      className="text-xs font-bold"
                      fill="#ef4444"
                    >
                      !
                    </text>
                  </g>
                )}
                
                {/* Current step indicator */}
                {isCurrent && (
                  <rect
                    x={0}
                    y={y - 35}
                    width={totalWidth + 100}
                    height={messageHeight - 10}
                    fill="#3b82f6"
                    fillOpacity={0.05}
                    stroke="#3b82f6"
                    strokeWidth={1}
                    strokeDasharray="4,4"
                    rx={4}
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>
      
      {/* Legend */}
      <div className="mt-6 p-4 bg-muted/30 rounded border">
        <h3 className="text-sm font-semibold mb-2 text-foreground">Diagram Legend</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#3b82f6', opacity: 0.3 }}></div>
            <span className="text-muted-foreground">Client</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#10b981', opacity: 0.3 }}></div>
            <span className="text-muted-foreground">Server</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#8b5cf6', opacity: 0.3 }}></div>
            <span className="text-muted-foreground">Multicast</span>
          </div>
          <div className="flex items-center gap-2">
            <svg width="20" height="4">
              <line x1="0" y1="2" x2="20" y2="2" stroke="currentColor" strokeWidth="2" strokeDasharray="3,3" />
            </svg>
            <span className="text-muted-foreground">Lifeline</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-current"></div>
            <span className="text-muted-foreground">Activation</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="text-muted-foreground">Anomaly</span>
          </div>
        </div>
      </div>
    </div>
  );
}
