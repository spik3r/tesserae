export function controlId(id) {
  if (typeof id !== 'string' || !id || /\s/u.test(id)) throw new TypeError('A nonempty field id without whitespace is required');
  return id;
}

export function fieldAttributes(id, description, error, describedBy, invalid) {
  controlId(id);
  const ids = [describedBy, description ? `${id}-description` : '', error ? `${id}-error` : ''].filter(Boolean);
  return {id, 'aria-describedby': ids.join(' ') || undefined, 'aria-invalid': error ? true : invalid};
}

export function fieldLabelId(id) { return `${controlId(id)}-label`; }

export function customFieldAttributes(id, description, error, describedBy, invalid) {
  return {...fieldAttributes(id, description, error, describedBy, invalid), 'aria-labelledby': fieldLabelId(id)};
}

export function toggleChoice(values, next, checked) {
  return checked ? [...values, next] : values.filter(value => value !== next);
}

export function setSelectResetDefault(select, initialValue) {
  const selectedIndex = select.selectedIndex;
  for (const option of select.options) {
    const defaultSelected = option.value === initialValue;
    if (option.defaultSelected !== defaultSelected) option.defaultSelected = defaultSelected;
  }
  // Writing the reset default can also change the browser's live selection.
  if (select.selectedIndex !== selectedIndex) select.selectedIndex = selectedIndex;
}
