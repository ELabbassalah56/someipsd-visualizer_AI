import { SomeIpMessage, MessageType } from '@/types/someip';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Activity, Clock, TrendingUp } from 'lucide-react';

interface StatisticsProps {
  messages: SomeIpMessage[];
  currentStep: number;
}

export default function Statistics({ messages, currentStep }: StatisticsProps) {
  const visibleMessages = messages.slice(0, currentStep + 1);
  
  // Count messages by type
  const typeCounts: Record<MessageType, number> = {
    Find: 0,
    Offer: 0,
    Subscribe: 0,
    Unsubscribe: 0,
    StopOffer: 0
  };
  
  let anomalyCount = 0;
  
  visibleMessages.forEach(msg => {
    typeCounts[msg.type]++;
    if (msg.isAnomaly) anomalyCount++;
  });
  
  // Calculate time span
  const startTime = visibleMessages[0]?.time || '00:00:00.000000';
  const endTime = visibleMessages[visibleMessages.length - 1]?.time || '00:00:00.000000';
  
  const parseTime = (timeStr: string) => {
    const parts = timeStr.split(':');
    const hours = parseInt(parts[0]);
    const minutes = parseInt(parts[1]);
    const seconds = parseFloat(parts[2]);
    return hours * 3600 + minutes * 60 + seconds;
  };
  
  const duration = parseTime(endTime) - parseTime(startTime);
  
  // Calculate average message rate
  const messageRate = duration > 0 ? (visibleMessages.length / duration).toFixed(2) : '0';
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{visibleMessages.length}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Find: {typeCounts.Find} | Offer: {typeCounts.Offer}
          </p>
          <p className="text-xs text-muted-foreground">
            Sub: {typeCounts.Subscribe} | Unsub: {typeCounts.Unsubscribe}
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Anomalies Detected</CardTitle>
          <AlertTriangle className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-500">{anomalyCount}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {anomalyCount > 0 ? 'Protocol violations found' : 'No violations detected'}
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Time Span</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{duration.toFixed(2)}s</div>
          <p className="text-xs text-muted-foreground mt-1">
            {startTime} → {endTime}
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Message Rate</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{messageRate}</div>
          <p className="text-xs text-muted-foreground mt-1">
            messages per second
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
