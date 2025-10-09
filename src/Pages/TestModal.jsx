import { useState, useEffect } from "react";
import Swal from "sweetalert2";

const TestModal = ({
  testQuestions,
  userAnswers,
  setUserAnswers,
  setShowTest,
  id,
  setIsApplying,
  setApplied,
}) => {
  const [testScore, setTestScore] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isAnswered, setIsAnswered] = useState(
    Array(testQuestions.length).fill(false)
  );

  console.log({ testQuestions });

  const user = JSON.parse(localStorage.getItem("user"));
  const userEmail = user?.state?.user?.email;

  useEffect(() => {
    // ⏳ Timer countdown logic
    if (currentQuestion < testQuestions.length) {
      const timer = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(timer);
            handleNextQuestion();
            return 30;
          }
          return prevTime - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [currentQuestion, testQuestions.length]);

  // Handle tab switch to change question
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        handleNextQuestion();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [currentQuestion, testQuestions.length]);

  // Handles selecting an answer
  const handleAnswerSelect = (questionId, answer) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
    setIsAnswered((prev) => {
      const updated = [...prev];
      updated[questionId] = true;
      return updated;
    });
  };

  // Goes to next question or submits test
  const handleNextQuestion = () => {
    if (currentQuestion < testQuestions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setTimeLeft(30);
    } else {
      submitTest();
    }
  };

  const submitTest = async () => {
    setIsSubmitting(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_BASE_URL}/evaluate-test`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jobId: id,
            userId: userEmail,
            answers: userAnswers,
            questions: testQuestions,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to evaluate test");
      }

      const result = await response.json();
      setTestScore(result.score);
      setShowTest(false);

      const formatImprovementAreas = (areas) => {
        return areas
          .map(
            (area) => ` 
              <div class="mb-4">
                <p class="font-semibold text-gray-700">${area.area}</p>
                <ul class="list-disc pl-5 text-gray-600">
                  ${area.suggestions
                    .map((suggestion) => `<li>${suggestion}</li>`)
                    .join("")}
                </ul>
              </div>`
          )
          .join("");
      };

      if (result.passed) {
        Swal.fire({
          title: "Congratulations! Test Passed",
          html: `
            <div class="text-left">
              <p class="text-lg font-semibold mb-3">Score: ${result.score}%</p>
              <p class="mb-4">${result.encouragingMessage}</p>
              ${
                result.improvementAreas.length > 0
                  ? `<div class="mt-4">
                      <p class="font-semibold mb-2">Areas for Further Growth:</p>
                      ${formatImprovementAreas(result.improvementAreas)}
                    </div>`
                  : ""
              }
              <p class="mt-4 text-blue-600">Please proceed to upload your resume.</p>
            </div>
          `,
          icon: "success",
          width: 600,
          confirmButtonText: "Upload Resume",
        }).then(() => {
          handleResumeUpload();
        });
      } else {
        Swal.fire({
          title: "Test Not Passed",
          html: `
            <div class="text-left">
              <p class="text-lg font-semibold mb-3">Score: ${result.score}%</p>
              <p class="mb-4">${result.encouragingMessage}</p>
              <div class="mt-4">
                <p class="font-semibold mb-2">Areas to Focus On:</p>
                ${formatImprovementAreas(result.improvementAreas)}
              </div>
              <p class="mt-4 text-gray-600">
                We encourage you to focus on these areas and try again in the future.
                The minimum required score is 70%.
              </p>
            </div>
          `,
          icon: "error",
          width: 600,
        });
      }
    } catch (error) {
      console.error("Error submitting test:", error);
      Swal.fire("Error", error.message || "Failed to submit test", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResumeUpload = async () => {
    const { value: file } = await Swal.fire({
      title: "Upload Your Resume",
      html: `
        <p><strong>Instructions:</strong></p>
        <p style="text-align: left; font-size: 14px;">
          The resume you upload <strong>must include</strong> the following details:<br>
          - <strong>Skills</strong><br>
          - <strong>Education</strong><br>
          - <strong>Experience</strong><br>
        </p>
      `,
      input: "file",
      inputAttributes: {
        accept: "application/pdf,image/*",
        "aria-label": "Upload your resume",
      },
      confirmButtonText: "Submit Resume",
      showCancelButton: true,
      preConfirm: async (selectedFile) => {
        if (!selectedFile) {
          Swal.showValidationMessage("No file selected.");
          return false;
        }

        if (selectedFile.size > 3 * 1024 * 1024) {
          Swal.showValidationMessage("File size exceeds 3MB limit.");
          return false;
        }

        const formData = new FormData();
        formData.append("resume", selectedFile);
        formData.append("jobId", id);
        formData.append("email", userEmail);

        try {
          setIsApplying(true);
          const res = await fetch(
            `${import.meta.env.VITE_BACKEND_BASE_URL}/apply-job`,
            {
              method: "POST",
              body: formData,
            }
          );

          if (!res.ok) {
            try {
              const errorData = await res.json();
              if (errorData.error) {
                Swal.showValidationMessage(errorData.error);
              } else {
                Swal.showValidationMessage(
                  "The resume you uploaded does not match the given instructions."
                );
              }
            } catch (e) {
              Swal.showValidationMessage(
                "Failed to parse error message from server."
              );
            }
            return false;
          }

          setApplied(true);
          Swal.fire(
            "Success",
            "Your application has been submitted!",
            "success"
          );
          return true;
        } catch (error) {
          console.error("Error applying for the job:", error);
          Swal.showValidationMessage(
            error.message || "Could not submit your application."
          );
          return false;
        } finally {
          setIsApplying(false);
        }
      },
    });
  };

  const question = testQuestions[currentQuestion];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full h-full overflow-y-auto">
        <div className="border-b pb-4 mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Skills Assessment Test
            </h2>
            <p className="text-gray-600 mt-2">
              You have 30 seconds per question.
            </p>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-red-600">
              Time Left: {timeLeft}s
            </p>
            <p className="text-sm text-gray-600">
              Question {currentQuestion + 1} of {testQuestions.length}
            </p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-6">
          <div className="flex items-start mb-4">
            <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3">
              {currentQuestion + 1}
            </span>
            <p className="font-medium text-gray-800 text-lg">
              {question.question}
            </p>
          </div>

          <div className="ml-11 space-y-3">
            {question.options.map((option, optIndex) => (
              <label
                key={optIndex}
                className={`flex items-center p-3 rounded-lg border transition-all cursor-pointer
                  ${
                    userAnswers[currentQuestion] === option
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-blue-200 hover:bg-gray-50"
                  }`}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestion}`}
                  value={option}
                  onChange={() => handleAnswerSelect(currentQuestion, option)}
                  checked={userAnswers[currentQuestion] === option}
                  className="form-radio h-4 w-4 text-blue-600 focus:ring-blue-500"
                  disabled={timeLeft === 0 && !isAnswered[currentQuestion]}
                />
                <span className="ml-3 text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="border-t pt-6 mt-6 flex justify-between items-center">
          <button
            onClick={() => setShowTest(false)}
            className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel Test
          </button>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              {Object.keys(userAnswers).length} answered
            </span>
            {currentQuestion === testQuestions.length - 1 ? (
              <button
                onClick={submitTest}
                disabled={isSubmitting}
                className={`px-6 py-2.5 rounded-lg text-white font-medium transition-all ${
                  isSubmitting
                    ? "bg-green-400 cursor-wait"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {isSubmitting ? "Submitting..." : "Submit Test"}
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="px-6 py-2.5 rounded-lg text-white font-medium transition-all bg-blue-600 hover:bg-blue-700"
                disabled={timeLeft === 0 && !isAnswered[currentQuestion]}
              >
                Next Question
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestModal;
