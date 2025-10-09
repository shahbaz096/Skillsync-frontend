import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;
  const [otpArray, setOtpArray] = useState(new Array(6).fill(""));
  const [error, setError] = useState("");

  const inputsRef = useRef([]);

  // TIMER START
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes in seconds

  useEffect(() => {
    if (timeLeft === 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };
  // TIMER END

  const handleChange = (index, value) => {
    if (/^\d*$/.test(value)) {
      const newOtp = [...otpArray];
      newOtp[index] = value;
      setOtpArray(newOtp);

      if (value && index < 5) {
        inputsRef.current[index + 1].focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpArray[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otp = otpArray.join("");
    if (otp.length < 6) {
      setError("Please enter the full 6-digit OTP.");
      return;
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_BASE_URL}/verify-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, otp }),
        }
      );
      console.log({ response });
      const data = await response.json();

      if (response.ok) {
        Swal.fire("Verified", "OTP verified successfully!", "success");
        navigate("/login");
      } else {
        setError(data.message || "Invalid OTP. Please try again.");
      }
    } catch (err) {
      console.error("OTP Verification Error:", err);
      setError("Something went wrong. Please try again.");
    }
  };

  const handleResendOtp = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_BASE_URL}/send-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        Swal.fire("Success", "A new OTP has been sent to your email.", "info");
        setTimeLeft(120); // RESET TIMER
        setOtpArray(new Array(6).fill(""));
        setError("");
      } else {
        Swal.fire("Error", data.message || "Failed to resend OTP", "error");
      }
    } catch (err) {
      console.error("Resend OTP error:", err);
      Swal.fire("Error", "Something went wrong while resending OTP.", "error");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md bg-white p-8 rounded shadow-lg">
        <h2 className="text-2xl font-bold text-center mb-4 text-gray-800">
          Verify OTP
        </h2>
        <p className="text-sm text-gray-500 text-center mb-2">
          An OTP has been sent to <strong>{email}</strong>
        </p>

        {/* TIMER DISPLAY */}
        <p className="text-center text-red-500 font-medium mb-4">
          OTP expires in: {formatTime(timeLeft)}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-between gap-2">
            {otpArray.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputsRef.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                disabled={timeLeft === 0}
                className="w-10 h-12 text-center text-lg border border-gray-300 rounded"
              />
            ))}
          </div>

          {error && <p className="text-red-500 text-center text-sm">{error}</p>}

          <button
            type="submit"
            disabled={timeLeft === 0}
            className={`w-full py-2 rounded-lg transition ${
              timeLeft === 0
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            Verify
          </button>

          <button
            type="button"
            onClick={handleResendOtp}
            className="w-full text-sm text-blue-600 hover:underline mt-4"
          >
            Resend OTP
          </button>
        </form>
      </div>
    </div>
  );
};

export default VerifyOTP;
