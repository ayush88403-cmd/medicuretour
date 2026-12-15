const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';

export function isConfiguredWeb3FormsKey(rawKey) {
  const key = String(rawKey || '').trim();
  if (!key) return false;
  if (key.startsWith('YOUR_') || key.includes('PLACEHOLDER')) return false;
  return key.length >= 16;
}

function createInquiryConfirmationCode(prefix = 'MT') {
  const ts = Date.now().toString().slice(-6);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${ts}${rand}`;
}

/**
 * Delivers basic text enquiries to the agency inbox via Web3Forms.
 * Medical reports and diagnostic files are NEVER submitted through Web3Forms;
 * coordinators arrange a separate secure channel after initial contact.
 */
export async function submitToWeb3Forms({
  prefix = 'MT',
  subject,
  fromName,
  email,
  fields = {},
  botcheck = false,
  accessKeyOverride = null,
  fetchImpl = globalThis.fetch,
}) {
  if (botcheck) {
    throw new Error('Automated submission rejected.');
  }

  const accessKey =
    accessKeyOverride !== null
      ? accessKeyOverride
      : import.meta?.env?.VITE_WEB3FORMS_ACCESS_KEY;

  if (!isConfiguredWeb3FormsKey(accessKey)) {
    throw new Error(
      'Web3Forms access key is not configured yet (VITE_WEB3FORMS_ACCESS_KEY placeholder is set). Please configure the live key or contact us directly.'
    );
  }

  const cleanFields = {};
  for (const [k, v] of Object.entries(fields || {})) {
    // Defense in depth: never serialize File / Blob objects into Web3Forms payloads
    if (typeof File !== 'undefined' && v instanceof File) continue;
    if (typeof Blob !== 'undefined' && v instanceof Blob) continue;
    if (v !== undefined && v !== null && String(v).trim() !== '') {
      cleanFields[k] = String(v).trim();
    }
  }

  const confirmationRef = createInquiryConfirmationCode(prefix);

  const payload = {
    access_key: String(accessKey).trim(),
    subject: `${subject} [${confirmationRef}]`,
    from_name: String(fromName || 'MedicureTour Visitor').trim(),
    replyto: String(email || '').trim(),
    botcheck: false,
    enquiry_reference: confirmationRef,
    ...cleanFields,
  };

  const response = await fetchImpl(WEB3FORMS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data?.success) {
    throw new Error(
      data?.message || 'Unable to deliver enquiry through Web3Forms right now. Please try again.'
    );
  }

  return {
    ok: true,
    channel: 'web3forms',
    referenceId: confirmationRef,
    message: data.message || 'Enquiry delivered successfully.',
  };
}
