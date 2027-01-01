import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  FileCheck2,
  IdCard,
  Upload,
  UserPlus,
} from 'lucide-react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import {
  compressImageFile,
  saveEnrollmentMedia,
  type EnrollmentMedia,
} from '../../lib/enrollmentStorage';
import {
  AUTHORISED_SEAL_IMAGE,
  ENROLLMENT_TERMS,
  generateDocId,
  generateUniqueCardId,
  type Department,
  type EmployeeEnrollmentRecord,
  type EmployeeRecord,
  type SiteRecord,
  type TenantRecord,
} from '../../types/erp';
import { SignaturePad } from './SignaturePad';

interface EmployeeEnrollmentFormProps {
  tenant: TenantRecord;
  sites: SiteRecord[];
  currentEmployeeCount: number;
  onEnrolled: (
    employee: EmployeeRecord,
    enrollment: EmployeeEnrollmentRecord,
    media: EnrollmentMedia
  ) => void;
}

export function EmployeeEnrollmentForm({
  tenant,
  sites,
  currentEmployeeCount,
  onEnrolled,
}: EmployeeEnrollmentFormProps) {
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [parentName, setParentName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('Security Guard');
  const [department, setDepartment] = useState<Department>('Security');
  const [siteId, setSiteId] = useState('');
  const [salary, setSalary] = useState(18000);
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [pvcDetails, setPvcDetails] = useState('');
  const [presentAddress, setPresentAddress] = useState('');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [sameAsPresent, setSameAsPresent] = useState(false);
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactNumber, setEmergencyContactNumber] = useState('');
  const [previousCompanyRef, setPreviousCompanyRef] = useState('');
  const [education, setEducation] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [uanNumber, setUanNumber] = useState('');
  const [esicNumber, setEsicNumber] = useState('');
  const [pfApplicable, setPfApplicable] = useState(true);
  const [esiApplicable, setEsiApplicable] = useState(true);
  const [ptApplicable, setPtApplicable] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [media, setMedia] = useState<EnrollmentMedia>({});
  const [sigSource, setSigSource] = useState<'drawn' | 'uploaded' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (
    key: keyof EnrollmentMedia,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file, key === 'passPhoto' ? 520 : 960, 0.82);
    setMedia((prev) => ({ ...prev, [key]: compressed }));
  };

  const handleSameAddress = (checked: boolean) => {
    setSameAsPresent(checked);
    if (checked) {
      setPermanentAddress(presentAddress);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (currentEmployeeCount >= tenant.employeeLimit) {
      setError(
        `Employee limit (${tenant.employeeLimit}) reached for your ${tenant.planId} plan. Upgrade to onboard more staff.`
      );
      return;
    }

    if (!fullName.trim() || !mobile.trim() || !designation.trim()) {
      setError('Full Name (As per Aadhaar), Mobile Number, and Designation are required.');
      return;
    }

    if (!termsAccepted) {
      setError('Please confirm and accept the Terms & Conditions and Declaration.');
      return;
    }

    setSubmitting(true);
    const employeeId = generateDocId('emp');
    const seqNum = currentEmployeeCount + 1;
    const empCode = `QF${String(seqNum).padStart(4, '0')}`;
    const uniqueCardId = generateUniqueCardId(tenant.companyName, seqNum);
    const selectedSite = sites.find((s) => s.siteId === siteId);
    const monthlySalary = Math.max(0, Number(salary) || 0);
    // Clean statutory split from monthly salary (Basic 70%, HRA 20%, Other 10%)
    const monthlyBasic = Math.round(monthlySalary * 0.7);
    const monthlyHra = Math.round(monthlySalary * 0.2);
    const monthlyOtherAllowance = Math.max(0, monthlySalary - monthlyBasic - monthlyHra);
    const joinedDate = new Date().toISOString().slice(0, 10);
    const bankLast4 = accountNumber.replace(/\D/g, '').slice(-4);

    const employeeDoc = {
      employeeId,
      tenantId: tenant.tenantId,
      empCode,
      fullName: fullName.trim().slice(0, 100),
      phone: mobile.trim().slice(0, 24),
      email: email.trim().toLowerCase().slice(0, 160),
      designation: designation.trim().slice(0, 80),
      department,
      siteId: selectedSite?.siteId || '',
      siteName: selectedSite?.name || '',
      monthlyBasic,
      monthlyHra,
      monthlyOtherAllowance,
      pfApplicable,
      esiApplicable,
      ptApplicable,
      overtimeHourlyRate: Math.max(60, Math.round(monthlySalary / 208)),
      relieverDailyRate: Math.max(400, Math.round(monthlySalary / 26)),
      uanNumber: uanNumber.trim().slice(0, 24),
      esiNumber: esicNumber.trim().slice(0, 24),
      bankLast4,
      status: 'active' as const,
      joinedDate,
      uniqueCardId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const enrollmentDoc = {
      employeeId,
      tenantId: tenant.tenantId,
      uniqueCardId,
      fullNameAsPerAadhaar: fullName.trim().slice(0, 120),
      dob: dob.trim().slice(0, 20),
      parentName: parentName.trim().slice(0, 120),
      mobile: mobile.trim().slice(0, 24),
      email: email.trim().toLowerCase().slice(0, 160),
      designation: designation.trim().slice(0, 80),
      monthlySalary,
      aadhaarNumber: aadhaarNumber.trim().slice(0, 20),
      panNumber: panNumber.trim().toUpperCase().slice(0, 20),
      pvcDetails: pvcDetails.trim().slice(0, 120),
      presentAddress: presentAddress.trim().slice(0, 300),
      permanentAddress: (sameAsPresent ? presentAddress : permanentAddress)
        .trim()
        .slice(0, 300),
      emergencyContactName: emergencyContactName.trim().slice(0, 100),
      emergencyContactNumber: emergencyContactNumber.trim().slice(0, 24),
      previousCompanyRef: previousCompanyRef.trim().slice(0, 240),
      education: education.trim().slice(0, 120),
      bankName: bankName.trim().slice(0, 100),
      accountNumber: accountNumber.trim().slice(0, 40),
      ifscCode: ifscCode.trim().toUpperCase().slice(0, 20),
      uanNumber: uanNumber.trim().slice(0, 24),
      esicNumber: esicNumber.trim().slice(0, 24),
      hasPassPhoto: Boolean(media.passPhoto),
      hasAadhaarFront: Boolean(media.aadhaarFront),
      hasAadhaarBack: Boolean(media.aadhaarBack),
      hasPanPhoto: Boolean(media.panPhoto),
      hasPvcPhoto: Boolean(media.pvcPhoto),
      hasBankCheque: Boolean(media.bankChequePhoto),
      hasEmployeeSignature: Boolean(media.employeeSignature),
      termsAccepted: true,
      termsAcceptedDate: joinedDate,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'tenants', tenant.tenantId, 'employees', employeeId), employeeDoc);
      batch.set(
        doc(db, 'tenants', tenant.tenantId, 'enrollments', employeeId),
        enrollmentDoc
      );
      await batch.commit();

      // Persist uploaded KYC photos & signature locally in IndexedDB
      await saveEnrollmentMedia(tenant.tenantId, employeeId, media);

      const savedEmployee: EmployeeRecord = {
        ...employeeDoc,
        createdAt: undefined,
        updatedAt: undefined,
      };
      const savedEnrollment: EmployeeEnrollmentRecord = {
        ...enrollmentDoc,
        createdAt: undefined,
        updatedAt: undefined,
      };

      onEnrolled(savedEmployee, savedEnrollment, media);

      // Reset form cleanly
      setFullName('');
      setDob('');
      setParentName('');
      setMobile('');
      setEmail('');
      setAadhaarNumber('');
      setPanNumber('');
      setPvcDetails('');
      setPresentAddress('');
      setPermanentAddress('');
      setSameAsPresent(false);
      setEmergencyContactName('');
      setEmergencyContactNumber('');
      setPreviousCompanyRef('');
      setEducation('');
      setBankName('');
      setAccountNumber('');
      setIfscCode('');
      setUanNumber('');
      setEsicNumber('');
      setTermsAccepted(false);
      setMedia({});
      setSigSource(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to onboard employee.');
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `tenants/${tenant.tenantId}/employees/${employeeId}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#e4e8f0] shadow-[0_6px_24px_rgba(3,33,98,0.05)] overflow-hidden"
    >
      {/* Header */}
      <div className="bg-[#021540] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#96051E] flex items-center justify-center shrink-0">
            <UserPlus className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-[17px] font-extrabold">Add Employee</h2>
            <p className="text-[12px] text-[#c8d4ec]">
              Complete Enrollment Form — auto-generates Unique ID Card &amp; printable Enrollment Form on submit.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold bg-white/10 px-3 py-1.5">
          <IdCard className="w-3.5 h-3.5 text-[#f1a8b7]" />
          <span>Auto ID Card Enabled</span>
        </span>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {error && (
          <div
            role="alert"
            className="bg-[#96051E]/8 border border-[#96051E]/25 text-[#700416] text-[13px] px-4 py-3"
          >
            {error}
          </div>
        )}

        {/* Section 1: Personal Details & Pass Photo */}
        <section className="space-y-4">
          <SectionHeading number="1" title="Personal Details & Passport Photo" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="lg:col-span-2">
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Full Name (As per Aadhaar) *
              </span>
              <input
                required
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter full name exactly as on Aadhaar"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>

            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Date of Birth
              </span>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>

            <div>
              <span className="text-[11.5px] font-semibold text-[#35435d] block">
                Upload Pass Photo
              </span>
              <UploadBox
                preview={media.passPhoto}
                label="Pass Photo"
                onChange={(e) => handleFile('passPhoto', e)}
              />
            </div>

            <label className="lg:col-span-2">
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Father / Mother Name
              </span>
              <input
                maxLength={120}
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="Parent / Guardian full name"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>

            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Mobile Number *
              </span>
              <input
                required
                type="tel"
                maxLength={24}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>

            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Email ID
              </span>
              <input
                type="email"
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="employee@email.com"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
          </div>
        </section>

        {/* Section 2: Role, Site & Salary */}
        <section className="space-y-4 pt-4 border-t border-[#e4e8f0]">
          <SectionHeading number="2" title="Designation, Site & Salary" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Designation *
              </span>
              <input
                required
                maxLength={80}
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="Security Guard / Supervisor"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Department
              </span>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value as Department)}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] bg-white focus:outline-none focus:border-[#032162]"
              >
                <option value="Security">Security</option>
                <option value="Facility">Facility</option>
                <option value="Technical">Technical</option>
                <option value="Operations">Operations</option>
                <option value="Admin">Admin</option>
              </select>
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Assigned Site
              </span>
              <select
                value={siteId}
                onChange={(e) => setSiteId(e.target.value)}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] bg-white focus:outline-none focus:border-[#032162]"
              >
                <option value="">— Select Site —</option>
                {sites.map((s) => (
                  <option key={s.siteId} value={s.siteId}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Salary (₹ / month) *
              </span>
              <input
                required
                type="number"
                min={0}
                value={salary}
                onChange={(e) => setSalary(Number(e.target.value))}
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[12.5px] text-[#35435d]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={pfApplicable}
                onChange={(e) => setPfApplicable(e.target.checked)}
              />
              <span>PF Applicable</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={esiApplicable}
                onChange={(e) => setEsiApplicable(e.target.checked)}
              />
              <span>ESIC Applicable</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={ptApplicable}
                onChange={(e) => setPtApplicable(e.target.checked)}
              />
              <span>PT Applicable</span>
            </label>
          </div>
        </section>

        {/* Section 3: KYC & Police Verification */}
        <section className="space-y-4 pt-4 border-t border-[#e4e8f0]">
          <SectionHeading number="3" title="Aadhaar, PAN & Police Verification Certificate (PVC)" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Aadhaar Number
              </span>
              <input
                maxLength={20}
                value={aadhaarNumber}
                onChange={(e) => setAadhaarNumber(e.target.value)}
                placeholder="XXXX XXXX XXXX"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
            <div>
              <span className="text-[11.5px] font-semibold text-[#35435d] block">
                Upload Aadhaar Front
              </span>
              <UploadBox
                preview={media.aadhaarFront}
                label="Aadhaar Front"
                onChange={(e) => handleFile('aadhaarFront', e)}
              />
            </div>
            <div>
              <span className="text-[11.5px] font-semibold text-[#35435d] block">
                Upload Aadhaar Back
              </span>
              <UploadBox
                preview={media.aadhaarBack}
                label="Aadhaar Back"
                onChange={(e) => handleFile('aadhaarBack', e)}
              />
            </div>

            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                PAN Number
              </span>
              <input
                maxLength={20}
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] uppercase focus:outline-none focus:border-[#032162]"
              />
            </label>
            <div className="lg:col-span-2">
              <span className="text-[11.5px] font-semibold text-[#35435d] block">
                Upload PAN Photo
              </span>
              <UploadBox
                preview={media.panPhoto}
                label="PAN Photo"
                onChange={(e) => handleFile('panPhoto', e)}
              />
            </div>

            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Police Verification Certificate (PVC) Details
              </span>
              <input
                maxLength={120}
                value={pvcDetails}
                onChange={(e) => setPvcDetails(e.target.value)}
                placeholder="PVC Ref No. / Police Station / Date"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
            <div className="lg:col-span-2">
              <span className="text-[11.5px] font-semibold text-[#35435d] block">
                Upload PVC Photo
              </span>
              <UploadBox
                preview={media.pvcPhoto}
                label="PVC Photo"
                onChange={(e) => handleFile('pvcPhoto', e)}
              />
            </div>
          </div>
        </section>

        {/* Section 4: Addresses & Emergency Contact */}
        <section className="space-y-4 pt-4 border-t border-[#e4e8f0]">
          <SectionHeading number="4" title="Addresses & Emergency Contact" />
          <div className="grid sm:grid-cols-2 gap-4">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Present Address
              </span>
              <textarea
                rows={2}
                maxLength={300}
                value={presentAddress}
                onChange={(e) => {
                  setPresentAddress(e.target.value);
                  if (sameAsPresent) setPermanentAddress(e.target.value);
                }}
                placeholder="House no., street, locality, city, PIN"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-[#35435d]">
                  Permanent Address
                </span>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#032162] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameAsPresent}
                    onChange={(e) => handleSameAddress(e.target.checked)}
                  />
                  <span>Same as Present</span>
                </label>
              </div>
              <textarea
                rows={2}
                maxLength={300}
                value={sameAsPresent ? presentAddress : permanentAddress}
                onChange={(e) => {
                  setSameAsPresent(false);
                  setPermanentAddress(e.target.value);
                }}
                placeholder="Village/city, district, state, PIN"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </div>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Emergency Contact Name
              </span>
              <input
                maxLength={100}
                value={emergencyContactName}
                onChange={(e) => setEmergencyContactName(e.target.value)}
                placeholder="Relative / Guardian name"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Emergency Contact Number
              </span>
              <input
                type="tel"
                maxLength={24}
                value={emergencyContactNumber}
                onChange={(e) => setEmergencyContactNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
          </div>
        </section>

        {/* Section 5: Reference & Education */}
        <section className="space-y-4 pt-4 border-t border-[#e4e8f0]">
          <SectionHeading number="5" title="Previous Company Reference & Education" />
          <div className="grid sm:grid-cols-2 gap-4">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Previous Company Reference Details
              </span>
              <input
                maxLength={240}
                value={previousCompanyRef}
                onChange={(e) => setPreviousCompanyRef(e.target.value)}
                placeholder="Company name, Supervisor name & contact"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Education
              </span>
              <input
                maxLength={120}
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="e.g., SSLC / PUC / ITI / Graduate"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
          </div>
        </section>

        {/* Section 6: Bank, UAN & ESIC */}
        <section className="space-y-4 pt-4 border-t border-[#e4e8f0]">
          <SectionHeading number="6" title="Bank Details, UAN & ESIC" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Bank Name
              </span>
              <input
                maxLength={100}
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="e.g., State Bank of India"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                Account Number
              </span>
              <input
                maxLength={40}
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Bank account number"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                IFSC Code
              </span>
              <input
                maxLength={20}
                value={ifscCode}
                onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                placeholder="SBIN0001234"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] uppercase focus:outline-none focus:border-[#032162]"
              />
            </label>
            <div>
              <span className="text-[11.5px] font-semibold text-[#35435d] block">
                Upload Cancelled Cheque / Passbook
              </span>
              <UploadBox
                preview={media.bankChequePhoto}
                label="Cheque / Passbook"
                onChange={(e) => handleFile('bankChequePhoto', e)}
              />
            </div>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                UAN Number
              </span>
              <input
                maxLength={24}
                value={uanNumber}
                onChange={(e) => setUanNumber(e.target.value)}
                placeholder="12-digit UAN"
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
            <label>
              <span className="text-[11.5px] font-semibold text-[#35435d]">
                ESIC Number
              </span>
              <input
                maxLength={24}
                value={esicNumber}
                onChange={(e) => setEsicNumber(e.target.value)}
                placeholder="17-digit ESIC IP No."
                className="mt-1 w-full border border-[#d6dce8] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#032162]"
              />
            </label>
          </div>
        </section>

        {/* Section 7: Terms & Conditions & Declaration */}
        <section className="space-y-3 pt-4 border-t border-[#e4e8f0]">
          <SectionHeading number="7" title="Terms & Conditions & Declaration" />
          <div className="bg-[#f4f6fa] border border-[#d6dce8] p-4 space-y-2.5 text-[12.5px] text-[#35435d] leading-relaxed">
            <ol className="list-decimal list-inside space-y-2">
              {ENROLLMENT_TERMS.map((clause, idx) => (
                <li key={idx}>{clause}</li>
              ))}
            </ol>
            <p className="pt-2.5 border-t border-[#d6dce8] text-[#0a1a3a]">
              <strong>Declaration:</strong> I,{' '}
              <span className="inline-block min-w-[160px] border-b border-[#032162] px-1 font-bold text-[#032162]">
                {fullName.trim() || '______________________'}
              </span>
              , hereby declare that I have read, understood, and agreed to abide by all the Terms &amp; Conditions of Q-Force India Private Limited stated above, and that all information provided in this enrollment form is true and correct to the best of my knowledge.
            </p>
          </div>

          <label className="inline-flex items-start gap-2.5 text-[13px] font-semibold text-[#0a1a3a] cursor-pointer pt-1">
            <input
              required
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#032162]"
            />
            <span>
              I confirm and accept the above Terms &amp; Conditions and Declaration.{' '}
              <span className="text-[#96051E]">*</span>
            </span>
          </label>
        </section>

        {/* Section 8: Employee Signature & Authorised Signature / Seal */}
        <section className="space-y-4 pt-4 border-t border-[#e4e8f0]">
          <SectionHeading
            number="8"
            title="Employee Signature & Authorised Signature / Seal"
          />
          <div className="grid md:grid-cols-2 gap-5 items-start">
            <div className="bg-[#f9fafc] border border-[#e4e8f0] p-4">
              <div className="text-[13px] font-bold text-[#032162] mb-2">
                Employee Signature
              </div>
              <SignaturePad
                value={media.employeeSignature || null}
                onChange={(dataUrl, src) => {
                  setSigSource(src);
                  setMedia((prev) => ({
                    ...prev,
                    employeeSignature: dataUrl || undefined,
                  }));
                }}
              />
              {sigSource === null && (
                <p className="mt-2 text-[11px] text-[#5a677e]">
                  Draw with mouse/touch or upload a scanned PNG/JPG signature.
                </p>
              )}
            </div>

            <div className="bg-[#f9fafc] border border-[#e4e8f0] p-4 flex flex-col items-center text-center">
              <div className="text-[13px] font-bold text-[#032162] mb-2 self-start">
                Authorised Signature &amp; Seal (Fixed)
              </div>
              <div className="w-full h-[160px] bg-white border border-[#d6dce8] flex items-center justify-center p-2">
                <img
                  src={AUTHORISED_SEAL_IMAGE}
                  alt="Q-Force India Private Limited Authorised Signature and Seal"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <p className="mt-2 text-[11.5px] font-semibold text-[#128c4b] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Fixed company seal applied to ID Card &amp; Enrollment Form</span>
              </p>
            </div>
          </div>
        </section>

        <div className="pt-4 border-t border-[#e4e8f0] flex flex-wrap items-center justify-between gap-4">
          <p className="text-[12px] text-[#5a677e] inline-flex items-center gap-1.5">
            <FileCheck2 className="w-4 h-4 text-[#032162]" />
            <span>
              Submitting saves the Enrollment Form and auto-generates a Unique ID Card.
            </span>
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-[#96051E] hover:bg-[#700416] disabled:opacity-60 text-white text-[14px] font-bold px-6 py-3 transition-colors cursor-pointer"
          >
            <IdCard className="w-4 h-4" />
            <span>
              {submitting
                ? 'Onboarding & Generating ID Card…'
                : 'Onboard Employee & Generate ID Card'}
            </span>
          </button>
        </div>
      </div>
    </form>
  );
}

function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-6 h-6 bg-[#032162] text-white text-[12px] font-extrabold flex items-center justify-center shrink-0">
        {number}
      </span>
      <h3 className="text-[14.5px] font-extrabold text-[#032162]">{title}</h3>
    </div>
  );
}

function UploadBox({
  preview,
  label,
  onChange,
}: {
  preview?: string;
  label: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="mt-1 flex items-center gap-2.5 border border-dashed border-[#032162]/40 hover:border-[#032162] bg-[#f9fafc] px-3 py-2 cursor-pointer transition-colors">
      {preview ? (
        <img
          src={preview}
          alt={label}
          className="w-8 h-8 object-cover border border-[#d6dce8] shrink-0"
        />
      ) : (
        <Upload className="w-4 h-4 text-[#032162] shrink-0" />
      )}
      <span className="text-[12px] font-semibold text-[#032162] truncate">
        {preview ? `${label} Ready ✓` : `Upload ${label}`}
      </span>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={onChange}
        className="hidden"
      />
    </label>
  );
}
