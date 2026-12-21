import React, { useState, useEffect } from "react";
import { FiShield, FiX } from "react-icons/fi";
import logo from "../../assets/logo.png";
import api from "../../services/api";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import toast from "react-hot-toast";

const Certifications = () => {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    const fetchCerts = async () => {
      try {
        const res = await api.get("/certifications");
        setCerts(res.data.data || []);
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to load certificates");
      } finally {
        setLoading(false);
      }
    };
    fetchCerts();
  }, []);

  return (
    <>
      {preview && (
        <div onClick={() => setPreview(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-5">
          <button onClick={() => setPreview(null)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white flex items-center justify-center cursor-pointer">
            <FiX />
          </button>
          <img src={preview} alt="Certificate" onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain" />
        </div>
      )}

      <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-12 lg:py-10 font-sans">
        <div className="w-full max-w-md sm:max-w-xl lg:max-w-3xl mx-auto flex flex-col gap-5">
          <div className="flex justify-center">
            <img src={logo} alt="DarazClick" loading="lazy" className="w-32 sm:w-36" />
          </div>

          <div className="bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] rounded-3xl px-6 py-6 shadow-xl flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <FiShield className="text-white text-3xl" />
            </div>
            <div>
              <h2 className="text-white font-extrabold text-xl">Our Certifications</h2>
              <p className="text-white/80 text-sm mt-0.5">Verified & trusted platform</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {loading ? (
              Array(4).fill(0).map((_, i) => <Skeleton key={i} height={180} borderRadius={20} />)
            ) : certs.length === 0 ? (
              <p className="text-slate-400 text-sm col-span-full text-center py-10">No certificates available yet.</p>
            ) : certs.map((c) => (
              <button key={c._id} onClick={() => setPreview(c.image)}
                className="bg-white rounded-2xl shadow-sm overflow-hidden text-left cursor-pointer hover:shadow-md active:scale-95 transition-all">
                <img src={c.image} alt={c.title} loading="lazy" className="w-full h-36 object-cover" />
                {c.title && <p className="px-3 py-2.5 text-slate-700 text-xs font-semibold truncate">{c.title}</p>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Certifications;