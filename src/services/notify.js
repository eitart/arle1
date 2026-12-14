import { formatDateSpanish } from '../data/plans.js';

const STORAGE_KEY = 'arle_cita_confirmada';
const REQUEST_TIMEOUT_MS = 6000;

/**
 * Ejecuta fetch con timeout para que la UI nunca quede colgada si un webhook demora.
 */
async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response;
  } finally {
    clearTimeout(timerId);
  }
}

/**
 * Guarda un respaldo local y envía notificaciones paralelas a los webhooks configurados en Vite.
 */
export async function sendDateNotification(cita) {
  const fechaLegible = formatDateSpanish(cita.fecha) || cita.fecha;
  const lines = [
    '💖 ¡Arle confirmó la cita!',
    `📅 Fecha: ${fechaLegible} (${cita.fecha})`,
    `⏰ Hora: ${cita.hora}`,
    `📍 Plan: ${cita.planLabel}`,
  ];
  if (cita.customPlan) {
    lines.push(`✨ Sugerencia de Arisita: ${cita.customPlan}`);
  }
  const message = lines.join('\n');

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...cita,
        message,
      })
    );
  } catch {
    // Ignorar errores de almacenamiento (modo privado o cuota llena)
  }

  const env = import.meta.env || {};
  const tasks = [];

  const ntfyUrl = env.VITE_NTFY_URL?.trim();
  if (ntfyUrl) {
    tasks.push({
      channel: 'ntfy',
      run: () =>
        fetchWithTimeout(ntfyUrl, {
          method: 'POST',
          headers: {
            Title: 'Cita confirmada con Arle',
            Tags: 'heart,motorcycle',
            'Content-Type': 'text/plain; charset=utf-8',
          },
          body: message,
        }),
    });
  }

  const formspreeUrl = env.VITE_FORMSPREE_URL?.trim();
  if (formspreeUrl) {
    tasks.push({
      channel: 'formspree',
      run: () =>
        fetchWithTimeout(formspreeUrl, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            asunto: 'Cita confirmada con Arle',
            fecha: `${fechaLegible} (${cita.fecha})`,
            hora: cita.hora,
            plan: cita.planLabel,
            sugerencia: cita.customPlan || '',
            mensaje: message,
          }),
        }),
    });
  }

  const discordUrl = env.VITE_DISCORD_WEBHOOK_URL?.trim();
  if (discordUrl) {
    tasks.push({
      channel: 'discord',
      run: () =>
        fetchWithTimeout(discordUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: message }),
        }),
    });
  }

  const webhookUrl = env.VITE_WEBHOOK_URL?.trim();
  if (webhookUrl) {
    tasks.push({
      channel: 'webhook',
      run: () =>
        fetchWithTimeout(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...cita,
            fechaLegible,
            message,
          }),
        }),
    });
  }

  if (tasks.length === 0) {
    return { configured: false, delivered: false, results: [] };
  }

  const settled = await Promise.allSettled(tasks.map((task) => task.run()));
  const results = settled.map((outcome, index) => ({
    channel: tasks[index].channel,
    ok: outcome.status === 'fulfilled',
    error: outcome.status === 'rejected' ? String(outcome.reason?.message || outcome.reason) : null,
  }));

  return {
    configured: true,
    delivered: results.some((r) => r.ok),
    results,
  };
}
