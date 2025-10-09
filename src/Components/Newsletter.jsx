// src/components/Newsletter.jsx
import React, { useState, useEffect } from "react";
import { FaFileUpload } from "react-icons/fa";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import mammoth from "mammoth";
import useUser from "./hooks/useUser";
import Swal from "sweetalert2";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const Newsletter = () => {
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resumeUploaded, setResumeUploaded] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    if (user?.resumeUploaded) {
      setResumeUploaded(true);
    }
  }, [user]);

  const handleResumeChange = (e) => {
    setResumeFile(e.target.files[0]);
    setError("");
    setSuccess("");
  };

  const extractTextFromPDF = async (file) => {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = async function () {
        try {
          const typedArray = new Uint8Array(this.result);
          const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
          let text = "";

          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            text += content.items.map((s) => s.str).join(" ") + " ";
          }
          resolve(text);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  const extractTextFromDocx = async (file) => {
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onload = async function () {
        try {
          const result = await mammoth.extractRawText({
            arrayBuffer: this.result,
          });
          resolve(result.value);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  };

  const handleResumeUpload = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!resumeFile) {
      setError("Please upload your resume file.");
      return;
    }

    try {
      let text = "";

      if (resumeFile.type === "application/pdf") {
        text = await extractTextFromPDF(resumeFile);
      } else if (
        resumeFile.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        text = await extractTextFromDocx(resumeFile);
      } else {
        setError("Unsupported file format. Please upload PDF or DOCX.");
        return;
      }

      const requiredHeadings = ["skills", "experience", "education"];
      const lowerText = text.toLowerCase();

      const allHeadingsPresent = requiredHeadings.every((heading) =>
        lowerText.includes(heading)
      );

      if (!allHeadingsPresent) {
        setError(
          "Please upload a valid resume with headings: Skills, Experience, Education."
        );
        return;
      }

      const formData = new FormData();
      formData.append("resume", resumeFile);

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_BASE_URL}/api/user/resume/${
          user?.user?._id
        }`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Resume upload failed");
      }

      setSuccess(data.message || "Resume uploaded successfully!");
      Swal.fire("Success", data.message || "Resume uploaded!", "success");
      setResumeUploaded(true);
    } catch (err) {
      console.error("Upload error:", err);
      setError("There was a problem uploading your resume.");
      Swal.fire("Error", err.message, "error");
    }
  };

  return (
    <div className="mt-20 px-6 py-10 bg-white shadow-xl rounded-lg max-w-xl mx-auto text-center">
      {/* Icon on Top */}
      <div className="flex justify-center mb-4">
        <FaFileUpload className="text-secondary text-5xl" />
      </div>

      {/* Heading and Text */}
      <h3 className="text-2xl font-bold text-gray-800 mb-2">
        Upload Your Resume
      </h3>
      <p className="text-gray-600 text-base mb-6">
        Stand out to employers! Upload your resume so recruiters can reach you
        directly with the best opportunities.
      </p>

      {/* Form */}
      <form onSubmit={handleResumeUpload} className="space-y-5">
        {/* Styled File Input */}
        <div className="relative w-full">
          <label
            htmlFor="resume-upload"
            className="cursor-pointer inline-block w-full text-center py-3 px-4 border border-dashed border-secondary rounded-md text-secondary font-medium hover:bg-secondary hover:text-white transition"
          >
            Choose Resume File
          </label>
          <input
            id="resume-upload"
            type="file"
            accept=".pdf,.docx"
            onChange={handleResumeChange}
            className="hidden"
          />
        </div>

        {/* Submit Button */}
        <input
          type="submit"
          value={resumeUploaded ? "Upload Updated Resume" : "Upload Resume"}
          className="w-full py-3 bg-secondary text-white font-semibold rounded shadow hover:bg-secondary/90 transition"
        />

        {/* Messages */}
        {error && <p className="text-red-600 text-sm">{error}</p>}
        {success && <p className="text-green-600 text-sm">{success}</p>}
      </form>
    </div>
  );
};

export default Newsletter;
