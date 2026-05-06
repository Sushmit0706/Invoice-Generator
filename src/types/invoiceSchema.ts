import { z } from "zod";

export const invoiceItemSchema = z.object({
    description: z.string().min(1, "Item description is required"),
    quantity: z.number().min(1, "Quantity must be at least 1"),
    rate: z.number().min(0, "Rate cannot be negative"),
    notes: z.string().optional(),
    gstTypes: z.array(z.enum(["CGST", "SGST", "IGST"])).optional(),
    
});

export const partySchema = z.object({
    name: z.string().min(1, "Name is required"),
    address: z.string().min(1, "Address is required"),
});

export const invoiceSchema = z.object({
  invoiceNumber: z.string().min(1),
  invoiceDate: z.string().min(1),
  seller: partySchema,
  customer: partySchema,
  items: z.array(invoiceItemSchema).min(1),
  terms: z.string().optional(),
});


export type InvoiceFormData = z.infer<typeof invoiceSchema>;
