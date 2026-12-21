import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import { FiGift, FiClipboard, FiInfo, FiUsers, FiAward, FiList } from "react-icons/fi";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

const LEVEL_LABELS = { 1: "Direct", 2: "2nd Level", 3: "3rd Level" };

// ─── Stat Card ────────────────────────────────────────────────
const StatCard = ({ icon, value, label, iconBg }) => (
  <div className="bg-white rounded-3xl flex flex-col items-center gap-3 py-6 px-3 shadow-sm flex-1">
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white text-2xl ${iconBg}`}>
      {icon}
    </div>
    <span className="text-slate-900 font-extrabold text-3xl">{value}</span>
    <span className="text-slate-400 text-xs sm:text-sm text-center">{label}</span>
  </div>
);

// ─── Main Referral ────────────────────────────────────────────
const Referral = () => {
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({ totalMembers: 0, yourLevel: 0, dailyLimit: 0 });
  const [teamMembers, setTeamMembers] = useState([]);
  const [referralLink, setReferralLink] = useState("");
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [commission, setCommission] = useState({ total: 0, level1: 0, level2: 0, level3: 0, level1Percent: 0, level2Percent: 0, level3Percent: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, teamRes] = await Promise.all([
          api.get("/referral/stats"),
          api.get("/referral/my-team"),
        ]);

        const s = statsRes.data.data;
        setStats({
          totalMembers: s.totalReferrals || 0,
          yourLevel: s.level || 0,
          dailyLimit: s.dailyLimit || 0,
        });

        setCommission({
          total: s.totalCommission || 0,
          level1: s.level1Commission || 0,
          level2: s.level2Commission || 0,
          level1Percent: s.level1Percent || 0,
          level2Percent: s.level2Percent || 0,
          level3: s.level3Commission || 0,
          level3Percent: s.level3Percent || 0,
        });

        setTeamMembers(teamRes.data.data || []);

        // Build referral link from user data
        if (user?.referralCode) {
          setReferralLink(`${window.location.origin}/ref/${user.referralCode}`);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
      <div className="w-full max-w-md sm:max-w-xl lg:max-w-2xl mx-auto flex flex-col gap-5">

        {/* LOGO */}
        <div className="flex justify-center">
          <img
            src={logo}
            alt="DarazCLick"
            loading="lazy"
            className="w-32 sm:w-36 lg:w-40"
          />
        </div>

        {/* REFERRAL LINK CARD */}
        <div className="bg-white rounded-3xl px-5 py-5 sm:px-6 sm:py-6 shadow-sm flex flex-col gap-4">

          {/* Header */}
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <FiGift className="text-rose-500 text-xl" />
            <h3 className="text-slate-800 font-bold text-base sm:text-lg">
              Your Referral Link
            </h3>
          </div>

          {/* Input + Copy */}
          <div className="flex gap-3">
            <div className="flex-1 px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-slate-500 text-sm truncate flex items-center">
              {referralLink || "Loading..."}
            </div>
            <button
              onClick={handleCopy}
              className={`flex items-center gap-2 px-5 py-3.5 rounded-2xl font-semibold text-sm text-white flex-shrink-0 border-none cursor-pointer transition-all duration-200 hover:opacity-90 active:scale-95 ${copied
                ? "bg-emerald-500"
                : "bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]"
                }`}
            >
              <FiClipboard className="text-base" />
              {copied ? "Copied!" : "Copy Link"}
            </button>
          </div>

          {/* Hint */}
          <div className="flex items-start gap-2">
            <FiInfo className="text-amber-500 text-base mt-0.5 flex-shrink-0" />
            <p className="text-slate-500 text-xs sm:text-sm">
              Share this link to invite friends and earn referral commissions!
            </p>
          </div>
        </div>

        {/* STATS ROW */}
        <div className="flex gap-3">
          <StatCard
            icon={<FiUsers />}
            value={stats.totalMembers}
            label="Total Members"
            iconBg="bg-gradient-to-br from-slate-700 to-slate-900"
          />
          <StatCard
            icon={<FiAward />}
            value={stats.yourLevel}
            label="Your Level"
            iconBg="bg-gradient-to-br from-emerald-400 to-green-600"
          />
          <StatCard
            icon={<FiList />}
            value={stats.dailyLimit}
            label="Daily Limit"
            iconBg="bg-gradient-to-br from-blue-400 to-blue-600"
          />
        </div>

        {/* COMMISSION */}
        <div className="bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] rounded-3xl px-6 py-6 shadow-xl shadow-orange-200">
          <p className="text-white/70 text-xs font-semibold uppercase tracking-widest">Total Commission Earned</p>
          <h2 className="text-white font-extrabold text-3xl mt-1">Rs {Number(commission.total).toLocaleString()}</h2>
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[
              { label: `Direct · ${commission.level1Percent}%`, value: commission.level1 },
              { label: `2nd Level · ${commission.level2Percent}%`, value: commission.level2 },
              { label: `3rd Level · ${commission.level3Percent}%`, value: commission.level3 },
            ].map((c) => (
              <div key={c.label} className="bg-white/15 rounded-2xl px-4 py-3">
                <p className="text-white/70 text-xs font-semibold">{c.label}</p>
                <p className="text-white font-extrabold text-lg">Rs {Number(c.value).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>

        {/* TEAM MEMBERS */}
        <div className="bg-white rounded-3xl px-5 py-5 shadow-sm flex flex-col gap-4">

          {/* Header */}
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <FiUsers className="text-rose-500 text-lg" />
            <h3 className="text-slate-800 font-bold text-base sm:text-lg">
              Team Members
            </h3>
          </div>

          {loading ? (
            <div className="flex flex-col gap-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-4 py-3 border-b border-slate-50">
                  <Skeleton width={44} height={44} borderRadius={50} />
                  <div className="flex-1">
                    <Skeleton width="50%" height={13} borderRadius={6} />
                    <Skeleton width="70%" height={10} borderRadius={6} style={{ marginTop: 5 }} />
                    <Skeleton width="40%" height={9} borderRadius={6} style={{ marginTop: 4 }} />
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <Skeleton width={45} height={22} borderRadius={99} />
                    <Skeleton width={55} height={22} borderRadius={99} />
                  </div>
                </div>
              ))}
            </div>
          ) : teamMembers.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-10">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                <FiUsers className="text-slate-300 text-3xl" />
              </div>
              <p className="text-slate-400 text-sm text-center">
                No team members yet. Share your referral link to invite friends!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {teamMembers.map((member) => (
                <div
                  key={member._id}
                  className="flex items-center gap-4 py-3 border-b border-slate-50 last:border-0"
                >
                  {/* Avatar */}
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-rose-400 to-purple-500 flex items-center justify-center text-white font-bold text-base flex-shrink-0">
                    {member.firstName?.[0] || "U"}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-800 font-semibold text-sm truncate">
                      {member.firstName} {member.lastName}
                    </p>
                    <p className="text-slate-400 text-xs truncate">{member.email}</p>
                    <p className="text-slate-300 text-xs mt-0.5">
                      {new Date(member.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                    <p className="text-xs mt-1 font-semibold text-[#FF6B00]">
                      {LEVEL_LABELS[member.referralLevel]} · Rs {member.commissionEarned || 0} earned
                    </p>
                  </div>

                  {/* Right: Level + Status */}
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-purple-100 text-[#FF6B00]">
                      Lv {member.level}
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${member.status === "active"
                      ? "bg-emerald-100 text-emerald-600"
                      : "bg-slate-100 text-slate-400"
                      }`}>
                      {member.status === "active" ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Referral;