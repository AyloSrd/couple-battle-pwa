import { useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useLang } from '@/shared/i18n';
import { useSound } from '@/shared/sound';
import { useDraft } from '@/shared/session';
import { newGame } from '@/shared/game';
import { useQuestionsApi, drawDeck, deckSizeFor } from '@/shared/questions';
import { selectProfile, useSave, useSaveStore } from '@/shared/save';

/** Draws the deck and starts the game. An empty draw raises `deckEmpty` (the sheet); `reshuffle` draws again ignoring the seen ids. */
export function useStartGame() {
  const { draft } = useDraft();
  const { lang } = useLang();
  const navigate = useNavigate();
  const sound = useSound();
  const questionsApi = useQuestionsApi();
  const store = useSaveStore();
  const { seenIds } = useSave(selectProfile);
  // One-shot: a second tap before the navigation lands draws nothing.
  const starting = useRef(false);
  const [deckEmpty, setDeckEmpty] = useState(false);

  const startWith = (excludeIds: number[]) => {
    const { roster, mode } = draft;
    // The route guard sends a missing roster / mode to Setup; this keeps the types honest.
    if (starting.current || !roster || !mode) return;
    const deck = drawDeck(questionsApi.list({ lang }), { mode, seenIds: excludeIds, size: deckSizeFor(mode, roster.length) });
    if (deck.length === 0) {
      setDeckEmpty(true);
      return;
    }
    starting.current = true;
    sound.play('sfx.select');
    store.startGame(newGame({ roster, mode, deck })); // synchronous: saved before we move
    navigate({ to: '/play', replace: true });
  };

  const start = () => startWith(seenIds);
  const reshuffle = () => {
    setDeckEmpty(false);
    startWith([]);
  };
  const dismiss = () => setDeckEmpty(false);

  return { start, deckEmpty, reshuffle, dismiss };
}
