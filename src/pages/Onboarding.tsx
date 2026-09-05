import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, ChevronRight, Loader2, BadgeCheck, AlertCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

const STEPS = [
  { id: 1, title: "Business Identity", subtitle: "Core registration details" },
  { id: 2, title: "Location", subtitle: "Where your business operates" },
  { id: 3, title: "Industry & Activity", subtitle: "What your business does" },
  { id: 4, title: "Scale", subtitle: "Investment, turnover, employees" },
  { id: 5, title: "Infrastructure", subtitle: "Physical setup" },
  { id: 6, title: "Regulatory Factors", subtitle: "Compliance triggers" },
];

const TN_DISTRICTS = ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Tiruppur", "Vellore", "Erode", "Thoothukudi", "Dindigul", "Thanjavur", "Ranipet", "Sivakasi", "Karur"];

export default function Onboarding() {
  const { setOnboardingComplete } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    businessName: "", businessType: "Private Limited", regNumber: "", pan: "", gstin: "", udyam: "", email: "", phone: "",
    state: "Tamil Nadu", district: "Chennai", city: "", industrialArea: "", pinCode: "",
    industry: "Electronics Manufacturing", subIndustry: "PCB Assembly & Components", activity: "Manufacturing", product: "", activityType: "Manufacturing",
    investmentLakh: "", turnoverLakh: "", employees: "", capacity: "",
    hasFactory: false, hasWarehouse: false, hasLand: false, machineryValue: "", electricityKVA: "", waterKLD: "",
    hazardous: false, eWaste: false, airEmissions: false, waterDischarge: false, boilerUse: false, fireRisk: false, importedMachinery: false, exportActivity: false,
  });

  const update = (field: string, value: string | boolean) => setForm((f) => ({ ...f, [field]: value }));

  const handleNext = () => { if (step < 6) setStep((s) => s + 1); };
  const handleBack = () => { if (step > 1) setStep((s) => s - 1); };

  const handleComplete = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setOnboardingComplete();
    navigate("/roadmap");
  };

  const inputClass = "w-full px-3 py-2.5 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent";
  const labelClass = "block text-xs font-medium text-[var(--foreground)] mb-1";
  const optionalClass = "text-[var(--muted-foreground)] font-normal";

  return (
    <div className="min-h-full bg-[var(--background)]">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 rounded-lg bg-[var(--primary)] flex items-center justify-center">
            <BadgeCheck size={16} className="text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-[var(--foreground)] text-sm">NIECP-AI</div>
            <div className="text-xs text-[var(--muted-foreground)]">Business Profile Setup</div>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center mb-8 overflow-x-auto">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center min-w-0">
              <div className={`flex items-center gap-1.5 shrink-0 ${step === s.id ? "text-[var(--primary)]" : step > s.id ? "text-green-600" : "text-[var(--muted-foreground)]"}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${step === s.id ? "bg-[var(--primary)] text-white" : step > s.id ? "bg-green-600 text-white" : "bg-[var(--muted)] text-[var(--muted-foreground)]"}`}>
                  {step > s.id ? <Check size={12} /> : s.id}
                </div>
                <span className="text-xs font-medium hidden sm:block whitespace-nowrap">{s.title}</span>
              </div>
              {i < STEPS.length - 1 && <div className="flex-1 mx-2 h-px bg-[var(--border)] min-w-4" />}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-[var(--border)] p-6 mb-6">
          <h2 className="font-display text-lg font-bold text-[var(--foreground)] mb-1">{STEPS[step - 1].title}</h2>
          <p className="text-sm text-[var(--muted-foreground)] mb-6">{STEPS[step - 1].subtitle}</p>

          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className={labelClass}>Business Name *</label>
                <input className={inputClass} value={form.businessName} onChange={(e) => update("businessName", e.target.value)} placeholder="ABC Electronics Pvt Ltd" />
              </div>
              <div>
                <label className={labelClass}>Business Type *</label>
                <select className={inputClass} value={form.businessType} onChange={(e) => update("businessType", e.target.value)}>
                  {["Private Limited", "Public Limited", "LLP", "Partnership", "Proprietorship", "OPC"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Registration Number <span className={optionalClass}>(Optional)</span></label>
                <input className={inputClass} value={form.regNumber} onChange={(e) => update("regNumber", e.target.value)} placeholder="U32109TN2021PTC123456" />
              </div>
              <div>
                <label className={labelClass}>PAN <span className={optionalClass}>(Optional)</span></label>
                <input className={inputClass} value={form.pan} onChange={(e) => update("pan", e.target.value)} placeholder="AABCA1234B" />
              </div>
              <div>
                <label className={labelClass}>GSTIN <span className={optionalClass}>(Optional)</span></label>
                <input className={inputClass} value={form.gstin} onChange={(e) => update("gstin", e.target.value)} placeholder="33AABCA1234B1Z5" />
              </div>
              <div>
                <label className={labelClass}>Udyam/MSME Number <span className={optionalClass}>(Optional)</span></label>
                <input className={inputClass} value={form.udyam} onChange={(e) => update("udyam", e.target.value)} placeholder="UDYAM-TN-01-0123456" />
              </div>
              <div>
                <label className={labelClass}>Email *</label>
                <input type="email" className={inputClass} value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="compliance@business.in" />
              </div>
              <div>
                <label className={labelClass}>Phone *</label>
                <input className={inputClass} value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 98765 43210" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>State *</label>
                <select className={inputClass} value={form.state} onChange={(e) => update("state", e.target.value)}>
                  <option>Tamil Nadu</option>
                  <option disabled>Karnataka (Coming Soon)</option>
                  <option disabled>Maharashtra (Coming Soon)</option>
                  <option disabled>Telangana (Coming Soon)</option>
                  <option disabled>Kerala (Coming Soon)</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>District *</label>
                <select className={inputClass} value={form.district} onChange={(e) => update("district", e.target.value)}>
                  {TN_DISTRICTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>City *</label>
                <input className={inputClass} value={form.city} onChange={(e) => update("city", e.target.value)} placeholder="City" />
              </div>
              <div>
                <label className={labelClass}>Industrial Area <span className={optionalClass}>(Optional)</span></label>
                <input className={inputClass} value={form.industrialArea} onChange={(e) => update("industrialArea", e.target.value)} placeholder="SIPCOT, SIDCO, etc." />
              </div>
              <div>
                <label className={labelClass}>PIN Code *</label>
                <input className={inputClass} value={form.pinCode} onChange={(e) => update("pinCode", e.target.value)} placeholder="600001" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Industry *</label>
                <select className={inputClass} value={form.industry} onChange={(e) => update("industry", e.target.value)}>
                  <option>Electronics Manufacturing</option>
                  <option disabled>Food Processing (Coming Soon)</option>
                  <option disabled>Textile Manufacturing (Coming Soon)</option>
                  <option disabled>Automobile Components (Coming Soon)</option>
                  <option disabled>Chemicals (Coming Soon)</option>
                  <option disabled>Renewable Energy (Coming Soon)</option>
                  <option disabled>IT Services (Coming Soon)</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Sub-Industry *</label>
                <input className={inputClass} value={form.subIndustry} onChange={(e) => update("subIndustry", e.target.value)} placeholder="PCB Assembly, LED Lighting..." />
              </div>
              <div>
                <label className={labelClass}>Primary Activity *</label>
                <input className={inputClass} value={form.activity} onChange={(e) => update("activity", e.target.value)} placeholder="Electronics Manufacturing" />
              </div>
              <div>
                <label className={labelClass}>Product/Service Description *</label>
                <input className={inputClass} value={form.product} onChange={(e) => update("product", e.target.value)} placeholder="PCBs, Consumer Electronics..." />
              </div>
              <div>
                <label className={labelClass}>Activity Type *</label>
                <select className={inputClass} value={form.activityType} onChange={(e) => update("activityType", e.target.value)}>
                  <option>Manufacturing</option>
                  <option>Service</option>
                  <option>Trading</option>
                  <option>Manufacturing + Service</option>
                </select>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Plant & Machinery Investment (₹ Lakh) *</label>
                <input type="number" className={inputClass} value={form.investmentLakh} onChange={(e) => update("investmentLakh", e.target.value)} placeholder="500" />
              </div>
              <div>
                <label className={labelClass}>Annual Turnover (₹ Lakh) *</label>
                <input type="number" className={inputClass} value={form.turnoverLakh} onChange={(e) => update("turnoverLakh", e.target.value)} placeholder="1200" />
              </div>
              <div>
                <label className={labelClass}>Number of Employees *</label>
                <input type="number" className={inputClass} value={form.employees} onChange={(e) => update("employees", e.target.value)} placeholder="80" />
              </div>
              <div>
                <label className={labelClass}>Annual Production Capacity <span className={optionalClass}>(Optional)</span></label>
                <input className={inputClass} value={form.capacity} onChange={(e) => update("capacity", e.target.value)} placeholder="e.g. 10,000 units/year" />
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { field: "hasFactory", label: "Factory" },
                  { field: "hasWarehouse", label: "Warehouse" },
                  { field: "hasLand", label: "Own Land" },
                ].map((item) => (
                  <label key={item.field} className="flex items-center gap-2 p-3 border border-[var(--border)] rounded-lg cursor-pointer hover:bg-[var(--muted)] transition-colors">
                    <input type="checkbox" checked={form[item.field as keyof typeof form] as boolean}
                      onChange={(e) => update(item.field, e.target.checked)} className="accent-[var(--primary)]" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </label>
                ))}
              </div>
              <div>
                <label className={labelClass}>Machinery Value (₹ Lakh) <span className={optionalClass}>(Optional)</span></label>
                <input type="number" className={inputClass} value={form.machineryValue} onChange={(e) => update("machineryValue", e.target.value)} placeholder="300" />
              </div>
              <div>
                <label className={labelClass}>Electricity Requirement (KVA) <span className={optionalClass}>(Optional)</span></label>
                <input type="number" className={inputClass} value={form.electricityKVA} onChange={(e) => update("electricityKVA", e.target.value)} placeholder="150" />
              </div>
              <div>
                <label className={labelClass}>Water Requirement (KLD) <span className={optionalClass}>(Optional)</span></label>
                <input type="number" className={inputClass} value={form.waterKLD} onChange={(e) => update("waterKLD", e.target.value)} placeholder="5" />
              </div>
            </div>
          )}

          {step === 6 && (
            <div>
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex gap-2">
                <AlertCircle size={14} className="text-amber-600 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-700">Your answers determine which approvals and compliances may apply. Answer accurately — this triggers regulatory rule matching.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { field: "hazardous", label: "Hazardous Material Usage", desc: "Chemicals, solvents, acids, etc." },
                  { field: "eWaste", label: "E-Waste Generation", desc: "Electronic waste from manufacturing" },
                  { field: "airEmissions", label: "Air Emissions", desc: "Smoke, dust, or gaseous emissions" },
                  { field: "waterDischarge", label: "Water Discharge / Effluent", desc: "Process water or effluent discharge" },
                  { field: "boilerUse", label: "Boiler / Pressure Vessel Use", desc: "Steam boiler or pressure equipment" },
                  { field: "fireRisk", label: "Fire-Risk Operations", desc: "Welding, spray painting, chemical storage" },
                  { field: "importedMachinery", label: "Imported Machinery/Materials", desc: "Import of capital goods or raw materials" },
                  { field: "exportActivity", label: "Export Activity", desc: "Exporting finished goods" },
                ].map((item) => (
                  <label key={item.field} className={`flex items-start gap-3 p-4 border rounded-xl cursor-pointer transition-all ${form[item.field as keyof typeof form] ? "border-[var(--primary)] bg-[var(--secondary)]" : "border-[var(--border)] hover:border-[var(--primary)]/50"}`}>
                    <input type="checkbox" checked={form[item.field as keyof typeof form] as boolean}
                      onChange={(e) => update(item.field, e.target.checked)} className="accent-[var(--primary)] mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-[var(--foreground)]">{item.label}</div>
                      <div className="text-xs text-[var(--muted-foreground)] mt-0.5">{item.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button onClick={handleBack} disabled={step === 1}
            className="px-5 py-2.5 text-sm font-medium border border-[var(--border)] rounded-lg text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors disabled:opacity-40">
            Back
          </button>
          <div className="text-xs text-[var(--muted-foreground)]">Step {step} of {STEPS.length}</div>
          {step < 6 ? (
            <button onClick={handleNext}
              className="px-6 py-2.5 text-sm font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2">
              Continue <ChevronRight size={16} />
            </button>
          ) : (
            <button onClick={handleComplete} disabled={loading}
              className="px-6 py-2.5 text-sm font-semibold bg-green-600 text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-60">
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              {loading ? "Generating Roadmap..." : "Generate Regulatory Roadmap"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
