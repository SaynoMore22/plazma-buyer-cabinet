import { Check, Clock, CreditCard, AlertCircle, ArrowRight } from 'lucide-react';
import type { DemoScenario } from '../types';
import {
  getStageIndex,
  PAYMENT_LABELS,
  PROCESSING_STAGES,
  type ComputedOrderView,
} from '../utils/orderState';

interface StatusPipelineProps {
  scenario: DemoScenario;
  view: ComputedOrderView;
}

export function StatusPipeline({ scenario, view }: StatusPipelineProps) {
  const activeIdx = getStageIndex(scenario.id);
  const payment = PAYMENT_LABELS[scenario.paymentState];
  const progressPct = Math.round((view.matchedCount / view.totalCount) * 100);

  return (
    <section className="card status-card" aria-label="Статус обработки заявки">
      <div className="status-top">
        <div className="status-heading-block">
          <div className="status-eyebrow">Статус обработки заявки</div>
          <h2 className="status-title">{scenario.stageTitle}</h2>
          <p className="status-summary">{scenario.stageSummary}</p>
        </div>

        <div className="payment-box" data-tone={payment.tone}>
          <div className="payment-box-header">
            <CreditCard size={16} aria-hidden="true" />
            <span>Оплата</span>
          </div>
          <div className="payment-box-value">{payment.label}</div>
          <div className="payment-box-desc">{payment.description}</div>
        </div>
      </div>

      {/* Stepper */}
      <ol className="stepper" aria-label="Этапы обработки">
        {PROCESSING_STAGES.map((stage, idx) => {
          const state =
            idx < activeIdx ? 'done' : idx === activeIdx ? 'current' : 'upcoming';
          return (
            <li key={stage.id} className={`stepper-item stepper-item--${state}`}>
              <div className="stepper-dot" aria-hidden="true">
                {state === 'done' ? <Check size={14} strokeWidth={2.5} /> : idx + 1}
              </div>
              <span className="stepper-label">{stage.label}</span>
              <span className="stepper-label-short">{stage.short}</span>
            </li>
          );
        })}
      </ol>

      {/* Progress + Next Step */}
      <div className="status-footer">
        <div className="progress-block">
          <div className="progress-meta">
            <span>Прогресс подбора позиций</span>
            <strong>
              {view.matchedCount} из {view.totalCount} ({progressPct}%)
            </strong>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={view.matchedCount}
            aria-valuemin={0}
            aria-valuemax={view.totalCount}
          >
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div
          className={`action-callout ${
            scenario.buyerActionRequired
              ? 'action-callout--required'
              : 'action-callout--passive'
          }`}
        >
          {scenario.buyerActionRequired ? (
            <AlertCircle size={18} className="action-icon" aria-hidden="true" />
          ) : (
            <Clock size={18} className="action-icon" aria-hidden="true" />
          )}
          <div className="action-text">
            <div className="action-tag">
              {scenario.buyerActionRequired
                ? scenario.buyerActionLabel ?? 'Требуется ваше действие'
                : 'Действий от вас сейчас не требуется'}
            </div>
            <div className="action-next">
              <ArrowRight size={14} aria-hidden="true" />
              <span>{scenario.nextStepText}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
