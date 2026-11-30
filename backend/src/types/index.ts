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

export interface PageField {
  id: string;
  name: string;
  type: string;
  label: string;
  placeholder: string;
  value: string;
  fieldKey: string;
  score: number;
}

export interface DemoDoctor {
  id: string;
  name: string;
  department: string;
  specialization: string;
  available: string[];
}

export interface IntentRequest {
  text: string;
  language: string;
  context: ConversationContext;
}
