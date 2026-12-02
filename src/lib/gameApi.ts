import { supabase } from "@/integrations/supabase/client";

const FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/game-logic`;

async function callGameApi(body: Record<string, unknown>) {
  const res = await fetch(FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'API error');
  return data;
}

export function getPlayerId(): string {
  let id = localStorage.getItem('chem-rush-player-id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('chem-rush-player-id', id);
  }
  return id;
}

export async function createRoom() {
  return callGameApi({ action: 'create-room', playerId: getPlayerId() });
}

export async function joinRoom(roomCode: string) {
  return callGameApi({ action: 'join-room', roomCode, playerId: getPlayerId() });
}

export async function startRound(roomId: string) {
  return callGameApi({ action: 'start-round', roomId });
}

export async function submitAnswer(roundId: string, answer: string) {
  return callGameApi({ action: 'submit-answer', roundId, playerId: getPlayerId(), answer });
}

export async function playAgain(roomId: string) {
  return callGameApi({ action: 'play-again', roomId });
}

export { supabase };
