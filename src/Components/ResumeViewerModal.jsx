import { Worker, Viewer } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";

const ResumeViewerModal = ({ resumeUrl, onClose }) => {
  if (!resumeUrl) return null;

  // Encode the resume URL to handle spaces and special characters
  const encodedUrl = encodeURI(resumeUrl);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-white w-3/4 h-3/4 p-4 rounded-lg shadow-lg flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-700">Resume Viewer</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 transition duration-200"
          >
            ✖
          </button>
        </div>
        <div className="flex-grow overflow-auto">
          <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
            <Viewer fileUrl={encodedUrl} />
          </Worker>
        </div>
      </div>
    </div>
  );
};

export default ResumeViewerModal;
