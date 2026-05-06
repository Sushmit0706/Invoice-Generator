import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { invoiceSchema, InvoiceFormData } from "@/types/invoiceSchema";
import { useRouter } from "next/router";
import InvoicePreview from "./InvoicePreview";
// Helper to convert number to words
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

export default function InvoiceForm() {
  const router = useRouter();

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      invoiceNumber: "",
      invoiceDate: "",
      seller: { name: "", address: "" },
      customer: { name: "", address: "" },
      items: [
        {
          description: "",
          quantity: 1,
          rate: 0,
          notes: "",
        },
      ],
      terms: "",
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });
  const items = watch("items") || [];
  const subtotal = items.reduce(
    (sum, item) => sum + (item.quantity || 0) * (item.rate || 0),
    0
  );
  const totalGST = items.reduce((sum, item, index) => {
    const types = item.gstTypes || [];
    const itemTotal = (item.quantity || 0) * (item.rate || 0);
    return (
      sum +
      (types.includes("CGST") ? itemTotal * 0.09 : 0) +
      (types.includes("SGST") ? itemTotal * 0.09 : 0) +
      (types.includes("IGST") ? itemTotal * 0.18 : 0)
    );
  }, 0);
  const total = subtotal + totalGST;

  const onSubmit = (data: InvoiceFormData) => {
    sessionStorage.setItem("invoice", JSON.stringify(data));
    router.push("/preview");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded shadow max-w-5xl mx-auto"
      >
        {/* Invoice Info */}
        <h2 className="text-lg font-semibold mb-2">Invoice Details</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <input
              placeholder="Invoice Number"
              {...register("invoiceNumber")}
              className="border p-2 w-full"
            />
            {errors.invoiceNumber && (
              <p className="text-red-500 text-sm">
                {errors.invoiceNumber.message}
              </p>
            )}
          </div>

          <div>
            <input
              type="date"
              {...register("invoiceDate")}
              className="border p-2 w-full"
            />
            {errors.invoiceDate && (
              <p className="text-red-500 text-sm">
                {errors.invoiceDate.message}
              </p>
            )}
          </div>
        </div>

        {/* Seller */}
        <h2 className="text-lg font-semibold mt-6 mb-2">Seller</h2>
        <input
          placeholder="Seller Name"
          {...register("seller.name")}
          className="border p-2 w-full mb-2"
        />
        <textarea
          placeholder="Seller Address"
          {...register("seller.address")}
          className="border p-2 w-full"
        />

        {/* Customer */}
        <h2 className="text-lg font-semibold mt-6 mb-2">Customer</h2>
        <input
          placeholder="Customer Name"
          {...register("customer.name")}
          className="border p-2 w-full mb-2"
        />
        <textarea
          placeholder="Customer Address"
          {...register("customer.address")}
          className="border p-2 w-full"
        />

        {/* Items Table */}
        <h2 className="text-lg font-semibold mt-6 mb-2">Items</h2>
        <div className="overflow-x-auto">
          <table className="w-full border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-2 py-2">#</th>
                <th className="border px-2 py-2 text-left">Description</th>
                <th className="border px-2 py-2 text-right">Qty</th>
                <th className="border px-2 py-2 text-right">Rate</th>
                <th className="border px-2 py-2 text-left">Notes</th>
                <th className="border px-2 py-2 text-right">TAX</th>
                <th className="border px-2 py-2 text-right">TAX Amount</th>
                <th className="border px-2 py-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((field, index) => {
                const quantity = watch(`items.${index}.quantity`) || 0;
                const rate = watch(`items.${index}.rate`) || 0;
                const itemTotal = quantity * rate;
                const gstTypes = watch(`items.${index}.gstTypes`) || [];

                const gstAmount =
                  (gstTypes.includes("CGST") ? itemTotal * 0.09 : 0) +
                  (gstTypes.includes("SGST") ? itemTotal * 0.09 : 0) +
                  (gstTypes.includes("IGST") ? itemTotal * 0.18 : 0);

                return (
                  <tr key={field.id}>
                    <td className="border px-2 py-1 text-center">
                      {index + 1}
                    </td>
                    <td className="border px-2 py-1">
                      <input
                        {...register(`items.${index}.description`)}
                        className="w-full border p-1"
                      />
                    </td>
                    <td className="border px-2 py-1">
                      <input
                        type="number"
                        {...register(`items.${index}.quantity`, {
                          valueAsNumber: true,
                        })}
                        className="w-full border p-1 text-right"
                      />
                    </td>
                    <td className="border px-2 py-1">
                      <input
                        type="number"
                        {...register(`items.${index}.rate`, {
                          valueAsNumber: true,
                        })}
                        className="w-full border p-1 text-right"
                      />
                    </td>
                    <td className="border px-2 py-1">
                      <input
                        {...register(`items.${index}.notes`)}
                        className="w-full border p-1"
                      />
                    </td>
                    <td className="border px-2 py-1 text-right">
                      <div className="flex gap-1 justify-end">
                        {["CGST", "SGST", "IGST"].map((type) => (
                          <label key={type} className="text-xs">
                            <input
                              type="checkbox"
                              {...register(`items.${index}.gstTypes`)}
                              value={type}
                            />{" "}
                            {type}
                          </label>
                        ))}
                      </div>
                    </td>
                    <td className="border px-2 py-1 text-right">
                      ₹{gstAmount.toFixed(2)}
                    </td>
                    <td className="border px-2 py-1 text-center">
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="text-red-600 text-xs"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <button
          type="button"
          onClick={() =>
            append({ description: "", quantity: 1, rate: 0, notes: "" })
          }
          className="text-blue-600 mt-2"
        >
          + Add Item
        </button>

        {/* Totals & Amount in Words */}
        <div className="mt-4 w-full max-w-md ml-auto text-right text-sm">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>

          <div className="flex justify-between font-bold border-t pt-1 mt-1">
            <span>Total:</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          <p className="mt-1 text-sm font-semibold">
            Amount in words: {numberToWords(total)} Only
          </p>
        </div>

        {/* Terms & Conditions */}
        <h2 className="text-lg font-semibold mt-6 mb-2">Terms & Conditions</h2>
        <textarea
          {...register("terms")}
          className="border p-2 w-full h-20"
          placeholder="Enter any terms & conditions"
        />

        {/* Signature Section */}
        <h2 className="text-lg font-semibold mt-6 mb-2">Authorization</h2>
        <div className="flex justify-end mt-8">
          <div className="text-center">
            <div className="w-48 h-20 border-b border-black"></div>
            <p className="text-sm mt-2">Authorized Signature</p>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="block mt-8 bg-black text-white px-6 py-2 rounded"
        >
          Generate Invoice
        </button>
      </form>
      <InvoicePreview data={watch()} />
    </div>
  );
}
