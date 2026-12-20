import { useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Info,
  Truck,
} from 'lucide-react';
import type { DemoScenario, InvoiceInfo, PayerInfo } from '../types';
import { formatRubles, pluralizePositions } from '../utils/format';
import type { ComputedOrderView } from '../utils/orderState';

interface SummarySidebarProps {
  payer: PayerInfo;
  invoice: InvoiceInfo;
  scenario: DemoScenario;
  view: ComputedOrderView;
}

export function SummarySidebar({
  payer,
  invoice,
  scenario,
  view,
}: SummarySidebarProps) {
  const [copied, setCopied] = useState(false);

  const invoiceHref = `${import.meta.env.BASE_URL}materials/${invoice.filename}`;

  const handleCopyRequisites = async () => {
    const text = `${payer.name}\nИНН ${payer.inn} / КПП ${payer.kpp}\n${payer.address}\n${payer.email}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <aside className="sidebar" aria-label="Итог, счёт и реквизиты">
      {/* Total & Invoice Card */}
      <div className="card summary-card">
        <div className="summary-header">
          <span className="summary-label">
            {view.hasPendingItems
              ? `Предварительный итог (${view.matchedCount} из ${view.totalCount} поз.)`
              : `Итого по заявке (${view.totalCount} поз.)`}
          </span>
          <div className="summary-total">
            {view.matchedCount === 0 ? 'Ожидает расчёта' : formatRubles(view.evaluatedTotalKopecks)}
          </div>
        </div>

        {view.hasPendingItems && (
          <div className="total-caveat" role="note">
            <Info size={16} className="caveat-icon" aria-hidden="true" />
            <div>
              <strong>Итог ещё может измениться.</strong>{' '}
              {view.matchedCount === 0
                ? 'Все 10 позиций находятся в подборе — сумма появится по мере поступления предложений поставщиков.'
                : `Сумма указана по ${view.matchedCount} подобранным позициям. После подбора ${
                    view.pendingCount === 1
                      ? 'оставшейся 1 позиции'
                      : `оставшихся ${pluralizePositions(view.pendingCount)}`
                  } итоговая стоимость и счёт будут обновлены.`}
            </div>
          </div>
        )}

        <div className="invoice-block">
          <div className="invoice-meta">
            <FileText size={16} aria-hidden="true" />
            <div>
              <div className="invoice-title">Счёт № {invoice.number}</div>
              <div className="invoice-sub">
                {scenario.invoiceAvailable
                  ? scenario.invoicePreliminary
                    ? 'Предварительный счёт (PDF)'
                    : 'Финальный счёт на оплату (PDF)'
                  : 'Будет доступен после оценки позиций'}
              </div>
            </div>
          </div>

          <div className="invoice-actions">
            {scenario.invoiceAvailable ? (
              <>
                <a
                  href={invoiceHref}
                  download={invoice.filename}
                  className="btn btn-primary"
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Скачать счёт (PDF)</span>
                </a>
                <a
                  href={invoiceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  title="Открыть PDF в новой вкладке"
                >
                  <ExternalLink size={15} aria-hidden="true" />
                  <span>Открыть</span>
                </a>
              </>
            ) : (
              <button type="button" className="btn btn-disabled" disabled>
                <Download size={16} aria-hidden="true" />
                <span>Счёт формируется…</span>
              </button>
            )}
          </div>

          {invoice.isTraining && (
            <div className="training-note">{invoice.note}</div>
          )}
        </div>
      </div>

      {/* Shipping ETA Breakdown */}
      <div className="card info-card">
        <h3 className="card-subtitle">
          <Truck size={16} aria-hidden="true" />
          <span>Сроки отгрузки</span>
        </h3>
        <ul className="eta-list">
          {view.etaSummary.map((bucket) => (
            <li key={bucket.label} className="eta-list-item">
              <span>{bucket.label}</span>
              <strong>{pluralizePositions(bucket.count)}</strong>
            </li>
          ))}
        </ul>
      </div>

      {/* Payer Requisites Card */}
      <div className="card info-card">
        <div className="card-subtitle-row">
          <h3 className="card-subtitle">
            <Building2 size={16} aria-hidden="true" />
            <span>Реквизиты плательщика</span>
          </h3>
          <button
            type="button"
            className="btn-ghost-sm"
            onClick={handleCopyRequisites}
            title="Скопировать реквизиты"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Скопировано' : 'Копировать'}</span>
          </button>
        </div>

        <dl className="requisites-list">
          <div className="req-row">
            <dt>Организация</dt>
            <dd>
              <strong>{payer.name}</strong>
            </dd>
          </div>
          <div className="req-row req-row--pair">
            <div>
              <dt>ИНН</dt>
              <dd className="mono">{payer.inn}</dd>
            </div>
            <div>
              <dt>КПП</dt>
              <dd className="mono">{payer.kpp}</dd>
            </div>
          </div>
          <div className="req-row">
            <dt>Адрес</dt>
            <dd>{payer.address}</dd>
          </div>
          <div className="req-row">
            <dt>Email для документов</dt>
            <dd>
              <a href={`mailto:${payer.email}`} className="link-inline">
                {payer.email}
              </a>
            </dd>
          </div>
        </dl>

        {payer.isFictional && (
          <div className="training-note">{payer.note}</div>
        )}
      </div>
    </aside>
  );
}
