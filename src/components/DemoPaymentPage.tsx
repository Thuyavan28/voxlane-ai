import React, { useEffect, useState } from 'react';
import { PaymentSuccessReveal } from './PaymentSuccessReveal';
import {
  XCircle,
  Clock,
  ArrowLeft,
  ShieldCheck,
  Utensils,
} from 'lucide-react';
import { CheckoutSessionRecord, formatINR } from '../utils/wokLogic';
import { useWokStore } from '../store/useWokStore';

interface DemoPaymentPageProps {
  sessionId: string;
  onReturnToWebsite: () => void;
}

export const DemoPaymentPage: React.FC<DemoPaymentPageProps> = ({
  sessionId,
  onReturnToWebsite,
}) => {
  const { recordCompletedOrder, clearTable } = useWokStore();
  const [session, setSession] = useState<CheckoutSessionRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(300);

  useEffect(() => {
    const fetchSession = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/checkout-sessions/${encodeURIComponent(sessionId)}`
        );
        if (!res.ok) {
          setErrorMsg('This demo payment session could not be found.');
          return;
        }
        const data = await res.json();
        setSession(data.session);
      } catch {
        setErrorMsg('Unable to load demo payment session.');
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [sessionId]);

  useEffect(() => {
    if (!session) return;
    const updateTimer = () => {
      const rem = Math.max(
        0,
        Math.ceil((session.expiresAt - Date.now()) / 1000)
      );
      setRemainingSeconds(rem);
    };
    updateTimer();
    const timer = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(timer);
  }, [session]);

  const handleAction = async (action: 'pay' | 'reject') => {
    if (!session || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/checkout-sessions/${encodeURIComponent(session.id)}/${action}`,
        { method: 'POST' }
      );
      const data = await res.json();
      if (data?.session) {
        setSession(data.session);
        if (data.session.status === 'paid') {
          recordCompletedOrder(data.session);
          clearTable();
        }
      } else if (data?.error) {
        setErrorMsg(data.error);
      }
    } catch {
      setErrorMsg('Network error while updating demo payment status.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatCountdown = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div
      data-testid="demo-payment-page"
      className="min-h-screen w-full bg-[#120605] text-[#FFFCF7] flex flex-col items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-md rounded-[24px] overflow-hidden bg-[#1B0A08] border border-[#FFC928]/35 shadow-[0_28px_70px_rgba(0,0,0,0.8)]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#7B0828] via-[#A50036] to-[#5E061E] px-6 py-5 text-center border-b border-[#FFC928]/25">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FFC928] text-[#1B0D0B] text-[9px] font-extrabold uppercase tracking-[0.18em]">
            <ShieldCheck className="w-3 h-3" />
            <span>DEMO PAYMENT SIMULATION</span>
          </div>
          <h1 className="mt-2 font-display-archivo text-2xl font-black uppercase tracking-tight text-white">
            THE W<span className="text-[#FFC928]">O</span>K ·{' '}
            <span className="text-[#FFC928]">PAY</span>
          </h1>
          <p className="text-[11px] text-white/80 mt-0.5">
            EST. 2006 · Chinese &amp; Indian Culinary Theater
          </p>
        </div>

        <div className="p-6 space-y-5">
          {loading ? (
            <div className="py-12 text-center text-xs font-bold uppercase tracking-widest text-[#FFC928]">
              Loading Demo Payment Session...
            </div>
          ) : errorMsg && !session ? (
            <div className="py-8 text-center space-y-4">
              <XCircle className="w-12 h-12 text-[#FF4D4D] mx-auto" />
              <p className="text-sm text-white/85">{errorMsg}</p>
              <button
                type="button"
                onClick={onReturnToWebsite}
                className="px-5 py-2.5 rounded-full bg-[#FFC928] text-[#1B0D0B] font-display-condensed text-xs font-extrabold uppercase tracking-wider cursor-pointer"
              >
                RETURN TO THE WOK
              </button>
            </div>
          ) : session ? (
            <PaymentSuccessReveal key={session.id} active={session.status === 'paid'}>
              {/* Top Reference & Countdown Pill */}
              <div className="flex items-center justify-between text-xs pb-3 border-b border-white/12">
                <div>
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em] text-white/55">
                    ORDER REFERENCE
                  </span>
                  <span
                    data-testid="demo-page-order-ref"
                    className="font-mono text-sm font-bold text-[#FFC928]"
                  >
                    {session.orderRef}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/8 border border-white/15 font-mono text-xs font-bold text-[#FFC928]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatCountdown(remainingSeconds)}</span>
                </div>
              </div>

              {/* Total Payable INR Amount Banner */}
              <div className="rounded-2xl bg-[#270E0B] border border-[#FFC928]/30 p-4 text-center">
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.22em] text-white/65">
                  TOTAL PAYABLE AMOUNT (INC. 5% GST)
                </span>
                <span
                  data-testid="demo-page-total-amount"
                  className="mt-1 block font-display-anton text-4xl text-[#FFC928] tracking-tight tabular-nums"
                >
                  {formatINR(session.grandTotal)}
                </span>
                <span className="mt-1 block text-[10px] font-bold text-white/60">
                  Demo transaction only — no real money will be charged.
                </span>
              </div>

              {/* Itemized Order Summary */}
              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1 no-scrollbar">
                {session.items.map((item) => (
                  <div
                    key={item.dishId}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-white/10 last:border-0"
                  >
                    <span className="text-white/90 font-medium truncate pr-2">
                      <strong className="text-[#FFC928]">{item.quantity}×</strong>{' '}
                      {item.name}
                    </span>
                    <span className="font-bold text-white tabular-nums shrink-0">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action Buttons or Terminal Status */}
              {session.status === 'pending' && remainingSeconds > 0 ? (
                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    data-testid="demo-page-pay-btn"
                    disabled={submitting}
                    onClick={() => handleAction('pay')}
                    className="w-full py-3.5 px-5 rounded-xl bg-[#FFC928] hover:bg-[#ffd558] text-[#1B0D0B] font-display-condensed text-base font-extrabold uppercase tracking-[0.16em] shadow-[0_10px_25px_rgba(255,201,40,0.3)] transition-transform active:scale-98 cursor-pointer"
                  >
                    Pay {formatINR(session.grandTotal)} — Demo
                  </button>

                  <button
                    type="button"
                    data-testid="demo-page-reject-btn"
                    disabled={submitting}
                    onClick={() => handleAction('reject')}
                    className="w-full py-3 px-5 rounded-xl bg-[#A50036]/80 hover:bg-[#C2182B] border border-white/15 text-white font-display-condensed text-sm font-extrabold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                  >
                    Reject Payment
                  </button>
                </div>
              ) : session.status === 'paid' ? (
                <div
                  data-testid="demo-page-paid-banner"
                  className="p-5 rounded-2xl bg-emerald-950/60 border border-emerald-400/50 text-center space-y-2"
                >
                  <h2 className="font-display-condensed text-2xl font-extrabold uppercase text-white">
                    BOOKING &amp; ORDER CONFIRMED
                  </h2>
                  <p className="text-xs text-white/80">
                    Booking Ref: <strong>{session.bookingRef}</strong> · Order:{' '}
                    <strong>{session.orderRef}</strong>
                  </p>
                </div>
              ) : (
                <div
                  data-testid="demo-page-rejected-banner"
                  className="p-5 rounded-2xl bg-red-950/60 border border-red-400/50 text-center space-y-2"
                >
                  <XCircle className="w-10 h-10 text-red-400 mx-auto" />
                  <h2 className="font-display-condensed text-2xl font-extrabold uppercase text-white">
                    {session.status === 'expired'
                      ? 'SESSION EXPIRED'
                      : 'PAYMENT REJECTED'}
                  </h2>
                  <p className="text-xs text-white/80">
                    No money was deducted. You can retry payment from the restaurant screen.
                  </p>
                </div>
              )}

              <button
                type="button"
                data-testid="demo-page-return-btn"
                onClick={onReturnToWebsite}
                className="w-full pt-2 inline-flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white/70 hover:text-[#FFC928] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to The Wok Restaurant</span>
              </button>
            </PaymentSuccessReveal>
          ) : null}
        </div>
      </div>
    </div>
  );
};
