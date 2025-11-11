import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { Slider } from '@/components/ui/slider';

interface PlaybackControlsProps {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  currentTime: string;
  onPlayPause: () => void;
  onReset: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onStepChange: (step: number) => void;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
}

export default function PlaybackControls({
  isPlaying,
  currentStep,
  totalSteps,
  currentTime,
  onPlayPause,
  onReset,
  onStepBack,
  onStepForward,
  onStepChange,
  playbackSpeed,
  onSpeedChange
}: PlaybackControlsProps) {
  const speeds = [0.5, 1, 2, 4];
  
  return (
    <div className="bg-card rounded-lg border p-6 space-y-4">
      {/* Progress info */}
      <div className="flex justify-between items-center text-sm">
        <span className="text-muted-foreground">
          Step <span className="text-foreground font-semibold">{currentStep + 1}</span> of {totalSteps}
        </span>
        <span className="text-muted-foreground font-mono">{currentTime}</span>
      </div>
      
      {/* Progress bar */}
      <div className="space-y-2">
        <Slider
          value={[currentStep]}
          min={0}
          max={totalSteps - 1}
          step={1}
          onValueChange={([value]) => onStepChange(value)}
          className="cursor-pointer"
        />
        <div className="h-1 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
          />
        </div>
      </div>
      
      {/* Control buttons */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            onClick={onReset}
            variant="outline"
            size="icon"
            title="Reset to start"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={onStepBack}
            variant="outline"
            size="icon"
            disabled={currentStep === 0}
            title="Previous step"
          >
            <SkipBack className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={onPlayPause}
            variant="default"
            size="icon"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          
          <Button
            onClick={onStepForward}
            variant="outline"
            size="icon"
            disabled={currentStep >= totalSteps - 1}
            title="Next step"
          >
            <SkipForward className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Speed control */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Speed:</span>
          {speeds.map(speed => (
            <Button
              key={speed}
              onClick={() => onSpeedChange(speed)}
              variant={playbackSpeed === speed ? 'default' : 'outline'}
              size="sm"
              className="w-12 h-8 text-xs"
            >
              {speed}x
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
