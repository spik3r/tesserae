export function fieldAttributes(id, description, error, describedBy, invalid) {
  const ids = [describedBy, description ? `${id}-description` : '', error ? `${id}-error` : ''].filter(Boolean);
  return {id, 'aria-describedby': ids.join(' ') || undefined, 'aria-invalid': error ? true : invalid};
}

export function toggleChoice(values, next, checked) {
  return checked ? [...values, next] : values.filter(value => value !== next);
}
