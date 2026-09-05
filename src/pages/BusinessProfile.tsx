import { useState } from "react";
import { Building2, Edit3, CheckCircle2, Save, X } from "lucide-react";
import { DEMO_BUSINESS } from "../data/demo";
import { useToast } from "../components/Toast";

type BusinessData = typeof DEMO_BUSINESS;

const INDUSTRIES = ["Electronics Manufacturing", "Textile Manufacturing", "Food Processing", "Auto Components", "IT/Software", "Chemical Manufacturing", "Pharma", "Other"];
const BUSINESS_TYPES = ["Private Limited Company", "LLP", "Partnership Firm", "Proprietorship", "Public Limited Company"];
const STATES = ["Tamil Nadu", "Maharashtra", "Karnataka", "Gujarat", "Telangana", "Rajasthan", "Uttar Pradesh", "Delhi"];

function Field({ label, value }: { label: string; value: string | number | boolean | undefined }) {
  return (
    <div>
      <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">{label}</p>
      <p className="text-sm text-[var(--foreground)]">
        {typeof value === "boolean" ? (value ? "Yes" : "No") : value || "—"}
      </p>
    </div>
  );
}

function TextField({ label, field, value, onChange, type = "text", required }: {
  label: string; field: string; value: string | number | undefined; onChange: (f: string, v: string) => void;
  type?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">
        {label}{required && " *"}
      </label>
      <input type={type} value={value ?? ""}
        onChange={(e) => onChange(field, e.target.value)}
        className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-white" />
    </div>
  );
}

