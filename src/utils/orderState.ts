import type {
  DemoScenario,
  OrderItem,
  PaymentStateId,
  ProcessingStageId,
  RawOrderData,
} from '../types';

export const PROCESSING_STAGES: { id: ProcessingStageId; label: string; short: string }[] = [
  { id: 'received', label: 'Заявка получена', short: 'Получена' },
  { id: 'sourcing', label: 'Подбор позиций', short: 'Подбор' },
  { id: 'offer_ready', label: 'КП и счёт готовы', short: 'Счёт готов' },
  { id: 'fulfillment', label: 'Комплектация', short: 'Сборка' },
  { id: 'shipped', label: 'Отгружено', short: 'Отгружено' },
  { id: 'completed', label: 'Выполнено', short: 'Выполнено' },
];

export const PAYMENT_LABELS: Record<
  PaymentStateId,
  { label: string; description: string; tone: 'neutral' | 'warning' | 'success' }
> = {
  not_invoiced: {
    label: 'Счёт ещё не выставлен',
    description: 'Итоговый счёт сформируется после оценки позиций',
    tone: 'neutral',
  },
  awaiting_payment: {
    label: 'Не оплачен',
    description: 'Ожидается оплата по счёту № DEMO-853933',
    tone: 'warning',
  },
  paid: {
    label: 'Оплачен',
    description: 'Оплата поступила и подтверждена бухгалтерией',
    tone: 'success',
  },
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'received',
    shortLabel: '1. Заявка получена',
    stageTitle: 'Заявка принята в обработку',
    stageSummary:
      'Заявка зарегистрирована в учётной системе. Менеджер приступил к разбору списка и запросу цен у поставщиков.',
    nextStepText: 'Далее: подбор аналогов, расчёт стоимости и сроков отгрузки по каждой позиции.',
    buyerActionRequired: false,
    paymentState: 'not_invoiced',
    invoiceAvailable: false,
    invoicePreliminary: true,
    resolvePendingItem: false,
    allPending: true,
  },
  {
    id: 'sourcing',
    shortLabel: '2. Подбор (9 из 10 — данные ТЗ)',
    stageTitle: 'Подбираем оставшуюся позицию (9 из 10 готовы)',
    stageSummary:
      'По 9 позициям уже подобраны товары поставщиков, зафиксированы цены и сроки отгрузки. По 1 позиции уточняем наличие и стоимость.',
    nextStepText:
      'Далее: добавим позицию № 10 в расчёт и сформируем финальный счёт. Вы уже можете скачать предварительный счёт по подобранным позициям.',
    buyerActionRequired: false,
    paymentState: 'awaiting_payment',
    invoiceAvailable: true,
    invoicePreliminary: true,
    resolvePendingItem: false,
  },
  {
    id: 'offer_ready',
    shortLabel: '3. Счёт готов (нужно действие)',
    stageTitle: 'Предложение и финальный счёт готовы',
    stageSummary:
      'Все 10 позиций подобраны и проверены. Проверьте соответствие товаров поставщика вашей заявке и сроки отгрузки.',
    nextStepText:
      'Требуется действие покупателя: скачайте счёт № DEMO-853933 и произведите оплату для запуска отгрузки.',
    buyerActionRequired: true,
    buyerActionLabel: 'Проверьте состав и оплатите счёт',
    paymentState: 'awaiting_payment',
    invoiceAvailable: true,
    invoicePreliminary: false,
    resolvePendingItem: true,
  },
  {
    id: 'fulfillment',
    shortLabel: '4. Оплачено — комплектация',
    stageTitle: 'Заказ оплачен и комплектуется на складе',
    stageSummary:
      'Оплата подтверждена. Позиции со сроком 2–3 рабочих дня уже в резерве, позиции со сроком 5–7 дней поступают от поставщика.',
    nextStepText:
      'Далее: соберём заказ, подготовим УПД и передадим в доставку. Действий от вас не требуется.',
    buyerActionRequired: false,
    paymentState: 'paid',
    invoiceAvailable: true,
    invoicePreliminary: false,
    resolvePendingItem: true,
  },
  {
    id: 'shipped',
    shortLabel: '5. Отгружено',
    stageTitle: 'Заказ отгружен и передан в доставку',
    stageSummary:
      'Все 10 позиций скомплектованы и переданы перевозчику. Оригиналы закрывающих документов отправлены вместе с грузом.',
    nextStepText:
      'Далее: примите груз на объекте и подпишите закрывающие документы.',
    buyerActionRequired: true,
    buyerActionLabel: 'Приёмка груза и подписание УПД',
    paymentState: 'paid',
    invoiceAvailable: true,
    invoicePreliminary: false,
    resolvePendingItem: true,
  },
];

const SIMULATED_ITEM_10: Partial<OrderItem> = {
  supplierName: 'Тройник ПВХ переходной для наружной канализации DN160/110, 45°',
  supplierSku: 'DEMO-010',
  unitPriceKopecks: 142000,
  lineTotalKopecks: 568000,
  shippingEta: '5-7 рабочих дней после оплаты',
  status: 'matched',
};

export interface ComputedOrderView {
  items: OrderItem[];
  matchedCount: number;
  pendingCount: number;
  totalCount: number;
  evaluatedTotalKopecks: number;
  hasPendingItems: boolean;
  etaSummary: { label: string; count: number }[];
}

export function buildOrderView(raw: RawOrderData, scenario: DemoScenario): ComputedOrderView {
  const items: OrderItem[] = raw.items.map((item) => {
    if (scenario.allPending) {
      return {
        ...item,
        supplierName: null,
        supplierSku: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
        status: 'pending',
      };
    }
    if (scenario.resolvePendingItem && item.status === 'pending') {
      return {
        ...item,
        ...SIMULATED_ITEM_10,
      } as OrderItem;
    }
    return item;
  });

  const matchedItems = items.filter((i) => i.status === 'matched');
  const pendingItems = items.filter((i) => i.status === 'pending');
  const evaluatedTotalKopecks = matchedItems.reduce(
    (sum, item) => sum + (item.lineTotalKopecks ?? 0),
    0
  );

  const etaBuckets = new Map<string, number>();
  for (const item of items) {
    const key = item.shippingEta ?? 'Уточняется';
    etaBuckets.set(key, (etaBuckets.get(key) ?? 0) + 1);
  }
  const etaSummary = Array.from(etaBuckets.entries()).map(([label, count]) => ({
    label,
    count,
  }));

  return {
    items,
    matchedCount: matchedItems.length,
    pendingCount: pendingItems.length,
    totalCount: items.length,
    evaluatedTotalKopecks,
    hasPendingItems: pendingItems.length > 0,
    etaSummary,
  };
}

export function getStageIndex(stageId: ProcessingStageId): number {
  return PROCESSING_STAGES.findIndex((s) => s.id === stageId);
}
