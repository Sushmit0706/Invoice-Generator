import { useEffect, useState } from "react";
import InvoiceTemplate from "@/components/InvoiceTemplate";
import { InvoiceFormData } from "@/types/invoiceSchema";
import { useRouter } from "next/router";

export default function PreviewPage() {
  const [invoice, setInvoice] = useState<InvoiceFormData | null>(null);
  const router = useRouter();

  useEffect(() => {
    const stored = sessionStorage.getItem("invoice");

    if (!stored) {
      // If user directly opens /preview
      router.push("/");
      return;
    }

    setInvoice(JSON.parse(stored));
  }, [router]);

  const downloadPdf = async () => {
    const invoiceHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Invoice</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { -webkit-print-color-adjust: exact; }
  </style>
</head>
<body class="bg-white">
  ${document.getElementById("invoice-html")?.outerHTML}
</body>
</html>
`;
    if (!invoiceHtml) return;

    try {
      const res = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ html: invoiceHtml }),
      });

      if (!res.ok) {
        throw new Error("Failed to generate PDF");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "invoice.pdf";
      a.click();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("PDF generation failed. Please try again.");
    }
  };

  if (!invoice) {
    return <p className="p-6">Loading preview...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Actions */}
      <div className="flex justify-between mb-4 max-w-5xl mx-auto">
        <button onClick={() => router.push("/")} className="text-sm underline">
          ← Edit Invoice
        </button>

        <button
          onClick={downloadPdf}
          className="bg-black text-white px-4 py-2 rounded"
        >
          Download PDF
        </button>
      </div>

      {/* Invoice Preview */}
      <InvoiceTemplate data={invoice} />
    </div>
  );
}
