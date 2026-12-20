import { useMemo, useState } from 'react';
import { FileSpreadsheet, Layers, ShieldCheck } from 'lucide-react';
import rawOrder from './data/order.json';
import type { ProcessingStageId, RawOrderData } from './types';
import { buildOrderView, DEMO_SCENARIOS, PAYMENT_LABELS } from './utils/orderState';
import { StatusPipeline } from './components/StatusPipeline';
import { ItemsSection } from './components/ItemsSection';
import { SummarySidebar } from './components/SummarySidebar';

const orderData = rawOrder as RawOrderData;

export function App() {
  const [scenarioId, setScenarioId] = useState<ProcessingStageId>('sourcing');

  const activeScenario = useMemo(
    () => DEMO_SCENARIOS.find((s) => s.id === scenarioId) ?? DEMO_SCENARIOS[1],
    [scenarioId]
  );

  const view = useMemo(
    () => buildOrderView(orderData, activeScenario),
    [activeScenario]
  );

  const payment = PAYMENT_LABELS[activeScenario.paymentState];

  return (
    <div className="app-shell">
      {/* Demo State Switcher Banner */}
      <div className="demo-bar" role="region" aria-label="Демонстрация состояний заявки">
        <div className="container demo-bar-inner">
          <div className="demo-bar-label">
            <Layers size={15} aria-hidden="true" />
            <span>Состояние прототипа:</span>
          </div>
          <div className="demo-pills" role="group" aria-label="Переключатель состояний">
            {DEMO_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`demo-pill ${sc.id === activeScenario.id ? 'is-active' : ''}`}
                onClick={() => setScenarioId(sc.id)}
              >
                {sc.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand-block">
            <div className="brand-mark" aria-hidden="true">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <div className="brand-kicker">Кабинет покупателя</div>
              <h1 className="order-heading">
                Заявка <span className="mono">№ {orderData.number}</span>
              </h1>
            </div>
          </div>

          <div className="header-meta">
            <div className="header-payer">
              <span className="header-payer-name">{orderData.payer.name}</span>
              <span className="header-payer-inn mono">ИНН {orderData.payer.inn}</span>
            </div>
            <div className="header-badges">
              <span className="badge badge--process">{activeScenario.stageTitle.split('(')[0].trim()}</span>
              <span className={`badge badge--pay-${payment.tone}`}>
                Оплата: {payment.label}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container main-content">
        <StatusPipeline scenario={activeScenario} view={view} />

        <div className="workspace-grid">
          <ItemsSection
            items={view.items}
            matchedCount={view.matchedCount}
            pendingCount={view.pendingCount}
          />
          <SummarySidebar
            payer={orderData.payer}
            invoice={orderData.invoice}
            scenario={activeScenario}
            view={view}
          />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-note">
            <ShieldCheck size={14} aria-hidden="true" />
            Все реквизиты, позиции и счёт № {orderData.invoice.number} — учебные данные прототипа (не для реальных платежей).
          </span>
          <span className="footer-copy">Кабинет покупателя · Прототип</span>
        </div>
      </footer>
    </div>
  );
}
