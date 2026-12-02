import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}

const COMPOUNDS = [
  { formula: 'H₂O', name: 'Water' },
  { formula: 'NaCl', name: 'Sodium Chloride' },
  { formula: 'CO₂', name: 'Carbon Dioxide' },
  { formula: 'O₂', name: 'Oxygen' },
  { formula: 'NH₃', name: 'Ammonia' },
  { formula: 'CH₄', name: 'Methane' },
  { formula: 'CaCO₃', name: 'Calcium Carbonate' },
  { formula: 'NaHCO₃', name: 'Sodium Bicarbonate' },
  { formula: 'H₂O₂', name: 'Hydrogen Peroxide' },
  { formula: 'HCl', name: 'Hydrochloric Acid' },
  { formula: 'NaOH', name: 'Sodium Hydroxide' },
  { formula: 'Fe₂O₃', name: 'Iron Oxide' },
  { formula: 'C₆H₁₂O₆', name: 'Glucose' },
  { formula: 'MgO', name: 'Magnesium Oxide' },
  { formula: 'KCl', name: 'Potassium Chloride' },
  { formula: 'N₂', name: 'Nitrogen' },
  { formula: 'SO₂', name: 'Sulfur Dioxide' },
  { formula: 'C₂H₅OH', name: 'Ethanol' },
  { formula: 'H₂SO₄', name: 'Sulfuric Acid' },
  { formula: 'Ca(OH)₂', name: 'Calcium Hydroxide' },
]

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pickRound(usedFormulas: string[]) {
  const available = COMPOUNDS.filter(c => !usedFormulas.includes(c.formula))
  const correct = available[Math.floor(Math.random() * available.length)]
  const distractors = shuffle(COMPOUNDS.filter(c => c.name !== correct.name)).slice(0, 8)
  const options = shuffle([correct.name, ...distractors.map(d => d.name)])
  return { formula: correct.formula, correctAnswer: correct.name, options }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  try {
    const { action, ...params } = await req.json()

    if (action === 'create-room') {
      const { playerId } = params
      const roomCode = generateRoomCode()
      const { data, error } = await supabase.from('game_rooms').insert({
        room_code: roomCode,
        player1_id: playerId,
        status: 'waiting',
      }).select().single()
      if (error) throw error
      return new Response(JSON.stringify({ room: data }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    if (action === 'join-room') {
      const { roomCode, playerId } = params
      const { data: room, error: findErr } = await supabase.from('game_rooms')
        .select().eq('room_code', roomCode.toUpperCase()).single()
      if (findErr || !room) {
        return new Response(JSON.stringify({ error: 'Room not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      if (room.player2_id) {
        return new Response(JSON.stringify({ error: 'Room is full' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
      const { data, error } = await supabase.from('game_rooms')
        .update({ player2_id: playerId, status: 'countdown' })
        .eq('id', room.id).select().single()
      if (error) throw error
      return new Response(JSON.stringify({ room: data }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    if (action === 'start-round') {
      const { roomId } = params
      // Get existing rounds to avoid repeats
      const { data: existingRounds } = await supabase.from('rounds')
        .select('formula').eq('room_id', roomId)
      const usedFormulas = (existingRounds || []).map((r: any) => r.formula)
      
      const { data: room } = await supabase.from('game_rooms')
        .select().eq('id', roomId).single()
      if (!room) throw new Error('Room not found')
      
      const nextRound = room.current_round + 1
      const { formula, correctAnswer, options } = pickRound(usedFormulas)

      const { data: round, error } = await supabase.from('rounds').insert({
        room_id: roomId,
        round_number: nextRound,
        formula,
        correct_answer: correctAnswer,
        options,
      }).select().single()
      if (error) throw error

      await supabase.from('game_rooms')
        .update({ current_round: nextRound, status: 'playing' })
        .eq('id', roomId)

      return new Response(JSON.stringify({ round }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    if (action === 'submit-answer') {
      const { roundId, playerId, answer } = params
      const serverTime = new Date().toISOString()

      // Get round + room
      const { data: round } = await supabase.from('rounds')
        .select('*, game_rooms(*)').eq('id', roundId).single()
      if (!round) throw new Error('Round not found')

      const room = (round as any).game_rooms
      const isPlayer1 = room.player1_id === playerId
      const isPlayer2 = room.player2_id === playerId
      if (!isPlayer1 && !isPlayer2) throw new Error('Not in this game')

      const playerKey = isPlayer1 ? 'player1' : 'player2'
      const alreadyAnswered = round[`${playerKey}_answer` as keyof typeof round]
      if (alreadyAnswered) {
        return new Response(JSON.stringify({ error: 'Already answered' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }

      // Record answer
      await supabase.from('rounds').update({
        [`${playerKey}_answer`]: answer,
        [`${playerKey}_answered_at`]: serverTime,
      }).eq('id', roundId)

      // Re-fetch to check if both answered
      const { data: updated } = await supabase.from('rounds')
        .select().eq('id', roundId).single()
      if (!updated) throw new Error('Round not found')

      // Determine winner if both answered or current is correct
      const isCorrect = answer === updated.correct_answer
      const otherKey = isPlayer1 ? 'player2' : 'player1'
      const otherAnswered = updated[`${otherKey}_answer` as keyof typeof updated]
      const otherCorrect = otherAnswered === updated.correct_answer

      let winner: string | null = null
      let roundOver = false

      if (isCorrect && !otherAnswered) {
        // Current player wins immediately
        winner = playerKey
        roundOver = true
      } else if (isCorrect && otherAnswered) {
        // Both answered — compare times
        if (otherCorrect) {
          const myTime = new Date(serverTime).getTime()
          const otherTime = new Date(updated[`${otherKey}_answered_at` as keyof typeof updated] as string).getTime()
          winner = myTime <= otherTime ? playerKey : otherKey
        } else {
          winner = playerKey
        }
        roundOver = true
      } else if (!isCorrect && otherAnswered) {
        // Both answered
        if (otherCorrect) {
          winner = otherKey
        } else {
          winner = 'none'
        }
        roundOver = true
      }
      // If !isCorrect && !otherAnswered, round continues waiting for other player

      if (roundOver) {
        await supabase.from('rounds').update({ winner }).eq('id', roundId)

        // Update scores
        if (winner === 'player1') {
          await supabase.from('game_rooms').update({ 
            player1_score: room.player1_score + 1,
            status: updated.round_number >= 3 ? 'finished' : 'round_result'
          }).eq('id', room.id)
        } else if (winner === 'player2') {
          await supabase.from('game_rooms').update({ 
            player2_score: room.player2_score + 1,
            status: updated.round_number >= 3 ? 'finished' : 'round_result'
          }).eq('id', room.id)
        } else {
          await supabase.from('game_rooms').update({ 
            status: updated.round_number >= 3 ? 'finished' : 'round_result'
          }).eq('id', room.id)
        }
      }

      return new Response(JSON.stringify({ recorded: true, roundOver, winner }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    if (action === 'play-again') {
      const { roomId } = params
      // Reset room
      await supabase.from('rounds').delete().eq('room_id', roomId)
      const { data } = await supabase.from('game_rooms').update({
        current_round: 0,
        player1_score: 0,
        player2_score: 0,
        status: 'countdown',
      }).eq('id', roomId).select().single()
      return new Response(JSON.stringify({ room: data }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    return new Response(JSON.stringify({ error: 'Unknown action' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
