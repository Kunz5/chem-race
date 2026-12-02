import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Zap } from 'lucide-react';

interface StartScreenProps {
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  loading: boolean;
  error: string | null;
}

export function StartScreen({ onCreateRoom, onJoinRoom, loading, error }: StartScreenProps) {
  const [joinMode, setJoinMode] = useState(false);
  const [code, setCode] = useState('');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-8 flex flex-col items-center">
        <div className="mb-4 flex items-center gap-3">
          <Zap className="h-12 w-12 text-neon-yellow animate-pulse-neon" />
          <h1 className="font-display text-5xl font-black tracking-wider text-primary neon-glow-blue sm:text-7xl">
            CHEM RUSH
          </h1>
          <Zap className="h-12 w-12 text-neon-yellow animate-pulse-neon" />
        </div>
        <p className="font-body text-lg text-muted-foreground">Race to name the compound!</p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-4">
        {!joinMode ? (
          <>
            <Button
              onClick={onCreateRoom}
              disabled={loading}
              className="h-16 text-xl font-bold border-2 border-primary bg-primary/10 text-primary hover:bg-primary/20 neon-box-blue transition-all"
            >
              {loading ? 'Creating...' : '⚡ Create Game'}
            </Button>
            <Button
              onClick={() => setJoinMode(true)}
              variant="outline"
              className="h-16 text-xl font-bold border-2 border-secondary text-secondary hover:bg-secondary/10 neon-box-pink transition-all"
            >
              🎮 Join Game
            </Button>
          </>
        ) : (
          <div className="flex flex-col gap-3">
            <Input
              placeholder="Enter Room Code"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              maxLength={5}
              className="h-16 text-center font-display text-3xl tracking-[0.3em] border-2 border-secondary bg-muted text-foreground uppercase placeholder:text-muted-foreground placeholder:tracking-normal placeholder:text-base placeholder:font-body"
            />
            <Button
              onClick={() => onJoinRoom(code)}
              disabled={loading || code.length < 5}
              className="h-14 text-lg font-bold border-2 border-accent bg-accent/10 text-accent hover:bg-accent/20 neon-box-green transition-all"
            >
              {loading ? 'Joining...' : 'Join Room'}
            </Button>
            <Button
              onClick={() => { setJoinMode(false); setCode(''); }}
              variant="ghost"
              className="text-muted-foreground"
            >
              ← Back
            </Button>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-4 text-destructive font-semibold">{error}</p>
      )}
    </div>
  );
}
