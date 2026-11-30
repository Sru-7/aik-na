export interface IntentResult {
  intent: IntentType;
  field?: string;
  value?: string;
  direction?: 'up' | 'down';
  requiresConfirmation?: boolean;
  responseText: string;
  language: string;
  confidence: number;
}

export type IntentType =
  | 'FILL_FIELD'
  | 'UPDATE_FIELD'
  | 'SCROLL'
  | 'READ_PAGE'
  | 'SUBMIT_FORM'
  | 'CONFIRM'
  | 'CANCEL'
  | 'UNDO'
  | 'REPEAT'
  | 'STOP'
  | 'NAVIGATE'
  | 'CLARIFY'
  | 'GREET'
  | 'SELECT_OPTION'
  | 'UNKNOWN';

export interface ConversationContext {
  currentTask: string | null;
  filledFields: Record<string, string>;
  undoStack: Array<{ field: string; previousValue: string; newValue: string }>;
  awaitingConfirmation: boolean;
  pendingAction?: IntentResult;
  lastIntent: IntentResult | null;
  language: string;
}

export interface ConversationTurn {
  id:        string;
  role:      'user' | 'assistant';
  text:      string;
  timestamp: number;
  intent?:   IntentResult;
}

// ── Chrome messaging protocol ─────────────────────────────────────────────────
export type MessageType =
  | 'PROCESS_INTENT'
  | 'EXECUTE_ACTION'
  | 'GET_PAGE_FIELDS'
  | 'SCROLL_PAGE'
  | 'READ_PAGE_ALOUD'
  | 'SUBMIT_FORM'
  | 'OPEN_SIDE_PANEL'
  | 'ACTION_RESULT'
  | 'PAGE_FIELDS_RESULT'
  | 'ERROR';

export interface ExtensionMessage {
  type:        MessageType;
  intent?:     IntentResult;
  tabId?:      number;
  field?:      string;
  value?:      string;
  direction?:  'up' | 'down';
  success?:    boolean;
  message?:    string;
  data?:       unknown;
}
