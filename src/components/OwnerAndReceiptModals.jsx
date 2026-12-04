import React from 'react';
import { X, Database, CheckCircle2 } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export function OwnerLoginModal({
  isOpen,
  onClose,
  onSubmit,
  ownerAuthError,
  ownerAuthForm,
  setOwnerAuthForm
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#C5A059]/60">
        <div className="bg-[#152D21] text-[#FAF7F2] px-6 py-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
              Restricted Business Access
            </span>
            <h3 className="font-serif-editorial text-2xl font-bold">
              Báskea Owner Portal Login
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div className="bg-[#F4EFE4] border border-[#D8CEB8] rounded-xl p-3 text-xs text-[#3B403D] flex items-center justify-between gap-2">
            <div>
              <span className="font-bold text-[#1B3B2B] block">
                Owner Demo Credentials:
              </span>
              <span className="font-mono text-[11px]">
                admin@baskea.in / baskea2026
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                setOwnerAuthForm({
                  email: 'admin@baskea.in',
                  password: 'baskea2026'
                })
              }
              className="px-3 py-1.5 rounded-lg bg-[#1B3B2B] text-[#FAF7F2] font-semibold text-[11px] shrink-0"
            >
              Auto-Fill
            </button>
          </div>

          {ownerAuthError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium px-3.5 py-2.5 rounded-xl">
              {ownerAuthError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#2F3632] mb-1">
              Owner Email *
            </label>
            <input
              type="email"
              required
              value={ownerAuthForm.email}
              onChange={(e) =>
                setOwnerAuthForm({ ...ownerAuthForm, email: e.target.value })
              }
              placeholder="admin@baskea.in"
              className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1B3B2B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2F3632] mb-1">
              Owner Passcode *
            </label>
            <input
              type="password"
              required
              value={ownerAuthForm.password}
              onChange={(e) =>
                setOwnerAuthForm({ ...ownerAuthForm, password: e.target.value })
              }
              placeholder="••••••••••"
              className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#1B3B2B]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#1B3B2B] hover:bg-[#274F3B] text-[#FAF7F2] font-bold py-3.5 rounded-full text-sm transition shadow-md flex items-center justify-center gap-2"
          >
            <Database className="w-4 h-4 text-[#C5A059]" />
            Access Order Database
          </button>
        </form>
      </div>
    </div>
  );
}

export function OrderConfirmationModal({
  completedOrder,
  onClose,
  isOwnerAuthenticated,
  onOpenOwnerPortal
}) {
  if (!completedOrder) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#C5A059] p-6 sm:p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#8E6D2F]">
            Order Confirmed & Logged to Database
          </span>
          <h3 className="font-serif-editorial text-3xl font-bold text-[#1B3B2B] mt-1">
            Thank You, {completedOrder.customerName}!
          </h3>
          <p className="text-xs sm:text-sm text-[#5A5F5C] mt-1.5">
            Your curated Báskea hamper order has been automatically prepared in our
            live order database.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#E5DEC9] text-left text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-[#6E7370]">Báskea Order ID:</span>
            <span className="font-bold text-[#1B3B2B]">{completedOrder.orderId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6E7370]">Payment Status:</span>
            <span className="font-bold text-emerald-700">
              {completedOrder.paymentStatus}
            </span>
          </div>
          {completedOrder.razorpayPaymentId !== 'N/A' && (
            <div className="flex justify-between">
              <span className="text-[#6E7370]">Razorpay Payment ID:</span>
              <span className="font-mono font-semibold text-[#1F2421]">
                {completedOrder.razorpayPaymentId}
              </span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-[#EFE8D8]">
            <span className="text-[#6E7370]">Total Amount:</span>
            <span className="font-bold text-sm text-[#1B3B2B]">
              {formatINR(completedOrder.totalAmount)}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {isOwnerAuthenticated && (
            <button
              onClick={onOpenOwnerPortal}
              className="flex-1 bg-[#1B3B2B] hover:bg-[#274F3B] text-[#FAF7F2] font-semibold py-3 rounded-full text-xs sm:text-sm transition flex items-center justify-center gap-2"
            >
              <Database className="w-4 h-4 text-[#C5A059]" />
              View in Owner Portal
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 bg-[#1B3B2B] hover:bg-[#274F3B] text-[#FAF7F2] font-semibold py-3 rounded-full text-xs sm:text-sm transition"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}