export interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  notes?: string;
  gstTypes?: ("CGST" | "SGST" | "IGST")[]; // allow multiple GST types per item
}

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: string;

  sellerName: string;
  sellerAddress: string;

  customerName: string;
  customerAddress: string;

  items: InvoiceItem[];
}
