// src/pages/admin/AdminSiteSettings.jsx

import React, { useState, useEffect } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import {
  FiSave, FiSmartphone, FiMessageCircle,
  FiMail, FiGlobe, FiPhone, FiCheckCircle,
} from "react-icons/fi";
import api from "../../services/api";

const SettingInput = ({ label, name, placeholder, type = "text", icon, value, onChange }) => (
  <div>
    <label className="text-slate-500 text-xs font-semibold uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
      {icon && <span className="text-slate-400">{icon}</span>}
      {label}
    </label>
    <input
      type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
      className="w-full border-2 border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-orange-400 transition-all bg-white"
    />
  </div>
);

// ─── Skeleton ─────────────────────────────────────────────────
const SiteSettingsSkeleton = () => (
  <div className="flex flex-col gap-5 max-w-2xl">
    {[
      { label: "Payment Numbers", count: 4, cols: 2 },
      { label: "WhatsApp & Community", count: 3, cols: 1 },
      { label: "Support", count: 1, cols: 1 },
    ].map((section) => (
      <div key={section.label} className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
          <Skeleton width={20} height={20} borderRadius={6} />
          <Skeleton width={160} height={14} borderRadius={6} />
        </div>
        <div className={`px-5 py-5 grid gap-4 ${section.cols === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
          {Array(section.count).fill(0).map((_, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <Skeleton width={120} height={10} borderRadius={6} />
              <Skeleton height={42} borderRadius={12} />
            </div>
          ))}
        </div>
      </div>
    ))}
    <Skeleton width={160} height={46} borderRadius={16} className="self-end" />
  </div>
);

// ─── Main Component ───────────────────────────────────────────
const AdminSiteSettings = () => {
  const [form, setForm] = useState({
    easypaisaNumber: "", easypaisaName: "",
    jazzcashNumber:  "", jazzcashName:  "",
    whatsappCommunity: "", whatsappChannel: "",
    whatsappAdmin: "", supportEmail: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get("/admin/settings");
        const d   = res.data.data || {};
        setForm({
          easypaisaNumber:   d.easypaisaNumber   || "",
          easypaisaName:     d.easypaisaName     || "",
          jazzcashNumber:    d.jazzcashNumber    || "",
          jazzcashName:      d.jazzcashName      || "",
          whatsappCommunity: d.whatsappCommunity || "",
          whatsappChannel:   d.whatsappChannel   || "",
          whatsappAdmin:     d.whatsappAdmin     || "",
          supportEmail:      d.supportEmail      || "",
        });
      } catch (err) {
        setError("Failed to load settings.");
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSuccess(false);
    setError("");
  };

  const handleSave = async () => {
    setSaving(true);
    setSuccess(false);
    setError("");
    try {
      await api.put("/admin/settings", form);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SiteSettingsSkeleton />;

  return (
    <div className="flex flex-col gap-5 max-w-2xl">

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-2xl">{error}</div>
      )}
      {success && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-600 text-sm px-4 py-3 rounded-2xl">
          <FiCheckCircle /> Settings saved successfully!
        </div>
      )}

      {/* Payment Numbers */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
          <FiSmartphone className="text-green-500 text-lg" />
          <h3 className="text-slate-800 font-bold text-base">Payment Numbers</h3>
        </div>
        <div className="px-5 py-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SettingInput label="Easypaisa Number"       name="easypaisaNumber"   placeholder="03XX-XXXXXXX"  type="tel"   value={form.easypaisaNumber}   onChange={handleChange} />
          <SettingInput label="Easypaisa Account Name" name="easypaisaName"     placeholder="e.g. Ali Khan"             value={form.easypaisaName}     onChange={handleChange} />
          <SettingInput label="JazzCash Number"        name="jazzcashNumber"    placeholder="03XX-XXXXXXX"  type="tel"   value={form.jazzcashNumber}    onChange={handleChange} />
          <SettingInput label="JazzCash Account Name"  name="jazzcashName"      placeholder="e.g. Ali Khan"             value={form.jazzcashName}      onChange={handleChange} />
        </div>
      </div>

      {/* WhatsApp & Community */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
          <FiMessageCircle className="text-emerald-500 text-lg" />
          <h3 className="text-slate-800 font-bold text-base">WhatsApp & Community</h3>
        </div>
        <div className="px-5 py-5 flex flex-col gap-4">
          <SettingInput label="WhatsApp Community Link" name="whatsappCommunity" placeholder="https://chat.whatsapp.com/..."     icon={<FiGlobe />} value={form.whatsappCommunity} onChange={handleChange} />
          <SettingInput label="WhatsApp Channel Link"   name="whatsappChannel"   placeholder="https://whatsapp.com/channel/..." icon={<FiGlobe />} value={form.whatsappChannel}   onChange={handleChange} />
          <SettingInput label="Admin WhatsApp Number"   name="whatsappAdmin"     placeholder="923001234567"                     icon={<FiPhone />} value={form.whatsappAdmin}     onChange={handleChange} type="tel" />
          <p className="text-slate-400 text-xs">Admin number format: <strong>923001234567</strong> (92 = Pakistan code, no spaces or +)</p>
        </div>
      </div>

      {/* Support */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
          <FiMail className="text-rose-500 text-lg" />
          <h3 className="text-slate-800 font-bold text-base">Support</h3>
        </div>
        <div className="px-5 py-5">
          <SettingInput label="Support Email" name="supportEmail" placeholder="support@yourapp.com" type="email" icon={<FiMail />} value={form.supportEmail} onChange={handleChange} />
        </div>
      </div>

      {/* Save Button */}
      <button onClick={handleSave} disabled={saving}
        className="flex items-center justify-center gap-2 w-full sm:w-auto sm:self-end px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg disabled:opacity-60">
        <FiSave />
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </div>
  );
};

export default AdminSiteSettings;