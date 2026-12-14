export const DATE_PLANS = [
  { id: 'avengers', label: 'Vamo a ver Avengers doomsday' },
  { id: 'feria', label: 'vamos a la feria navideña a apostar todo y perderlo' },
  { id: 'anticafe', label: 'Vamos a hablar a un anticafe de por ahi' },
  { id: 'mirador', label: 'Vamo al mirador del cartel de la paz' },
  { id: 'torre4000', label: 'Vamo a esa torre 4000 a ver como se ve la ciudad desde ahi' },
  { id: 'otro', label: 'otro (o q quieres hacer arisita?)', isOther: true },
];

export const NO_RESPONSES = [
  '¿Segura segura? Piénsalo bien, Arisita',
  "Error 404: 'No' no encontrado. Intenta con 'Sí'",
  'Alguien se llevo ese boton, tal vez sea el mismo de la grimpadora',
];

/**
 * Devuelve la fecha local de hoy en formato YYYY-MM-DD para usar en input[type="date"].
 */
export function getLocalTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formatea una fecha YYYY-MM-DD en español legible (ej. "viernes, 18 de diciembre de 2026").
 */
export function formatDateSpanish(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}
