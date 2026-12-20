import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FiUser, FiMail, FiPhone, FiLock, FiChevronDown, FiGift } from "react-icons/fi";
import api from "../../services/api";
import toast from "react-hot-toast";

const COUNTRY_CODES = [
  { code: "+92",  flag: "🇵🇰", name: "Pakistan" },
  { code: "+1",   flag: "🇺🇸", name: "USA" },
  { code: "+1",   flag: "🇨🇦", name: "Canada" },
  { code: "+44",  flag: "🇬🇧", name: "UK" },
  { code: "+91",  flag: "🇮🇳", name: "India" },
  { code: "+880", flag: "🇧🇩", name: "Bangladesh" },
  { code: "+94",  flag: "🇱🇰", name: "Sri Lanka" },
  { code: "+977", flag: "🇳🇵", name: "Nepal" },
  { code: "+93",  flag: "🇦🇫", name: "Afghanistan" },
  { code: "+971", flag: "🇦🇪", name: "UAE" },
  { code: "+966", flag: "🇸🇦", name: "Saudi Arabia" },
  { code: "+974", flag: "🇶🇦", name: "Qatar" },
  { code: "+973", flag: "🇧🇭", name: "Bahrain" },
  { code: "+968", flag: "🇴🇲", name: "Oman" },
  { code: "+965", flag: "🇰🇼", name: "Kuwait" },
  { code: "+962", flag: "🇯🇴", name: "Jordan" },
  { code: "+20",  flag: "🇪🇬", name: "Egypt" },
  { code: "+90",  flag: "🇹🇷", name: "Turkey" },
  { code: "+61",  flag: "🇦🇺", name: "Australia" },
  { code: "+64",  flag: "🇳🇿", name: "New Zealand" },
  { code: "+49",  flag: "🇩🇪", name: "Germany" },
  { code: "+33",  flag: "🇫🇷", name: "France" },
  { code: "+39",  flag: "🇮🇹", name: "Italy" },
  { code: "+34",  flag: "🇪🇸", name: "Spain" },
  { code: "+31",  flag: "🇳🇱", name: "Netherlands" },
  { code: "+46",  flag: "🇸🇪", name: "Sweden" },
  { code: "+41",  flag: "🇨🇭", name: "Switzerland" },
  { code: "+7",   flag: "🇷🇺", name: "Russia" },
  { code: "+86",  flag: "🇨🇳", name: "China" },
  { code: "+81",  flag: "🇯🇵", name: "Japan" },
  { code: "+82",  flag: "🇰🇷", name: "South Korea" },
  { code: "+65",  flag: "🇸🇬", name: "Singapore" },
  { code: "+60",  flag: "🇲🇾", name: "Malaysia" },
  { code: "+66",  flag: "🇹🇭", name: "Thailand" },
  { code: "+63",  flag: "🇵🇭", name: "Philippines" },
  { code: "+62",  flag: "🇮🇩", name: "Indonesia" },
  { code: "+27",  flag: "🇿🇦", name: "South Africa" },
  { code: "+234", flag: "🇳🇬", name: "Nigeria" },
  { code: "+254", flag: "🇰🇪", name: "Kenya" },
  { code: "+55",  flag: "🇧🇷", name: "Brazil" },
  { code: "+52",  flag: "🇲🇽", name: "Mexico" },
];

