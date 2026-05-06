import { InvoiceFormData } from "@/types/invoiceSchema";

// Helper to convert numbers to words
function numberToWords(amount: number): string {
  let num = Number(amount);
  if (isNaN(num) || num <= 0) return "Zero"; // handle blank or invalid input

  const a = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  if (amount === 0) return "Zero";

  function inWords(num: number): string {
    if (num === 0) return "";
    if (num < 20) return a[num];
    if (num < 100)
      return b[Math.floor(num / 10)] + (num % 10 ? " " + a[num % 10] : "");
    if (num < 1000)
      return (
        a[Math.floor(num / 100)] +
        " Hundred" +
        (num % 100 ? " " + inWords(num % 100) : "")
      );
    if (num < 100000)
      return (
        inWords(Math.floor(num / 1000)) +
        " Thousand" +
        (num % 1000 ? " " + inWords(num % 1000) : "")
      );
    if (num < 10000000)
      return (
        inWords(Math.floor(num / 100000)) +
        " Lakh" +
        (num % 100000 ? " " + inWords(num % 100000) : "")
      );
    return (
      inWords(Math.floor(num / 10000000)) +
      " Crore" +
      (num % 10000000 ? " " + inWords(num % 10000000) : "")
    );
  }

  return inWords(amount);
}

export default function InvoiceTemplate({ data }: { data: InvoiceFormData }) {
  const totalGST = data.items.reduce((sum, item) => {
    const itemAmount = item.quantity * item.rate;
    const gstTypes = item.gstTypes || [];
    return (
      sum +
      (gstTypes.includes("CGST") ? itemAmount * 0.09 : 0) +
      (gstTypes.includes("SGST") ? itemAmount * 0.09 : 0) +
      (gstTypes.includes("IGST") ? itemAmount * 0.18 : 0)
    );
  }, 0);

  const subtotal = data.items.reduce(
    (sum, item) => sum + item.quantity * item.rate,
    0
  );

  const total = subtotal + totalGST;

  return (
    <div
      id="invoice-html"
      className="bg-white text-black p-8 w-[794px] mx-auto"
    >
      {/* Header */}
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">INVOICE</h1>
        <div className="text-sm text-right">
          <p>
            <b>Invoice No:</b> {data.invoiceNumber}
          </p>
          <p>
            <b>Date:</b> {data.invoiceDate}
          </p>
        </div>
      </div>

      {/* Seller & Customer */}
      <div className="grid grid-cols-2 gap-6 mb-6 text-sm">
        <div>
          <p className="font-semibold mb-1">Seller</p>
          <p>{data.seller.name}</p>
          <p className="whitespace-pre-line">{data.seller.address}</p>
        </div>
        <div>
          <p className="font-semibold mb-1">Bill To</p>
          <p>{data.customer.name}</p>
          <p className="whitespace-pre-line">{data.customer.address}</p>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full border-collapse text-sm mt-4">
        <thead>
          <tr className="border-t border-b bg-gray-100">
            <th className="py-2 px-1 text-left w-[30px]">#</th>
            <th className="py-2 px-1 text-left">Description</th>
            <th className="py-2 px-1 text-left">Notes</th>
            <th className="py-2 px-1 text-right w-[50px]">Qty</th>
            <th className="py-2 px-1 text-right w-[70px]">Rate</th>
            <th className="py-2 px-1 text-right w-[80px]">Amount</th>
            <th className="py-2 px-1 text-right w-[60px]">CGST</th>
            <th className="py-2 px-1 text-right w-[60px]">SGST</th>
            <th className="py-2 px-1 text-right w-[60px]">IGST</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((item, index) => {
            const itemAmount = item.quantity * item.rate;
            const gstTypes = item.gstTypes || [];
            const cgst = gstTypes.includes("CGST") ? itemAmount * 0.09 : 0;
            const sgst = gstTypes.includes("SGST") ? itemAmount * 0.09 : 0;
            const igst = gstTypes.includes("IGST") ? itemAmount * 0.18 : 0;

            return (
              <tr key={index} className="border-b">
                <td className="py-2 px-1">{index + 1}</td>
                <td className="py-2 px-1">{item.description}</td>
                <td className="py-2 px-1">{item.notes || "-"}</td>
                <td className="py-2 px-1 text-right">{item.quantity}</td>
                <td className="py-2 px-1 text-right">
                  ₹{item.rate.toFixed(2)}
                </td>
                <td className="py-2 px-1 text-right">
                  ₹{itemAmount.toFixed(2)}
                </td>
                <td className="py-2 px-1 text-right">₹{cgst.toFixed(2)}</td>
                <td className="py-2 px-1 text-right">₹{sgst.toFixed(2)}</td>
                <td className="py-2 px-1 text-right">₹{igst.toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mt-6">
        <div className="w-64 text-sm">
          <div className="flex justify-between mb-1">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span>Total TAX</span>
            <span>₹{totalGST.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold border-t pt-2">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          <p className="mt-1 text-sm font-semibold">
            Amount in words: {numberToWords(total)} Only
          </p>
        </div>
      </div>

      {/* Terms & Conditions */}
      {data.terms && (
        <div className="mt-6 text-sm">
          <h2 className="font-semibold mb-1">Terms & Conditions</h2>
          <p className="whitespace-pre-line">{data.terms}</p>
        </div>
      )}

      {/* Signature Section */}
      <div className="mt-16 flex justify-between text-sm">
        <div>
          <p className="mb-10">Customer Signature</p>
          <div className="border-t w-48"></div>
        </div>
        <div className="text-right">
          <p className="mb-10">Authorized Signature</p>
          <div className="border-t w-48 ml-auto"></div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-10 text-xs text-center text-gray-600">
        <p>This is a system generated invoice.</p>
      </div>
    </div>
  );
}
