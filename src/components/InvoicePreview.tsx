import InvoiceTemplate from "./InvoiceTemplate";
import { InvoiceFormData } from "@/types/invoiceSchema";

interface Props {
  data: InvoiceFormData;
}

export default function InvoicePreview({ data }: Props) {
  // Prevent render crash if form not ready
  if (!data || !data.items?.length) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        Fill invoice details to preview
      </div>
    );
  }

  return (
    <div className="border rounded-lg shadow-sm bg-gray-50 p-4 overflow-auto">
      {/* Scale down preview (A4 → UI friendly) */}
      <div className="origin-top-left" style={{ transform: "scale(0.75)" }}>
        <InvoiceTemplate data={data} />
      </div>
    </div>
  );
}
