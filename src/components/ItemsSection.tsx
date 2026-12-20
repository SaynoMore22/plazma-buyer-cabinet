import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Package,
  Search,
  Truck,
  ArrowDownRight,
} from 'lucide-react';
import type { OrderItem } from '../types';
import { formatRubles } from '../utils/format';

type FilterMode = 'all' | 'matched' | 'pending';

interface ItemsSectionProps {
  items: OrderItem[];
  matchedCount: number;
  pendingCount: number;
}

export function ItemsSection({ items, matchedCount, pendingCount }: ItemsSectionProps) {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter !== 'all' && item.status !== filter) return false;
      if (!q) return true;
      return (
        item.clientName.toLowerCase().includes(q) ||
        (item.supplierName?.toLowerCase().includes(q) ?? false) ||
        (item.supplierSku?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [items, filter, query]);

  return (
    <section className="card items-card" aria-label="Товарные позиции заявки">
      <div className="items-header">
        <div>
          <h2 className="section-title">
            <Package size={18} aria-hidden="true" />
            <span>Товарные позиции</span>
          </h2>
          <p className="section-subtitle">
            Сопоставление исходных строк вашей заявки с подобранными товарами поставщиков
          </p>
        </div>

        <div className="items-controls">
          <div className="filter-pills" role="tablist" aria-label="Фильтр позиций">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className={`filter-pill ${filter === 'all' ? 'is-active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Все <span className="pill-count">{items.length}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'matched'}
              className={`filter-pill ${filter === 'matched' ? 'is-active' : ''}`}
              onClick={() => setFilter('matched')}
            >
              Подобраны <span className="pill-count">{matchedCount}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'pending'}
              className={`filter-pill ${filter === 'pending' ? 'is-active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              Ожидают подбора <span className="pill-count">{pendingCount}</span>
            </button>
          </div>

          <label className="search-box">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по названию или артикулу…"
              aria-label="Поиск по позициям"
            />
          </label>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="empty-state">
          По выбранному фильтру позиций не найдено.
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="table-wrap">
            <table className="items-table">
              <thead>
                <tr>
                  <th className="col-num">№</th>
                  <th className="col-name">Позиция заявки → Предложение поставщика</th>
                  <th className="col-qty">Кол-во</th>
                  <th className="col-price">Цена</th>
                  <th className="col-total">Сумма</th>
                  <th className="col-eta">Отгрузка</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const isPending = item.status === 'pending';
                  return (
                    <tr
                      key={item.id}
                      className={isPending ? 'row-pending' : 'row-matched'}
                    >
                      <td className="col-num">{item.id}</td>
                      <td className="col-name">
                        <div className="item-client">
                          <span className="item-origin-tag">Заявка</span>
                          <span className="item-client-text">{item.clientName}</span>
                        </div>

                        {isPending ? (
                          <div className="item-supplier item-supplier--pending">
                            <Clock size={14} aria-hidden="true" />
                            <span>
                              Ожидает подбора — менеджер уточняет наличие и цену у поставщиков
                            </span>
                          </div>
                        ) : (
                          <div className="item-supplier">
                            <ArrowDownRight
                              size={15}
                              className="supplier-arrow"
                              aria-hidden="true"
                            />
                            <div className="supplier-content">
                              <span className="item-supplier-text">{item.supplierName}</span>
                              {item.supplierSku && (
                                <span className="sku-chip">{item.supplierSku}</span>
                              )}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="col-qty num-cell">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="col-price num-cell">
                        {isPending || item.unitPriceKopecks === null ? (
                          <span className="pending-value">Уточняется</span>
                        ) : (
                          formatRubles(item.unitPriceKopecks)
                        )}
                      </td>
                      <td className="col-total num-cell">
                        {isPending || item.lineTotalKopecks === null ? (
                          <span className="pending-value">Уточняется</span>
                        ) : (
                          <strong>{formatRubles(item.lineTotalKopecks)}</strong>
                        )}
                      </td>
                      <td className="col-eta">
                        {isPending || !item.shippingEta ? (
                          <span className="eta-badge eta-badge--pending">
                            <Clock size={12} aria-hidden="true" />
                            Уточняется
                          </span>
                        ) : (
                          <span
                            className={`eta-badge ${
                              item.shippingEta.startsWith('2-3')
                                ? 'eta-badge--fast'
                                : 'eta-badge--medium'
                            }`}
                          >
                            <Truck size={12} aria-hidden="true" />
                            {item.shippingEta.replace(' после оплаты', '')}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="mobile-items-list">
            {filteredItems.map((item) => {
              const isPending = item.status === 'pending';
              return (
                <article
                  key={item.id}
                  className={`mobile-item-card ${
                    isPending ? 'mobile-item-card--pending' : ''
                  }`}
                >
                  <div className="mobile-item-top">
                    <span className="mobile-item-num">Позиция #{item.id}</span>
                    {isPending ? (
                      <span className="status-chip status-chip--pending">
                        <Clock size={12} aria-hidden="true" />
                        Ожидает подбора
                      </span>
                    ) : (
                      <span className="status-chip status-chip--matched">
                        <CheckCircle2 size={12} aria-hidden="true" />
                        Подобрано
                      </span>
                    )}
                  </div>

                  <div className="mobile-item-client">
                    <div className="mobile-field-label">В вашей заявке</div>
                    <div className="item-client-text">{item.clientName}</div>
                  </div>

                  <div className="mobile-item-supplier">
                    <div className="mobile-field-label">Предложение поставщика</div>
                    {isPending ? (
                      <div className="item-supplier--pending-inline">
                        Менеджер уточняет наличие и стоимость — позиция не бесплатная, сумма
                        появится после подбора.
                      </div>
                    ) : (
                      <div>
                        <span className="item-supplier-text">{item.supplierName}</span>{' '}
                        {item.supplierSku && (
                          <span className="sku-chip">{item.supplierSku}</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mobile-item-metrics">
                    <div>
                      <span className="mobile-field-label">Кол-во</span>
                      <div className="num-cell">
                        {item.quantity} {item.unit}
                      </div>
                    </div>
                    <div>
                      <span className="mobile-field-label">Цена</span>
                      <div className="num-cell">
                        {isPending || item.unitPriceKopecks === null ? (
                          <span className="pending-value">Уточняется</span>
                        ) : (
                          formatRubles(item.unitPriceKopecks)
                        )}
                      </div>
                    </div>
                    <div>
                      <span className="mobile-field-label">Сумма</span>
                      <div className="num-cell">
                        {isPending || item.lineTotalKopecks === null ? (
                          <span className="pending-value">Уточняется</span>
                        ) : (
                          <strong>{formatRubles(item.lineTotalKopecks)}</strong>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mobile-item-eta">
                    <Truck size={13} aria-hidden="true" />
                    <span>
                      {item.shippingEta
                        ? `Отгрузка: ${item.shippingEta}`
                        : 'Срок отгрузки уточняется'}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
