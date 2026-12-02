import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, getPlayerId, createRoom, joinRoom, startRound, submitAnswer, playAgain } from '@/lib/gameApi';

export type GameStatus = 'start' | 'waiting' | 'countdown' | 'playing' | 'round_result' | 'finished';

interface GameRoom {
  id: string;
  room_code: string;
  player1_id: string;
  player2_id: string | null;
  status: string;
  current_round: number;
  player1_score: number;
  player2_score: number;
}

interface Round {
  id: string;
  room_id: string;
  round_number: number;
  formula: string;
  correct_answer: string;
  options: string[];
  player1_answer: string | null;
  player2_answer: string | null;
  winner: string | null;
}

export function useGameRoom() {
  const [screen, setScreen] = useState<GameStatus>('start');
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [currentRound, setCurrentRound] = useState<Round | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [myAnswer, setMyAnswer] = useState<string | null>(null);
  const [roundResult, setRoundResult] = useState<{ winner: string | null; correctAnswer: string } | null>(null);
  const playerId = getPlayerId();
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const playerRole = room?.player1_id === playerId ? 'player1' : 'player2';

  // Subscribe to room changes
  useEffect(() => {
    if (!room?.id) return;
    const channel = supabase
      .channel(`room-${room.id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'game_rooms',
        filter: `id=eq.${room.id}`,
      }, (payload) => {
        const updated = payload.new as GameRoom;
        setRoom(updated);
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'rounds',
        filter: `room_id=eq.${room.id}`,
      }, (payload) => {
        const updated = payload.new as Round;
        setCurrentRound(prev => {
          if (!prev || prev.id === updated.id) return updated;
          return prev;
        });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [room?.id]);

  // React to room status changes
  useEffect(() => {
    if (!room) return;
    const status = room.status;

    if (status === 'countdown' && screen !== 'countdown') {
      setScreen('countdown');
      setCountdown(3);
      if (countdownRef.current) clearInterval(countdownRef.current);
      countdownRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownRef.current!);
            countdownRef.current = null;
            // Player 1 triggers start-round
            if (playerRole === 'player1') {
              startRound(room.id);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    if (status === 'playing' && screen !== 'playing') {
      setScreen('playing');
      setMyAnswer(null);
    }

    if (status === 'round_result' && screen !== 'round_result') {
      setScreen('round_result');
    }

    if (status === 'finished' && screen !== 'finished') {
      setScreen('finished');
    }
  }, [room?.status]);

  // Set round result when round has a winner
  useEffect(() => {
    if (currentRound?.winner) {
      setRoundResult({
        winner: currentRound.winner,
        correctAnswer: currentRound.correct_answer,
      });
    }
  }, [currentRound?.winner]);

  const handleCreateRoom = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { room: newRoom } = await createRoom();
      setRoom(newRoom);
      setScreen('waiting');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleJoinRoom = useCallback(async (code: string) => {
    setLoading(true);
    setError(null);
    try {
      const { room: joinedRoom } = await joinRoom(code);
      setRoom(joinedRoom);
      // Status will be 'countdown', realtime will pick it up
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmitAnswer = useCallback(async (answer: string) => {
    if (!currentRound || myAnswer) return;
    setMyAnswer(answer);
    try {
      await submitAnswer(currentRound.id, answer);
    } catch (e: any) {
      setError(e.message);
    }
  }, [currentRound, myAnswer]);

  const handleNextRound = useCallback(async () => {
    if (!room) return;
    if (playerRole === 'player1') {
      // Update status to countdown then start
      await supabase.from('game_rooms').update({ status: 'countdown' }).eq('id', room.id);
    }
  }, [room, playerRole]);

  const handlePlayAgain = useCallback(async () => {
    if (!room) return;
    setLoading(true);
    try {
      await playAgain(room.id);
      setCurrentRound(null);
      setMyAnswer(null);
      setRoundResult(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [room]);

  return {
    screen,
    room,
    currentRound,
    countdown,
    error,
    loading,
    myAnswer,
    roundResult,
    playerRole,
    handleCreateRoom,
    handleJoinRoom,
    handleSubmitAnswer,
    handleNextRound,
    handlePlayAgain,
  };
}
