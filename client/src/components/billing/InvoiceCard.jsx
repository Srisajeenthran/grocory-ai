import React from 'react';

const InvoiceCard = React.forwardRef(({ cart, total, tax, subtotal, taxRate, discount = 0, discountRate = 0, shopName, orderNo }, ref) => {
  return (
    <div ref={ref} className="p-10 bg-white text-black font-serif w-[80mm] mx-auto text-sm">
      <div className="text-center border-b-2 border-dashed border-slate-300 pb-4 mb-4">
        <h1 className="text-xl font-bold uppercase tracking-tighter">{shopName || 'Grocory AI Shop'}</h1>
        <p className="text-[10px] text-slate-500">123 Tech Park, Silicon Valley, CA</p>
        <p className="text-[10px] text-slate-500">Tel: +1 (555) 012-3456</p>
      </div>

      <div className="flex justify-between text-[10px] mb-4">
        <span>Bill: {orderNo || 'ORD-TEST'}</span>
        <span>Date: {new Date().toLocaleDateString()}</span>
      </div>

      <table className="w-full text-left text-[10px] mb-4">
        <thead className="border-b border-slate-200">
          <tr>
            <th className="py-1">ITEM</th>
            <th className="py-1 text-right">QTY</th>
            <th className="py-1 text-right">PRICE</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {cart.map((item, i) => (
            <tr key={i}>
              <td className="py-2">{item.name}</td>
              <td className="py-2 text-right">{item.qty}</td>
              <td className="py-2 text-right">Rs.{item.price * item.qty}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="border-t border-dashed border-slate-300 pt-4 space-y-1 text-[10px]">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>Rs.{subtotal?.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between">
            <span>Discount ({discountRate}%):</span>
            <span>-Rs.{discount?.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Tax ({taxRate}%):</span>
          <span>Rs.{tax?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold text-base pt-2">
          <span>TOTAL:</span>
          <span>Rs.{total?.toFixed(2)}</span>
        </div>
      </div>

      <div className="text-center mt-8 pt-4 border-t border-slate-200">
        <p className="text-[10px] font-bold">THANK YOU FOR SHOPPING!</p>
        <p className="text-[8px] text-slate-400 mt-1 italic">Scan QR on receipt for loyalty points</p>
      </div>
    </div>
  );
});

export default InvoiceCard;
