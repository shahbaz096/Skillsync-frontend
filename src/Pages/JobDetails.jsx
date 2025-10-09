import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import PageHeader from "../Components/PageHeader";
import TestModal from "./TestModal";
import Loader from "../Components/Loader"; // ✅ Import loader

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [showTest, setShowTest] = useState(false);
  const [testQuestions, setTestQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [isGeneratingTest, setIsGeneratingTest] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${import.meta.env.VITE_BACKEND_BASE_URL}/all-jobs/${id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch job details.");
        }
        return res.json();
      })
      .then((data) => {
        setJob(data);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching job details:", error);
        Swal.fire("Error", "Job details could not be fetched.", "error");
        navigate("/");
      });
  }, [id, navigate]);

  const generateTest = async () => {
    setIsGeneratingTest(true);
    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_BASE_URL}/generate-test`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jobId: id,
            jobTitle: job.jobTitle,
            jobDescription: job.description,
            skills: job.skills,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to generate test");
      }

      const data = await response.json();
      setTestQuestions(data.questions);
      setShowTest(true);
    } catch (error) {
      console.error("Error generating test:", error);
      Swal.fire("Error", "Failed to generate test questions", "error");
    } finally {
      setIsGeneratingTest(false);
    }
  };

  const handleApply = async () => {
    const userRole = localStorage.getItem("role");

    if (userRole === "employee") {
      const { value: confirmation } = await Swal.fire({
        title: "Ready to take the test?",
        text: "You need to complete a short assessment before applying",
        icon: "info",
        showCancelButton: true,
        confirmButtonColor: "#026e1d",
        cancelButtonColor: "#888888",
        confirmButtonText: "Yes, start test!",
      });

      if (confirmation) {
        generateTest();
      }
    } else {
      Swal.fire(
        "Unauthorized",
        "You need to be logged in as an employee to apply.",
        "error"
      );
      navigate("/login", { state: { from: `/job/${id}` } });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 font-sans">
      <PageHeader title="Job Details" path="Job Details" />

      {isGeneratingTest && <Loader />}

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-lg text-gray-500">Loading job details...</p>
        </div>
      ) : job ? (
        <>
          <div className="bg-white border border-gray-200 shadow-2xl rounded-3xl p-10 transition-all duration-300">
            <h1 className="text-4xl font-bold mb-2 tracking-wide">
              {job.jobTitle.toUpperCase()}
            </h1>
            <p className="text-gray-700 text-lg mb-6">{job.description}</p>

            <hr className="my-6 border-t border-gray-200" />

            <div className="grid md:grid-cols-2 gap-y-5 gap-x-10 text-gray-800 text-base leading-relaxed">
              <div>
                <span className="block font-bold text-[#026e1d]">Company:</span>
                <p>{job.companyName}</p>
              </div>
              <div>
                <span className="block font-bold text-[#026e1d]">
                  Salary Range:
                </span>
                <p>
                  ${job.minPrice} - ${job.maxPrice}
                </p>
              </div>
              <div>
                <span className="block font-bold text-[#026e1d]">
                  Employment Type:
                </span>
                <p>{job.employmentType}</p>
              </div>
              <div>
                <span className="block font-bold text-[#026e1d]">
                  Experience Level:
                </span>
                <p>{job.experienceLevel}</p>
              </div>
              <div>
                <span className="block font-bold text-[#026e1d]">
                  Salary Type:
                </span>
                <p>{job.salaryType}</p>
              </div>
              <div>
                <span className="block font-bold text-[#026e1d]">
                  Location:
                </span>
                <p>{job.jobLocation}</p>
              </div>
              <div>
                <span className="block font-bold text-[#026e1d]">
                  Posted On:
                </span>
                <p>{new Date(job.postingDate).toLocaleDateString()}</p>
              </div>
            </div>

            <hr className="my-6 border-t border-gray-200" />

            <div className="mb-6">
              <span className="block font-bold text-[#026e1d] text-lg mb-2">
                Required Skills:
              </span>
              {job.skills && job.skills.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {job.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-block bg-[#026e1d]/10 text-[#026e1d] font-medium text-sm px-3 py-1 rounded-full shadow-sm border border-[#026e1d]/30"
                    >
                      {skill.label}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No skills listed</p>
              )}
            </div>

            <div className="mt-8 text-right">
              <button
                className={`px-10 py-3 text-lg rounded-xl font-semibold transition duration-300 shadow-md transform hover:scale-105 ${
                  applied || isApplying || isGeneratingTest
                    ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                    : "bg-gradient-to-r from-[#026e1d] to-green-700 text-white hover:brightness-110"
                }`}
                disabled={applied || isApplying || isGeneratingTest}
                onClick={handleApply}
              >
                {isGeneratingTest
                  ? "Preparing Test..."
                  : isApplying
                  ? "Submitting..."
                  : applied
                  ? "Application Sent"
                  : "Apply Now"}
              </button>
            </div>
          </div>

          {/* Test Modal */}
          {showTest && (
            <TestModal
              job={job}
              testQuestions={testQuestions}
              userAnswers={userAnswers}
              setUserAnswers={setUserAnswers}
              setShowTest={setShowTest}
              id={id}
              setIsApplying={setIsApplying}
              setApplied={setApplied}
            />
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <p className="text-lg text-red-500 font-semibold">Job not found.</p>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
