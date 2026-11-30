/**
 * DOM Interactor — safely sets values on HTML form elements
 * in a way that React, Vue, and Angular all recognise.
 */
import { DetectedField } from './fieldDetector';

// Native setter for React-compatible value override
const nativeInputSetter   = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,   'value')?.set;
const nativeSelectSetter  = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,  'value')?.set;
const nativeTextareaSetter= Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value')?.set;

function dispatchEvents(el: Element) {
  el.dispatchEvent(new Event('input',  { bubbles: true, cancelable: true }));
  el.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
  el.dispatchEvent(new FocusEvent('focus', { bubbles: true }));
  el.dispatchEvent(new FocusEvent('blur',  { bubbles: true }));
}

export interface FillResult {
  success: boolean;
  fieldKey: string;
  value:    string;
  message:  string;
}

export function fillField(field: DetectedField, value: string): FillResult {
  const { element, fieldKey } = field;
  try {
    if (element instanceof HTMLSelectElement) {
      return fillSelect(element, fieldKey, value);
    }
    if (element instanceof HTMLTextAreaElement) {
      nativeTextareaSetter?.call(element, value);
      element.value = value;
      dispatchEvents(element);
      scrollIntoView(element);
      return { success: true, fieldKey, value, message: `Filled textarea "${fieldKey}" with "${value}"` };
    }
    // Input element
    const input = element as HTMLInputElement;

    // Checkbox support
    if (input.type === 'checkbox') {
      const shouldCheck = /^(?:true|yes|haan|ha|check|1|on)$/i.test(value.trim()) || value.trim() === '';
      input.checked = shouldCheck;
      dispatchEvents(input);
      scrollIntoView(input);
      return { success: true, fieldKey, value: String(shouldCheck), message: `${shouldCheck ? 'Checked' : 'Unchecked'} "${fieldKey}"` };
    }

    // For date/time inputs: validate format
    if (input.type === 'date' && !isValidDate(value)) {
      return { success: false, fieldKey, value, message: `Invalid date format for "${fieldKey}": ${value}` };
    }
    nativeInputSetter?.call(input, value);
    input.value = value;
    dispatchEvents(input);
    scrollIntoView(input);
    return { success: true, fieldKey, value, message: `Filled input "${fieldKey}" with "${value}"` };
  } catch (err) {
    return { success: false, fieldKey, value, message: `Error filling "${fieldKey}": ${String(err)}` };
  }
}

function fillSelect(select: HTMLSelectElement, fieldKey: string, value: string): FillResult {
  const normalizedValue = value.toLowerCase().trim();

  // 1. Try exact match first (value or label)
  for (const option of Array.from(select.options)) {
    if (!option.value && !option.text) continue;
    const optVal = option.value.toLowerCase().trim();
    const optText = option.text.toLowerCase().trim();
    if (optVal === normalizedValue || optText === normalizedValue) {
      nativeSelectSetter?.call(select, option.value);
      select.value = option.value;
      dispatchEvents(select);
      scrollIntoView(select);
      return { success: true, fieldKey, value: option.value, message: `Selected "${option.text}" for "${fieldKey}"` };
    }
  }

  // 2. Special safety for gender: prevent "female" matching "male" substring
  if (fieldKey === 'gender' || normalizedValue === 'male' || normalizedValue === 'female') {
    const target = normalizedValue.includes('female') ? 'female' : 'male';
    for (const option of Array.from(select.options)) {
      const optVal = option.value.toLowerCase();
      const optText = option.text.toLowerCase();
      if ((target === 'female' && (optVal === 'female' || optText === 'female')) ||
          (target === 'male' && (optVal === 'male' || optText === 'male'))) {
        nativeSelectSetter?.call(select, option.value);
        select.value = option.value;
        dispatchEvents(select);
        scrollIntoView(select);
        return { success: true, fieldKey, value: option.value, message: `Selected "${option.text}" for "${fieldKey}"` };
      }
    }
  }

  // 3. Try whole word match
  for (const option of Array.from(select.options)) {
    if (!option.value && !option.text) continue;
    const optVal = option.value.toLowerCase();
    const optText = option.text.toLowerCase();

    // Prevent cross-gender substring collision
    if ((normalizedValue === 'female' && optVal === 'male') || (normalizedValue === 'male' && optVal === 'female')) {
      continue;
    }

    const cleanedOpt = optText.replace(/^dr\.?\s*/i, '').trim();
    const cleanedVal = normalizedValue.replace(/^dr\.?\s*/i, '').trim();

    if (
      optVal === cleanedVal ||
      cleanedOpt.includes(cleanedVal) ||
      cleanedVal.includes(cleanedOpt) ||
      optText.includes(normalizedValue)
    ) {
      nativeSelectSetter?.call(select, option.value);
      select.value = option.value;
      dispatchEvents(select);
      scrollIntoView(select);
      return { success: true, fieldKey, value: option.value, message: `Selected "${option.text}" for "${fieldKey}"` };
    }
  }

  return { success: false, fieldKey, value, message: `No matching option for "${value}" in "${fieldKey}"` };
}

function scrollIntoView(el: Element) {
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  // Brief highlight flash
  const htmlEl = el as HTMLElement;
  const original = htmlEl.style.outline;
  htmlEl.style.outline = '3px solid #14b8a6';
  htmlEl.style.outlineOffset = '2px';
  htmlEl.style.transition = 'outline 0.3s ease';
  setTimeout(() => {
    htmlEl.style.outline = original;
    htmlEl.style.outlineOffset = '';
  }, 1500);
}

function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value));
}

export function readPageAloud(): string {
  // Collect key page content for reading aloud
  const h1 = document.querySelector('h1')?.textContent?.trim() ?? '';
  const labels = Array.from(document.querySelectorAll('label')).map(l => l.textContent?.trim()).filter(Boolean);
  const inputs = Array.from(
    document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="checkbox"]), select, textarea'
    )
  ).map(el => {
    const id = (el as HTMLElement).id;
    const label = id ? document.querySelector<HTMLLabelElement>(`label[for="${id}"]`)?.textContent?.trim() : '';
    const val = (el as HTMLInputElement).value;
    if (label && val) return `${label}: ${val}`;
    return null;
  }).filter(Boolean);

  const parts: string[] = [];
  if (h1) parts.push(`Page: ${h1}`);
  if (inputs.length > 0) parts.push(`Filled fields: ${inputs.join(', ')}`);
  else if (labels.length > 0) parts.push(`Form fields: ${labels.slice(0, 8).join(', ')}`);
  return parts.join('. ') || 'No readable content found on this page.';
}

export function scrollPage(direction: 'up' | 'down') {
  const amount = window.innerHeight * 0.6;
  window.scrollBy({ top: direction === 'down' ? amount : -amount, behavior: 'smooth' });
}

export function submitForm(): { success: boolean; message: string } {
  // Look for submit buttons
  const submitBtn = document.querySelector<HTMLButtonElement | HTMLInputElement>(
    '#hospital-submit-btn, #email-send-btn, [type="submit"], button[id*="submit"], button[id*="book"]'
  );
  if (submitBtn) {
    submitBtn.click();
    return { success: true, message: 'Form submitted.' };
  }
  // Try posting AIKNA_SUBMIT_FORM message (the React form listens for this)
  window.postMessage({ type: 'AIKNA_SUBMIT_FORM' }, '*');
  return { success: true, message: 'Submit triggered.' };
}
