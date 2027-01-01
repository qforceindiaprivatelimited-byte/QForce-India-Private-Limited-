import { useState } from 'react';
import { CheckCircle2, FileText, IdCard, Printer, QrCode, ShieldCheck, X } from 'lucide-react';
import { COMPANY_INFO } from '../../data/siteData';
import type { EnrollmentMedia } from '../../lib/enrollmentStorage';
import {
  AUTHORISED_SEAL_IMAGE,
  ENROLLMENT_TERMS,
  formatINR,
  type EmployeeEnrollmentRecord,
  type EmployeeRecord,
  type TenantRecord,
} from '../../types/erp';

interface EmployeeEnrollmentCardModalProps {
  tenant: TenantRecord;
  employee: EmployeeRecord;
  enrollment: EmployeeEnrollmentRecord | null;
  media: EnrollmentMedia | null;
  initialTab?: 'id_card' | 'enrollment_form';
  onClose: () => void;
}

export function EmployeeEnrollmentCardModal({
  tenant,
  employee,
  enrollment,
  media,
  initialTab = 'id_card',
  onClose,
}: EmployeeEnrollmentCardModalProps) {
  const [tab, setTab] = useState<'id_card' | 'enrollment_form'>(initialTab);
  const cardId =
    enrollment?.uniqueCardId || employee.uniqueCardId || employee.empCode;
  const fullName = enrollment?.fullNameAsPerAadhaar || employee.fullName;
  const mobile = enrollment?.mobile || employee.phone || '—';
  const email = enrollment?.email || employee.email || '—';
  const designation = enrollment?.designation || employee.designation;
  const monthlySalary =
    enrollment?.monthlySalary ??
    employee.monthlyBasic + employee.monthlyHra + employee.monthlyOtherAllowance;

  const validTill = (() => {
    const d = new Date(employee.joinedDate || Date.now());
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  })();

  return (
    <div className="fixed inset-0 z-50 bg-[#021540]/75 flex items-center justify-center p-3 sm:p-5 print:static print:bg-white print:p-0">
      <div className="bg-white w-full max-w-4xl max-h-[94vh] flex flex-col border border-[#e4e8f0] shadow-2xl print:max-h-none print:shadow-none print:border-0">
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-[#e4e8f0] flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('id_card')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold cursor-pointer ${
                tab === 'id_card'
                  ? 'bg-[#032162] text-white'
                  : 'bg-[#f4f6fa] text-[#35435d] hover:bg-[#e8edf6]'
              }`}
            >
              <IdCard className="w-4 h-4" />
              <span>Unique ID Card</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('enrollment_form')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold cursor-pointer ${
                tab === 'enrollment_form'
                  ? 'bg-[#96051E] text-white'
                  : 'bg-[#f4f6fa] text-[#35435d] hover:bg-[#e8edf6]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Enrollment Form</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-[#128c4b] hover:bg-[#0f743e] text-white text-[13px] font-semibold px-4 py-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 text-[#5a677e] hover:text-[#0a1a3a] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 bg-[#f4f6fa] print:bg-white print:p-0">
          {tab === 'id_card' ? (
            <div className="space-y-4">
              <div className="text-center print:hidden">
                <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#128c4b]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Unique Employee ID Card auto-generated on onboarding</span>
                </p>
              </div>

              {/* Front & Back ID Card Side by Side */}
              <div className="grid md:grid-cols-2 gap-6 max-w-[740px] mx-auto">
                {/* FRONT */}
                <div className="bg-white border-2 border-[#032162] overflow-hidden shadow-lg flex flex-col">
                  <div className="bg-[#021540] px-4 py-3 flex items-center justify-between gap-2">
                    <div className="bg-white px-2.5 py-1">
                      <img
                        src={COMPANY_INFO.logo}
                        alt={tenant.companyName}
                        className="h-7 w-auto object-contain"
                      />
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#f1a8b7]">
                        Employee ID Card
                      </div>
                      <div className="text-[11px] font-bold text-white">
                        {tenant.city}, {tenant.state}
                      </div>
                    </div>
                  </div>
                  <div className="h-1.5 bg-[#96051E]" />

                  <div className="p-5 flex-1 flex flex-col items-center text-center">
                    <div className="w-28 h-32 border-2 border-[#032162] bg-[#f4f6fa] overflow-hidden flex items-center justify-center">
                      {media?.passPhoto ? (
                        <img
                          src={media.passPhoto}
                          alt={fullName}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span className="text-[11px] font-semibold text-[#5a677e] px-2">
                          Passport Photo
                        </span>
                      )}
                    </div>

                    <div className="mt-3 inline-block bg-[#032162] text-white text-[12px] font-extrabold tracking-[0.06em] px-3 py-1 tabular-nums">
                      {cardId}
                    </div>

                    <h3 className="mt-2.5 text-[19px] font-extrabold text-[#032162] leading-tight">
                      {fullName}
                    </h3>
                    <p className="text-[13px] font-bold text-[#96051E] uppercase tracking-wide mt-0.5">
                      {designation}
                    </p>
                    <p className="text-[12px] text-[#5a677e] mt-0.5">
                      {employee.department} · {employee.siteName || tenant.companyName}
                    </p>

                    <div className="mt-4 w-full grid grid-cols-2 gap-2 text-left text-[11px] bg-[#f4f6fa] p-3 border border-[#e4e8f0]">
                      <div>
                        <span className="text-[#5a677e] block">Emp Code</span>
                        <strong className="text-[#0a1a3a]">{employee.empCode}</strong>
                      </div>
                      <div>
                        <span className="text-[#5a677e] block">Date of Birth</span>
                        <strong className="text-[#0a1a3a] tabular-nums">
                          {enrollment?.dob || '—'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#5a677e] block">Mobile</span>
                        <strong className="text-[#0a1a3a] tabular-nums">{mobile}</strong>
                      </div>
                      <div>
                        <span className="text-[#5a677e] block">Valid Till</span>
                        <strong className="text-[#0a1a3a] tabular-nums">{validTill}</strong>
                      </div>
                    </div>

                    <div className="mt-4 w-full flex items-end justify-between gap-2 pt-2">
                      <div className="text-left">
                        <div className="text-[9.5px] font-bold uppercase text-[#5a677e]">
                          Employee Sign
                        </div>
                        <div className="h-9 w-24 border-b border-[#9aa6bc] flex items-end justify-center">
                          {media?.employeeSignature && (
                            <img
                              src={media.employeeSignature}
                              alt="Employee signature"
                              className="max-h-8 max-w-full object-contain"
                            />
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <img
                          src={AUTHORISED_SEAL_IMAGE}
                          alt="Authorised Signature and Seal"
                          className="h-14 w-14 object-contain ml-auto mix-blend-multiply"
                        />
                        <div className="text-[9px] font-bold uppercase text-[#032162]">
                          Authorised Sign &amp; Seal
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-[#021540] text-white text-[10px] font-semibold text-center py-1.5 tracking-[0.08em] uppercase">
                    PSARA Licenced · ISO 9001-2015 Certified
                  </div>
                </div>

                {/* BACK */}
                <div className="bg-white border-2 border-[#032162] overflow-hidden shadow-lg flex flex-col">
                  <div className="bg-[#032162] px-4 py-3 text-white flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-[0.1em]">
                      Official Identity Details
                    </span>
                    <ShieldCheck className="w-4 h-4 text-[#f1a8b7]" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between text-[12px] space-y-4">
                    <div className="space-y-2.5">
                      <div>
                        <span className="text-[#5a677e] text-[10.5px] uppercase font-bold block">
                          Father / Mother Name
                        </span>
                        <strong className="text-[#0a1a3a]">
                          {enrollment?.parentName || '—'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#5a677e] text-[10.5px] uppercase font-bold block">
                          Emergency Contact
                        </span>
                        <strong className="text-[#0a1a3a]">
                          {enrollment?.emergencyContactName || '—'}{' '}
                          {enrollment?.emergencyContactNumber
                            ? `(${enrollment.emergencyContactNumber})`
                            : ''}
                        </strong>
                      </div>
                      <div>
                        <span className="text-[#5a677e] text-[10.5px] uppercase font-bold block">
                          Permanent Address
                        </span>
                        <span className="text-[#35435d] leading-snug block">
                          {enrollment?.permanentAddress || enrollment?.presentAddress || '—'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div>
                          <span className="text-[#5a677e] text-[10.5px] uppercase font-bold block">
                            UAN Number
                          </span>
                          <strong className="text-[#0a1a3a] tabular-nums">
                            {enrollment?.uanNumber || employee.uanNumber || '—'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-[#5a677e] text-[10.5px] uppercase font-bold block">
                            ESIC Number
                          </span>
                          <strong className="text-[#0a1a3a] tabular-nums">
                            {enrollment?.esicNumber || employee.esiNumber || '—'}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="border border-[#e4e8f0] bg-[#f4f6fa] p-3 flex items-center gap-3">
                      <div className="w-14 h-14 bg-white border border-[#d6dce8] flex items-center justify-center shrink-0">
                        <QrCode className="w-10 h-10 text-[#032162]" />
                      </div>
                      <div className="text-[11px] leading-snug">
                        <div className="font-extrabold text-[#032162]">{cardId}</div>
                        <div className="text-[#5a677e]">
                          Verified Onboarded Personnel · {employee.joinedDate}
                        </div>
                      </div>
                    </div>

                    <div className="text-[10.5px] text-[#45536b] border-t border-[#e4e8f0] pt-3 space-y-1">
                      <p className="font-bold text-[#032162]">
                        If found, please return to:
                      </p>
                      <p className="font-semibold">{tenant.companyName}</p>
                      <p>{tenant.address || `${tenant.city}, ${tenant.state}`}</p>
                      <p className="tabular-nums font-semibold">
                        24/7 Control Room: {tenant.phone || '+91 88611 42868'}
                      </p>
                    </div>
                  </div>
                  <div className="bg-[#96051E] text-white text-[10px] font-bold text-center py-1.5 tracking-[0.1em] uppercase">
                    Safe · Secure · Smart
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* FULL PRINTABLE ENROLLMENT FORM */
            <div className="bg-white border border-[#e4e8f0] p-6 sm:p-8 max-w-3xl mx-auto space-y-5 print:border-0 print:p-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#032162] pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={COMPANY_INFO.logo}
                    alt={tenant.companyName}
                    className="h-11 w-auto object-contain"
                  />
                  <div>
                    <h2 className="text-[20px] font-extrabold text-[#032162]">
                      Employee Enrollment Form
                    </h2>
                    <p className="text-[12px] text-[#5a677e]">
                      {tenant.companyName} · {tenant.city}, {tenant.state}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right text-[12px]">
                    <div className="font-extrabold text-[#96051E] tabular-nums">
                      {cardId}
                    </div>
                    <div className="text-[#5a677e]">Joined: {employee.joinedDate}</div>
                  </div>
                  {media?.passPhoto && (
                    <img
                      src={media.passPhoto}
                      alt={fullName}
                      className="w-16 h-20 object-cover object-top border border-[#032162]"
                    />
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 text-[12.5px]">
                <Field label="Full Name (As per Aadhaar)" value={fullName} />
                <Field label="Date of Birth" value={enrollment?.dob} />
                <Field label="Father / Mother Name" value={enrollment?.parentName} />
                <Field label="Mobile Number" value={mobile} />
                <Field label="Email ID" value={email} />
                <Field label="Designation" value={designation} />
                <Field label="Department / Site" value={`${employee.department} / ${employee.siteName || '—'}`} />
                <Field label="Monthly Salary" value={formatINR(monthlySalary)} />
                <Field label="Aadhaar Number" value={enrollment?.aadhaarNumber} />
                <Field label="PAN Number" value={enrollment?.panNumber} />
                <Field label="Police Verification (PVC)" value={enrollment?.pvcDetails} />
                <Field label="Education" value={enrollment?.education} />
                <Field label="Emergency Contact Name" value={enrollment?.emergencyContactName} />
                <Field label="Emergency Contact Number" value={enrollment?.emergencyContactNumber} />
                <Field label="Previous Company Reference" value={enrollment?.previousCompanyRef} full />
                <Field label="Present Address" value={enrollment?.presentAddress} full />
                <Field label="Permanent Address" value={enrollment?.permanentAddress} full />
                <Field label="Bank Name" value={enrollment?.bankName} />
                <Field label="Account Number" value={enrollment?.accountNumber} />
                <Field label="IFSC Code" value={enrollment?.ifscCode} />
                <Field label="UAN / ESIC Number" value={`${enrollment?.uanNumber || employee.uanNumber || '—'} / ${enrollment?.esicNumber || employee.esiNumber || '—'}`} />
              </div>

              {media && (media.aadhaarFront || media.aadhaarBack || media.panPhoto || media.pvcPhoto || media.bankChequePhoto) && (
                <div className="pt-3 border-t border-[#e4e8f0]">
                  <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#032162] mb-3">
                    Uploaded KYC &amp; Bank Documents
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {media.aadhaarFront && <DocThumb label="Aadhaar Front" src={media.aadhaarFront} />}
                    {media.aadhaarBack && <DocThumb label="Aadhaar Back" src={media.aadhaarBack} />}
                    {media.panPhoto && <DocThumb label="PAN Card" src={media.panPhoto} />}
                    {media.pvcPhoto && <DocThumb label="Police Verification (PVC)" src={media.pvcPhoto} />}
                    {media.bankChequePhoto && <DocThumb label="Cancelled Cheque / Passbook" src={media.bankChequePhoto} />}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-[#e4e8f0]">
                <h3 className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#96051E] mb-2">
                  Terms &amp; Conditions &amp; Declaration
                </h3>
                <ol className="space-y-1.5 text-[11.5px] text-[#35435d] list-decimal list-inside leading-relaxed">
                  {ENROLLMENT_TERMS.map((clause, i) => (
                    <li key={i}>{clause}</li>
                  ))}
                </ol>
                <p className="mt-3 text-[12px] text-[#0a1a3a] bg-[#f4f6fa] p-3 border border-[#e4e8f0]">
                  <strong>Declaration:</strong> I, <strong>{fullName}</strong>, hereby declare that I have read, understood, and agreed to abide by all the Terms &amp; Conditions of Q-Force India Private Limited stated above, and that all information provided in this enrollment form is true and correct to the best of my knowledge.
                </p>
                <p className="mt-2 text-[11.5px] font-semibold text-[#128c4b] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    Accepted &amp; Confirmed on {enrollment?.termsAcceptedDate || employee.joinedDate}
                  </span>
                </p>
              </div>

              <div className="pt-4 border-t border-[#e4e8f0] grid grid-cols-2 gap-6 items-end">
                <div>
                  <div className="h-20 border-b border-[#9aa6bc] flex items-end justify-start pb-1">
                    {media?.employeeSignature ? (
                      <img
                        src={media.employeeSignature}
                        alt="Employee signature"
                        className="max-h-16 max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-[11px] text-[#5a677e]">Signed on record</span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[12px] font-bold text-[#032162]">
                    Employee Signature
                  </p>
                  <p className="text-[11px] text-[#5a677e]">{fullName}</p>
                </div>

                <div className="text-right">
                  <img
                    src={AUTHORISED_SEAL_IMAGE}
                    alt="Authorised Signature and Seal"
                    className="h-24 w-24 object-contain ml-auto mix-blend-multiply"
                  />
                  <p className="mt-1 text-[12px] font-bold text-[#032162]">
                    Authorised Signature &amp; Seal (Fixed)
                  </p>
                  <p className="text-[11px] text-[#5a677e]">
                    Q-Force India Private Limited
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, full }: { label: string; value?: string; full?: boolean }) {
  return (
    <div className={full ? 'sm:col-span-2 border-b border-[#eef1f6] pb-1.5' : 'border-b border-[#eef1f6] pb-1.5'}>
      <span className="text-[10.5px] font-bold uppercase tracking-wide text-[#5a677e] block">
        {label}
      </span>
      <span className="text-[#0a1a3a] font-semibold">{value || '—'}</span>
    </div>
  );
}

function DocThumb({ label, src }: { label: string; src: string }) {
  return (
    <div className="border border-[#d6dce8] p-2 bg-[#f9fafc]">
      <img src={src} alt={label} className="w-full h-24 object-contain bg-white" />
      <p className="mt-1 text-[10.5px] font-semibold text-[#35435d] text-center truncate">
        {label}
      </p>
    </div>
  );
}
