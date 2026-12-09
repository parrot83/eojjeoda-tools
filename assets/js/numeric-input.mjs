// Shared numeric editing rules. Calculators still own ranges and unit conversion.
const numericFields = new WeakMap();

function numericPattern(decimals, signed, partial, grouping, strict) {
 const whole = strict ? '(?:0|[1-9]\\d*)' : '\\d+';
 const grouped = strict ? '[1-9]\\d{0,2}' : '\\d{1,3}';
 const integer = grouping ? '(?:' + whole + '|' + grouped + '(?:,\\d{3})+)' : whole;
 const fraction = decimals ? '(?:\\.\\d{' + (partial ? 0 : 1) + ',' +
  (decimals === Infinity ? '' : decimals) + '})?' : '';
 const number = integer + fraction +
  (decimals && !strict ? '|\\.\\d{' + (partial ? 0 : 1) + ',' + (decimals === Infinity ? '' : decimals) + '}' : '');
 return new RegExp('^' + (signed ? '-?' : '') + '(?:' + number + (partial ? '|' : '') + ')$');
}

function groupNumeric(value) {
 const [whole, fraction] = value.split('.');
 return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') +
  (fraction === undefined ? '' : '.' + fraction);
}

function readNumeric(input) {
 let value = input.value.trim();
 const field = numericFields.get(input);
 if (!field) return input.value;
 if (value === '') return value;
 // A trailing decimal separator has a value only when its integer part is present.
 if (field.precision() && /\d\.$/.test(value)) value = value.slice(0, -1);
 if (!field.pattern(false).test(value)) return 'NaN';
 const raw = value.replaceAll(',', '');
 return Number.isFinite(Number(raw)) ? raw : 'NaN';
}

function setNumeric(input, value) {
 const field = numericFields.get(input);
 const text = String(value);
 input.value = field?.grouping ? groupNumeric(text.replaceAll(',', '')) : text;
 field?.clearMessage();
}

function bindNumeric(input, {grouping = false, decimals = 0, signed = false, strict = false} = {}) {
 const precision = typeof decimals === 'function' ? decimals : () => decimals;
 const pattern = partial => numericPattern(precision(), signed, partial, grouping, strict);
 const message = document.createElement('small');
 message.id = input.id + '-numeric-message';
 message.className = 'numeric-message';
 message.setAttribute('aria-live', 'polite');
 const describedBy = input.getAttribute('aria-describedby');
 input.setAttribute('aria-describedby', [describedBy, message.id].filter(Boolean).join(' '));
 input.type = 'text';
 input.dataset.numeric = grouping ? 'money' : 'number';
 input.inputMode = signed ? 'text' : precision() ? 'decimal' : 'numeric';
 const clearMessage = () => { message.textContent = ''; };
 numericFields.set(input, {pattern, precision, grouping, clearMessage});
 setNumeric(input, input.value);

 // Dynamic fields can be bound before their caller appends them to the page.
 function attachMessage() {
  if (!message.parentNode) input.after(message);
 }

 function notify() {
  attachMessage();
  message.textContent = '입력 형식을 확인해 주세요. 단위 문자는 빼고, 쉼표는 천 단위로 입력해 주세요.';
 }

 function selection() {
  return {text: input.value, start: input.selectionStart, end: input.selectionEnd};
 }

 function rawIndex(text, index) {
  return grouping ? text.slice(0, index).replaceAll(',', '').length : index;
 }

 function rawText(text) {
  return grouping ? text.replaceAll(',', '') : text;
 }

 function apply(raw, offset) {
  setNumeric(input, raw);
  let caret = 0;
  for (let seen = 0; caret < input.value.length && seen < offset; caret++) {
   if (input.value[caret] !== ',') seen++;
  }
  input.setSelectionRange(caret, caret);
 }

 let previous = selection();
 let committedValue = input.value;
 let manualEdit = false;
 let composing = false;
 input.addEventListener('focus', () => {
  attachMessage();
  committedValue = input.value;
  manualEdit = false;
 });
 input.addEventListener('change', () => {
  committedValue = input.value;
  manualEdit = false;
 });
 input.addEventListener('blur', () => {
  if (manualEdit && input.value !== committedValue) {
   input.dispatchEvent(new Event('change', {bubbles: true}));
  }
 });
 function dispatchEdit() {
  manualEdit = true;
  input.dispatchEvent(new Event('input', {bubbles: true}));
 }


 input.addEventListener('compositionstart', () => { composing = true; previous = selection(); });
 input.addEventListener('compositionend', () => { composing = false; normalize(); });
 input.addEventListener('beforeinput', event => {
  if (composing || event.isComposing) return;
  previous = selection();
  const {text, start, end} = previous;
  const raw = rawText(text);
  const from = rawIndex(text, start), to = rawIndex(text, end);
  if (event.inputType === 'insertText' && event.data !== null) {
   if (text === '0' && start === 1 && end === 1 && /^\d+$/.test(event.data) &&
       pattern(false).test(event.data)) {
    event.preventDefault();
    apply(event.data, event.data.length);
    dispatchEdit();
   } else if (event.data.includes(',') || !pattern(true).test(raw.slice(0, from) + event.data + raw.slice(to))) {
    event.preventDefault();
    notify();
   }
  } else if (grouping && start === end &&
      ((event.inputType === 'deleteContentBackward' && text[start - 1] === ',') ||
       (event.inputType === 'deleteContentForward' && text[start] === ','))) {
   event.preventDefault();
   const backward = event.inputType === 'deleteContentBackward';
   const index = backward ? from - 1 : from;
   apply(raw.slice(0, index) + raw.slice(index + 1), index);
   dispatchEdit();
  }
 });

 input.addEventListener('paste', event => {
  if (!event.clipboardData) return;
  event.preventDefault();
  const pasted = event.clipboardData.getData('text/plain').trim();
  const {text, start, end} = selection();
  const raw = rawText(text), inserted = rawText(pasted);
  const from = rawIndex(text, start), to = rawIndex(text, end);
  const candidate = raw.slice(0, from) + inserted + raw.slice(to);
  if (!pasted || !pattern(false).test(pasted) || !pattern(false).test(candidate)) {
   notify();
   return;
  }
  apply(candidate, from + inserted.length);
  dispatchEdit();
 });

 function normalize(event) {
  if (composing || event?.isComposing) {
   event?.stopImmediatePropagation();
   return;
  }
  const {text, start} = selection();
  const raw = rawText(text);
  const insertedWholeValue = event?.inputType === 'insertFromPaste' || event?.inputType === 'insertFromDrop';
  if (!pattern(true).test(raw) || (insertedWholeValue && !pattern(false).test(text))) {
   input.value = previous.text;
   input.setSelectionRange(previous.start, previous.end);
   event?.stopImmediatePropagation();
   notify();
   return;
  }
  if (grouping && groupNumeric(raw) !== text) {
   apply(raw, rawIndex(text, start));
   manualEdit = true;
  } else clearMessage();
  previous = selection();
  if (!event) dispatchEdit();
 }
 input.addEventListener('input', normalize);
 return input;
}

function bindNumericFields(root = document) {
 for (const input of root.querySelectorAll('input[data-numeric]')) {
  bindNumeric(input, {
   grouping: input.dataset.numeric === 'money',
   decimals: input.dataset.decimals === 'any' ? Infinity : Number(input.dataset.decimals || 0),
   signed: input.dataset.signed === 'true'
  });
 }
}

export {bindNumeric, bindNumericFields, readNumeric, setNumeric};
