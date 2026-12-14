import { useEffect, useRef, useState } from 'react';
import { DATE_PLANS, NO_RESPONSES, getLocalTodayISO } from '../data/plans.js';
import { sendDateNotification } from '../services/notify.js';

export default function DateModal({ onClose, onConfirmed }) {
  const [step, setStep] = useState('ask'); // 'ask' | 'form'
  const [noClicks, setNoClicks] = useState(0);

  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [planId, setPlanId] = useState('');
  const [customPlan, setCustomPlan] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const customInputRef = useRef(null);
  const todayISO = getLocalTodayISO();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, submitting]);

  useEffect(() => {
    if (planId === 'otro' && customInputRef.current) {
      customInputRef.current.focus();
    }
  }, [planId]);

  const handleNoClick = () => {
    setNoClicks((prev) => prev + 1);
  };

  const handleYesClick = () => {
    setErrorMsg('');
    setStep('form');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!fecha) {
      setErrorMsg('Elige una fecha para nuestra salida, Arisita.');
      return;
    }
    if (!hora) {
      setErrorMsg('Elige la hora de la salida.');
      return;
    }
    if (!planId) {
      setErrorMsg('Selecciona un plan de la lista.');
      return;
    }

    const selectedPlan = DATE_PLANS.find((p) => p.id === planId);
    const trimmedCustom = customPlan.trim();

    if (selectedPlan?.isOther && !trimmedCustom) {
      setErrorMsg('Cuéntame qué quieres hacer en la cajita de abajo.');
      customInputRef.current?.focus();
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    const cita = {
      fecha,
      hora,
      planId,
      planLabel: selectedPlan?.label || planId,
      customPlan: selectedPlan?.isOther ? trimmedCustom : '',
      finalPlan: selectedPlan?.isOther ? trimmedCustom : selectedPlan?.label || planId,
      submittedAt: new Date().toISOString(),
    };

    try {
      await sendDateNotification(cita);
    } finally {
      setSubmitting(false);
    }

    onConfirmed(cita);
  };

  const noReaction =
    noClicks > 0 ? NO_RESPONSES[(noClicks - 1) % NO_RESPONSES.length] : '';
  const yesBoostScale = Math.min(1 + noClicks * 0.05, 1.2);

  return (
    <div
      className="pixel-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        className="pixel-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="date-modal-title"
      >
        <div className="pixel-dialog__bar">
          <span className="pixel-dialog__tag">
            {step === 'ask' ? 'INVITACION.EXE' : 'PLAN_CITA.EXE'}
          </span>
          <button
            type="button"
            className="pixel-close-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Cerrar ventana"
          >
            X
          </button>
        </div>

        {step === 'ask' ? (
          <div className="pixel-dialog__body pixel-dialog__body--ask">
            <div className="pixel-heart-badge" aria-hidden="true">
              ♥
            </div>

            <h1 id="date-modal-title" className="pixel-question">
              Ari bonita, le parece salir conmigo uno de estos dias?
            </h1>

            {noReaction && (
              <p className="pixel-reaction" role="status" aria-live="polite">
                {noReaction}
              </p>
            )}

            <div className="ask-actions">
              <button
                type="button"
                className="pixel-btn pixel-btn--yes"
                style={{ transform: `scale(${yesBoostScale})` }}
                onClick={handleYesClick}
              >
                Sí
              </button>
              <button
                type="button"
                className="pixel-btn pixel-btn--no"
                onClick={handleNoClick}
              >
                No
              </button>
            </div>
          </div>
        ) : (
          <form className="pixel-dialog__body pixel-form" onSubmit={handleSubmit} noValidate>
            <h2 id="date-modal-title" className="pixel-form__title">
              Armemos la cita, Arisita
            </h2>

            <div className="pixel-form__grid">
              <label className="pixel-field">
                <span className="pixel-field__label">Fecha</span>
                <input
                  type="date"
                  className="pixel-input"
                  value={fecha}
                  min={todayISO}
                  onChange={(e) => {
                    setFecha(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  required
                />
              </label>

              <label className="pixel-field">
                <span className="pixel-field__label">Hora de la salida</span>
                <input
                  type="time"
                  className="pixel-input"
                  value={hora}
                  onChange={(e) => {
                    setHora(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  required
                />
              </label>
            </div>

            <fieldset className="pixel-fieldset">
              <legend className="pixel-field__label">Elige el plan</legend>
              <div className="plan-list">
                {DATE_PLANS.map((plan) => {
                  const isSelected = planId === plan.id;
                  return (
                    <label
                      key={plan.id}
                      className={`plan-card ${isSelected ? 'plan-card--selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="date-plan"
                        value={plan.id}
                        checked={isSelected}
                        onChange={() => {
                          setPlanId(plan.id);
                          if (errorMsg) setErrorMsg('');
                        }}
                        className="plan-card__radio"
                      />
                      <span className="plan-card__check" aria-hidden="true">
                        {isSelected ? '▶' : '□'}
                      </span>
                      <span className="plan-card__text">{plan.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {planId === 'otro' && (
              <label className="pixel-field pixel-field--reveal">
                <span className="pixel-field__label">Tu sugerencia</span>
                <textarea
                  ref={customInputRef}
                  className="pixel-input pixel-textarea"
                  rows={3}
                  placeholder="Escribe aquí qué te gustaría hacer..."
                  value={customPlan}
                  onChange={(e) => {
                    setCustomPlan(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                />
              </label>
            )}

            {errorMsg && (
              <p className="pixel-error" role="alert">
                ! {errorMsg}
              </p>
            )}

            <div className="pixel-form__footer">
              <button
                type="submit"
                className="pixel-btn pixel-btn--confirm"
                disabled={submitting}
              >
                {submitting ? 'Enviando...' : 'Confirmar cita :)'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
