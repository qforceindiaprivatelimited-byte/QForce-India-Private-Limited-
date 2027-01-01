export type TenantRole = 'admin' | 'hr' | 'accountant' | 'supervisor' | 'employee';
export type PlanId = 'starter' | 'growth' | 'enterprise';
export type BillingCycle = 'monthly' | 'annual';
export type TenantStatus = 'trial' | 'active' | 'past_due' | 'suspended';
export type Department = 'Security' | 'Facility' | 'Technical' | 'Operations' | 'Admin';
export type ShiftType = 'Day' | 'Night' | 'General';
export type AttendanceStatus = 'present' | 'half_day' | 'absent' | 'reliever';
export type PayrollStatus = 'draft' | 'processed' | 'locked';
export type SlipStatus = 'draft' | 'published' | 'paid';
export type InvoiceStatus = 'pending' | 'paid' | 'overdue' | 'void';

export interface SubscriptionPlan {
  planId: PlanId;
  name: string;
  description?: string;
  monthlyPrice: number;
  annualPrice: number;
  employeeLimit: number;
  siteLimit: number;
  features: string[];
  active: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  tenantId: string;
  role: TenantRole;
  employeeId?: string;
  inviteId?: string;
  status: 'active' | 'suspended';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TenantRecord {
  tenantId: string;
  companyName: string;
  ownerUid: string;
  ownerEmail: string;
  phone?: string;
  city: string;
  state: string;
  address?: string;
  psaraLicense?: string;
  gstNumber?: string;
  pfCode?: string;
  esiCode?: string;
  employeeLimit: number;
  planId: PlanId;
  billingCycle: BillingCycle;
  status: TenantStatus;
  subscriptionEnd?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TenantInvite {
  inviteId: string;
  tenantId: string;
  companyName: string;
  email: string;
  role: TenantRole;
  employeeId?: string;
  status: 'pending' | 'accepted' | 'revoked';
  invitedByUid: string;
  acceptedByUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteRecord {
  siteId: string;
  tenantId: string;
  name: string;
  clientName: string;
  city: string;
  address?: string;
  shiftPattern: string;
  geoLat?: number;
  geoLng?: number;
  geofenceMeters?: number;
  headcount: number;
  status: 'active' | 'inactive';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EmployeeRecord {
  employeeId: string;
  tenantId: string;
  userId?: string;
  empCode: string;
  fullName: string;
  phone?: string;
  email?: string;
  designation: string;
  department: Department;
  siteId?: string;
  siteName?: string;
  monthlyBasic: number;
  monthlyHra: number;
  monthlyOtherAllowance: number;
  pfApplicable: boolean;
  esiApplicable: boolean;
  ptApplicable: boolean;
  overtimeHourlyRate: number;
  relieverDailyRate: number;
  uanNumber?: string;
  esiNumber?: string;
  bankLast4?: string;
  status: 'active' | 'inactive' | 'on_leave';
  joinedDate: string;
  uniqueCardId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EmployeeEnrollmentRecord {
  employeeId: string;
  tenantId: string;
  uniqueCardId: string;
  fullNameAsPerAadhaar: string;
  dob?: string;
  parentName?: string;
  mobile: string;
  email?: string;
  designation: string;
  monthlySalary: number;
  aadhaarNumber?: string;
  panNumber?: string;
  pvcDetails?: string;
  presentAddress?: string;
  permanentAddress?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  previousCompanyRef?: string;
  education?: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  uanNumber?: string;
  esicNumber?: string;
  hasPassPhoto?: boolean;
  hasAadhaarFront?: boolean;
  hasAadhaarBack?: boolean;
  hasPanPhoto?: boolean;
  hasPvcPhoto?: boolean;
  hasBankCheque?: boolean;
  hasEmployeeSignature?: boolean;
  termsAccepted: boolean;
  termsAcceptedDate?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const AUTHORISED_SEAL_IMAGE =
  '/assets/aistudio/WhatsApp_Image_2026-12-29_at_7.20.22_PM_db5578ed.jpeg';

export const ENROLLMENT_TERMS = [
  'I shall report for duty on time and perform my assigned duties honestly, sincerely, and professionally.',
  'I shall wear the prescribed company uniform, identity card, and safety equipment while on duty and maintain proper grooming at all times.',
  'Unauthorized absence from duty, habitual late attendance, or failure to report for duty without prior approval may result in disciplinary action. A penalty of ₹1,000/- may be imposed as per Company policy.',
  'Violation of any Company policy, client instructions, or these Terms & Conditions may result in counselling, warning, suspension, transfer, removal from the site, termination of employment, and a penalty of ₹3,000/- as per Company policy.',
  'Sleeping on duty or negligence during duty hours is strictly prohibited. Any employee found sleeping on duty or negligent in performing assigned duties may be subject to disciplinary action, and a penalty of ₹1,000/- may be imposed as per Company policy.',
  'If I leave my job without serving the required one (1) month notice period or without informing the Company, my salary and final settlement may be withheld or adjusted as per Company policy.',
] as const;

export function generateUniqueCardId(companyName: string, seqNumber: number): string {
  const initials = companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
    .replace(/[^A-Z0-9]/g, '') || 'QFI';
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `${initials}-${year}-${String(seqNumber).padStart(4, '0')}-${suffix}`;
}

export interface AttendanceRecord {
  attendanceId: string;
  tenantId: string;
  employeeId: string;
  employeeName: string;
  userId: string;
  siteId?: string;
  siteName?: string;
  date: string;
  shift: ShiftType;
  status: AttendanceStatus;
  checkInTime: string;
  checkOutTime?: string;
  checkInLat?: number;
  checkInLng?: number;
  checkOutLat?: number;
  checkOutLng?: number;
  overtimeHours: number;
  isReliever: boolean;
  notes?: string;
  verifiedByUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PayrollRunRecord {
  runId: string;
  tenantId: string;
  month: string;
  status: PayrollStatus;
  totalEmployees: number;
  totalGross: number;
  totalEmployeePf: number;
  totalEmployerPf: number;
  totalEmployeeEsi: number;
  totalEmployerEsi: number;
  totalPt: number;
  totalOvertime: number;
  totalRelieverPay: number;
  totalNetPay: number;
  processedByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SalarySlipRecord {
  slipId: string;
  tenantId: string;
  runId: string;
  month: string;
  employeeId: string;
  empCode: string;
  employeeName: string;
  designation?: string;
  siteName?: string;
  userId?: string;
  daysPresent: number;
  overtimeHours: number;
  relieverShifts: number;
  basicEarned: number;
  hraEarned: number;
  otherAllowance: number;
  overtimePay: number;
  relieverPay: number;
  grossEarnings: number;
  pfEmployee: number;
  pfEmployer: number;
  esiEmployee: number;
  esiEmployer: number;
  ptDeduction: number;
  otherDeductions: number;
  totalDeductions: number;
  netPay: number;
  status: SlipStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InvoiceRecord {
  invoiceId: string;
  tenantId: string;
  companyName: string;
  planId: PlanId;
  billingCycle: BillingCycle;
  amount: number;
  currency: 'INR';
  status: InvoiceStatus;
  periodStart: string;
  periodEnd: string;
  paymentRef?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const MAX_LEN = {
  id: 128,
  companyName: 120,
  email: 160,
  phone: 24,
  city: 80,
  state: 80,
  address: 260,
  shortName: 100,
  designation: 80,
  notes: 240,
} as const;

export const DEFAULT_PLANS: SubscriptionPlan[] = [
  {
    planId: 'starter',
    name: 'Starter',
    description: 'Ideal for growing security agencies & boutique FM firms.',
    monthlyPrice: 2999,
    annualPrice: 29990,
    employeeLimit: 50,
    siteLimit: 10,
    features: [
      'Up to 50 active employees',
      '10 client sites & shift logs',
      'Mobile GPS attendance PWA (Android/iOS)',
      'PF, ESI, PT & salary slip generation',
      'Strict multi-tenant cloud isolation',
    ],
    active: true,
  },
  {
    planId: 'growth',
    name: 'Growth',
    description: 'Built for multi-site operations with reliever pools & OT tracking.',
    monthlyPrice: 7499,
    annualPrice: 74990,
    employeeLimit: 250,
    siteLimit: 50,
    features: [
      'Up to 250 active employees',
      '50 client sites with geofence coords',
      'Overtime & reliever duty payout engine',
      'All 5 RBAC roles (Admin, HR, Accounts, Sup, Staff)',
      'Printable salary slips & statutory exports',
    ],
    active: true,
  },
  {
    planId: 'enterprise',
    name: 'Enterprise',
    description: 'Full-scale pan-India ERP for large security & IFM providers.',
    monthlyPrice: 18999,
    annualPrice: 189990,
    employeeLimit: 2000,
    siteLimit: 500,
    features: [
      'Up to 2,000 active employees',
      '500 client sites & branch management',
      'Dedicated onboarding & custom ERP domain',
      'Audit-ready PF/ESI/PT payroll locking',
      'Priority SLA & multi-company governance',
    ],
    active: true,
  },
];

export function sanitizeId(input: string, prefix = 'id'): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  return cleaned || `${prefix}_${Date.now()}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
}

export function computeStatutoryPayroll(input: {
  monthlyBasic: number;
  monthlyHra: number;
  monthlyOtherAllowance: number;
  daysPresent: number;
  totalDaysInMonth: number;
  overtimeHours: number;
  overtimeHourlyRate: number;
  relieverShifts: number;
  relieverDailyRate: number;
  pfApplicable: boolean;
  esiApplicable: boolean;
  ptApplicable: boolean;
  otherDeductions?: number;
}) {
  const ratio =
    input.totalDaysInMonth > 0
      ? Math.max(0, Math.min(1, input.daysPresent / input.totalDaysInMonth))
      : 1;

  const basicEarned = Math.round(input.monthlyBasic * ratio);
  const hraEarned = Math.round(input.monthlyHra * ratio);
  const otherAllowance = Math.round(input.monthlyOtherAllowance * ratio);
  const overtimePay = Math.round(Math.max(0, input.overtimeHours) * Math.max(0, input.overtimeHourlyRate));
  const relieverPay = Math.round(Math.max(0, input.relieverShifts) * Math.max(0, input.relieverDailyRate));

  const grossEarnings = basicEarned + hraEarned + otherAllowance + overtimePay + relieverPay;

  // Indian statutory PF: 12% employee / 12% employer on basic capped at ₹15,000
  const pfWage = Math.min(basicEarned, 15000);
  const pfEmployee = input.pfApplicable ? Math.round(pfWage * 0.12) : 0;
  const pfEmployer = input.pfApplicable ? Math.round(pfWage * 0.12) : 0;

  // Indian statutory ESIC: 0.75% employee / 3.25% employer when gross <= ₹21,000
  const esiEligible = input.esiApplicable && grossEarnings > 0 && grossEarnings <= 21000;
  const esiEmployee = esiEligible ? Math.ceil(grossEarnings * 0.0075) : 0;
  const esiEmployer = esiEligible ? Math.ceil(grossEarnings * 0.0325) : 0;

  // Karnataka Professional Tax slab: ₹200/month when gross >= ₹25,000
  const ptDeduction = input.ptApplicable && grossEarnings >= 25000 ? 200 : 0;
  const otherDeductions = Math.round(Math.max(0, input.otherDeductions || 0));

  const totalDeductions = pfEmployee + esiEmployee + ptDeduction + otherDeductions;
  const netPay = Math.max(0, grossEarnings - totalDeductions);

  return {
    basicEarned,
    hraEarned,
    otherAllowance,
    overtimePay,
    relieverPay,
    grossEarnings,
    pfEmployee,
    pfEmployer,
    esiEmployee,
    esiEmployer,
    ptDeduction,
    otherDeductions,
    totalDeductions,
    netPay,
  };
}

export type BillingDocType = 'quotation' | 'invoice' | 'credit_note' | 'debit_note';
export type BillingDocStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export interface BillingDocRecord {
  docId: string;
  tenantId: string;
  type: BillingDocType;
  docNumber: string;
  clientName: string;
  clientGstin?: string;
  siteName?: string;
  issueDate: string;
  dueDate?: string;
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  recurring: boolean;
  status: BillingDocStatus;
  notes?: string;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeaveRequestRecord {
  leaveId: string;
  tenantId: string;
  type: 'leave' | 'exit';
  employeeId: string;
  employeeName: string;
  fromDate: string;
  toDate?: string;
  reason: string;
  noticeServedDays?: number;
  settlementNote?: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  requestedByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type FinanceCategory = 'income' | 'expense' | 'asset' | 'liability';
export type PaymentMode = 'Bank' | 'Cash' | 'UPI' | 'Cheque';

export interface FinanceEntryRecord {
  entryId: string;
  tenantId: string;
  category: FinanceCategory;
  accountHead: string;
  paymentMode: PaymentMode;
  date: string;
  amount: number;
  reference?: string;
  description?: string;
  createdByUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PatrolCheckpointRecord {
  checkpointId: string;
  tenantId: string;
  siteId?: string;
  siteName?: string;
  label: string;
  zone?: string;
  qrCodeValue: string;
  status: 'active' | 'inactive';
  lastScannedAt?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PatrolScanRecord {
  scanId: string;
  tenantId: string;
  checkpointId: string;
  checkpointLabel?: string;
  siteName?: string;
  guardUid: string;
  guardName: string;
  date: string;
  scanTime: string;
  status: 'ok' | 'alert';
  alertNote?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | undefined | null)[][]
): void {
  const escape = (val: string | number | boolean | undefined | null) => {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };
  const csv = [
    headers.map(escape).join(','),
    ...rows.map((r) => r.map(escape).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
