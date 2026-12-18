import React, { useState } from 'react';
import { Calculator, CheckCircle2, RotateCcw, Truck, Trash2 } from 'lucide-react';

interface CalculationResult {
  id: number;
  originalPrice: number;
  discountAmount: number;
  rawPaymentAmount: number;
  paymentAmount: number;
  freeShippingThreshold: number;
  isFreeShipping: boolean;
  shortfallAmount: number;
  wasClampedToZero: boolean;
  calculatedAt: string;
}

interface FormErrors {
  originalPrice?: string;
  discountAmount?: string;
  freeShippingThreshold?: string;
}

function formatWon(value: number): string {
  return `${value.toLocaleString('ko-KR')}원`;
}

export default function App() {
  const [originalPriceInput, setOriginalPriceInput] = useState<string>('');
  const [discountAmountInput, setDiscountAmountInput] = useState<string>('');
  const [thresholdInput, setThresholdInput] = useState<string>('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [history, setHistory] = useState<CalculationResult[]>([]);
  const [isDirtySinceCalc, setIsDirtySinceCalc] = useState<boolean>(false);

  const handleInputChange = (
    setter: React.Dispatch<React.SetStateAction<string>>,
    field: keyof FormErrors,
    value: string
  ) => {
    setter(value);
    setIsDirtySinceCalc(true);
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: FormErrors = {};

    const trimmedOriginal = originalPriceInput.trim();
    const trimmedDiscount = discountAmountInput.trim();
    const trimmedThreshold = thresholdInput.trim();

    if (trimmedOriginal === '') {
      nextErrors.originalPrice = '상품 정가를 입력해 주세요.';
    } else if (Number.isNaN(Number(trimmedOriginal)) || Number(trimmedOriginal) < 0) {
      nextErrors.originalPrice = '0원 이상의 올바른 금액을 입력해 주세요.';
    }

    const effectiveDiscountStr = trimmedDiscount === '' ? '0' : trimmedDiscount;
    if (Number.isNaN(Number(effectiveDiscountStr)) || Number(effectiveDiscountStr) < 0) {
      nextErrors.discountAmount = '0원 이상의 올바른 금액을 입력해 주세요.';
    }

    if (trimmedThreshold === '') {
      nextErrors.freeShippingThreshold = '무료 배송 기준 금액을 입력해 주세요.';
    } else if (Number.isNaN(Number(trimmedThreshold)) || Number(trimmedThreshold) < 0) {
      nextErrors.freeShippingThreshold = '0원 이상의 올바른 금액을 입력해 주세요.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (trimmedDiscount === '') {
      setDiscountAmountInput('0');
    }

    const originalPrice = Math.round(Number(trimmedOriginal));
    const discountAmount = Math.round(Number(effectiveDiscountStr));
    const freeShippingThreshold = Math.round(Number(trimmedThreshold));

    const rawPaymentAmount = originalPrice - discountAmount;
    const wasClampedToZero = rawPaymentAmount < 0;
    const paymentAmount = Math.max(0, rawPaymentAmount);

    const isFreeShipping = paymentAmount >= freeShippingThreshold;
    const shortfallAmount = isFreeShipping ? 0 : freeShippingThreshold - paymentAmount;

    const now = new Date();
    const calculatedAt = now.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const nextResult: CalculationResult = {
      id: Date.now(),
      originalPrice,
      discountAmount,
      rawPaymentAmount,
      paymentAmount,
      freeShippingThreshold,
      isFreeShipping,
      shortfallAmount,
      wasClampedToZero,
      calculatedAt,
    };

    setErrors({});
    setResult(nextResult);
    setIsDirtySinceCalc(false);
    setHistory((prev) => [nextResult, ...prev].slice(0, 8));
  };

  const handleReset = () => {
    setOriginalPriceInput('');
    setDiscountAmountInput('');
    setThresholdInput('');
    setErrors({});
    setResult(null);
    setIsDirtySinceCalc(false);
  };

  const applyPreset = (original: number, discount: number, threshold: number) => {
    setOriginalPriceInput(String(original));
    setDiscountAmountInput(String(discount));
    setThresholdInput(String(threshold));
    setErrors({});
    setIsDirtySinceCalc(true);
  };

  const restoreHistoryItem = (item: CalculationResult) => {
    setOriginalPriceInput(String(item.originalPrice));
    setDiscountAmountInput(String(item.discountAmount));
    setThresholdInput(String(item.freeShippingThreshold));
    setErrors({});
    setResult(item);
    setIsDirtySinceCalc(false);
  };

  const progressPercentage = result
    ? result.freeShippingThreshold === 0
      ? 100
      : Math.min(100, Math.round((result.paymentAmount / result.freeShippingThreshold) * 100))
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Title Bar with exact title/type on the left and creator credit on the right end */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
            무료 배송 - 결제 금액 계산기 (B형)
          </h1>
          <span className="text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자:손선미
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-sm text-slate-600">
              상품 정가, 할인 금액, 무료 배송 기준을 입력하고 계산하기 버튼을 누르면 최종 결제 금액과 배송비 판정 결과를 확인할 수 있습니다.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500 shrink-0">
            <button
              type="button"
              onClick={() => applyPreset(28000, 5000, 30000)}
              className="hover:text-blue-700 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              예시 1 (배송비 부과)
            </button>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <button
              type="button"
              onClick={() => applyPreset(38000, 5000, 30000)}
              className="hover:text-blue-700 underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              예시 2 (무료 배송)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Panel: 3 Input Fields + Calculate Action */}
          <section
            aria-label="금액 입력"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <form onSubmit={handleCalculate} noValidate className="flex flex-col h-full justify-between gap-6">
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">결제 조건 입력</h2>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    초기화
                  </button>
                </div>

                {/* Input 1: 상품 정가 */}
                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <label htmlFor="original-price" className="text-sm font-medium text-slate-800">
                      상품 정가
                    </label>
                    {originalPriceInput !== '' &&
                      !Number.isNaN(Number(originalPriceInput)) &&
                      Number(originalPriceInput) >= 0 && (
                        <span className="text-xs text-slate-500 font-mono-num">
                          {formatWon(Math.round(Number(originalPriceInput)))}
                        </span>
                      )}
                  </div>
                  <div className="relative">
                    <input
                      id="original-price"
                      type="number"
                      min="0"
                      step="1"
                      inputMode="numeric"
                      placeholder="예: 35000"
                      value={originalPriceInput}
                      onChange={(e) =>
                        handleInputChange(setOriginalPriceInput, 'originalPrice', e.target.value)
                      }
                      className={`w-full h-11 pl-3.5 pr-10 rounded-lg border text-sm font-mono-num text-slate-900 bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
                        errors.originalPrice
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-slate-300 focus:border-blue-600'
                      }`}
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                      원
                    </span>
                  </div>
                  {errors.originalPrice && (
                    <p className="mt-1.5 text-xs text-red-600" role="alert">
                      {errors.originalPrice}
                    </p>
                  )}
                </div>

                {/* Input 2: 할인 금액 */}
                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <label htmlFor="discount-amount" className="text-sm font-medium text-slate-800">
                      할인 금액
                    </label>
                    {discountAmountInput !== '' &&
                      !Number.isNaN(Number(discountAmountInput)) &&
                      Number(discountAmountInput) >= 0 && (
                        <span className="text-xs text-slate-500 font-mono-num">
                          - {formatWon(Math.round(Number(discountAmountInput)))}
                        </span>
                      )}
                  </div>
                  <div className="relative">
                    <input
                      id="discount-amount"
                      type="number"
                      min="0"
                      step="1"
                      inputMode="numeric"
                      placeholder="예: 5000 (없으면 0)"
                      value={discountAmountInput}
                      onChange={(e) =>
                        handleInputChange(setDiscountAmountInput, 'discountAmount', e.target.value)
                      }
                      className={`w-full h-11 pl-3.5 pr-10 rounded-lg border text-sm font-mono-num text-slate-900 bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
                        errors.discountAmount
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-slate-300 focus:border-blue-600'
                      }`}
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                      원
                    </span>
                  </div>
                  {errors.discountAmount && (
                    <p className="mt-1.5 text-xs text-red-600" role="alert">
                      {errors.discountAmount}
                    </p>
                  )}
                </div>

                {/* Input 3: 무료 배송 기준 */}
                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <label htmlFor="shipping-threshold" className="text-sm font-medium text-slate-800">
                      무료 배송 기준
                    </label>
                    {thresholdInput !== '' &&
                      !Number.isNaN(Number(thresholdInput)) &&
                      Number(thresholdInput) >= 0 && (
                        <span className="text-xs text-slate-500 font-mono-num">
                          {formatWon(Math.round(Number(thresholdInput)))}
                        </span>
                      )}
                  </div>
                  <div className="relative">
                    <input
                      id="shipping-threshold"
                      type="number"
                      min="0"
                      step="1"
                      inputMode="numeric"
                      placeholder="예: 30000"
                      value={thresholdInput}
                      onChange={(e) =>
                        handleInputChange(
                          setThresholdInput,
                          'freeShippingThreshold',
                          e.target.value
                        )
                      }
                      className={`w-full h-11 pl-3.5 pr-10 rounded-lg border text-sm font-mono-num text-slate-900 bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 ${
                        errors.freeShippingThreshold
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-slate-300 focus:border-blue-600'
                      }`}
                    />
                    <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                      원
                    </span>
                  </div>
                  {errors.freeShippingThreshold && (
                    <p className="mt-1.5 text-xs text-red-600" role="alert">
                      {errors.freeShippingThreshold}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full h-11 px-5 rounded-lg bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  계산하기
                </button>
              </div>
            </form>
          </section>

          {/* Right Panel: Calculation Result & Shipping Judgement */}
          <section
            aria-label="계산 결과"
            aria-live="polite"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between"
          >
            {!result ? (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center px-4">
                <div className="w-11 h-11 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mb-4">
                  <Truck className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-base font-semibold text-slate-900 mb-1.5">
                  계산 결과 대기 중
                </h2>
                <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
                  왼쪽 입력칸에 상품 정가, 할인 금액, 무료 배송 기준을 입력한 뒤{' '}
                  <strong className="font-semibold text-slate-700">계산하기</strong> 버튼을 눌러주세요.
                </p>
              </div>
            ) : (
              <div className="flex flex-col h-full justify-between gap-6">
                <div>
                  <div className="pb-4 border-b border-slate-100 flex items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-slate-900">계산 결과 및 판정</h2>
                    {isDirtySinceCalc && (
                      <span className="text-xs text-amber-700 font-medium">
                        입력 변경됨 · 다시 계산하기를 누르세요
                      </span>
                    )}
                  </div>

                  {/* Primary Payment & Status Row */}
                  <div className="py-5 border-b border-slate-100">
                    <div className="text-xs font-medium text-slate-500 mb-1">결제 금액</div>
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-mono-num">
                        {formatWon(result.paymentAmount)}
                      </div>
                      <div
                        className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                          result.isFreeShipping ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {result.isFreeShipping ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>{result.isFreeShipping ? '무료 배송' : '배송비 부과'}</span>
                      </div>
                    </div>
                    {result.wasClampedToZero && (
                      <p className="mt-2 text-xs text-slate-500">
                        할인 금액이 상품 정가를 초과하여 결제 금액이 0원으로 계산되었습니다.
                      </p>
                    )}
                  </div>

                  {/* Status Banner & Shortfall Notice (Shortfall shown ONLY when NOT free shipping) */}
                  <div
                    className={`mt-5 p-4 rounded-lg border ${
                      result.isFreeShipping
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-amber-50/70 border-amber-200 text-amber-950'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {result.isFreeShipping ? (
                        <CheckCircle2
                          className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <Truck
                          className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold">
                          판정: {result.isFreeShipping ? '무료 배송' : '배송비 부과'}
                        </div>
                        {result.isFreeShipping ? (
                          <p className="mt-1 text-sm text-emerald-800">
                            무료 배송 기준 금액({formatWon(result.freeShippingThreshold)})을 충족하여 배송비 없이 구매할 수 있습니다.
                          </p>
                        ) : (
                          <p className="mt-1 text-sm font-medium text-amber-900 font-mono-num">
                            {formatWon(result.shortfallAmount)} 더 구매하면 무료 배송
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Free shipping progress gauge */}
                    <div className="mt-3.5">
                      <div className="flex items-center justify-between text-xs mb-1.5 text-slate-600">
                        <span>무료 배송 기준 달성률</span>
                        <span className="font-mono-num font-medium">{progressPercentage}%</span>
                      </div>
                      <div className="w-full h-2 bg-white/80 rounded-sm overflow-hidden border border-slate-200/80">
                        <div
                          className={`h-full transition-all duration-200 ${
                            result.isFreeShipping ? 'bg-emerald-600' : 'bg-amber-500'
                          }`}
                          style={{ width: `${progressPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Breakdown Ledger */}
                <dl className="pt-4 border-t border-slate-100 space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500">상품 정가</dt>
                    <dd className="font-mono-num font-medium text-slate-800">
                      {formatWon(result.originalPrice)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500">할인 금액</dt>
                    <dd className="font-mono-num font-medium text-slate-800">
                      - {formatWon(result.discountAmount)}
                    </dd>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <dt className="font-medium text-slate-900">결제 금액 (정가 - 할인)</dt>
                    <dd className="font-mono-num font-semibold text-slate-900">
                      {formatWon(result.paymentAmount)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-slate-500">무료 배송 기준</dt>
                    <dd className="font-mono-num font-medium text-slate-800">
                      {formatWon(result.freeShippingThreshold)}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </section>
        </div>

        {/* Recent Calculations Log */}
        {history.length > 0 && (
          <section
            aria-label="최근 계산 기록"
            className="mt-8 bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">최근 계산 기록</h2>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                기록 비우기
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-6 whitespace-nowrap">시각</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">상품 정가</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">할인 금액</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">결제 금액</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">무료 배송 기준</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">판정</th>
                    <th className="py-2.5 px-6 whitespace-nowrap">부족한 안내</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => restoreHistoryItem(item)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                      title="클릭하면 해당 계산 조건을 불러옵니다"
                    >
                      <td className="py-3 px-6 text-xs text-slate-500 font-mono-num whitespace-nowrap">
                        {item.calculatedAt}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700 whitespace-nowrap">
                        {formatWon(item.originalPrice)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700 whitespace-nowrap">
                        {formatWon(item.discountAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num font-semibold text-slate-900 whitespace-nowrap">
                        {formatWon(item.paymentAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-num text-slate-700 whitespace-nowrap">
                        {formatWon(item.freeShippingThreshold)}
                      </td>
                      <td
                        className={`py-3 px-4 font-medium whitespace-nowrap ${
                          item.isFreeShipping ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {item.isFreeShipping ? '무료 배송' : '배송비 부과'}
                      </td>
                      <td className="py-3 px-6 text-slate-600 font-mono-num whitespace-nowrap">
                        {item.isFreeShipping
                          ? '—'
                          : `${formatWon(item.shortfallAmount)} 더 구매하면 무료 배송`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
