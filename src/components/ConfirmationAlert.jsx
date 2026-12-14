import { useEffect } from 'react';
import { formatDateSpanish } from '../data/plans.js';

const CONFETTI_PIECES = [
  { left: '8%', delay: '0s', duration: '3.2s', symbol: '♥', color: '#ff4d8d' },
  { left: '18%', delay: '0.4s', duration: '2.9s', symbol: '★', color: '#ffd166' },
  { left: '29%', delay: '0.2s', duration: '3.5s', symbol: '♥', color: '#ff85b3' },
  { left: '42%', delay: '0.7s', duration: '3.1s', symbol: '✦', color: '#4deeea' },
  { left: '54%', delay: '0.1s', duration: '2.8s', symbol: '♥', color: '#ff4d8d' },
  { left: '66%', delay: '0.6s', duration: '3.4s', symbol: '★', color: '#ffd166' },
  { left: '78%', delay: '0.3s', duration: '3.0s', symbol: '✦', color: '#4deeea' },
  { left: '90%', delay: '0.5s', duration: '3.3s', symbol: '♥', color: '#ff85b3' },
];

export default function ConfirmationAlert({ cita, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const fechaBonita = formatDateSpanish(cita.fecha) || cita.fecha;

  return (
    <div
      className="pixel-backdrop pixel-backdrop--celebrate"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="pixel-confetti-layer" aria-hidden="true">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            className="pixel-confetti-piece"
            style={{
              left: piece.left,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              color: piece.color,
            }}
          >
            {piece.symbol}
          </span>
        ))}
      </div>

      <div
        className="pixel-dialog pixel-dialog--alert"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-alert-title"
      >
        <div className="pixel-dialog__bar">
          <span className="pixel-dialog__tag">CITA_CONFIRMADA.OK</span>
          <button
            type="button"
            className="pixel-close-btn"
            onClick={onClose}
            aria-label="Cerrar alerta"
          >
            X
          </button>
        </div>

        <div className="pixel-dialog__body pixel-dialog__body--alert">
          <div className="pixel-heart-badge pixel-heart-badge--pulse" aria-hidden="true">
            ♥
          </div>

          <h2 id="confirm-alert-title" className="pixel-alert-title">
            Gracias por confirmar cita arisita te quieroooo
          </h2>

          <div className="pixel-ticket">
            <div className="pixel-ticket__row">
              <span className="pixel-ticket__label">Fecha</span>
              <span className="pixel-ticket__value">{fechaBonita}</span>
            </div>
            <div className="pixel-ticket__row">
              <span className="pixel-ticket__label">Hora</span>
              <span className="pixel-ticket__value">{cita.hora}</span>
            </div>
            <div className="pixel-ticket__row">
              <span className="pixel-ticket__label">Plan</span>
              <span className="pixel-ticket__value">{cita.planLabel}</span>
            </div>
            {cita.customPlan && (
              <div className="pixel-ticket__row">
                <span className="pixel-ticket__label">Tu idea</span>
                <span className="pixel-ticket__value">{cita.customPlan}</span>
              </div>
            )}
          </div>

          <button type="button" className="pixel-btn pixel-btn--yes" onClick={onClose}>
            Volver a la ciudad
          </button>
        </div>
      </div>
    </div>
  );
}
