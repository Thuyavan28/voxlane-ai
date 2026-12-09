import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import QRCode from 'qrcode';
import {
  X,
  Clock,
  ShieldAlert,
  ExternalLink,
  RotateCcw,
  ArrowLeft,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import { useWokStore } from '../store/useWokStore';
import {
  CheckoutSessionRecord,
  calculateCheckoutBreakdown,
  formatINR,
} from '../utils/wokLogic';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setCheckoutOpen,
    tableItems,
    reservationDraft,
    activeCheckoutSession,
    setActiveCheckoutSession,
    recordCompletedOrder,
    clearTable,
  } = useWokStore();

  const [qrSvg, setQrSvg] = useState<string>('');
  const [paymentUrl, setPaymentUrl] = useState<string>('');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(300);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [checkoutError, setCheckoutError] = useState('');
  const checkoutRequestRef = useRef<AbortController | null>(null);
  const [isSimulatingAction, setIsSimulatingAction] = useState<boolean>(false);

  const modalCardRef = useRef<HTMLDivElement>(null);
  const successCircleRef = useRef<SVGCircleElement>(null);
  const successCheckRef = useRef<SVGPathElement>(null);
  const rejectCircleRef = useRef<SVGCircleElement>(null);
  const rejectCross1Ref = useRef<SVGLineElement>(null);
  const rejectCross2Ref = useRef<SVGLineElement>(null);

  const breakdown = calculateCheckoutBreakdown(tableItems, 0.05);

  const createNewCheckoutSession = async () => {
    if (tableItems.length === 0) return;
    checkoutRequestRef.current?.abort();
    const controller = new AbortController();
    checkoutRequestRef.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    setIsCreating(true);
    setCheckoutError('');
    setQrSvg('');
    setPaymentUrl('');
    setActiveCheckoutSession(null);
    try {
      const res = await fetch('/api/checkout-sessions', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: tableItems,
          reservation: {
            guests: reservationDraft.guests,
            date: reservationDraft.date,
            time: reservationDraft.time,
            seatingLabel: reservationDraft.seatingLabel,
            name: reservationDraft.name || 'Guest',
            phone: reservationDraft.phone || '',
          },
        }),
      });
      if (!res.ok) {
        throw new Error(`Checkout is unavailable (HTTP ${res.status}). Please try again.`);
      }
      if (!res.headers.get('content-type')?.includes('application/json')) {
        throw new Error('The checkout service is unavailable on this website. Please contact the restaurant.');
      }
      {
        const data = await res.json();
        const session: CheckoutSessionRecord = data.session;
        if (!session?.id || !Number.isFinite(session.expiresAt)) {
          throw new Error('The checkout service returned an invalid session. Please try again.');
        }

        const baseOrigin =
          data.publicAppUrl && data.publicAppUrl !== 'MY_APP_URL'
            ? data.publicAppUrl.replace(/\/$/, '')
            : window.location.origin;
        const url = `${baseOrigin}/?paySession=${encodeURIComponent(session.id)}`;
        setPaymentUrl(url);

        const svgString = await QRCode.toString(url, {
          type: 'svg',
          margin: 4,
          width: 210,
          color: {
            dark: '#1B0D0B',
            light: '#FFFCF7',
          },
        });
        if (checkoutRequestRef.current !== controller || controller.signal.aborted) return;
        setActiveCheckoutSession(session);
        setQrSvg(svgString);
      }
    } catch (err) {
      console.warn('Could not create checkout session:', err);
      if (checkoutRequestRef.current === controller) {
        setPaymentUrl('');
        setCheckoutError(controller.signal.aborted
          ? 'Checkout took too long to respond. Please try again.'
          : err instanceof Error ? err.message : 'Unable to create checkout. Please try again.');
      }
    } finally {
      window.clearTimeout(timeout);
      if (checkoutRequestRef.current === controller) setIsCreating(false);
    }
  };

  // Create a fresh 5-minute checkout session whenever the modal opens
  useEffect(() => {
    if (!isCheckoutOpen) return;
    createNewCheckoutSession();
    return () => {
      const controller = checkoutRequestRef.current;
      checkoutRequestRef.current = null;
      controller?.abort();
    };
  }, [isCheckoutOpen]);

  // Live 1-second countdown timer + 1.2-second cross-device payment status polling
  useEffect(() => {
    if (!isCheckoutOpen || !activeCheckoutSession) return;

    const updateTimer = () => {
      const diffSec = Math.max(
        0,
        Math.ceil((activeCheckoutSession.expiresAt - Date.now()) / 1000)
      );
      setRemainingSeconds(diffSec);
      if (diffSec === 0 && activeCheckoutSession.status === 'pending') {
        setActiveCheckoutSession({
          ...activeCheckoutSession,
          status: 'expired',
        });
      }
    };

    updateTimer();
    const timerInterval = window.setInterval(updateTimer, 1000);

    const pollInterval = window.setInterval(async () => {
      if (activeCheckoutSession.status !== 'pending') return;
      try {
        const res = await fetch(
          `/api/checkout-sessions/${encodeURIComponent(activeCheckoutSession.id)}`
        );
        if (res.ok) {
          const data = await res.json();
          const serverSession: CheckoutSessionRecord = data.session;
          if (serverSession.status !== activeCheckoutSession.status) {
            setActiveCheckoutSession(serverSession);
          }
        }
      } catch {
        // ignore transient network poll errors
      }
    }, 1200);

    return () => {
      window.clearInterval(timerInterval);
      window.clearInterval(pollInterval);
    };
  }, [isCheckoutOpen, activeCheckoutSession, setActiveCheckoutSession]);

  // Trigger GSAP SVG stroke-draw celebration or rejection animations when status transitions
  useEffect(() => {
    if (!activeCheckoutSession) return;

    if (activeCheckoutSession.status === 'paid') {
      recordCompletedOrder(activeCheckoutSession);

      if (successCircleRef.current && successCheckRef.current) {
        gsap.fromTo(
          successCircleRef.current,
          { strokeDasharray: 260, strokeDashoffset: 260, scale: 0.8 },
          {
            strokeDashoffset: 0,
            scale: 1,
            duration: 0.65,
            ease: 'power3.out',
            transformOrigin: '50% 50%',
          }
        );
        gsap.fromTo(
          successCheckRef.current,
          { strokeDasharray: 90, strokeDashoffset: 90 },
          {
            strokeDashoffset: 0,
            duration: 0.5,
            delay: 0.28,
            ease: 'power3.out',
          }
        );
      }
    } else if (
      activeCheckoutSession.status === 'rejected' ||
      activeCheckoutSession.status === 'expired'
    ) {
      if (
        rejectCircleRef.current &&
        rejectCross1Ref.current &&
        rejectCross2Ref.current
      ) {
        gsap.fromTo(
          rejectCircleRef.current,
          { strokeDasharray: 260, strokeDashoffset: 260 },
          { strokeDashoffset: 0, duration: 0.55, ease: 'power2.out' }
        );
        gsap.fromTo(
          [rejectCross1Ref.current, rejectCross2Ref.current],
          { strokeDasharray: 60, strokeDashoffset: 60 },
          {
            strokeDashoffset: 0,
            duration: 0.4,
            stagger: 0.12,
            delay: 0.22,
            ease: 'power2.out',
          }
        );
      }
      if (modalCardRef.current) {
        gsap.fromTo(
          modalCardRef.current,
          { x: -9 },
          {
            x: 0,
            duration: 0.45,
            ease: 'elastic.out(1, 0.25)',
          }
        );
      }
    }
  }, [activeCheckoutSession?.status]);

  if (!isCheckoutOpen) return null;

  const formatCountdown = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleTriggerStatus = async (action: 'pay' | 'reject') => {
    if (!activeCheckoutSession || isSimulatingAction) return;
    setIsSimulatingAction(true);
    try {
      const res = await fetch(
        `/api/checkout-sessions/${encodeURIComponent(activeCheckoutSession.id)}/${action}`,
        { method: 'POST' }
      );
      const data = await res.json();
      if (data?.session) {
        setActiveCheckoutSession(data.session);
      }
    } catch (err) {
      console.warn('Demo payment action failed:', err);
    } finally {
      setIsSimulatingAction(false);
    }
  };

  const handleViewConfirmationAndFinish = () => {
    clearTable();
    setCheckoutOpen(false);
  };

  const status = activeCheckoutSession?.status || 'pending';

  return (
    <div
      data-testid="checkout-modal-backdrop"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#0E0504]/85 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="The Wok Checkout & QR Payment"
    >
      <div
        ref={modalCardRef}
        data-testid="checkout-modal-card"
        className="relative w-full max-w-[920px] rounded-[24px] overflow-hidden bg-[#140706] text-[#FFFCF7] border border-[#FFC928]/35 shadow-[0_32px_90px_rgba(0,0,0,0.85)] my-auto"
      >
        {/* Top Crimson & Gold Header Bar */}
        <div className="bg-gradient-to-r from-[#7B0828] via-[#A50036] to-[#5E061E] px-6 py-4 flex items-center justify-between border-b border-[#FFC928]/25">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#FFC928] text-[#1B0D0B] text-[9px] font-extrabold uppercase tracking-[0.2em]">
                DEMO PAYMENT — NO REAL MONEY WILL BE TRANSFERRED
              </span>
            </div>
            <h2 className="mt-1 font-display-archivo text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
              THE WOK · <span className="text-[#FFC928]">TABLE CHECKOUT</span>
            </h2>
          </div>

          <button
            type="button"
            data-testid="close-checkout-modal-btn"
            onClick={() => setCheckoutOpen(false)}
            aria-label="Close checkout modal"
            className="w-9 h-9 rounded-full bg-black/35 hover:bg-[#FFC928] text-white hover:text-[#1B0D0B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STATE 1: PENDING QR CHECKOUT VIEW */}
        {status === 'pending' && (
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* LEFT COLUMN (7 cols): Itemized Order Summary, GST Breakdown & Reservation Details */}
            <div className="md:col-span-7 p-6 sm:p-7 border-b md:border-b-0 md:border-r border-white/12 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/12">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#FFC928] block">
                      ORDER REFERENCE
                    </span>
                    <span
                      data-testid="checkout-order-ref"
                      className="font-mono text-sm font-bold text-white"
                    >
                      {activeCheckoutSession?.orderRef || 'WOK-ORD-8820'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-white/60 block">
                      TABLE RESERVATION
                    </span>
                    <span className="text-xs font-bold text-[#F5E7CD]">
                      {reservationDraft.guests} Guests · {reservationDraft.date} ·{' '}
                      {reservationDraft.time} ({reservationDraft.seatingLabel})
                    </span>
                  </div>
                </div>

                {/* Dish List */}
                <div className="mt-4 space-y-2.5 max-h-[230px] overflow-y-auto pr-1 no-scrollbar">
                  {(activeCheckoutSession?.items || tableItems).map((item) => (
                    <div
                      key={item.dishId}
                      className="flex items-center justify-between gap-3 py-2 px-3 rounded-xl bg-white/[0.04] border border-white/8"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-full object-cover border border-[#FFC928]/60 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-display-condensed text-sm sm:text-base font-extrabold uppercase tracking-wide text-white truncate">
                            {item.name}
                          </p>
                          <span className="text-[11px] text-white/60">
                            {formatINR(item.price)} × {item.quantity}
                          </span>
                        </div>
                      </div>
                      <span className="font-display-condensed text-base font-extrabold text-[#FFC928] tabular-nums shrink-0">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Subtotal, 5% GST & Final Payable INR Amount */}
              <div className="mt-5 pt-4 border-t border-dashed border-white/20 space-y-1.5 text-xs">
                <div className="flex justify-between text-white/75">
                  <span>
                    Subtotal ({breakdown.totalItems}{' '}
                    {breakdown.totalItems === 1 ? 'dish' : 'dishes'})
                  </span>
                  <span data-testid="checkout-subtotal" className="font-bold tabular-nums">
                    {formatINR(activeCheckoutSession?.subtotal ?? breakdown.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-white/75">
                  <span>GST &amp; Culinary Taxes (5%)</span>
                  <span data-testid="checkout-gst" className="font-bold tabular-nums">
                    {formatINR(activeCheckoutSession?.gstAmount ?? breakdown.gstAmount)}
                  </span>
                </div>
                <div className="pt-2.5 mt-2 border-t border-white/15 flex items-baseline justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#FFC928]">
                    FINAL PAYABLE AMOUNT
                  </span>
                  <span
                    data-testid="checkout-grand-total"
                    className="font-display-anton text-3xl text-[#FFC928] tracking-tight tabular-nums"
                  >
                    {formatINR(
                      activeCheckoutSession?.grandTotal ?? breakdown.grandTotal
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (5 cols): Scannable Dynamic QR Code, 5-Minute Timer & Desktop Demo Payment Actions */}
            <div className="md:col-span-5 p-6 sm:p-7 bg-[#1C0A08] flex flex-col items-center justify-between text-center">
              <div className="w-full flex items-center justify-between text-xs mb-3">
                <span className="inline-flex items-center gap-1.5 text-[#FFC928] font-bold uppercase tracking-wider text-[10px]">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>SCAN QR TO PAY</span>
                </span>
                <span
                  data-testid="checkout-countdown-timer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#A50036]/40 border border-[#FFC928]/40 text-[#FFC928] font-mono text-xs font-bold tabular-nums"
                >
                  <Clock className="w-3 h-3" />
                  <span>{formatCountdown(remainingSeconds)}</span>
                </span>
              </div>

              {/* Animated Glowing Golden Frame around the Real Scannable SVG QR Code */}
              <div className="relative p-3.5 rounded-2xl bg-[#FFFCF7] text-[#1B0D0B] shadow-[0_0_35px_rgba(255,201,40,0.28)] border-2 border-[#FFC928]">
                {checkoutError ? (
                  <div role="alert" className="w-[190px] min-h-[190px] flex flex-col items-center justify-center gap-4 text-sm">
                    <p>{checkoutError}</p>
                    <button type="button" onClick={createNewCheckoutSession}
                      className="rounded-full bg-[#65051F] text-white px-4 py-2 cursor-pointer">
                      Retry checkout
                    </button>
                  </div>
                ) : isCreating || !qrSvg ? (
                  <div className="w-[190px] h-[190px] flex items-center justify-center text-xs font-bold text-[#75655D]">
                    GENERATING QR...
                  </div>
                ) : (
                  <div
                    data-testid="checkout-qr-svg"
                    className="w-[190px] h-[190px] [&>svg]:w-full [&>svg]:h-full"
                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                  />
                )}
                <span className="mt-1.5 block font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-[#A50036]">
                  {activeCheckoutSession?.orderRef || 'WOK-QR'} ·{' '}
                  {formatINR(
                    activeCheckoutSession?.grandTotal ?? breakdown.grandTotal
                  )}
                </span>
              </div>

              <p className="mt-3 text-[11px] text-white/75 leading-relaxed">
                Scan with your phone camera to open The Wok Demo Payment page, or test directly on desktop below:
              </p>

              {/* Desktop Testing Controls & Open Demo Payment Link */}
              <div className="mt-4 w-full space-y-2">
                {paymentUrl && (
                  <a
                    href={paymentUrl}
                    data-testid="open-demo-payment-link"
                    className="w-full py-2.5 px-4 rounded-xl bg-[#FFC928] hover:bg-[#ffd558] text-[#1B0D0B] font-display-condensed text-xs font-extrabold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5 shadow-md transition-transform active:scale-98"
                  >
                    <span>OPEN DEMO PAYMENT PAGE</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="instant-demo-pay-btn"
                    disabled={isSimulatingAction || isCreating || !activeCheckoutSession || Boolean(checkoutError)}
                    onClick={() => handleTriggerStatus('pay')}
                    className="py-2 px-3 rounded-lg bg-emerald-600/90 hover:bg-emerald-500 text-white font-display-condensed text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Pay {formatINR(activeCheckoutSession?.grandTotal ?? breakdown.grandTotal)} · Demo
                  </button>
                  <button
                    type="button"
                    data-testid="instant-demo-reject-btn"
                    disabled={isSimulatingAction || isCreating || !activeCheckoutSession || Boolean(checkoutError)}
                    onClick={() => handleTriggerStatus('reject')}
                    className="py-2 px-3 rounded-lg bg-[#A50036]/80 hover:bg-[#C2182B] text-white font-display-condensed text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Reject Payment
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STATE 2: ANIMATED PAYMENT SUCCESS MODAL (Section 09) */}
        {status === 'paid' && (
          <div
            data-testid="payment-success-view"
            className="relative p-7 sm:p-10 text-center overflow-hidden"
          >
            {/* Subtle Golden Celebration Particles */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {[
                { left: '18%', top: '20%' },
                { left: '82%', top: '24%' },
                { left: '25%', top: '72%' },
                { left: '76%', top: '68%' },
                { left: '50%', top: '14%' },
                { left: '12%', top: '48%' },
                { left: '88%', top: '52%' },
              ].map((p, idx) => (
                <Sparkles
                  key={idx}
                  style={{ left: p.left, top: p.top }}
                  className="absolute w-5 h-5 text-[#FFC928]/45 animate-pulse"
                />
              ))}
            </div>

            {/* Animated SVG Checkmark Stroke Draw */}
            <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-[#FFC928]/20 blur-xl animate-pulse" />
              <svg viewBox="0 0 100 100" className="w-24 h-24 overflow-visible">
                <circle
                  ref={successCircleRef}
                  cx="50"
                  cy="50"
                  r="40"
                  fill="rgba(255, 201, 40, 0.12)"
                  stroke="#FFC928"
                  strokeWidth="4.5"
                />
                <path
                  ref={successCheckRef}
                  d="M32 51 L45 64 L69 37"
                  fill="none"
                  stroke="#FFC928"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <span className="mt-4 inline-block px-3 py-1 rounded-full bg-[#FFC928]/20 border border-[#FFC928] text-[#FFC928] text-[10px] font-extrabold uppercase tracking-[0.24em]">
              BOOKING CONFIRMED · ORDER CONFIRMED
            </span>

            <h3 className="mt-2 font-display-archivo text-3xl sm:text-4xl font-black uppercase text-white">
              YOUR WOK FEAST IS <span className="text-[#FFC928]">CONFIRMED.</span>
            </h3>

            <p className="mt-1.5 text-xs sm:text-sm text-white/75 max-w-lg mx-auto">
              Thank you! Your demo payment was approved and your table pre-order has been dispatched to our kitchen.
            </p>

            {/* Confirmation Summary Card */}
            <div className="mt-6 max-w-xl mx-auto rounded-2xl bg-white/[0.05] border border-[#FFC928]/35 p-5 text-left space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pb-3 border-b border-white/12 text-xs">
                <div>
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em] text-white/55">
                    BOOKING REFERENCE
                  </span>
                  <span
                    data-testid="confirmed-booking-ref"
                    className="font-mono text-sm font-bold text-[#FFC928]"
                  >
                    {activeCheckoutSession?.bookingRef}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em] text-white/55">
                    ORDER ID
                  </span>
                  <span
                    data-testid="confirmed-order-ref"
                    className="font-mono text-sm font-bold text-white"
                  >
                    {activeCheckoutSession?.orderRef}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em] text-white/55">
                    TOTAL PAID (DEMO)
                  </span>
                  <span className="font-display-anton text-lg text-[#FFC928] tabular-nums">
                    {formatINR(activeCheckoutSession?.grandTotal || 0)}
                  </span>
                </div>
              </div>

              {activeCheckoutSession?.reservation && (
                <div className="text-xs text-[#F5E7CD]/90">
                  <strong>Table Reservation:</strong>{' '}
                  {activeCheckoutSession.reservation.guests} Guests on{' '}
                  {activeCheckoutSession.reservation.date} at{' '}
                  {activeCheckoutSession.reservation.time} (
                  {activeCheckoutSession.reservation.seatingLabel})
                </div>
              )}

              <div className="text-xs text-white/80">
                <strong>Confirmed Dishes:</strong>{' '}
                {activeCheckoutSession?.items
                  .map((i) => `${i.quantity}× ${i.name}`)
                  .join(' · ')}
              </div>
            </div>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                data-testid="view-confirmation-finish-btn"
                onClick={handleViewConfirmationAndFinish}
                className="px-7 py-3 rounded-full bg-[#FFC928] hover:bg-[#ffd558] text-[#1B0D0B] font-display-condensed text-sm font-extrabold uppercase tracking-[0.18em] shadow-[0_12px_30px_rgba(255,201,40,0.3)] transition-transform hover:scale-[1.02] cursor-pointer"
              >
                VIEW CONFIRMATION &amp; DONE
              </button>
            </div>
          </div>
        )}

        {/* STATE 3: ANIMATED PAYMENT REJECTION / EXPIRED MODAL (Section 10) */}
        {(status === 'rejected' || status === 'expired') && (
          <div
            data-testid="payment-rejected-view"
            className="p-7 sm:p-10 text-center"
          >
            {/* Animated Red Cross SVG */}
            <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-[#D62828]/25 blur-xl" />
              <svg viewBox="0 0 100 100" className="w-24 h-24 overflow-visible">
                <circle
                  ref={rejectCircleRef}
                  cx="50"
                  cy="50"
                  r="40"
                  fill="rgba(214, 40, 40, 0.14)"
                  stroke="#FF4D4D"
                  strokeWidth="4.5"
                />
                <line
                  ref={rejectCross1Ref}
                  x1="35"
                  y1="35"
                  x2="65"
                  y2="65"
                  stroke="#FF4D4D"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <line
                  ref={rejectCross2Ref}
                  x1="65"
                  y1="35"
                  x2="35"
                  y2="65"
                  stroke="#FF4D4D"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <span className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D62828]/25 border border-[#FF4D4D] text-[#FF8080] text-[10px] font-extrabold uppercase tracking-[0.24em]">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>
                {status === 'expired'
                  ? 'PAYMENT SESSION EXPIRED'
                  : 'PAYMENT REJECTED'}
              </span>
            </span>

            <h3 className="mt-2 font-display-archivo text-3xl sm:text-4xl font-black uppercase text-white">
              {status === 'expired'
                ? 'QR CODE SESSION EXPIRED'
                : 'PAYMENT REJECTED'}
            </h3>

            <p className="mt-2 text-sm text-white/80 max-w-md mx-auto">
              {status === 'expired'
                ? 'The 5-minute QR window has elapsed.'
                : 'The demo transaction was cancelled or declined.'}{' '}
              <strong className="text-[#FFC928]">No money was deducted.</strong> Your selected dishes and table settings remain safely saved on your table.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                data-testid="payment-try-again-btn"
                onClick={createNewCheckoutSession}
                className="px-6 py-3 rounded-full bg-[#FFC928] hover:bg-[#ffd558] text-[#1B0D0B] font-display-condensed text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] inline-flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>TRY AGAIN</span>
              </button>

              <button
                type="button"
                data-testid="payment-return-to-menu-btn"
                onClick={() => setCheckoutOpen(false)}
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-display-condensed text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>RETURN TO MENU</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
