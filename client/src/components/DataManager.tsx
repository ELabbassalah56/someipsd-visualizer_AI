import { Button } from '@/components/ui/button';
import { TraceData } from '@/types/someip';
import { Download, Upload, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { toast } from 'sonner';

interface DataManagerProps {
  traceData: TraceData;
  onImport: (data: TraceData) => void;
  onClear: () => void;
}

export default function DataManager({ traceData, onImport, onClear }: DataManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleExport = () => {
    const dataStr = JSON.stringify(traceData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `someip-trace-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Trace data exported successfully');
  };
  
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content) as TraceData;
        
        // Validate the data structure
        if (!data.messages || !Array.isArray(data.messages)) {
          throw new Error('Invalid trace data format: missing messages array');
        }
        
        // Validate each message has required fields
        for (const msg of data.messages) {
          if (!msg.time || !msg.src || !msg.dst || !msg.type || !msg.msg) {
            throw new Error('Invalid message format: missing required fields');
          }
        }
        
        onImport(data);
        toast.success(`Imported ${data.messages.length} messages successfully`);
      } catch (error) {
        toast.error(`Failed to import: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    };
    reader.readAsText(file);
    
    // Reset input so same file can be imported again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  const handleClear = () => {
    if (confirm('Are you sure you want to clear all data and reset to sample data?')) {
      onClear();
      toast.success('Data cleared, sample data loaded');
    }
  };
  
  return (
    <div className="flex items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
      />
      
      <Button
        onClick={() => fileInputRef.current?.click()}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        <Upload className="w-4 h-4" />
        Import JSON
      </Button>
      
      <Button
        onClick={handleExport}
        variant="outline"
        size="sm"
        className="gap-2"
      >
        <Download className="w-4 h-4" />
        Export JSON
      </Button>
      
      <Button
        onClick={handleClear}
        variant="outline"
        size="sm"
        className="gap-2 text-destructive hover:text-destructive"
      >
        <Trash2 className="w-4 h-4" />
        Reset
      </Button>
    </div>
  );
}
