import React from 'react';
import { Download, FileText, Search, Database } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function AdminDatabaseDashboard({
  adminMetrics,
  exportDatabaseCSV,
  exportDatabaseJSON,
  adminSearch,
  setAdminSearch,
  adminStatusFilter,
  setAdminStatusFilter,
  dbLoading,
  filteredAdminOrders,
  handleStatusChange,
  setActiveView
}) {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8E6D2F]">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
            Live Cloud Database Synced
          </div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#1B3B2B] mt-1">
            Báskea Automated Order Database
          </h1>
          <p className="text-sm text-[#5A5F5C] mt-1">
            Every storefront checkout automatically populates a structured record here
            with Razorpay transaction IDs and customer shipping details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={exportDatabaseCSV}
            className="inline-flex items-center gap-2 bg-[#1B3B2B] hover:bg-[#28533E] text-[#FAF7F2] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
          >
            <Download className="w-4 h-4 text-[#C5A059]" />
            Export CSV (Excel)
          </button>
          <button
            onClick={exportDatabaseJSON}
            className="inline-flex items-center gap-2 bg-white hover:bg-[#F3EDE0] text-[#1B3B2B] border border-[#D4C9B2] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition"
          >
            <FileText className="w-4 h-4 text-[#8E6D2F]" />
            Export JSON
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-[#E5DEC9] shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6E7370]">
            Total Orders Prepared
          </span>
          <div className="text-3xl font-bold text-[#1B3B2B] mt-2">
            {adminMetrics.totalOrders}
          </div>
          <span className="text-xs text-emerald-700 font-medium mt-1 inline-block">
            Auto-logged from checkout
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5DEC9] shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6E7370]">
            Gross Order Value
          </span>
          <div className="text-3xl font-bold text-[#1B3B2B] mt-2">
            {formatINR(adminMetrics.totalRevenue)}
          </div>
          <span className="text-xs text-[#8E6D2F] font-medium mt-1 inline-block">
            Including shipping & taxes
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5DEC9] shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6E7370]">
            Razorpay Verified Paid
          </span>
          <div className="text-3xl font-bold text-emerald-800 mt-2">
            {formatINR(adminMetrics.paidRevenue)}
          </div>
          <span className="text-xs text-[#5A5F5C] mt-1 inline-block">
            {adminMetrics.paidCount} online payment(s)
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E5DEC9] shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6E7370]">
            Cash on Delivery (COD)
          </span>
          <div className="text-3xl font-bold text-amber-800 mt-2">
            {adminMetrics.codOrdersCount}
          </div>
          <span className="text-xs text-[#5A5F5C] mt-1 inline-block">
            Pending collection on delivery
          </span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#E5DEC9] mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center bg-[#FAF7F2] border border-[#E2DAC6] rounded-xl px-3.5 py-2 w-full sm:w-80">
          <Search className="w-4 h-4 text-[#78756E] mr-2" />
          <input
            type="text"
            value={adminSearch}
            onChange={(e) => setAdminSearch(e.target.value)}
            placeholder="Search Order ID, name, phone, pay_..."
            className="bg-transparent text-xs sm:text-sm text-[#1F2421] focus:outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
          {['ALL', 'PAID', 'COD', 'Confirmed', 'Packed', 'Dispatched', 'Delivered'].map(
            (status) => (
              <button
                key={status}
                onClick={() => setAdminStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  adminStatusFilter === status
                    ? 'bg-[#1B3B2B] text-white'
                    : 'bg-[#FAF7F2] text-[#4A4F4C] hover:bg-[#EFE8D8]'
                }`}
              >
                {status === 'ALL' ? 'All Records' : status}
              </button>
            )
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E5DEC9] shadow-sm overflow-hidden">
        {dbLoading ? (
          <div className="p-12 text-center text-sm text-[#6E7370]">
            Connecting to Báskea cloud database...
          </div>
        ) : filteredAdminOrders.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Database className="w-10 h-10 text-[#C5A059] mx-auto" />
            <h3 className="font-serif-editorial text-2xl font-bold text-[#1B3B2B]">
              No Orders Recorded Yet
            </h3>
            <p className="text-sm text-[#5A5F5C] max-w-md mx-auto">
              Place a test order from the storefront using Razorpay or Cash on
              Delivery to watch your order database populate automatically in real
              time.
            </p>
            <button
              onClick={() => setActiveView('storefront')}
              className="mt-2 bg-[#1B3B2B] text-white text-xs font-semibold px-5 py-2.5 rounded-full"
            >
              Go to Storefront & Place Test Order
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F4EFE4] border-b border-[#E5DEC9] text-[11px] uppercase tracking-wider text-[#524B3E] font-bold">
                  <th className="py-3.5 px-4">Order ID & Time</th>
                  <th className="py-3.5 px-4">Customer & Contact</th>
                  <th className="py-3.5 px-4">Delivery Address</th>
                  <th className="py-3.5 px-4">Hampers & Gift Note</th>
                  <th className="py-3.5 px-4">Amount & Payment</th>
                  <th className="py-3.5 px-4">Fulfillment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE8D8] text-xs">
                {filteredAdminOrders.map((order) => (
                  <tr
                    key={order.docId || order._id || order.id || order.orderId}
                    className="hover:bg-[#FAF7F2]/70 align-top"
                  >
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="font-bold text-[#1B3B2B] text-sm block">
                        {order.orderId}
                      </span>
                      <span className="text-[11px] text-[#78756E] block mt-0.5">
                        {order.createdAt}
                      </span>
                      {order.razorpayPaymentId &&
                        order.razorpayPaymentId !== 'N/A' && (
                          <span className="inline-block mt-1.5 font-mono text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">
                            {order.razorpayPaymentId}
                          </span>
                        )}
                    </td>

                    <td className="py-4 px-4">
                      <span className="font-semibold text-[#1F2421] text-sm block">
                        {order.customerName}
                      </span>
                      <span className="text-[#5A5F5C] block mt-0.5">
                        +91 {order.phone}
                      </span>
                      <span className="text-[#78756E] block">{order.email}</span>
                    </td>

                    <td className="py-4 px-4 max-w-[200px]">
                      <span className="text-[#2F3632] block">{order.address}</span>
                      <span className="font-semibold text-[#1B3B2B] block mt-0.5">
                        {order.city} — {order.pincode}
                      </span>
                    </td>

                    <td className="py-4 px-4 max-w-[240px]">
                      <div className="space-y-1">
                        {(order.items || []).map((it, i) => (
                          <div key={i} className="font-medium text-[#1F2421]">
                            {it.quantity}× {it.name}
                          </div>
                        ))}
                      </div>
                      {order.giftMessage &&
                        order.giftMessage !== 'No gift card message' && (
                          <div className="mt-2 bg-[#FAF7F2] border border-[#E2DAC6] rounded-lg p-2 text-[11px] italic text-[#5C4D32]">
                            “{order.giftMessage}”
                          </div>
                        )}
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="font-bold text-sm text-[#1B3B2B] block">
                        {formatINR(order.totalAmount)}
                      </span>
                      <span
                        className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          order.paymentStatus === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.paymentStatus === 'PAID'
                          ? 'PAID (RAZORPAY)'
                          : 'COD PENDING'}
                      </span>
                      <span className="text-[11px] text-[#78756E] block mt-1">
                        {order.paymentChannel}
                      </span>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <select
                        value={order.fulfillmentStatus || 'Confirmed'}
                        onChange={(e) =>
                          handleStatusChange(
                            order.docId || order._id || order.id,
                            e.target.value
                          )
                        }
                        className="bg-white border border-[#D4C9B2] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1B3B2B] focus:outline-none focus:border-[#1B3B2B]"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Packed">Packed</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}