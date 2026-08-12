import {
  MPESA_ACCOUNT_REF,
  MPESA_BUSINESS_NAME,
  MPESA_PAYBILL_NUMBER,
  MPESA_PAYMENT_TYPE,
  MPESA_POCHI_NUMBER,
  MPESA_TILL_NUMBER,
} from "./config";

/**
 * M-Pesa confirmation-code handling for the manual "pay then paste the code"
 * checkout. Safaricom confirmation codes are short uppercase alphanumeric
 * strings (typically 10 chars, e.g. "QKJ98XYZ12"). We accept 8–12 uppercase
 * alphanumerics to be tolerant of formatting while still catching typos and
 * empty/garbage input.
 */
export const MPESA_CODE_PATTERN = /^[A-Z0-9]{8,12}$/;

/** Strip spaces/punctuation and upper-case, so "qkj 98xyz" -> "QKJ98XYZ". */
export function normalizeMpesaCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** True when `raw` normalizes to a plausible M-Pesa confirmation code. */
export function isValidMpesaCode(raw: string): boolean {
  return MPESA_CODE_PATTERN.test(normalizeMpesaCode(raw));
}

export interface MpesaPayment {
  /** The normalized confirmation code the customer pasted in. */
  code: string;
}

/** Resolved, display-ready payment target derived from config. */
export interface MpesaTarget {
  type: "pochi" | "till" | "paybill";
  businessName: string;
  /**
   * The label to show next to `number` — e.g. "Pochi la Biashara (Send Money)",
   * "Till Number", or "Paybill Number".
   */
  numberLabel: string;
  /** The pochi phone, till, or paybill number the customer pays to. */
  number: string;
  /** Account reference (Paybill only; undefined for Till/Pochi). */
  accountRef?: string;
  /** Short, human how-to-pay instruction for the payment screen. */
  howTo: string;
}

/** Builds the payment-target details shown on the checkout payment screen. */
export function mpesaTarget(): MpesaTarget {
  if (MPESA_PAYMENT_TYPE === "paybill") {
    return {
      type: "paybill",
      businessName: MPESA_BUSINESS_NAME,
      numberLabel: "Paybill Number",
      number: MPESA_PAYBILL_NUMBER,
      accountRef: MPESA_ACCOUNT_REF,
      howTo: "M-Pesa → Lipa na M-Pesa → Pay Bill",
    };
  }
  if (MPESA_PAYMENT_TYPE === "till") {
    return {
      type: "till",
      businessName: MPESA_BUSINESS_NAME,
      numberLabel: "Till Number (Buy Goods)",
      number: MPESA_TILL_NUMBER,
      howTo: "M-Pesa → Lipa na M-Pesa → Buy Goods & Services",
    };
  }
  return {
    type: "pochi",
    businessName: MPESA_BUSINESS_NAME,
    numberLabel: "Pochi la Biashara (Send Money)",
    number: MPESA_POCHI_NUMBER,
    howTo: "M-Pesa → Send Money → to this number",
  };
}
