import { apiClient } from './apiClient';
import { HAS_REMOTE_API } from './cmsService';

const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

export function loadRazorpayCheckoutScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay Checkout.')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Unable to load Razorpay Checkout script.'));
    document.body.appendChild(script);
  });
}

export async function fetchQuotationSummary({ quoteRef, enquiryRef }) {
  if (!HAS_REMOTE_API) {
    throw new Error('Backend API (VITE_API_BASE_URL) must be configured to load quotation payments.');
  }
  const { data } = await apiClient.get('/api/v1/payments/quotation-summary', {
    params: { quoteRef, enquiryRef },
  });
  return data;
}

export async function createPaymentOrder({ quoteRef, enquiryRef, paymentKind }) {
  if (!HAS_REMOTE_API) {
    throw new Error('Backend API (VITE_API_BASE_URL) must be configured to create payment orders.');
  }
  const { data } = await apiClient.post('/api/v1/payments/orders', {
    quoteRef,
    enquiryRef,
    paymentKind,
  });
  return data;
}

export async function verifyRazorpayPayment(payload) {
  if (!HAS_REMOTE_API) {
    throw new Error('Backend API (VITE_API_BASE_URL) must be configured to verify payments.');
  }
  const { data } = await apiClient.post('/api/v1/payments/verify', payload);
  return data;
}

export async function requestPatientInvoices({ quoteRef, enquiryRef, email }) {
  if (!HAS_REMOTE_API) {
    throw new Error('Backend API (VITE_API_BASE_URL) must be configured to access invoices.');
  }
  const { data } = await apiClient.post('/api/v1/invoices/access', {
    quoteRef,
    enquiryRef,
    email,
  });
  return data.invoices || [];
}

export function getInvoicePdfUrl(invoiceNumber, token) {
  const base = (apiClient.defaults.baseURL || '').replace(/\/$/, '');
  return `${base}/api/v1/invoices/${encodeURIComponent(invoiceNumber)}/pdf?token=${encodeURIComponent(
    token
  )}`;
}

export async function previewPatientRefund(payload) {
  if (!HAS_REMOTE_API) {
    throw new Error('Backend API (VITE_API_BASE_URL) must be configured to preview refunds.');
  }
  const { data } = await apiClient.post('/api/v1/refunds/preview', payload);
  return data;
}

export async function submitPatientRefundRequest(payload) {
  if (!HAS_REMOTE_API) {
    throw new Error('Backend API (VITE_API_BASE_URL) must be configured to submit refund requests.');
  }
  const { data } = await apiClient.post('/api/v1/refunds/request', payload);
  return data;
}
