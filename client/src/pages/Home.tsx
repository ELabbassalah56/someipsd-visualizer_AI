import { useState, useEffect } from 'react';
import { APP_TITLE } from '@/const';
import { TraceData } from '@/types/someip';
import { sampleTraceData } from '@/data/sampleData';
import { detectAnomalies } from '@/lib/messageUtils';
import PlaybackControls from '@/components/PlaybackControls';
import Timeline from '@/components/Timeline';
import PhaseIndicator from '@/components/PhaseIndicator';
import MessageDetails from '@/components/MessageDetails';
import Statistics from '@/components/Statistics';
import Legend from '@/components/Legend';
import SequenceDiagram from '@/components/SequenceDiagram';
import RootCauseAnalysis from '@/components/RootCauseAnalysis';
import DataManager from '@/components/DataManager';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Home() {
  const [traceData, setTraceData] = useState<TraceData>(sampleTraceData);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  
  // Apply anomaly detection to messages
  const messages = detectAnomalies(traceData.messages);
  
  // Get current phase
  const getCurrentPhase = () => {
    return traceData.phases?.find(p => currentStep >= p.start && currentStep <= p.end);
  };
  
  // Playback effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && currentStep < messages.length - 1) {
      interval = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= messages.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / playbackSpeed);
    }
    
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, messages.length, playbackSpeed]);
  
  const handlePlayPause = () => {
    if (currentStep >= messages.length - 1) {
      setCurrentStep(0);
    }
    setIsPlaying(!isPlaying);
  };
  
  const handleReset = () => {
    setCurrentStep(0);
    setIsPlaying(false);
  };
  
  const handleStepBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setIsPlaying(false);
    }
  };
  
  const handleStepForward = () => {
    if (currentStep < messages.length - 1) {
      setCurrentStep(currentStep + 1);
      setIsPlaying(false);
    }
  };
  
  const handleImport = (data: TraceData) => {
    setTraceData(data);
    setCurrentStep(0);
    setIsPlaying(false);
  };
  
  const handleClear = () => {
    setTraceData(sampleTraceData);
    setCurrentStep(0);
    setIsPlaying(false);
  };
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{APP_TITLE}</h1>
              <p className="text-muted-foreground mt-1">
                Interactive visualization of SOME/IP Service Discovery protocol behavior
              </p>
            </div>
            <DataManager 
              traceData={traceData}
              onImport={handleImport}
              onClear={handleClear}
            />
          </div>
        </div>
      </header>
      
      {/* Main content */}
      <main className="container py-8 space-y-6">
        {/* Statistics */}
        <Statistics messages={messages} currentStep={currentStep} />
        
        {/* Playback controls */}
        <PlaybackControls
          isPlaying={isPlaying}
          currentStep={currentStep}
          totalSteps={messages.length}
          currentTime={messages[currentStep]?.time || '00:00:00.000000'}
          onPlayPause={handlePlayPause}
          onReset={handleReset}
          onStepBack={handleStepBack}
          onStepForward={handleStepForward}
          onStepChange={setCurrentStep}
          playbackSpeed={playbackSpeed}
          onSpeedChange={setPlaybackSpeed}
        />
        
        {/* Phase indicator */}
        <PhaseIndicator 
          currentPhase={getCurrentPhase()} 
          currentStep={currentStep}
        />
        
        {/* Tabs for different views */}
        <Tabs defaultValue="timeline" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="sequence">Sequence Diagram</TabsTrigger>
            <TabsTrigger value="details">Message Details</TabsTrigger>
            <TabsTrigger value="rootcause">Root Cause</TabsTrigger>
            <TabsTrigger value="legend">Legend & Spec</TabsTrigger>
          </TabsList>
          
          <TabsContent value="timeline" className="mt-6">
            <Timeline messages={messages} currentStep={currentStep} />
          </TabsContent>
          
          <TabsContent value="sequence" className="mt-6">
            <SequenceDiagram messages={messages} currentStep={currentStep} />
          </TabsContent>
          
          <TabsContent value="details" className="mt-6">
            <MessageDetails messages={messages} currentStep={currentStep} />
          </TabsContent>
          
          <TabsContent value="rootcause" className="mt-6">
            <RootCauseAnalysis 
              messages={messages} 
              notebookLmUrl="https://notebooklm.google.com/notebook/541d9a2a-4d50-4335-bbd1-3517f6ed3dd4"
            />
          </TabsContent>
          
          <TabsContent value="legend" className="mt-6">
            <Legend />
          </TabsContent>
        </Tabs>
      </main>
      
      {/* Footer */}
      <footer className="border-t bg-card mt-12">
        <div className="container py-6">
          <p className="text-sm text-muted-foreground text-center">
            SOME/IP-SD Protocol Visualizer • Based on AUTOSAR Specification
          </p>
        </div>
      </footer>
    </div>
  );
}
