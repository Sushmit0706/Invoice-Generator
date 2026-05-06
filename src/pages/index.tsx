import InvoiceForm from "@/components/InvoiceForm";

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-4">Invoice Generator</h1>
      <InvoiceForm />
      
    </div>
  );
}
