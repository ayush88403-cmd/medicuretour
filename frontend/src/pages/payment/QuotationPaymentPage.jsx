import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  FileDown,
  Lock,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import MedicalLayout from '@/layouts/MedicalLayout';
import {
  createPaymentOrder,
  fetchQuotationSummary,
  getInvoicePdfUrl,
  loadRazorpayCheckoutScript,
  previewPatientRefund,
  requestPatientInvoices,
  submitPatientRefundRequest,
  verifyRazorpayPayment,
} from '@/services/paymentService';
import './QuotationPaymentPage.scss';

export default function QuotationPaymentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [quoteRefInput, setQuoteRefInput] = useState(searchParams.get('quoteRef') || '');
  const [enquiryRefInput, setEnquiryRefInput] = useState(searchParams.get('enquiryRef') || '');

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [paymentKind, setPaymentKind] = useState('advance');
  const [processing, setProcessing] = useState(false);
  const [verifiedResult, setVerifiedResult] = useState(null);

  const [verifyEmail, setVerifyEmail] = useState('');
  const [invoices, setInvoices] = useState([]);
  const [refundPreview, setRefundPreview] = useState(null);
  const [cancellationStage, setCancellationStage] = useState('before_confirmation');
  const [selectedTxRef, setSelectedTxRef] = useState('');
  const [reasonCategory, setReasonCategory] = useState('schedule_change');
  const [reasonDetails, setReasonDetails] = useState('');
  const [refundBusy, setRefundBusy] = useState(false);
  const [refundMsg, setRefundMsg] = useState('');
  const [refundErr, setRefundErr] = useState('');

  const loadSummary = async (qRef, eRef) => {
    if (!qRef || !eRef) return;
    setLoading(true);
    setErrorMsg('');
    setVerifiedResult(null);
    setInvoices([]);
    setRefundPreview(null);
    setRefundMsg('');
    setRefundErr('');
    try {
      const data = await fetchQuotationSummary({ quoteRef: qRef, enquiryRef: eRef });
      setSummary(data);
      if ((data.paidAmount || 0) > 0 && data.remainingBalance > 0) {
        setPaymentKind('balance');
      } else if (data.advanceAllowed) {
        setPaymentKind('advance');
      } else {
        setPaymentKind('full');
      }
    } catch (err) {
      setSummary(null);
      setErrorMsg(err.message || 'Unable to load quotation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qRef = searchParams.get('quoteRef');
    const eRef = searchParams.get('enquiryRef');
    if (qRef && eRef) {
      loadSummary(qRef, eRef);
    }
  }, [searchParams]);

  const handleLookup = (e) => {
    e.preventDefault();
    if (!quoteRefInput.trim() || !enquiryRefInput.trim()) return;
    setSearchParams({
      quoteRef: quoteRefInput.trim(),
      enquiryRef: enquiryRefInput.trim(),
    });
  };

  const handlePayNow = async () => {
    if (!summary) return;
    setProcessing(true);
    setErrorMsg('');
    try {
      await loadRazorpayCheckoutScript();
      const order = await createPaymentOrder({
        quoteRef: summary.quoteRef,
        enquiryRef: summary.enquiryReferenceId,
        paymentKind,
      });

      const keyId = order.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!keyId) {
        throw new Error('Razorpay public key ID is not configured.');
      }

      const options = {
        key: keyId,
        amount: order.amountSubunits,
        currency: order.currency,
        name: 'MedicureTour',
        description: `Quotation ${summary.quoteRef} (${paymentKind} payment)`,
        order_id: order.orderId,
        notes: {
          quoteRef: summary.quoteRef,
          enquiryRef: summary.enquiryReferenceId,
          paymentKind,
        },
        handler: async (response) => {
          try {
            const verification = await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setVerifiedResult(verification);
            await loadSummary(summary.quoteRef, summary.enquiryReferenceId);
          } catch (verifyErr) {
            setErrorMsg(verifyErr.message || 'Payment signature verification failed.');
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => setProcessing(false),
        },
        theme: { color: '#0e5a9e' },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (failure) => {
        setProcessing(false);
        setErrorMsg(
          failure?.error?.description || 'Payment failed in Razorpay Checkout. No charge captured.'
        );
      });
      rzp.open();
    } catch (err) {
      setProcessing(false);
      setErrorMsg(err.message || 'Unable to initiate Razorpay Checkout.');
    }
  };

  const handleVerifyAccess = async (e) => {
    e.preventDefault();
    if (!summary || !verifyEmail.trim()) return;
    setRefundBusy(true);
    setRefundErr('');
    setRefundMsg('');
    try {
      const [invList, previewData] = await Promise.all([
        requestPatientInvoices({
          quoteRef: summary.quoteRef,
          enquiryRef: summary.enquiryReferenceId,
          email: verifyEmail.trim(),
        }),
        previewPatientRefund({
          quoteRef: summary.quoteRef,
          enquiryRef: summary.enquiryReferenceId,
          email: verifyEmail.trim(),
          cancellationStage,
        }).catch(() => null),
      ]);
      setInvoices(invList);
      setRefundPreview(previewData);
      if (previewData?.refundableTransactions?.length > 0) {
        setSelectedTxRef(previewData.refundableTransactions[0].transactionRef);
      }
    } catch (err) {
      setRefundErr(err.message || 'Verification failed for invoices and refund options.');
    } finally {
      setRefundBusy(false);
    }
  };

  const handleStageChange = async (nextStage) => {
    setCancellationStage(nextStage);
    if (!summary || !verifyEmail.trim()) return;
    try {
      const previewData = await previewPatientRefund({
        quoteRef: summary.quoteRef,
        enquiryRef: summary.enquiryReferenceId,
        email: verifyEmail.trim(),
        cancellationStage: nextStage,
      });
      setRefundPreview(previewData);
    } catch {
      // Keep previous preview if stage re-fetch fails
    }
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!summary || !verifyEmail.trim() || !selectedTxRef) return;
    setRefundBusy(true);
    setRefundErr('');
    setRefundMsg('');
    try {
      const created = await submitPatientRefundRequest({
        quoteRef: summary.quoteRef,
        enquiryRef: summary.enquiryReferenceId,
        email: verifyEmail.trim(),
        transactionRef: selectedTxRef,
        cancellationStage,
        reasonCategory,
        reasonDetails: reasonDetails.trim(),
      });
      setRefundMsg(
        `Cancellation & refund request ${created.refundRequestRef} submitted (Estimated refundable: ${created.currency} ${created.calculatedRefundableAmount.toLocaleString()}). Coordinator review is required before refund execution.`
      );
      setReasonDetails('');
    } catch (err) {
      setRefundErr(err.message || 'Unable to submit cancellation/refund request.');
    } finally {
      setRefundBusy(false);
    }
  };

  const isFullyPaid = summary?.paymentStatus === 'fully_paid' || summary?.remainingBalance === 0;
  const hasPaidAdvance = (summary?.paidAmount || 0) > 0 && !isFullyPaid;

  return (
    <MedicalLayout>
      <Helmet>
        <title>Quotation Payment | MedicureTour</title>
      </Helmet>

      <section className="med-section med-section--soft">
        <div className="container pay-shell">
          <div className="pay-header">
            <span className="med-eyebrow">SECURE QUOTATION PAYMENT</span>
            <h1 className="med-title">Review Coordinated Quote &amp; Pay via Razorpay</h1>
            <p className="med-subtitle">
              Payments apply strictly to coordinator-reviewed quotations covering treatment,
              coordination, medical visa support, and travel logistics.
            </p>
          </div>

          <form className="med-card pay-lookup" onSubmit={handleLookup}>
            <div className="pay-lookup__fields">
              <label>
                <span>Quotation Reference</span>
                <input
                  type="text"
                  placeholder="e.g. QT-1234567890"
                  value={quoteRefInput}
                  onChange={(e) => setQuoteRefInput(e.target.value)}
                  required
                />
              </label>
              <label>
                <span>Enquiry Reference</span>
                <input
                  type="text"
                  placeholder="e.g. MED-123456789012"
                  value={enquiryRefInput}
                  onChange={(e) => setEnquiryRefInput(e.target.value)}
                  required
                />
              </label>
            </div>
            <button type="submit" className="med-btn med-btn--primary" disabled={loading}>
              {loading ? 'Loading Quote...' : 'Load Quotation'}
            </button>
          </form>

          {errorMsg && (
            <div className="med-card pay-alert pay-alert--error">
              <AlertCircle size={18} />
              <span>{errorMsg}</span>
            </div>
          )}

          {verifiedResult && (
            <div className="med-card pay-alert pay-alert--success">
              <CheckCircle2 size={20} />
              <div className="pay-alert__body">
                <span>
                  <strong>Payment Verified</strong> — Transaction{' '}
                  <code>{verifiedResult.transactionRef}</code> confirmed by server. Current status:{' '}
                  <strong>{verifiedResult.paymentStatus}</strong>.
                </span>
                {verifiedResult.invoiceNumber && verifiedResult.invoiceDownloadToken && (
                  <a
                    className="med-btn med-btn--outline pay-invoice-link"
                    href={getInvoicePdfUrl(
                      verifiedResult.invoiceNumber,
                      verifiedResult.invoiceDownloadToken
                    )}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileDown size={15} />
                    <span>Download Invoice ({verifiedResult.invoiceNumber})</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {summary && (
            <div className="pay-grid">
              <div className="med-card pay-breakdown">
                <div className="pay-breakdown__top">
                  <div>
                    <span className="med-badge">{summary.enquiryType.toUpperCase()} QUOTE</span>
                    <h2>Quotation {summary.quoteRef}</h2>
                    <p>Enquiry Ref: {summary.enquiryReferenceId}</p>
                  </div>
                  <span className="med-badge med-badge--teal">
                    {summary.paymentStatus.replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="pay-table-wrap">
                  <table className="pay-table">
                    <thead>
                      <tr>
                        <th>Category</th>
                        <th>Description</th>
                        <th>Qty</th>
                        <th>Subtotal ({summary.currency})</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.lineItems.map((item, idx) => (
                        <tr key={`${item.category}-${idx}`}>
                          <td>{item.category.replace(/_/g, ' ')}</td>
                          <td>{item.description}</td>
                          <td>{item.quantity}</td>
                          <td>{(item.quantity * item.unitAmount).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pay-totals">
                  <div>
                    <span>Total Coordinated Quote</span>
                    <strong>
                      {summary.currency} {summary.totalAmount.toLocaleString()}
                    </strong>
                  </div>
                  <div>
                    <span>Paid So Far</span>
                    <strong>
                      {summary.currency} {summary.paidAmount.toLocaleString()}
                    </strong>
                  </div>
                  <div className="pay-totals__balance">
                    <span>Remaining Balance</span>
                    <strong>
                      {summary.currency} {summary.remainingBalance.toLocaleString()}
                    </strong>
                  </div>
                </div>
              </div>

              <aside className="med-card pay-action-card">
                <h3>Choose Payment Option</h3>
                {isFullyPaid ? (
                  <div className="pay-paid-box">
                    <CheckCircle2 size={32} color="#1b8a82" />
                    <p>This quotation is fully paid. Thank you.</p>
                    <Link to="/services/medical-travel-logistics" className="med-btn med-btn--outline">
                      Return to Medical Overview
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="pay-options">
                      {!hasPaidAdvance && summary.advanceAllowed && (
                        <label className={`pay-option ${paymentKind === 'advance' ? 'is-selected' : ''}`}>
                          <input
                            type="radio"
                            name="paymentKind"
                            value="advance"
                            checked={paymentKind === 'advance'}
                            onChange={() => setPaymentKind('advance')}
                          />
                          <div>
                            <strong>Advance Payment ({summary.advancePercentage}%)</strong>
                            <span>
                              {summary.currency} {summary.advanceAmount.toLocaleString()}
                            </span>
                          </div>
                        </label>
                      )}

                      {!hasPaidAdvance && (
                        <label className={`pay-option ${paymentKind === 'full' ? 'is-selected' : ''}`}>
                          <input
                            type="radio"
                            name="paymentKind"
                            value="full"
                            checked={paymentKind === 'full'}
                            onChange={() => setPaymentKind('full')}
                          />
                          <div>
                            <strong>Full Payment (100%)</strong>
                            <span>
                              {summary.currency} {summary.totalAmount.toLocaleString()}
                            </span>
                          </div>
                        </label>
                      )}

                      {hasPaidAdvance && (
                        <label className={`pay-option ${paymentKind === 'balance' ? 'is-selected' : ''}`}>
                          <input
                            type="radio"
                            name="paymentKind"
                            value="balance"
                            checked={paymentKind === 'balance'}
                            onChange={() => setPaymentKind('balance')}
                          />
                          <div>
                            <strong>Remaining Balance</strong>
                            <span>
                              {summary.currency} {summary.remainingBalance.toLocaleString()}
                            </span>
                          </div>
                        </label>
                      )}
                    </div>

                    <button
                      type="button"
                      className="med-btn med-btn--primary"
                      style={{ width: '100%', padding: '13px 20px' }}
                      onClick={handlePayNow}
                      disabled={processing}
                    >
                      <CreditCard size={17} />
                      <span>{processing ? 'Processing...' : 'Pay Securely With Razorpay'}</span>
                    </button>

                    <div className="pay-security-notes">
                      <span>
                        <Lock size={14} /> Amounts calculated &amp; verified server-side.
                      </span>
                      <span>
                        <ShieldCheck size={14} /> Payment does not auto-book hospital appointments;
                        coordinators confirm final schedules directly.
                      </span>
                    </div>
                  </>
                )}
              </aside>
            </div>
          )}

          {summary && (summary.paidAmount > 0 || summary.paymentStatus !== 'unpaid') && (
            <section className="med-card pay-postcare">
              <div className="pay-postcare__head">
                <div>
                  <span className="med-eyebrow">INVOICES &amp; CANCELLATION SUPPORT</span>
                  <h3>Download Payment Invoices or Request Cancellation / Refund</h3>
                  <p>
                    Verify the email address used during enquiry submission to securely download
                    PDF invoices or submit a coordinator-reviewed refund request without login.
                  </p>
                </div>
              </div>

              <form className="pay-postcare__verify" onSubmit={handleVerifyAccess}>
                <input
                  type="email"
                  placeholder="Registered enquiry email address"
                  value={verifyEmail}
                  onChange={(e) => setVerifyEmail(e.target.value)}
                  required
                />
                <button type="submit" className="med-btn med-btn--primary" disabled={refundBusy}>
                  {refundBusy ? 'Verifying...' : 'Verify Email & Load Invoices'}
                </button>
              </form>

              {refundErr && (
                <div className="pay-alert pay-alert--error">
                  <AlertCircle size={17} />
                  <span>{refundErr}</span>
                </div>
              )}

              {refundMsg && (
                <div className="pay-alert pay-alert--success">
                  <CheckCircle2 size={17} />
                  <span>{refundMsg}</span>
                </div>
              )}

              {invoices.length > 0 && (
                <div className="pay-invoices-list">
                  <h4>Verified Invoices</h4>
                  <div className="pay-invoices-grid">
                    {invoices.map((inv) => (
                      <div key={inv.invoiceNumber} className="pay-invoice-item">
                        <div>
                          <strong>{inv.invoiceNumber}</strong>
                          <span>
                            {inv.invoiceType.toUpperCase()} • {inv.currency}{' '}
                            {inv.amountPaid.toLocaleString()} ({inv.status})
                          </span>
                        </div>
                        <a
                          href={getInvoicePdfUrl(inv.invoiceNumber, inv.downloadToken)}
                          target="_blank"
                          rel="noreferrer"
                          className="med-btn med-btn--outline"
                        >
                          <FileDown size={15} />
                          <span>PDF</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {refundPreview?.refundableTransactions?.length > 0 && (
                <form className="pay-refund-form" onSubmit={handleRefundSubmit}>
                  <h4>
                    <RotateCcw size={16} /> Request Cancellation / Refund
                  </h4>
                  <p className="pay-refund-policy">{refundPreview.policySummary}</p>

                  <div className="pay-refund-grid">
                    <label>
                      <span>Payment Transaction</span>
                      <select
                        value={selectedTxRef}
                        onChange={(e) => setSelectedTxRef(e.target.value)}
                      >
                        {refundPreview.refundableTransactions.map((tx) => (
                          <option key={tx.transactionRef} value={tx.transactionRef}>
                            {tx.transactionRef} ({tx.paymentKind} — {tx.currency}{' '}
                            {tx.capturedAmount.toLocaleString()})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      <span>Cancellation Stage</span>
                      <select
                        value={cancellationStage}
                        onChange={(e) => handleStageChange(e.target.value)}
                      >
                        <option value="before_confirmation">Before Hospital Confirmation</option>
                        <option value="after_confirmation">After Hospital Confirmation</option>
                        <option value="within_notice_window">Within 48h Notice Window</option>
                        <option value="post_arrival">Post-Arrival Cancellation</option>
                      </select>
                    </label>

                    <label>
                      <span>Reason Category</span>
                      <select
                        value={reasonCategory}
                        onChange={(e) => setReasonCategory(e.target.value)}
                      >
                        <option value="schedule_change">Schedule Change</option>
                        <option value="medical_advisory">Medical Advisory</option>
                        <option value="visa_delay">Visa Delay / Refusal</option>
                        <option value="travel_disruption">Travel Disruption</option>
                        <option value="duplicate_payment">Duplicate Payment</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                  </div>

                  {refundPreview.refundableTransactions
                    .filter((tx) => tx.transactionRef === selectedTxRef)
                    .map((tx) => (
                      <div key={tx.transactionRef} className="pay-refund-estimate">
                        Estimated Refundable (after policy &amp; non-refundable fees):{' '}
                        <strong>
                          {tx.currency} {tx.calculatedRefundableAmount.toLocaleString()}
                        </strong>{' '}
                        (Deduction: {tx.currency} {tx.cancellationFeeAmount.toLocaleString()})
                      </div>
                    ))}

                  <label className="pay-refund-notes">
                    <span>Cancellation Details (avoid sensitive medical records)</span>
                    <textarea
                      rows={3}
                      minLength={10}
                      maxLength={1000}
                      placeholder="Briefly describe your cancellation reason..."
                      value={reasonDetails}
                      onChange={(e) => setReasonDetails(e.target.value)}
                      required
                    />
                  </label>

                  <button type="submit" className="med-btn med-btn--primary" disabled={refundBusy}>
                    {refundBusy ? 'Submitting...' : 'Submit Cancellation / Refund Request'}
                  </button>
                </form>
              )}
            </section>
          )}
        </div>
      </section>
    </MedicalLayout>
  );
}
