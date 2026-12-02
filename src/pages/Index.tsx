import { useGameRoom } from '@/hooks/useGameRoom';
import { StartScreen } from '@/components/game/StartScreen';
import { WaitingRoom } from '@/components/game/WaitingRoom';
import { Countdown } from '@/components/game/Countdown';
import { GameRound } from '@/components/game/GameRound';
import { RoundResult } from '@/components/game/RoundResult';
import { FinalScoreboard } from '@/components/game/FinalScoreboard';

const Index = () => {
  const {
    screen, room, currentRound, countdown, error, loading,
    myAnswer, roundResult, playerRole,
    handleCreateRoom, handleJoinRoom, handleSubmitAnswer,
    handleNextRound, handlePlayAgain,
  } = useGameRoom();

  if (screen === 'start') {
    return <StartScreen onCreateRoom={handleCreateRoom} onJoinRoom={handleJoinRoom} loading={loading} error={error} />;
  }

  if (screen === 'waiting' && room) {
    return <WaitingRoom roomCode={room.room_code} />;
  }

  if (screen === 'countdown') {
    return <Countdown count={countdown} />;
  }

  if (screen === 'playing' && currentRound) {
    return (
      <GameRound
        formula={currentRound.formula}
        options={currentRound.options as string[]}
        myAnswer={myAnswer}
        correctAnswer={currentRound.correct_answer}
        roundNumber={currentRound.round_number}
        onAnswer={handleSubmitAnswer}
      />
    );
  }

  if (screen === 'round_result' && roundResult && room) {
    return (
      <RoundResult
        winner={roundResult.winner}
        correctAnswer={roundResult.correctAnswer}
        playerRole={playerRole}
        onNext={handleNextRound}
        roundNumber={room.current_round}
        isLastRound={room.current_round >= 3}
      />
    );
  }

  if (screen === 'finished' && room) {
    return (
      <FinalScoreboard
        player1Score={room.player1_score}
        player2Score={room.player2_score}
        playerRole={playerRole}
        onPlayAgain={handlePlayAgain}
        loading={loading}
      />
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-muted-foreground animate-pulse-neon">Loading...</p>
    </div>
  );
};

export default Index;
