import type { NextApiRequest, NextApiResponse } from "next";
import puppeteer from "puppeteer";

// Disable body parsing to receive raw HTML
export const config = {
  api: {
    bodyParser: {
      sizeLimit: "5mb", // increase if your HTML is big
    },
  },
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const html = req.body.html; // send as { html: "<html>...</html>" } from frontend

    if (!html) {
      return res.status(400).json({ message: "HTML content missing" });
    }

    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: "networkidle0",
    });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "20mm",
        bottom: "20mm",
        left: "15mm",
        right: "15mm",
      },
    });

    await browser.close();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=invoice.pdf"
    );
    res.setHeader("Content-Length", pdfBuffer.length.toString());

    // send buffer directly
    res.end(pdfBuffer);
  } catch (error) {
    console.error("PDF generation error:", error);
    res.status(500).json({ message: "Failed to generate PDF" });
  }
}
