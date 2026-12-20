import { describe, expect, it } from 'vitest';
import rawOrder from '../data/order.json';
import type { RawOrderData } from '../types';
import { formatRubles } from './format';
import { buildOrderView, DEMO_SCENARIOS } from './orderState';

const order = rawOrder as RawOrderData;

describe('Order data and calculation integrity', () => {
  it('computes exact evaluated total 131 786 ₽ for default sourcing scenario (9 matched, 1 pending)', () => {
    const sourcing = DEMO_SCENARIOS.find((s) => s.id === 'sourcing')!;
    const view = buildOrderView(order, sourcing);

    expect(view.totalCount).toBe(10);
    expect(view.matchedCount).toBe(9);
    expect(view.pendingCount).toBe(1);
    expect(view.hasPendingItems).toBe(true);
    expect(view.evaluatedTotalKopecks).toBe(13178600);
    expect(view.evaluatedTotalKopecks).toBe(order.totalKopecks);
    expect(formatRubles(view.evaluatedTotalKopecks)).toBe('131\u00A0786\u00A0₽');
  });

  it('verifies each matched line total equals quantity * unitPriceKopecks', () => {
    for (const item of order.items) {
      if (item.status === 'matched') {
        expect(item.unitPriceKopecks).not.toBeNull();
        expect(item.lineTotalKopecks).toBe(item.quantity * item.unitPriceKopecks!);
      } else {
        expect(item.unitPriceKopecks).toBeNull();
        expect(item.lineTotalKopecks).toBeNull();
      }
    }
  });

  it('resolves pending item in offer_ready scenario and updates total cleanly', () => {
    const ready = DEMO_SCENARIOS.find((s) => s.id === 'offer_ready')!;
    const view = buildOrderView(order, ready);

    expect(view.matchedCount).toBe(10);
    expect(view.pendingCount).toBe(0);
    expect(view.hasPendingItems).toBe(false);
    expect(view.evaluatedTotalKopecks).toBe(13178600 + 568000);
  });

  it('marks all items pending in received scenario with 0 evaluated total', () => {
    const received = DEMO_SCENARIOS.find((s) => s.id === 'received')!;
    const view = buildOrderView(order, received);

    expect(view.matchedCount).toBe(0);
    expect(view.pendingCount).toBe(10);
    expect(view.evaluatedTotalKopecks).toBe(0);
  });
});
