import { useCallback, useReducer } from 'react';
import { processIntent } from '../../shared/intentEngine';
import { BACKEND_URL, GREETINGS, LanguageCode, FIELD_DISPLAY_NAMES } from '../../shared/constants';
import { ConversationContext, ConversationTurn, IntentResult } from '../../shared/intentTypes';

// ── State ─────────────────────────────────────────────────────────────────────
interface ConversationState {
  turns:   ConversationTurn[];
  context: ConversationContext;
}

const initialContext = (language: string): ConversationContext => ({
  currentTask: null,
  filledFields: {},
  undoStack: [],
  awaitingConfirmation: false,
  lastIntent: null,
  language,
});

function newTurn(role: 'user' | 'assistant', text: string, intent?: IntentResult): ConversationTurn {
  return { id: `${Date.now()}-${Math.random()}`, role, text, timestamp: Date.now(), intent };
}

type Action =
  | { type: 'ADD_TURN'; turn: ConversationTurn }
  | { type: 'SET_CONTEXT'; context: ConversationContext }
  | { type: 'RESET'; language: string }
  | { type: 'SET_AWAITING'; value: boolean }
  | { type: 'FILL_FIELD'; field: string; value: string }
  | { type: 'UNDO' };

function reducer(state: ConversationState, action: Action): ConversationState {
  switch (action.type) {
    case 'ADD_TURN':
      return { ...state, turns: [...state.turns, action.turn] };
    case 'SET_CONTEXT':
      return { ...state, context: action.context };
    case 'RESET':
      return { turns: [], context: initialContext(action.language) };
    case 'SET_AWAITING':
      return { ...state, context: { ...state.context, awaitingConfirmation: action.value } };
    case 'FILL_FIELD': {
      const prev = state.context.filledFields[action.field] ?? '';
      const newFilled = { ...state.context.filledFields, [action.field]: action.value };
      const newStack  = [...state.context.undoStack, { field: action.field, previousValue: prev, newValue: action.value }];
      return {
        ...state,
        context: { ...state.context, filledFields: newFilled, undoStack: newStack },
      };
    }
    case 'UNDO': {
      const stack = [...state.context.undoStack];
      const last  = stack.pop();
      if (!last) return state;
      const newFilled = { ...state.context.filledFields, [last.field]: last.previousValue };
      if (!last.previousValue) delete newFilled[last.field];
      return {
        ...state,
        context: { ...state.context, filledFields: newFilled, undoStack: stack },
      };
    }
    default:
      return state;
  }
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export interface UseConversationReturn {
  turns:    ConversationTurn[];
  context:  ConversationContext;
  processUserInput: (text: string) => Promise<IntentResult>;
  greet:    () => void;
  reset:    () => void;
  undo:     () => Promise<void>;
  confirm:  (proceed: boolean) => Promise<void>;
  repeat:   () => void;
}

export function useConversation(
  language: LanguageCode,
  onResponse: (text: string) => void,
  onAction: (intent: IntentResult) => Promise<{ success: boolean; message?: string; data?: unknown }>
): UseConversationReturn {
  const [state, dispatch] = useReducer(reducer, {
    turns:   [],
    context: initialContext(language),
  });

  const greet = useCallback(() => {
    const greeting = GREETINGS[language] ?? GREETINGS['hi-IN'];
    const turn = newTurn('assistant', greeting);
    dispatch({ type: 'ADD_TURN', turn });
    onResponse(greeting);
  }, [language, onResponse]);

  const reset = useCallback(() => {
    dispatch({ type: 'RESET', language });
  }, [language]);

  const processUserInput = useCallback(async (text: string): Promise<IntentResult> => {
    // Add user turn
    dispatch({ type: 'ADD_TURN', turn: newTurn('user', text) });

    // Try backend API first (enhanced intent), fall back to local engine
    let result: IntentResult;
    try {
      const resp = await fetch(`${BACKEND_URL}/api/intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language, context: state.context }),
        signal: AbortSignal.timeout(3000),
      });
      if (resp.ok) {
        const data = await resp.json();
        result = data.result as IntentResult;
      } else {
        result = processIntent(text, state.context, language);
      }
    } catch {
      result = processIntent(text, state.context, language);
    }

    // Handle state updates based on intent
    let responseText = result.responseText;

    if (result.intent === 'CONFIRM' && state.context.awaitingConfirmation) {
      dispatch({ type: 'SET_AWAITING', value: false });
      if (state.context.pendingAction) {
        const actionResult = await onAction(state.context.pendingAction);
        responseText = actionResult.success
          ? result.responseText
          : `Sorry, I couldn't complete that: ${actionResult.message}`;
      }
    } else if (result.intent === 'CANCEL') {
      dispatch({ type: 'SET_AWAITING', value: false });
    } else if (result.intent === 'UNDO') {
      dispatch({ type: 'UNDO' });
      if (result.field) {
        await onAction({ ...result, intent: 'FILL_FIELD', value: result.value ?? '' });
      }
    } else if (result.intent === 'FILL_FIELD' || result.intent === 'UPDATE_FIELD') {
      if (result.field && result.value !== undefined) {
        dispatch({ type: 'FILL_FIELD', field: result.field, value: result.value });
        // Execute action on the page
        const actionResult = await onAction(result);
        if (!actionResult.success) {
          responseText = `I found your ${FIELD_DISPLAY_NAMES[result.field] ?? result.field}, but couldn't fill it: ${actionResult.message}`;
        }
      }
    } else if (result.intent === 'SCROLL' || result.intent === 'READ_PAGE' || result.intent === 'SUBMIT_FORM') {
      if (result.requiresConfirmation) {
        dispatch({ type: 'SET_AWAITING', value: true });
        dispatch({ type: 'SET_CONTEXT', context: { ...state.context, pendingAction: result, awaitingConfirmation: true } });
      } else {
        await onAction(result);
        if (result.intent === 'READ_PAGE') {
          // actionResult.data has the text to read
        }
      }
    } else if (result.intent === 'REPEAT') {
      const lastAssistantTurn = [...state.turns].reverse().find(t => t.role === 'assistant');
      if (lastAssistantTurn) {
        responseText = lastAssistantTurn.text;
      }
    } else if (result.intent === 'GREET') {
      if (result.field && result.value) {
        dispatch({ type: 'FILL_FIELD', field: result.field, value: result.value });
        await onAction(result);
      }
    }

    // Add assistant turn
    dispatch({ type: 'ADD_TURN', turn: newTurn('assistant', responseText, result) });
    onResponse(responseText);

    return result;
  }, [state.context, state.turns, language, onResponse, onAction]);

  const undo = useCallback(async () => {
    if (state.context.undoStack.length === 0) {
      const msg = "Nothing to undo.";
      dispatch({ type: 'ADD_TURN', turn: newTurn('assistant', msg) });
      onResponse(msg);
      return;
    }
    const last = state.context.undoStack[state.context.undoStack.length - 1];
    dispatch({ type: 'UNDO' });
    await onAction({
      intent: 'FILL_FIELD',
      field: last.field,
      value: last.previousValue,
      responseText: '',
      language,
      confidence: 1,
    });
    const label = FIELD_DISPLAY_NAMES[last.field] ?? last.field;
    const msg = last.previousValue
      ? `Done! Restored ${label} to "${last.previousValue}".`
      : `Done! Cleared ${label}.`;
    dispatch({ type: 'ADD_TURN', turn: newTurn('assistant', msg) });
    onResponse(msg);
  }, [state.context.undoStack, language, onAction, onResponse]);

  const confirm = useCallback(async (proceed: boolean) => {
    if (!state.context.awaitingConfirmation) return;
    dispatch({ type: 'SET_AWAITING', value: false });
    if (proceed && state.context.pendingAction) {
      const actionResult = await onAction(state.context.pendingAction);
      const msg = actionResult.success
        ? 'Confirmed! Action completed.'
        : `Could not complete action: ${actionResult.message}`;
      dispatch({ type: 'ADD_TURN', turn: newTurn('assistant', msg) });
      onResponse(msg);
    } else {
      const msg = "Cancelled. What would you like to do instead?";
      dispatch({ type: 'ADD_TURN', turn: newTurn('assistant', msg) });
      onResponse(msg);
    }
  }, [state.context.awaitingConfirmation, state.context.pendingAction, onAction, onResponse]);

  const repeat = useCallback(() => {
    const lastAssistantTurn = [...state.turns].reverse().find(t => t.role === 'assistant');
    if (lastAssistantTurn) {
      onResponse(lastAssistantTurn.text);
    }
  }, [state.turns, onResponse]);

  return { turns: state.turns, context: state.context, processUserInput, greet, reset, undo, confirm, repeat };
}
