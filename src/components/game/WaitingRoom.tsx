import { Zap } from 'lucide-react';

interface WaitingRoomProps {
  roomCode: string;
}

export function WaitingRoom({ roomCode }: WaitingRoomProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <h2 className="mb-2 font-display text-2xl text-primary neon-glow-blue">Waiting for Player 2...</h2>
      <p className="mb-8 text-muted-foreground">Share this code with your opponent</p>

      <div className="mb-8 rounded-xl border-2 border-primary bg-muted/50 px-10 py-6 neon-box-blue">
        <p className="font-display text-6xl font-black tracking-[0.4em] text-primary sm:text-8xl">
          {roomCode}
        </p>
      </div>

      <div className="flex items-center gap-2 text-neon-yellow animate-pulse-neon">
        <Zap className="h-5 w-5" />
        <span className="font-body">Waiting for opponent to join...</span>
        <Zap className="h-5 w-5" />
      </div>
    </div>
  );
}
