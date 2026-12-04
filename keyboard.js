const editor = document.getElementById('editor');
const searchButton = document.getElementById('search_button');
const result = document.getElementById('result');
const summaries = [...document.querySelectorAll('[data-edit]')];
const fields = [...editor.querySelectorAll('[data-field]')];
const values = Object.fromEntries(fields.map(({ dataset: { field } }) => [
  field, document.getElementById(field),
]));
const positionField = 'correct_places';
const positionPicker = document.getElementById('position-picker');
const conditionValue = document.getElementById('condition-value');
let activeField = 'exclude';
let activePosition = 0;

function makeButton(label, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

const slots = Array.from({ length: 5 }, (_, index) => {
  const button = makeButton('', () => {
    activePosition = index;
    render();
  });
  document.getElementById('position-slots').append(button);
  return button;
});

const keys = new Map();
const keyboard = document.getElementById('keyboard');
for (const letters of ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']) {
  const row = document.createElement('div');
  row.className = 'editor-row';
  for (const letter of letters) {
    const button = makeButton(letter.toUpperCase(), () => edit(letter));
    button.className = 'key';
    keys.set(letter, button);
    row.append(button);
  }
  if (letters === 'zxcvbnm') {
    const backspace = makeButton('⌫', () => edit('Backspace'));
    backspace.className = 'key key-delete';
    backspace.setAttribute('aria-label', 'Delete letter');
    row.append(backspace);
  }
  keyboard.append(row);
}

function selectField(field, position) {
  activeField = field;
  if (field === positionField) {
    const firstBlank = values[positionField].value.indexOf('*');
    activePosition = position ?? Math.max(0, firstBlank);
  }
  render();
}

function edit(key) {
  const input = values[activeField];
  const deleting = key === 'Backspace';
  if (activeField === positionField) {
    const letters = input.value.split('');
    letters[activePosition] = deleting ? '*' : key;
    input.value = letters.join('');
    if (!deleting) activePosition = Math.min(activePosition + 1, slots.length - 1);
  } else {
    input.value = deleting ? input.value.slice(0, -1) : input.value + key;
  }
  render();
  if (slots.includes(document.activeElement)) slots[activePosition].focus();
}

function moveSelection(direction) {
  if (activeField === positionField) {
    const nextPosition = activePosition + direction;
    if (nextPosition >= slots.length) return;
    if (nextPosition >= 0) {
      activePosition = nextPosition;
      render();
      slots[activePosition].focus();
      return;
    }
  }

  const currentIndex = fields.findIndex(field => field.dataset.field === activeField);
  const nextField = fields[currentIndex + direction];
  if (!nextField) return;

  selectField(nextField.dataset.field, 0);
  if (activeField === positionField) {
    slots[activePosition].focus();
  } else {
    nextField.focus();
  }
}

function render() {
  const positions = values[positionField].value;
  for (const summary of summaries) {
    const value = values[summary.dataset.edit].value;
    summary.querySelector('span').textContent = value.toUpperCase().replaceAll('*', '□') || '—';
  }
  for (const field of fields) {
    field.setAttribute('aria-pressed', field.dataset.field === activeField);
  }
  const editingPositions = activeField === positionField;
  positionPicker.hidden = !editingPositions;
  conditionValue.hidden = editingPositions;
  conditionValue.textContent = values[activeField].value.toUpperCase() || '—';
  slots.forEach((slot, index) => {
    const letter = positions[index];
    slot.textContent = letter === '*' ? '□' : letter.toUpperCase();
    slot.setAttribute('aria-label', `Position ${index + 1}, ${letter === '*' ? 'blank' : letter.toUpperCase()}`);
    slot.setAttribute('aria-pressed', index === activePosition);
  });
  for (const [letter, button] of keys) {
    const conditions = [];
    if (positions.includes(letter)) conditions.push('position');
    if (values.included.value.includes(letter)) conditions.push('included');
    if (values.exclude.value.includes(letter)) conditions.push('excluded');
    button.dataset.state = conditions[0] || '';
    button.setAttribute('aria-label', [letter.toUpperCase(), ...conditions].join(', '));
  }
}

function openEditor() {
  editor.showModal();
  const target = activeField === positionField
    ? slots[activePosition]
    : fields.find(field => field.dataset.field === activeField);
  target.focus();
}

for (const summary of summaries) {
  summary.addEventListener('click', () => {
    selectField(summary.dataset.edit);
    openEditor();
  });
}
for (const field of fields) {
  field.addEventListener('click', () => selectField(field.dataset.field));
}
document.getElementById('close_editor').addEventListener('click', () => editor.close());

editor.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  const key = event.key;
  if (key === 'Enter') {
    event.preventDefault();
    if (!event.repeat) searchButton.click();
  } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
    event.preventDefault();
    moveSelection(key === 'ArrowLeft' ? -1 : 1);
  } else if (key === 'Backspace' || /^[a-z]$/i.test(key)) {
    event.preventDefault();
    edit(key === 'Backspace' ? key : key.toLowerCase());
  }
});

document.addEventListener('keydown', event => {
  if (editor.open || event.defaultPrevented || event.key !== 'Enter' ||
      event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey ||
      event.target.closest('a, button')) return;
  event.preventDefault();
  openEditor();
});

searchButton.addEventListener('click', () => {
  editor.close();
  requestAnimationFrame(() => {
    result.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });
});

render();
