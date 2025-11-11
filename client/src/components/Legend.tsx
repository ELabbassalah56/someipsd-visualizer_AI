import { MessageType } from '@/types/someip';
import { getMessageColor, getMessageBgColor } from '@/lib/messageUtils';

const messageTypes: { type: MessageType; description: string }[] = [
  { type: 'Find', description: 'Client searches for a service' },
  { type: 'Offer', description: 'Server announces service availability' },
  { type: 'Subscribe', description: 'Client subscribes to service events' },
  { type: 'Unsubscribe', description: 'Client unsubscribes from service' },
  { type: 'StopOffer', description: 'Server stops offering service' }
];

export default function Legend() {
  return (
    <div className="bg-card rounded-lg border p-6">
      <h2 className="text-xl font-bold mb-4 text-card-foreground">Message Types</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {messageTypes.map(({ type, description }) => (
          <div key={type} className="flex items-start gap-3">
            <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${
              type === 'Find' ? 'bg-blue-500' :
              type === 'Offer' ? 'bg-green-500' :
              type === 'Subscribe' ? 'bg-cyan-500' :
              type === 'Unsubscribe' ? 'bg-orange-500' :
              'bg-purple-500'
            }`}></div>
            <div>
              <div className={`text-sm font-semibold ${getMessageColor(type)}`}>
                {type}
              </div>
              <div className="text-xs text-muted-foreground">
                {description}
              </div>
            </div>
          </div>
        ))}
        
        {/* Anomaly indicator */}
        <div className="flex items-start gap-3">
          <div className="w-3 h-3 rounded-full flex-shrink-0 mt-1 bg-red-500"></div>
          <div>
            <div className="text-sm font-semibold text-red-400">
              Anomaly
            </div>
            <div className="text-xs text-muted-foreground">
              Protocol violation detected
            </div>
          </div>
        </div>
      </div>
      
      {/* AUTOSAR reference */}
      <div className="mt-6 p-4 bg-blue-500/10 rounded border border-blue-500/20">
        <h3 className="text-sm font-semibold text-blue-400 mb-2">AUTOSAR SOME/IP-SD Specification</h3>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>• Client SHALL stop sending Find entries after receiving corresponding Offer entries</li>
          <li>• State transition: Jump from Repetition Phase to Main Phase immediately</li>
          <li>• Main Phase rule: Cyclic Find messages are NOT allowed</li>
          <li>• Subscribe/Unsubscribe messages manage event notification subscriptions</li>
        </ul>
      </div>
    </div>
  );
}
