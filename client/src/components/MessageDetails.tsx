import { SomeIpMessage } from '@/types/someip';
import { getDelayFromPrevious, formatDelay, getMessageColor } from '@/lib/messageUtils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertTriangle } from 'lucide-react';

interface MessageDetailsProps {
  messages: SomeIpMessage[];
  currentStep: number;
}

export default function MessageDetails({ messages, currentStep }: MessageDetailsProps) {
  const visibleMessages = messages.slice(0, currentStep + 1);
  
  return (
    <div className="bg-card rounded-lg border p-6">
      <h2 className="text-xl font-bold mb-4 text-card-foreground">Message Details</h2>
      
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead className="w-28">Time</TableHead>
              <TableHead className="w-32">Source</TableHead>
              <TableHead className="w-32">Destination</TableHead>
              <TableHead className="w-24">Type</TableHead>
              <TableHead className="w-24">Service ID</TableHead>
              <TableHead className="w-24">Instance ID</TableHead>
              <TableHead className="w-20">Delay</TableHead>
              <TableHead>Message</TableHead>
              <TableHead className="w-16">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleMessages.map((msg, idx) => {
              const delay = getDelayFromPrevious(messages, idx);
              
              return (
                <TableRow 
                  key={idx}
                  className={`${
                    idx === currentStep ? 'bg-primary/10' : ''
                  } ${
                    msg.isAnomaly ? 'bg-red-500/5' : ''
                  }`}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {idx + 1}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {msg.time}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {msg.src}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {msg.dst}
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs font-semibold ${getMessageColor(msg.type, msg.isAnomaly)}`}>
                      {msg.type}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {msg.serviceId || '-'}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {msg.instanceId || '-'}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {idx > 0 ? formatDelay(delay) : '-'}
                  </TableCell>
                  <TableCell className="text-xs">
                    {msg.msg}
                  </TableCell>
                  <TableCell>
                    {msg.isAnomaly && (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
