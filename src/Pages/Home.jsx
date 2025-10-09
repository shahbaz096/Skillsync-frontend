import React, { useEffect, useState } from "react";
import Banner from "../Components/Banner";
import Jobs from "./Jobs";
import Sidebar from "../sidebar/Sidebar";
import Newsletter from "../Components/Newsletter";
import { useProfile } from "../Components/hooks/useProfile";

const Home = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;
  const { user } = useProfile();
  const [location, setLocation] = React.useState("");

  useEffect(() => {
    setIsLoading(true);

    const userSkills = user?.skills || []; // example user skills

    fetch(`${import.meta.env.VITE_BACKEND_BASE_URL}/all-jobs`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        // Convert user skills to lowercase for comparison
        const lowerUserSkills = userSkills.map((skill) => skill.toLowerCase());

        // Filter jobs where at least one skill matches
        const filteredJobs = data.filter((job) => {
          if (!Array.isArray(job.skills)) return false;

          // Extract job skills and convert to lowercase
          const jobSkills = job.skills.map((skillObj) =>
            skillObj.value.toLowerCase()
          );

          // Check if any user skill is in job skills
          return lowerUserSkills.some((skill) => jobSkills.includes(skill));
        });

        const filterWithRole = user?.role === "employee" ? filteredJobs : data;
        // Sort by posting date (latest first)
        const sortedData = filterWithRole.sort(
          (a, b) => new Date(b.postingDate) - new Date(a.postingDate)
        );

        setJobs(sortedData);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching jobs:", error);
        setIsLoading(false);
      });
  }, [user]);

  const handleInputChange = (event) => {
    setQuery(event.target.value);
    setCurrentPage(1); // reset to page 1 on search
  };

  const handleChange = (event) => {
    setSelectedCategory(event.target.value);
    setCurrentPage(1);
  };

  const handleClick = (value) => {
    setSelectedCategory(value);
    setCurrentPage(1);
  };

  const handleLocationChange = (event) => {
    setLocation(event.target.value);
    setCurrentPage(1); // if you have pagination like for title
  };

  const isValidDate = (dateString) => {
    const date = new Date(dateString);
    return !isNaN(date);
  };

  console.log({ jobs, user });

  const filteredData = () => {
    let filtered = jobs.filter((job) => {
      const matchesTitle = job.jobTitle
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesLocation = location
        ? job.jobLocation.toLowerCase().includes(location.toLowerCase())
        : true; // if no location entered, don't filter by location

      return matchesTitle && matchesLocation;
    });

    if (selectedCategory && selectedCategory !== "all") {
      filtered = filtered.filter((job) => {
        const {
          jobLocation,
          maxPrice,
          experienceLevel,
          salaryType,
          employmentType,
          postingDate,
        } = job;

        let matches = false;

        if (isValidDate(selectedCategory)) {
          const selectedDate = new Date(selectedCategory);
          const jobPostingDate = new Date(postingDate);
          matches = jobPostingDate >= selectedDate;
        } else {
          matches =
            jobLocation.toLowerCase() === selectedCategory.toLowerCase() ||
            parseInt(maxPrice) <= parseInt(selectedCategory) ||
            salaryType.toLowerCase() === selectedCategory.toLowerCase() ||
            experienceLevel.toLowerCase() === selectedCategory.toLowerCase() ||
            employmentType.toLowerCase() === selectedCategory.toLowerCase();
        }

        return matches;
      });
    }

    return filtered;
  };

  const allFilteredJobs = filteredData();

  const paginatedJobs = allFilteredJobs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(allFilteredJobs.length / itemsPerPage);

  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const prevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <div>
      <Banner
        query={query}
        handleInputChange={handleInputChange}
        location={location}
        handleLocationChange={handleLocationChange}
      />
      <div className="bg-[#FAFAFA] container mx-auto px-4 py-12">
        <div className="md:grid md:grid-cols-4 gap-8">
          <div className="bg-white p-4 rounded shadow-md md:col-span-1">
            <Sidebar handleChange={handleChange} handleClick={handleClick} />
          </div>
          <div className="col-span-2 bg-white p-4 rounded shadow-md">
            {isLoading ? (
              <p className="text-center text-lg font-medium">Loading....</p>
            ) : allFilteredJobs.length > 0 ? (
              <>
                <Jobs result={paginatedJobs} />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-10">
                <img
                  src="/images/no-job.png"
                  alt="No Jobs Found"
                  className="w-40 h-40 md:w-56 md:h-56 mb-4 opacity-80"
                />
                <p className="text-xl font-semibold text-gray-600">
                  No Jobs Found
                </p>
              </div>
            )}

            {allFilteredJobs.length > itemsPerPage && (
              <div className="flex justify-center mt-4 space-x-8">
                <button
                  onClick={prevPage}
                  disabled={currentPage === 1}
                  className="text-sm text-gray-600 hover:underline disabled:text-gray-300"
                >
                  Previous
                </button>
                <span className="mx-2 text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={nextPage}
                  disabled={currentPage === totalPages}
                  className="text-sm text-gray-600 hover:underline disabled:text-gray-300"
                >
                  Next
                </button>
              </div>
            )}
          </div>
          <div className="bg-white p-4 rounded shadow-md">
            <Newsletter />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
