import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

const RefRedirect = () => {
  const { code } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (code) localStorage.setItem("referralCode", code);
    navigate(`/register?ref=${code || ""}`, { replace: true });
  }, [code, navigate]);

  return null;
};

export default RefRedirect;