function SelectField({ label, field, value, options, onChange }: {
  label: string; field: string; value: string; options: string[]; onChange: (f: string, v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">{label}</label>
      <select value={value} onChange={(e) => onChange(field, e.target.value)}
        className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-white">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function Toggle({ label, field, value, onChange }: {
  label: string; field: string; value: boolean; onChange: (f: string, v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <label className="text-sm text-[var(--foreground)]">{label}</label>
      <button type="button" onClick={() => onChange(field, !value)}
        className={`relative w-10 h-6 rounded-full transition-colors ${value ? "bg-[var(--primary)]" : "bg-[var(--muted)]"}`}
        role="switch" aria-checked={value}>
        <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${value ? "translate-x-4" : ""}`} />
      </button>
    </div>
  );
}

export default function BusinessProfile() {
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [data, setData] = useState<BusinessData>({ ...DEMO_BUSINESS });
  const [draft, setDraft] = useState<BusinessData>({ ...DEMO_BUSINESS });

  const setField = (field: string, value: string | boolean) => {
    setDraft((d) => ({ ...d, [field]: value }));
  };

  const handleSave = () => {
    if (!draft.businessName.trim()) {
      toast("error", "Business name is required");
      return;
    }
    setData({ ...draft });
    setEditing(false);
    toast("success", "Business profile saved", "Your profile has been updated. In production this would be persisted to the database and used to recalculate your regulatory roadmap.");
  };

  const handleCancel = () => {
    setDraft({ ...data });
    setEditing(false);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-2">
          <Building2 size={20} className="text-[var(--primary)]" />
          <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">My Business</h1>
        </div>
        {!editing ? (
          <button onClick={() => { setDraft({ ...data }); setEditing(true); }}
            className="flex items-center gap-2 px-4 py-2 border border-[var(--border)] text-[var(--foreground)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] transition-colors">
            <Edit3 size={14} /> Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 border border-[var(--border)] text-[var(--foreground)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] transition-colors">
              <X size={14} /> Cancel
            </button>
            <button onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
              <Save size={14} /> Save Profile
            </button>
          </div>
        )}
      </div>

      {editing && (
        <div className="mb-5 p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-2">
          <Edit3 size={13} className="text-blue-600 shrink-0" />
          <p className="text-xs text-blue-700">
            Editing mode — changes are reflected in readiness calculations after saving. Demo mode: data is not persisted to a backend database.
          </p>
        </div>
      )}

      <div className="bg-[var(--secondary)] border border-blue-200 rounded-xl p-5 mb-6 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--foreground)]">{data.businessName}</h2>
          <p className="text-sm text-[var(--muted-foreground)]">{data.businessType} · {data.industry}</p>
        </div>
        <div className="flex items-center gap-2 text-green-600">
          <CheckCircle2 size={16} />
          <span className="text-sm font-medium">Profile Complete</span>
        </div>
      </div>

      <div className="space-y-4">
        {/* Business Identity */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4">Business Identity</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {editing ? (
              <>
                <TextField label="Business Name" field="businessName" value={draft.businessName} onChange={setField} required />
                <SelectField label="Business Type" field="businessType" value={draft.businessType} options={BUSINESS_TYPES} onChange={setField} />
                <TextField label="Registration Number" field="registrationNumber" value={draft.registrationNumber} onChange={setField} />
                <TextField label="PAN" field="pan" value={draft.pan} onChange={setField} />
                <TextField label="GSTIN" field="gstin" value={draft.gstin} onChange={setField} />
                <TextField label="Udyam / MSME Number" field="udyamNumber" value={draft.udyamNumber} onChange={setField} />
                <TextField label="Email" field="email" value={draft.email} onChange={setField} type="email" />
                <TextField label="Phone" field="phone" value={draft.phone} onChange={setField} type="tel" />
              </>
            ) : (
              <>
                <Field label="Business Name" value={data.businessName} />
                <Field label="Business Type" value={data.businessType} />
                <Field label="Registration Number" value={data.registrationNumber} />
                <Field label="PAN" value={data.pan} />
                <Field label="GSTIN" value={data.gstin} />
                <Field label="Udyam / MSME Number" value={data.udyamNumber} />
                <Field label="Email" value={data.email} />
                <Field label="Phone" value={data.phone} />
              </>
            )}
          </div>
        </div>

        {/* Location */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4">Location</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {editing ? (
              <>
                <SelectField label="State" field="state" value={draft.state} options={STATES} onChange={setField} />
                <TextField label="District" field="district" value={draft.district} onChange={setField} />
                <TextField label="City" field="city" value={draft.city} onChange={setField} />
                <TextField label="PIN Code" field="pinCode" value={draft.pinCode} onChange={setField} />
              </>
            ) : (
              <>
                <Field label="State" value={data.state} />
                <Field label="District" value={data.district} />
                <Field label="City" value={data.city} />
                <Field label="PIN Code" value={data.pinCode} />
              </>
            )}
          </div>
        </div>

        {/* Industry & Activity */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4">Industry & Activity</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {editing ? (
              <>
                <SelectField label="Industry" field="industry" value={draft.industry} options={INDUSTRIES} onChange={setField} />
                <TextField label="Sub-Industry" field="subIndustry" value={draft.subIndustry} onChange={setField} />
                <TextField label="Primary Activity" field="primaryActivity" value={draft.primaryActivity} onChange={setField} />
              </>
            ) : (
              <>
                <Field label="Industry" value={data.industry} />
                <Field label="Sub-Industry" value={data.subIndustry} />
                <Field label="Primary Activity" value={data.primaryActivity} />
              </>
            )}
          </div>
        </div>

        {/* Scale */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4">Scale</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {editing ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Investment (₹ Crore)</label>
                  <input type="number" value={draft.investmentCrore} onChange={(e) => setField("investmentCrore", e.target.value)}
                    className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Annual Turnover (₹ Crore)</label>
                  <input type="number" value={draft.annualTurnoverCrore} onChange={(e) => setField("annualTurnoverCrore", e.target.value)}
                    className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Employees</label>
                  <input type="number" value={draft.employees} onChange={(e) => setField("employees", e.target.value)}
                    className="w-full px-3 py-2 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-white" />
                </div>
              </>
            ) : (
              <>
                <Field label="Investment" value={`₹${data.investmentCrore} Crore`} />
                <Field label="Annual Turnover" value={`₹${data.annualTurnoverCrore} Crore`} />
                <Field label="Employees" value={data.employees} />
              </>
            )}
          </div>
        </div>

        {/* Regulatory Factors */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4">Regulatory Factors</h3>
          {editing ? (
            <div className="divide-y divide-[var(--border)]">
              <Toggle label="Factory Premises" field="hasFactory" value={!!draft.hasFactory} onChange={setField} />
              <Toggle label="Hazardous Material Usage" field="hazardousMaterial" value={!!draft.hazardousMaterial} onChange={setField} />
              <Toggle label="E-Waste Generation" field="wasteGeneration" value={!!draft.wasteGeneration} onChange={setField} />
              <Toggle label="Air Emissions" field="airEmissions" value={!!draft.airEmissions} onChange={setField} />
              <Toggle label="Water Discharge" field="waterDischarge" value={!!draft.waterDischarge} onChange={setField} />
              <Toggle label="Boiler Use" field="boilerUse" value={!!draft.boilerUse} onChange={setField} />
              <Toggle label="Export Activity" field="exportActivity" value={!!draft.exportActivity} onChange={setField} />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Factory Premises" value={data.hasFactory} />
              <Field label="Hazardous Material" value={data.hazardousMaterial} />
              <Field label="E-Waste Generation" value={data.wasteGeneration} />
              <Field label="Air Emissions" value={data.airEmissions} />
              <Field label="Water Discharge" value={data.waterDischarge} />
              <Field label="Boiler Use" value={data.boilerUse} />
              <Field label="Export Activity" value={data.exportActivity} />
            </div>
          )}
        </div>

        {editing && (
          <div className="flex justify-end gap-3">
            <button onClick={handleCancel}
              className="px-5 py-2.5 border border-[var(--border)] text-sm font-medium text-[var(--foreground)] rounded-lg hover:bg-[var(--muted)] transition-colors">
              Cancel
            </button>
            <button onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2.5 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
              <Save size={14} /> Save Business Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
