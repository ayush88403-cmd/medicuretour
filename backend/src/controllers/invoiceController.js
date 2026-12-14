import * as invoiceService from '../services/invoiceService.js';

export async function requestPatientInvoiceAccess(req, res, next) {
  try {
    const invoices = await invoiceService.issuePatientInvoiceTokens(req.body);
    res.json({ invoices });
  } catch (err) {
    next(err);
  }
}

export async function downloadPatientInvoicePdf(req, res, next) {
  try {
    const token =
      req.query.token ||
      (req.headers['x-invoice-token'] ? String(req.headers['x-invoice-token']) : '');
    if (!token) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authorized invoice access token is required.',
      });
    }

    const invoice = await invoiceService.getAuthorizedInvoiceForPatientDownload({
      invoiceNumber: req.params.invoiceNumber,
      token,
    });
    const pdfBuffer = await invoiceService.generateInvoicePdfBuffer(invoice);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${invoice.invoiceNumber}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}

export async function listCoordinatorInvoices(req, res, next) {
  try {
    const result = await invoiceService.listInvoicesForCoordinator(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getCoordinatorInvoice(req, res, next) {
  try {
    const invoice = await invoiceService.getInvoiceByIdForCoordinator(req.params.id);
    res.json(invoice);
  } catch (err) {
    next(err);
  }
}

export async function ensureInvoiceForPayment(req, res, next) {
  try {
    const { invoice, created } = await invoiceService.ensureInvoiceForTransaction({
      paymentTransactionId: req.params.id,
    });
    res.status(created ? 201 : 200).json({ invoice, created });
  } catch (err) {
    next(err);
  }
}

export async function downloadCoordinatorInvoicePdf(req, res, next) {
  try {
    const invoice = await invoiceService.getInvoiceByIdForCoordinator(req.params.id);
    const pdfBuffer = await invoiceService.generateInvoicePdfBuffer(invoice);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${invoice.invoiceNumber}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}
