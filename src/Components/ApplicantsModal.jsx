import React, { useState } from "react";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const ApplicantsModal = ({ applicants, closeModal }) => {
  const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;

  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [interviewDate, setInterviewDate] = useState(new Date());
  const [isSending, setIsSending] = useState(false);
  console.log("applicants", applicants);
  const [selectedResume, setSelectedResume] = useState(null);
  const handleViewResume = (resumePath) => {
    const fullUrl = `${BASE_URL}${resumePath}`;
    setSelectedResume(fullUrl);
  };

  const closeResumeViewer = () => {
    setSelectedResume(null);
  };

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white w-1/3 max-w-lg p-6 rounded-lg shadow-lg">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-700">Applicants</h2>
          <button
            onClick={closeModal}
            className="text-gray-500 hover:text-red-600 transition duration-200"
          >
            ✖
          </button>
        </div>

        {/* Content Section */}
        <div className="max-h-60 overflow-y-auto">
          {applicants.length === 0 ? (
            <p className="text-gray-500 text-center">
              No applicants available for this job.
            </p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {applicants.map((applicant) => (
                <li
                  key={applicant.id}
                  className="flex justify-between py-3 items-center hover:bg-gray-100 px-2 rounded"
                >
                  <div>
                    <p className="text-gray-800 font-medium">
                      {applicant.user?.username}
                    </p>
                    <p className="text-sm text-gray-500">{applicant.email}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(applicant.appliedAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      className="bg-blue-500 text-white px-4 py-1 rounded hover:bg-blue-600 transition"
                      onClick={() => handleViewResume(applicant.resumePath)}
                    >
                      View Resume
                    </button>

                    <button
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
                      onClick={() => {
                        setSelectedApplicant(applicant);
                        setShowScheduleModal(true);
                      }}
                    >
                      Schedule Interview
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Section */}
        <div className="mt-4 flex justify-end">
          <button
            onClick={closeModal}
            className="bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400 transition"
          >
            Close
          </button>
        </div>
      </div>

      {/* PDF Viewer Modal */}
      {selectedResume && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
          <div className="bg-white w-3/4 h-3/4 p-4 rounded-lg shadow-lg flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-700">Resume Viewer</h2>
              <button
                onClick={closeResumeViewer}
                className="text-gray-500 hover:text-red-600 transition duration-200"
              >
                ✖
              </button>
            </div>
            <div className="flex-grow overflow-auto">
              <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                <Viewer fileUrl={selectedResume} />
              </Worker>
            </div>
          </div>
        </div>
      )}

      {showScheduleModal && selectedApplicant && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-bold mb-2">Schedule Interview</h2>
            <p className="text-sm text-gray-600 mb-4">
              Send an interview invite to{" "}
              <strong>{selectedApplicant.email}</strong>
            </p>

            <label className="block text-sm font-medium text-gray-700 mb-1">
              Interview Date & Time
            </label>
            <DatePicker
              selected={interviewDate}
              onChange={(date) => setInterviewDate(date)}
              showTimeSelect
              timeFormat="HH:mm"
              timeIntervals={15}
              dateFormat="MMMM d, yyyy h:mm aa"
              className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
            />

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  setIsSending(true);
                  try {
                    const res = await fetch(
                      `${
                        import.meta.env.VITE_BACKEND_BASE_URL
                      }/api/send-interview`,
                      {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          email: selectedApplicant.email,
                          username: selectedApplicant.user?.username,
                          date: interviewDate,
                        }),
                      }
                    );

                    if (res.ok) {
                      alert("Interview invitation sent successfully.");
                      setShowScheduleModal(false);
                    } else {
                      // Extract error message from response JSON if any
                      const data = await res.json();
                      alert(
                        "Failed to send invitation: " +
                          (data.error || "Unknown error")
                      );
                    }
                  } catch (err) {
                    console.error(err);
                    alert("Error sending interview.");
                  } finally {
                    setIsSending(false);
                  }
                }}
                disabled={isSending}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                {isSending ? "Sending..." : "Send Invitation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicantsModal;
