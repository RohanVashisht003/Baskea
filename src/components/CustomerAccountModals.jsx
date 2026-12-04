import React from 'react';
import { X, CheckCircle2, Lock, Package } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export function CustomerAuthModal({
  isOpen,
  onClose,
  authMode,
  setAuthMode,
  authError,
  setAuthError,
  authForm,
  setAuthForm,
  isPhoneVerified,
  setIsPhoneVerified,
  otpSent,
  setOtpSent,
  otpTimer,
  handleSendSignupOtp,
  generatedOtp,
  otpInput,
  setOtpInput,
  handleVerifySignupOtp,
  isAuthSubmitting,
  handleCustomerAuthSubmit
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF7F2] rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#C5A059]/50 my-8">
        <div className="bg-[#1B3B2B] text-[#FAF7F2] px-6 py-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#C5A059] font-semibold">
              Báskea Member Privilege
            </span>
            <h3 className="font-serif-editorial text-2xl font-bold">
              {authMode === 'login' ? 'Welcome Back' : 'Create Your Account'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 border-b border-[#E5DEC9] bg-[#F4EFE4] text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setAuthError('');
            }}
            className={`py-3 transition border-b-2 ${
              authMode === 'login'
                ? 'border-[#1B3B2B] text-[#1B3B2B] bg-[#FAF7F2]'
                : 'border-transparent text-[#6E7370]'
            }`}
          >
            Customer Login
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('signup');
              setAuthError('');
            }}
            className={`py-3 transition border-b-2 ${
              authMode === 'signup'
                ? 'border-[#1B3B2B] text-[#1B3B2B] bg-[#FAF7F2]'
                : 'border-transparent text-[#6E7370]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form
          onSubmit={handleCustomerAuthSubmit}
          className="p-6 space-y-3.5 max-h-[75vh] overflow-y-auto"
        >
          {authError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium px-3.5 py-2.5 rounded-xl">
              {authError}
            </div>
          )}

          {authMode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-[#2F3632] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={authForm.fullName}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, fullName: e.target.value })
                  }
                  placeholder="e.g., Meera Kapoor"
                  className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2F3632] mb-1">
                  Mobile Number (10-digit) *
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-2.5 text-xs font-semibold text-[#6E7370]">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      disabled={isPhoneVerified}
                      value={authForm.phone}
                      onChange={(e) => {
                        setAuthForm({
                          ...authForm,
                          phone: e.target.value.replace(/\D/g, '')
                        });
                        setIsPhoneVerified(false);
                        setOtpSent(false);
                      }}
                      placeholder="9811472910"
                      className={`w-full border rounded-xl pl-11 pr-3.5 py-2 text-sm focus:outline-none ${
                        isPhoneVerified
                          ? 'bg-emerald-50/70 border-emerald-300 text-emerald-900 font-semibold'
                          : 'bg-white border-[#D8CEB8] focus:border-[#1B3B2B]'
                      }`}
                    />
                  </div>

                  {isPhoneVerified ? (
                    <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendSignupOtp}
                      disabled={otpTimer > 0}
                      className="px-3.5 py-2 rounded-xl bg-[#1B3B2B] hover:bg-[#274F3B] disabled:bg-[#8E9692] text-[#FAF7F2] text-xs font-semibold whitespace-nowrap transition shrink-0"
                    >
                      {otpTimer > 0
                        ? `Resend (${otpTimer}s)`
                        : otpSent
                        ? 'Resend OTP'
                        : 'Send OTP'}
                    </button>
                  )}
                </div>

                {otpSent && !isPhoneVerified && (
                  <div className="mt-2.5 p-3 rounded-xl bg-[#F4EFE4] border border-[#D8CEB8] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#1B3B2B]">
                        Enter 6-Digit SMS OTP
                      </span>
                      <span className="font-mono text-[#8E6D2F] font-bold">
                        Demo OTP: {generatedOtp}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) =>
                          setOtpInput(e.target.value.replace(/\D/g, ''))
                        }
                        placeholder="••••••"
                        className="flex-1 bg-white border border-[#CFC4AC] rounded-lg px-3 py-1.5 text-sm font-mono tracking-[0.3em] text-center focus:outline-none focus:border-[#1B3B2B]"
                      />
                      <button
                        type="button"
                        onClick={handleVerifySignupOtp}
                        className="px-4 py-1.5 rounded-lg bg-[#C5A059] hover:bg-[#D4B06A] text-[#1B3B2B] text-xs font-bold transition"
                      >
                        Verify OTP
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#2F3632] mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={authForm.email}
              onChange={(e) =>
                setAuthForm({ ...authForm, email: e.target.value })
              }
              placeholder="meera@example.com"
              className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2F3632] mb-1">
              Password (min. 6 characters) *
            </label>
            <div className="relative">
              <input
                type="password"
                required
                value={authForm.password}
                onChange={(e) =>
                  setAuthForm({ ...authForm, password: e.target.value })
                }
                placeholder="••••••••"
                className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
              />
              <Lock className="w-4 h-4 text-[#8E8A82] absolute right-3.5 top-2.5" />
            </div>
          </div>

          {authMode === 'signup' && (
            <div className="pt-1 border-t border-[#EAE2D0] space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E6D2F] block">
                Optional Default Shipping Address (For 1-Click Checkout)
              </span>
              <input
                type="text"
                value={authForm.address}
                onChange={(e) =>
                  setAuthForm({ ...authForm, address: e.target.value })
                }
                placeholder="House/Flat No., Street, Locality"
                className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={authForm.city}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, city: e.target.value })
                  }
                  placeholder="City"
                  className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
                />
                <input
                  type="text"
                  maxLength={6}
                  value={authForm.pincode}
                  onChange={(e) =>
                    setAuthForm({ ...authForm, pincode: e.target.value })
                  }
                  placeholder="PIN Code"
                  className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isAuthSubmitting}
            className="w-full bg-[#1B3B2B] hover:bg-[#274F3B] text-[#FAF7F2] font-bold py-3 rounded-full text-sm transition shadow-md mt-2"
          >
            {isAuthSubmitting
              ? 'Please wait...'
              : authMode === 'login'
              ? 'Sign In to Báskea'
              : 'Create Account & Save Details'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function CustomerProfileModal({
  isOpen,
  onClose,
  customerProfile,
  customerOrdersCount,
  onOpenOrders,
  profileEditForm,
  setProfileEditForm,
  handleSaveCustomerProfile,
  isSavingProfile,
  handleCustomerLogout
}) {
  if (!isOpen || !customerProfile) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF7F2] rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#C5A059]/50 my-8">
        <div className="bg-[#1B3B2B] text-[#FAF7F2] px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#C5A059] text-[#1B3B2B] flex items-center justify-center font-serif-editorial font-bold text-xl">
              {(customerProfile.fullName || 'B').charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
                Báskea Member Profile
              </span>
              <h3 className="font-serif-editorial text-2xl font-bold leading-tight">
                {customerProfile.fullName}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 bg-[#F4EFE4] border-b border-[#E5DEC9] px-6 py-3 text-center text-xs">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-[#6E7370] block">
              Total Orders
            </span>
            <span className="font-bold text-[#1B3B2B] text-sm">
              {customerOrdersCount}
            </span>
          </div>
          <div className="border-x border-[#E2DAC6]">
            <span className="text-[10px] uppercase tracking-wider text-[#6E7370] block">
              Mobile Status
            </span>
            <span className="font-bold text-emerald-700 text-xs inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> OTP Verified
            </span>
          </div>
          <div>
            <button
              type="button"
              onClick={onOpenOrders}
              className="text-xs font-bold text-[#8E6D2F] hover:text-[#1B3B2B] underline underline-offset-4 mt-1.5"
            >
              View Orders →
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSaveCustomerProfile}
          className="p-6 space-y-4 max-h-[72vh] overflow-y-auto"
        >
          <div>
            <label className="block text-xs font-semibold text-[#2F3632] mb-1">
              Registered Email (Account ID)
            </label>
            <input
              type="email"
              disabled
              value={customerProfile.email}
              className="w-full bg-[#EFE8D8]/60 border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm text-[#6E7370] cursor-not-allowed"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#2F3632] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={profileEditForm.fullName}
                onChange={(e) =>
                  setProfileEditForm({
                    ...profileEditForm,
                    fullName: e.target.value
                  })
                }
                className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2F3632] mb-1">
                Mobile Number (10-digit) *
              </label>
              <input
                type="tel"
                required
                maxLength={10}
                value={profileEditForm.phone}
                onChange={(e) =>
                  setProfileEditForm({
                    ...profileEditForm,
                    phone: e.target.value.replace(/\D/g, '')
                  })
                }
                className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-[#EAE2D0] space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E6D2F] block">
              Default Delivery Address (Auto-fills at Checkout)
            </span>
            <div>
              <label className="block text-xs font-semibold text-[#2F3632] mb-1">
                Street / House / Building Address
              </label>
              <input
                type="text"
                value={profileEditForm.address}
                onChange={(e) =>
                  setProfileEditForm({
                    ...profileEditForm,
                    address: e.target.value
                  })
                }
                placeholder="House/Flat No., Building, Locality"
                className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2F3632] mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={profileEditForm.city}
                  onChange={(e) =>
                    setProfileEditForm({
                      ...profileEditForm,
                      city: e.target.value
                    })
                  }
                  placeholder="New Delhi / Mumbai"
                  className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2F3632] mb-1">
                  PIN Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={profileEditForm.pincode}
                  onChange={(e) =>
                    setProfileEditForm({
                      ...profileEditForm,
                      pincode: e.target.value.replace(/\D/g, '')
                    })
                  }
                  placeholder="110020"
                  className="w-full bg-white border border-[#D8CEB8] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-[#1B3B2B]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSavingProfile}
              className="flex-1 bg-[#1B3B2B] hover:bg-[#274F3B] text-[#FAF7F2] font-bold py-3 rounded-full text-sm transition shadow-md"
            >
              {isSavingProfile ? 'Saving Profile...' : 'Save Profile Changes'}
            </button>
            <button
              type="button"
              onClick={handleCustomerLogout}
              className="px-4 py-3 rounded-full border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold transition"
            >
              Sign Out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function MyOrdersModal({
  isOpen,
  onClose,
  customerProfile,
  customerOrders
}) {
  if (!isOpen || !customerProfile) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF7F2] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-[#C5A059]/50">
        <div className="bg-[#1B3B2B] text-[#FAF7F2] px-6 py-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#C5A059] font-semibold">
              {customerProfile.email}
            </span>
            <h3 className="font-serif-editorial text-2xl font-bold">
              Order History ({customerOrders.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-3">
          {customerOrders.length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <Package className="w-10 h-10 text-[#C5A059] mx-auto" />
              <p className="font-serif-editorial text-xl font-bold text-[#1B3B2B]">
                No orders placed with this account yet
              </p>
              <p className="text-xs text-[#6E7370]">
                Your checkout details are saved and ready whenever you place your
                first hamper order.
              </p>
            </div>
          ) : (
            customerOrders.map((ord) => (
              <div
                key={ord.docId}
                className="bg-white p-4 rounded-2xl border border-[#E5DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-bold text-sm text-[#1B3B2B] block">
                    {ord.orderId}
                  </span>
                  <span className="text-[#6E7370] block">{ord.createdAt}</span>
                  <span className="text-[#2F3632] font-medium block mt-1">
                    {ord.itemSummary}
                  </span>
                </div>
                <div className="sm:text-right shrink-0">
                  <span className="font-bold text-sm text-[#1B3B2B] block">
                    {formatINR(ord.totalAmount)}
                  </span>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {ord.fulfillmentStatus || 'Confirmed'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}