const Register = () => {
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState({
    firstName:    "",
    lastName:     "",
    email:        "",
    phone:        "",
    password:     "",
    referralCode: "",
  });
  const [countryCode, setCountryCode] = useState(COUNTRY_CODES[0]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ Auto-fill referral code from URL ?ref=CODE
  useEffect(() => {
    const refCode = searchParams.get("ref");
    if (refCode) {
      setForm(prev => ({ ...prev, referralCode: refCode.toUpperCase() }));
    }
  }, [searchParams]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.email || !form.phone || !form.password) {
      toast.error("Please fill out all required fields");
      return;
    }
    setLoading(true);

    try {
      const derivedUsername = form.email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "").toLowerCase() + Math.floor(10 + Math.random() * 90);

      const registrationPayload = {
        firstName:    form.firstName,
        lastName:     form.lastName,
        username:     derivedUsername,
        email:        form.email,
        password:     form.password,
        phone:        form.phone,
        countryCode:  countryCode.code,
        city:         "Karachi",
        country:      countryCode.name,
        referralCode: form.referralCode.trim().toUpperCase() || undefined,
      };

      await api.post("/auth/register", registrationPayload);

      toast.success("Account created successfully! You can now login.");
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        "Something went wrong during registration."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputWrap  = "mt-2 h-14 rounded-2xl border border-purple-200 bg-purple-50/60 flex items-center px-4";
  const inputClass = "w-full h-full bg-transparent outline-none px-3 text-slate-700 text-sm";
  const labelClass = "text-slate-600 text-sm font-semibold";

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-cyan-50 flex items-start lg:items-center justify-center px-4 py-8 overflow-y-auto">
      <div className="w-full max-w-7xl grid lg:grid-cols-2 gap-10 items-start py-6">

        {/* ── LEFT SIDE ── */}
        <div className="hidden lg:flex flex-col justify-center px-10 lg:mt-20">
          <img src={logo} alt="logo" loading="lazy" className="w-56 mb-8" />
          <h1 className="text-5xl font-extrabold text-slate-900 leading-tight">Join DarazCLick Today!</h1>
          <p className="text-slate-500 mt-5 text-lg max-w-lg leading-8">
            Create your account, complete exciting tasks, watch videos, invite friends and earn amazing rewards daily.
          </p>
          <div className="flex flex-wrap gap-4 mt-10">
            {[
              { emoji: "💰", title: "Daily Earnings",  sub: "Complete Tasks"     },
              { emoji: "🎥", title: "Watch Videos",    sub: "Get Rewards"        },
              { emoji: "👨‍👩‍👦", title: "Invite Friends", sub: "Earn Referral Bonus" },
            ].map((f) => (
              <div key={f.title} className="bg-white px-5 py-4 rounded-2xl shadow-sm flex items-center gap-3">
                <span className="text-2xl">{f.emoji}</span>
                <div>
                  <h3 className="font-semibold text-sm">{f.title}</h3>
                  <p className="text-xs text-slate-500">{f.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT SIDE ── */}
        <div className="w-full flex justify-center">
          <div className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-[35px] shadow-xl overflow-hidden">

            <div className="h-2 bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]" />

            <div className="p-6 sm:p-10">

              {/* Mobile Logo */}
              <div className="flex justify-center lg:hidden mb-8">
                <img src={logo} alt="logo" loading="lazy" className="w-40" />
              </div>

              <h1 className="text-4xl font-extrabold text-slate-900">Create Account 🚀</h1>
              <p className="text-slate-400 mt-3 text-base">Register your DarazCLick account</p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">

                {/* First Name */}
                <div>
                  <label className={labelClass}>First Name</label>
                  <div className={inputWrap}>
                    <FiUser className="text-slate-400 text-xl" />
                    <input type="text" name="firstName" value={form.firstName} onChange={handleChange}
                      placeholder="Enter first name" className={inputClass} />
                  </div>
                </div>

                {/* Last Name */}
                <div>
                  <label className={labelClass}>Last Name</label>
                  <div className={inputWrap}>
                    <FiUser className="text-slate-400 text-xl" />
                    <input type="text" name="lastName" value={form.lastName} onChange={handleChange}
                      placeholder="Enter last name" className={inputClass} />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className={labelClass}>Email Address</label>
                  <div className={inputWrap}>
                    <FiMail className="text-slate-400 text-xl" />
                    <input type="email" name="email" value={form.email} onChange={handleChange}
                      placeholder="Enter email address" className={inputClass} />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <div className="mt-2 h-14 rounded-2xl border border-purple-200 bg-purple-50/60 flex items-center overflow-visible relative">
                    <div className="relative flex-shrink-0">
                      <button type="button" onClick={() => setShowDropdown(!showDropdown)}
                        className="flex items-center gap-1.5 px-3 py-2 h-14 border-r border-purple-200 cursor-pointer hover:bg-purple-100/50 transition-all">
                        <span className="text-lg">{countryCode.flag}</span>
                        <span className="text-slate-700 font-semibold text-sm">{countryCode.code}</span>
                        <FiChevronDown className="text-slate-400 text-sm" />
                      </button>
                      {showDropdown && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                          <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-20 max-h-60 overflow-y-auto">
                            {COUNTRY_CODES.map((c) => (
                              <button key={c.code} type="button"
                                onClick={() => { setCountryCode(c); setShowDropdown(false); }}
                                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-orange-50 transition-all cursor-pointer text-left ${countryCode.code === c.code ? "bg-purple-50" : ""}`}>
                                <span className="text-lg">{c.flag}</span>
                                <span className="text-slate-600 font-semibold text-sm">{c.code}</span>
                                <span className="text-slate-400 text-xs">{c.name}</span>
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                    <div className="flex items-center flex-1 px-3 gap-2">
                      <FiPhone className="text-slate-400 text-xl flex-shrink-0" />
                      <input type="tel" name="phone" value={form.phone} onChange={handleChange}
                        placeholder="3001234567"
                        className="w-full h-full bg-transparent outline-none text-slate-700 text-sm" />
                    </div>
                  </div>
                  <p className="text-slate-400 text-xs mt-1.5 ml-1">
                    Full number: {countryCode.code}{form.phone || "xxxxxxxxxx"}
                  </p>
                </div>

                {/* Password */}
                <div>
                  <label className={labelClass}>Password</label>
                  <div className={inputWrap}>
                    <FiLock className="text-slate-400 text-xl" />
                    <input type="password" name="password" value={form.password} onChange={handleChange}
                      placeholder="Enter password" className={inputClass} />
                  </div>
                </div>

                {/* ✅ Referral Code */}
                <div>
                  <label className={labelClass}>
                    Referral Code <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <div className={`${inputWrap} ${form.referralCode ? "border-orange-300 bg-orange-50/40" : ""}`}>
                    <FiGift className={`text-xl ${form.referralCode ? "text-orange-500" : "text-slate-400"}`} />
                    <input type="text" name="referralCode" value={form.referralCode} onChange={handleChange}
                      placeholder="Enter referral code (e.g. BBHYZM)"
                      className={inputClass}
                      style={{ textTransform: "uppercase" }}
                    />
                    {form.referralCode && (
                      <span className="text-orange-500 text-xs font-bold flex-shrink-0">✓ Applied</span>
                    )}
                  </div>
                  {form.referralCode && (
                    <p className="text-orange-500 text-xs mt-1.5 ml-1 font-medium">
                      🎁 Referral code applied!
                    </p>
                  )}
                </div>

                {/* Submit */}
                <button type="submit" disabled={loading}
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-xl shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer mt-3 disabled:opacity-50">
                  {loading ? "Loading..." : "Create Account →"}
                </button>

              </form>

              <div className="flex items-center gap-4 my-8">
                <div className="flex-1 h-[1px] bg-slate-200" />
                <span className="text-slate-400 text-sm">Already have an account?</span>
                <div className="flex-1 h-[1px] bg-slate-200" />
              </div>

              <p className="text-center text-slate-500 text-lg">
                Already registered?{" "}
                <Link to="/" className="text-orange-600 font-bold hover:underline">Sign In</Link>
              </p>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Register;