import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import CreatableSelect from "react-select/creatable";
import React, { useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

// Validation Schema

const today = new Date().toISOString().split("T")[0]; // e.g., "2025-05-05"

const schema = yup.object().shape({
  jobTitle: yup.string().required("Job title is required"),

  companyName: yup
    .string()
    .matches(/^[A-Za-z ]+$/, "Company name must contain only letters")
    .required("Company name is required"),

  minPrice: yup
    .number()
    .typeError("Minimum salary must be a number")
    .required("Minimum salary is required"),

  maxPrice: yup
    .number()
    .typeError("Maximum salary must be a number")
    .required("Maximum salary is required"),

  salaryType: yup.string().required("Salary type is required"),

  jobLocation: yup.string().required("Job location is required"),

  // ✅ Allow only today's date — not past or future
  postingDate: yup
    .string()
    .required("Posting date is required")
    .oneOf([today], "Only today's date is allowed")
    .matches(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format (must be YYYY-MM-DD)"),

  experienceLevel: yup.string().required("Experience level is required"),

  companyLogo: yup.string().url("Must be a valid URL").nullable().notRequired(),

  employmentType: yup.string().required("Employment type is required"),

  // ✅ Minimum 3 characters for description
  description: yup
    .string()
    .min(3, "Job description must be at least 3 characters")
    .required("Job description is required"),

  postedby: yup
    .string()
    .email("Must be a valid email")
    .required("Posted By email is required"),
});

const CreateJob = () => {
  const navigate = useNavigate();
  const [logoUrl, setLogoUrl] = useState("");
  const [selectedOption, setSelectedOption] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));
  const userEmail = user?.state?.user?.email;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      postedby: userEmail,
    },
  });

  const onSubmit = (data) => {
    if (!selectedOption || selectedOption.length === 0) {
      Swal.fire("Error", "Please select at least one skill", "error");
      return;
    }

    data.skills = selectedOption;
    fetch(`${import.meta.env.VITE_BACKEND_BASE_URL}/post-job`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    })
      .then((res) => res.json())
      .then((result) => {
        console.log(result);
        if (result.success === true) {
          Swal.fire("Success", "Job Posted Successfully!", "success");
          navigate("/");
        }
        reset();
        setSelectedOption(null);
        setLogoUrl("");
      });
  };

  const options = [
    { value: "JavaScript", label: "JavaScript" },
    { value: "C++", label: "C++" },
    { value: "HTML", label: "HTML" },
    { value: "CSS", label: "CSS" },
    { value: "React", label: "React" },
    { value: "Node", label: "Node" },
    { value: "MongoDB", label: "MongoDB" },
    { value: "Redux", label: "Redux" },
  ];

  return (
    <div className="max-w-screen-2x1 container mx-auto x1:px-24 px-4 mt-4">
      <div className="bg-[#FAFAFA] py-10 px-4 lg:px-16">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="create-job-flex">
            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Job Title</label>
              <input {...register("jobTitle")} className="create-job-input" />
              <p className="text-red-500">{errors.jobTitle?.message}</p>
            </div>
            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Company Name</label>
              <input
                {...register("companyName")}
                className="create-job-input"
              />
              <p className="text-red-500">{errors.companyName?.message}</p>
            </div>
          </div>

          <div className="create-job-flex">
            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Minimum Salary</label>
              <input {...register("minPrice")} className="create-job-input" />
              <p className="text-red-500">{errors.minPrice?.message}</p>
            </div>
            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Maximum Salary</label>
              <input {...register("maxPrice")} className="create-job-input" />
              <p className="text-red-500">{errors.maxPrice?.message}</p>
            </div>
          </div>

          <div className="create-job-flex">
            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Salary Type</label>
              <select {...register("salaryType")} className="create-job-input">
                <option value="">Choose a Salary Type</option>
                <option value="Hourly">Hourly</option>
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
              </select>
              <p className="text-red-500">{errors.salaryType?.message}</p>
            </div>
            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Job Location</label>
              <input
                {...register("jobLocation")}
                className="create-job-input"
              />
              <p className="text-red-500">{errors.jobLocation?.message}</p>
            </div>
          </div>

          <div className="create-job-flex">
            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Job Posting Date</label>
              <input
                type="date"
                {...register("postingDate")}
                className="create-job-input"
                defaultValue={today}
                min={today}
                max={today}
              />
              <p className="text-red-500">{errors.postingDate?.message}</p>
            </div>
            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Experience Level</label>
              <select
                {...register("experienceLevel")}
                className="create-job-input"
              >
                <option value="">Choose Experience Level</option>
                <option value="No experience">No Experience</option>
                <option value="Intership">Internship</option>
                <option value="Work remotely">Work Remotely</option>
              </select>
              <p className="text-red-500">{errors.experienceLevel?.message}</p>
            </div>
          </div>

          <div>
            <label className="block mb-2 text-lg">Required Skill Set:</label>
            <CreatableSelect
              defaultValue={selectedOption}
              onChange={setSelectedOption}
              options={options}
              isMulti
              className="create-job-input py-4"
            />
          </div>

          <div className="flex flex-col lg:flex-row gap-5 items-start">
            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Company Logo</label>
              <input
                type="url"
                {...register("companyLogo")}
                className="create-job-input"
                onChange={(e) => setLogoUrl(e.target.value)}
              />
              <p className="text-red-500">{errors.companyLogo?.message}</p>

              {logoUrl && (
                <div className="mt-2 w-[150px] h-[150px]">
                  <img
                    src={logoUrl}
                    alt="Company Logo Preview"
                    className="w-full h-full object-cover border rounded"
                  />
                </div>
              )}
            </div>

            <div className="lg:w-1/2 w-full">
              <label className="block mb-2 text-lg">Employment Type</label>
              <select
                {...register("employmentType")}
                className="create-job-input"
              >
                <option value="">Choose Employment Type</option>
                <option value="Full-time">Full Time</option>
                <option value="Part-time">Part Time</option>
                <option value="Temporary">Temporary</option>
              </select>
              <p className="text-red-500">{errors.employmentType?.message}</p>
            </div>
          </div>

          <div className="w-full">
            <label className="block mb-2 text-lg">Job Description</label>
            <textarea
              className="w-full pl-3 py-1.5 focus:outline-none placeholder:text-gray-700"
              rows={6}
              {...register("description")}
            />
            <p className="text-red-500">{errors.description?.message}</p>
          </div>

          <div className="w-full">
            <label className="block mb-2 text-lg">Job Posted By</label>
            <input {...register("postedby")} className="create-job-input" />
            <p className="text-red-500">{errors.postedby?.message}</p>
          </div>

          <input
            type="submit"
            className="block mt-12 bg-secondary text-white font-semibold px-8 py-2 rounded-sm cursor-pointer"
            style={{ width: "150px" }}
          />
        </form>
      </div>
    </div>
  );
};

export default CreateJob;
