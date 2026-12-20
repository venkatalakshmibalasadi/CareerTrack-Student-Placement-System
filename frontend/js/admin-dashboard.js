
const API_URL = "https://careertrack-backend-fiua.onrender.com/api";

// ===============================
// ADMIN AUTHENTICATION
// ===============================

const adminData = localStorage.getItem("admin");
const admin = adminData ? JSON.parse(adminData) : null;

if (!admin) {
    window.location.href = "admin-login.html";
}

document.getElementById("adminName").textContent =
    admin ? admin.fullName : "Administrator";


// ===============================
// SIDEBAR NAVIGATION
// ===============================

const navigationLinks = document.querySelectorAll(
    ".admin-navigation a"
);

navigationLinks.forEach(link => {
    link.addEventListener("click", function () {
        navigationLinks.forEach(item =>
            item.classList.remove("active")
        );

        this.classList.add("active");
    });
});


// ===============================
// LOAD ADMIN JOBS
// ===============================

async function loadAdminJobs() {
    const container = document.getElementById("adminJobsContainer");

    try {
        const response = await fetch(`${API_URL}/jobs`);

        if (!response.ok) {
            throw new Error("Unable to load jobs");
        }

        const jobs = await response.json();

        document.getElementById("adminTotalJobs").textContent =
            jobs.length;

        displayAdminJobs(jobs);

    } catch (error) {
        container.innerHTML = `<p>${error.message}</p>`;
        console.error("Job loading error:", error);
    }
}


// ===============================
// DISPLAY ADMIN JOBS
// ===============================


function displayAdminJobs(jobs) {
    const container = document.getElementById("adminJobsContainer");

    // Force grid layout
    container.style.setProperty("display", "grid", "important");
    container.style.setProperty(
        "grid-template-columns",
        "repeat(3, minmax(0, 1fr))",
        "important"
    );
    container.style.setProperty("gap", "20px", "important");
    container.style.setProperty("width", "100%", "important");

    if (jobs.length === 0) {
        container.innerHTML = "<p>No jobs available.</p>";
        return;
    }

    container.innerHTML = jobs.map(job => `
        <div class="admin-job-item">
            <h3>${job.jobTitle}</h3>
            <p><strong>Company:</strong> ${job.companyName}</p>
            <p><strong>Location:</strong> ${job.location || "Not specified"}</p>
            <p><strong>Salary:</strong> â‚¹${job.salary || "Not specified"}</p>
        </div>
    `).join("");
}


// ===============================
// STUDENT MANAGEMENT
// ===============================

// Store all student records
let allStudents = [];


// ===============================
// LOAD ALL STUDENTS
// ===============================

async function loadAdminStudents() {
    const container = document.getElementById("adminStudentsContainer");

    try {
        const response = await fetch(`${API_URL}/students`);

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        allStudents = await response.json();

        document.getElementById("adminTotalStudents").textContent =
            allStudents.length;

        displayAdminStudents(allStudents);

    } catch (error) {
        container.innerHTML = `<p>${error.message}</p>`;
        console.error("Student loading error:", error);
    }
}


// ===============================
// DISPLAY STUDENT TABLE
// ===============================

function displayAdminStudents(students) {
    const container = document.getElementById("adminStudentsContainer");

    document.getElementById("adminStudentCount").textContent =
        `${students.length} Students`;

    if (students.length === 0) {
        container.innerHTML = `
            <div class="empty-students">
                <h3>No students found</h3>
                <p>Try changing your search or department filter.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="admin-table-wrapper">
            <table class="admin-table">

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Student Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Department</th>
                        <th>Graduation Year</th>
                        <th>CGPA</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    ${students.map(student => `
                        <tr>
                            <td>${students.indexOf(student) + 1}</td>

                            <td>${student.fullName}</td>

                            <td>${student.email}</td>

                            <td>${student.phone || "-"}</td>

                            <td>
                                <span class="department-badge">
                                    ${student.department || "-"}
                                </span>
                            </td>

                            <td>${student.graduationYear || "-"}</td>

                            <td>
    <strong class="student-cgpa">
        ${student.cgpa ?? "-"}
    </strong>
</td>

<td>
    <div class="student-table-actions">
    <button
        class="admin-action-btn"
        onclick="viewStudentProfile(${student.id})">
        View Profile
    </button>

    <button
        class="student-delete-btn"
        onclick="deleteStudent(${student.id})">
        Delete
    </button>
</div>
</td>
                        </tr>
                    `).join("")}
                </tbody>

            </table>
        </div>
    `;
}


// ===============================
// SEARCH AND FILTER STUDENTS
// ===============================

function filterStudents() {

    const searchValue = document
        .getElementById("studentSearch")
        .value.toLowerCase()
        .trim();

    const departmentValue = document
        .getElementById("departmentFilter")
        .value;

    const sortValue = document
        .getElementById("sortCgpa")
        .value;

    let filteredStudents = allStudents.filter(student => {

        const matchesSearch =
            (student.fullName || "")
                .toLowerCase()
                .includes(searchValue) ||

            (student.email || "")
                .toLowerCase()
                .includes(searchValue);

        const matchesDepartment =
            !departmentValue ||
            (student.department || "").toUpperCase() ===
                departmentValue.toUpperCase();

        return matchesSearch && matchesDepartment;
    });

    // Sort by CGPA
    if (sortValue === "high") {

        filteredStudents.sort((a, b) =>
            (Number(b.cgpa) || 0) - (Number(a.cgpa) || 0)
        );

    } else if (sortValue === "low") {

        filteredStudents.sort((a, b) =>
            (Number(a.cgpa) || 0) - (Number(b.cgpa) || 0)
        );
    }

    displayAdminStudents(filteredStudents);
}


// ===============================
// CONNECT STUDENT FILTERS
// ===============================

document.getElementById("studentSearch")
    .addEventListener("input", filterStudents);

document.getElementById("departmentFilter")
    .addEventListener("change", filterStudents);

document.getElementById("sortCgpa")
    .addEventListener("change", filterStudents);


// ===============================
// ADMIN LOGOUT
// ===============================

document.getElementById("adminLogoutBtn")
    .addEventListener("click", function () {

        localStorage.removeItem("admin");

        window.location.href = "admin-login.html";
    });


// ===============================
// INITIALIZE ADMIN DASHBOARD
// ===============================

if (admin) {
    loadAdminJobs();
    loadAdminStudents();
    loadAdminApplications();
}

// ===============================
// VIEW STUDENT PROFILE
// ===============================

function viewStudentProfile(studentId) {

    const student = allStudents.find(
        student => student.id === studentId
    );
    selectedStudentId = studentId;

    if (!student) {
        alert("Student details not found!");
        return;
    }

    document.getElementById("profileStudentName").textContent =
        student.fullName || "Student";

    document.getElementById("profileStudentDepartment").textContent =
        student.department || "Department not specified";

    document.getElementById("profileStudentEmail").textContent =
        student.email || "-";

    document.getElementById("profileStudentPhone").textContent =
        student.phone || "-";

    document.getElementById("profileStudentYear").textContent =
        student.graduationYear || "-";

    document.getElementById("profileStudentCgpa").textContent =
        student.cgpa ?? "-";

    document.getElementById("profileStudentSkills").textContent =
        student.skills || "No skills added";

    document.getElementById("profileAvatar").textContent =
        (student.fullName || "S").charAt(0).toUpperCase();

    document.getElementById("studentProfileModal")
        .classList.add("show");
}


// ===============================
// CLOSE STUDENT PROFILE
// ===============================

function closeStudentProfile() {
    document.getElementById("studentProfileModal")
        .classList.remove("show");
}

document.getElementById("closeStudentProfile")
    .addEventListener("click", closeStudentProfile);

document.getElementById("closeStudentProfileBottom")
    .addEventListener("click", closeStudentProfile);

// Close when clicking outside the popup
document.getElementById("studentProfileModal")
    .addEventListener("click", function(event) {
        if (event.target === this) {
            closeStudentProfile();
        }
    });

// =====================================
// EDIT STUDENT PROFILE
// =====================================

let selectedStudentId = null;

// Open edit form and populate existing details
document.getElementById("editStudentBtn")
    .addEventListener("click", function () {

        const name = document.getElementById("profileStudentName").textContent;

        const student = allStudents.find(
            s => s.id === selectedStudentId
        );

        if (!student) {
            alert("Student details not found!");
            return;
        }

        document.getElementById("editStudentId").value = student.id;
        document.getElementById("editStudentName").value = student.fullName || "";
        document.getElementById("editStudentEmail").value = student.email || "";
        document.getElementById("editStudentPhone").value = student.phone || "";
        document.getElementById("editStudentDepartment").value = student.department || "";
        document.getElementById("editStudentYear").value = student.graduationYear ?? "";
        document.getElementById("editStudentCgpa").value = student.cgpa ?? "";
        document.getElementById("editStudentSkills").value = student.skills || "";

        document.getElementById("editStudentMessage").textContent = "";

        document.getElementById("studentProfileModal")
            .classList.remove("show");

        document.getElementById("editStudentModal")
            .classList.add("show");
    });


// =====================================
// SAVE UPDATED STUDENT DETAILS
// =====================================

document.getElementById("editStudentForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        const studentId = document.getElementById("editStudentId").value;
        const message = document.getElementById("editStudentMessage");
        const saveButton = document.getElementById("saveStudentChanges");

        const updatedStudent = {
            fullName: document.getElementById("editStudentName").value.trim(),
            email: document.getElementById("editStudentEmail").value.trim(),
            phone: document.getElementById("editStudentPhone").value.trim(),
            department: document.getElementById("editStudentDepartment").value,
            graduationYear: document.getElementById("editStudentYear").value
                ? Number(document.getElementById("editStudentYear").value)
                : null,
            cgpa: document.getElementById("editStudentCgpa").value
                ? Number(document.getElementById("editStudentCgpa").value)
                : null,
            skills: document.getElementById("editStudentSkills").value.trim()
        };

        if (!updatedStudent.fullName || !updatedStudent.email) {
            message.textContent = "Name and email are required.";
            message.style.color = "red";
            return;
        }

        if (updatedStudent.cgpa !== null &&
            (updatedStudent.cgpa < 0 || updatedStudent.cgpa > 10)) {
            message.textContent = "CGPA must be between 0 and 10.";
            message.style.color = "red";
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        try {
            const response = await fetch(
                `${API_URL}/students/${studentId}/profile`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(updatedStudent)
                }
            );

            const result = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    result.message || result.error || "Unable to update student profile."
                );
            }

            message.textContent = "Student profile updated successfully!";
            message.style.color = "green";

            // Refresh student records from backend
            await loadAdminStudents();

            // Refresh the profile popup with updated details
            selectedStudentId = Number(studentId);
            viewStudentProfile(selectedStudentId);

            document.getElementById("editStudentModal")
                .classList.remove("show");

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "red";
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Save Changes";
        }
    });


// =====================================
// CLOSE EDIT STUDENT MODAL
// =====================================

function closeEditStudentModal() {
    document.getElementById("editStudentModal")
        .classList.remove("show");
}

document.getElementById("closeEditStudent")
    .addEventListener("click", closeEditStudentModal);

document.getElementById("cancelStudentEdit")
    .addEventListener("click", closeEditStudentModal);

document.getElementById("editStudentModal")
    .addEventListener("click", function (event) {
        if (event.target === this) {
            closeEditStudentModal();
        }
    });
// DELETE STUDENT
async function deleteStudent(studentId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(
            `${API_URL}/students/${studentId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to delete student");
        }

        alert("Student deleted successfully!");

        loadAdminStudents();

    } catch (error) {
        alert(error.message);
    }
}

// =====================================
// ADMIN APPLICATION MANAGEMENT
// =====================================

let allApplications = [];

// Load all student applications
async function loadAdminApplications() {
    const container = document.getElementById(
        "adminApplicationsContainer"
    );

    try {
        const response = await fetch(`${API_URL}/applications`);

        if (!response.ok) {
            throw new Error("Unable to load applications");
        }

        allApplications = await response.json();

        document.getElementById(
            "adminTotalApplications"
        ).textContent = allApplications.length;

        document.getElementById(
            "adminSelectedStudents"
        ).textContent = allApplications.filter(
            app => app.status === "SELECTED"
        ).length;

        displayAdminApplications(allApplications);

    } catch (error) {
        container.innerHTML = `<p>${error.message}</p>`;
        console.error("Application loading error:", error);
    }
}

// Display all applications
function displayAdminApplications(applications) {
    const container = document.getElementById(
        "adminApplicationsContainer"
    );

    if (applications.length === 0) {
        container.innerHTML = `
            <div class="empty-students">
                <h3>No applications found</h3>
                <p>Student job applications will appear here.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        <div class="admin-table-wrapper">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Student</th>
                        <th>Department</th>
                        <th>CGPA</th>
                        <th>Job Role</th>
                        <th>Company</th>
                        <th>Applied Date</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    ${applications.map(app => `
                        <tr>
                            <td>${app.applicationId}</td>
                            <td>
                                <strong>${app.student.fullName}</strong><br>
                                <small>${app.student.email}</small>
                            </td>
                            <td>${app.student.department || "-"}</td>
                            <td>${app.student.cgpa ?? "-"}</td>
                            <td>${app.job.jobTitle}</td>
                            <td>${app.job.companyName}</td>
                            <td>${app.appliedAt
                                ? new Date(app.appliedAt).toLocaleDateString()
                                : "-"
                            }</td>
                            <td>
    <span class="department-badge">
        ${app.status}
    </span>
</td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

async function updateApplicationStatus(applicationId, status) {
    try {
        const response = await fetch(
            `${API_URL}/applications/${applicationId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ status: status })
            }
        );

        if (!response.ok) {
            throw new Error("Failed to update application status");
        }

        alert("Application status updated successfully!");

        await loadAdminApplications();

    } catch (error) {
        alert(error.message);
        await loadAdminApplications();
        console.error(error);
    }
}


// =====================================
// COMPANIES MANAGEMENT
// =====================================

let allCompanies = [];

async function loadAdminCompanies() {
    const container = document.getElementById("adminCompaniesContainer");

    try {
        const response = await fetch(`${API_URL}/companies`);

        if (!response.ok) {
            throw new Error("Unable to load companies");
        }

        allCompanies = await response.json();

        document.getElementById("totalCompanies").textContent =
            allCompanies.length;

        displayAdminCompanies(allCompanies);

    } catch (error) {
        container.innerHTML = `<p>${error.message}</p>`;
        console.error("Companies loading error:", error);
    }
}


// =====================================
// DISPLAY COMPANIES
// =====================================

function displayAdminCompanies(companies) {
    const container = document.getElementById("adminCompaniesContainer");

    if (companies.length === 0) {
        container.innerHTML = `
            <div class="company-empty-state">
                <h3>No matching companies found</h3>
                <p>Try another company name, industry or location.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = companies.map(company => `
        <div class="company-card">
            <h3>${company.companyName}</h3>

            <p><strong>Industry:</strong> ${company.industry || "Not specified"}</p>
            <p><strong>Location:</strong> ${company.location || "Not specified"}</p>
            <p><strong>Website:</strong> ${company.website || "Not specified"}</p>
            <p><strong>Email:</strong> ${company.contactEmail || "Not specified"}</p>

            <div class="company-card-actions">
                <button class="edit-company-btn"
                    onclick="editCompany(${company.id})">Edit</button>

                <button class="delete-company-btn"
                    onclick="deleteCompany(${company.id})">Delete</button>
            </div>
        </div>
    `).join("");
}


// =====================================
// SEARCH COMPANIES
// =====================================

function filterAdminCompanies() {

    const searchText = document
        .getElementById("companySearch")
        .value.toLowerCase()
        .trim();

    const filteredCompanies = allCompanies.filter(company => {

        return (
            (company.companyName || "").toLowerCase().includes(searchText) ||
            (company.industry || "").toLowerCase().includes(searchText) ||
            (company.location || "").toLowerCase().includes(searchText)
        );

    });

    displayAdminCompanies(filteredCompanies);
}

document.getElementById("companySearch")
    .addEventListener("input", filterAdminCompanies);


// =====================================
// LOAD COMPANIES
// =====================================

loadAdminCompanies();


// =====================================
// ADD COMPANY
// =====================================

const companyModal = document.getElementById("companyModal");

document.getElementById("addCompanyBtn")
    .addEventListener("click", () => {

        document.getElementById("companyForm").reset();
        document.getElementById("companyId").value = "";

        document.getElementById("companyModalTitle").textContent =
            "Add New Company";

        document.getElementById("saveCompanyBtn").textContent =
            "Save Company";

        document.getElementById("companyFormMessage").textContent = "";

        companyModal.classList.add("active");

        Object.assign(companyModal.style, {
            position: "fixed",
            inset: "0",
            width: "100vw",
            height: "100vh",
            zIndex: "999999",
            background: "rgba(20,10,40,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
        });

        Object.assign(companyModal.querySelector(".company-modal-content").style, {
            width: "90%",
            maxWidth: "700px",
            maxHeight: "90vh",
            overflowY: "auto",
            background: "white",
            padding: "30px",
            borderRadius: "16px",
            boxSizing: "border-box"
        });
    });


// =====================================
// CLOSE COMPANY MODAL
// =====================================

function closeCompanyModal() {
    companyModal.classList.remove("active");
    companyModal.style.display = "none";
}

document.getElementById("closeCompanyModal")
    .addEventListener("click", closeCompanyModal);

document.getElementById("cancelCompanyBtn")
    .addEventListener("click", closeCompanyModal);


// =====================================
// SAVE COMPANY (ADD / UPDATE)
// =====================================

document.getElementById("companyForm")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        const companyId = document.getElementById("companyId").value;

        const company = {
            companyName: document.getElementById("companyName").value.trim(),
            industry: document.getElementById("companyIndustry").value.trim(),
            location: document.getElementById("companyLocation").value.trim(),
            website: document.getElementById("companyWebsite").value.trim(),
            contactEmail: document.getElementById("companyEmail").value.trim(),
            contactPhone: document.getElementById("companyPhone").value.trim(),
            description: document.getElementById("companyDescription").value.trim()
        };

        try {

            const response = await fetch(
                companyId
                    ? `${API_URL}/companies/${companyId}`
                    : `${API_URL}/companies`,
                {
                    method: companyId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(company)
                }
            );

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error || "Unable to save company");
            }

            alert(companyId
                ? "Company updated successfully!"
                : "Company added successfully!"
            );

            closeCompanyModal();

            document.getElementById("companySearch").value = "";

            await loadAdminCompanies();

        } catch (error) {

            document.getElementById("companyFormMessage").textContent =
                error.message;

            console.error("Company save error:", error);
        }
    });


// =====================================
// EDIT COMPANY
// =====================================

function editCompany(companyId) {

    const company = allCompanies.find(c => c.id === companyId);

    if (!company) {
        alert("Company not found!");
        return;
    }

    document.getElementById("companyId").value = company.id;
    document.getElementById("companyName").value = company.companyName || "";
    document.getElementById("companyIndustry").value = company.industry || "";
    document.getElementById("companyLocation").value = company.location || "";
    document.getElementById("companyWebsite").value = company.website || "";
    document.getElementById("companyEmail").value = company.contactEmail || "";
    document.getElementById("companyPhone").value = company.contactPhone || "";
    document.getElementById("companyDescription").value = company.description || "";

    document.getElementById("companyModalTitle").textContent = "Edit Company";
    document.getElementById("saveCompanyBtn").textContent = "Update Company";
    document.getElementById("companyFormMessage").textContent = "";

    companyModal.classList.add("active");

    Object.assign(companyModal.style, {
        position: "fixed",
        inset: "0",
        width: "100vw",
        height: "100vh",
        zIndex: "999999",
        background: "rgba(20,10,40,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
    });

    Object.assign(companyModal.querySelector(".company-modal-content").style, {
        width: "90%",
        maxWidth: "700px",
        maxHeight: "90vh",
        overflowY: "auto",
        background: "white",
        padding: "30px",
        borderRadius: "16px",
        boxSizing: "border-box"
    });
}


// =====================================
// DELETE COMPANY
// =====================================

async function deleteCompany(companyId) {

    const company = allCompanies.find(c => c.id === companyId);

    if (!company) {
        alert("Company not found!");
        return;
    }

    const confirmDelete = confirm(
        `Are you sure you want to delete ${company.companyName}?`
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(
            `${API_URL}/companies/${companyId}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to delete company");
        }

        alert("Company deleted successfully!");

        await loadAdminCompanies();

    } catch (error) {

        alert(error.message);
        console.error("Delete company error:", error);
    }
}

// =====================================
// REPORTS & ANALYTICS
// =====================================

async function loadReports() {
    const message = document.getElementById("reportsMessage");

    try {
        const [studentsResponse, jobsResponse, applicationsResponse] =
            await Promise.all([
                fetch(`${API_URL}/students`),
                fetch(`${API_URL}/jobs`),
                fetch(`${API_URL}/applications`)
            ]);

        if (!studentsResponse.ok || !jobsResponse.ok || !applicationsResponse.ok) {
            throw new Error("Unable to load report data.");
        }

        const students = await studentsResponse.json();
        const jobs = await jobsResponse.json();
        const applications = await applicationsResponse.json();

        // Summary cards
        const selectedApplications = applications.filter(
            app => (app.status || "").toUpperCase() === "SELECTED"
        );

        const selectedStudents = new Set(
            selectedApplications.map(app => app.student?.id).filter(Boolean)
        );

        document.getElementById("reportTotalStudents").textContent = students.length;
        document.getElementById("reportTotalJobs").textContent = jobs.length;
        document.getElementById("reportTotalApplications").textContent = applications.length;
        document.getElementById("reportSelected").textContent = selectedApplications.length;

        // Application status chart
        const statusCounts = {};

        applications.forEach(app => {
            const status = app.status || "UNKNOWN";
            statusCounts[status] = (statusCounts[status] || 0) + 1;
        });

        displayReportBars("applicationStatusChart", statusCounts);

        // Department-wise student chart
        const departmentCounts = {};

        students.forEach(student => {
            const department = student.department || "Not specified";
            departmentCounts[department] = (departmentCounts[department] || 0) + 1;
        });

        displayReportBars("departmentChart", departmentCounts);

        // Placement rate: distinct selected students / total students
        const placementRate = students.length
            ? Math.round((selectedStudents.size / students.length) * 100)
            : 0;

        document.getElementById("placementRate").textContent =
            `Placement success rate: ${placementRate}% (${selectedStudents.size} of ${students.length} students)`;

        document.getElementById("placementProgress").style.width =
            `${placementRate}%`;

        message.textContent = "";

        // CSV download
        document.getElementById("downloadReportsBtn").onclick = () => {
            downloadApplicationsCSV(applications);
        };

    } catch (error) {
        message.textContent = error.message;
        console.error("Reports error:", error);
    }
}


// Display horizontal bar charts
function displayReportBars(containerId, data) {
    const container = document.getElementById(containerId);
    const entries = Object.entries(data);

    if (entries.length === 0) {
        container.innerHTML = `<p class="report-empty">No data available.</p>`;
        return;
    }

    const maxValue = Math.max(...entries.map(([, count]) => count), 1);

    container.innerHTML = entries.map(([label, count]) => {
        const percentage = (count / maxValue) * 100;

        return `
            <div class="report-bar-row">
                <div class="report-bar-info">
                    <span>${label}</span>
                    <strong>${count}</strong>
                </div>
                <div class="report-bar-track">
                    <div class="report-bar-fill"
                         style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    }).join("");
}


// Download applications as CSV
function downloadApplicationsCSV(applications) {
    const headers = [
        "Application ID",
        "Student Name",
        "Student Email",
        "Department",
        "Job Title",
        "Company",
        "Status",
        "Applied At"
    ];

    const escapeCSV = value =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = applications.map(app => [
        app.applicationId,
        app.student?.fullName,
        app.student?.email,
        app.student?.department,
        app.job?.jobTitle,
        app.job?.companyName,
        app.status,
        app.appliedAt
    ]);

    const csv = [headers, ...rows]
        .map(row => row.map(escapeCSV).join(","))
        .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "CareerTrack_Applications_Report.csv";
    link.click();

    URL.revokeObjectURL(url);
}


// Load reports when the Reports menu is clicked
document.querySelectorAll('.admin-navigation a[href="#reportsSection"]')
    .forEach(link => {
        link.addEventListener("click", loadReports);
    });

// ===============================
// ADMIN SETTINGS
// ===============================

const ADMIN_SETTINGS_API = "https://careertrack-backend-fiua.onrender.com/api/admin";

// Load current admin profile
function loadAdminSettings() {
    if (!admin) return;

    document.getElementById("settingsAdminName").value =
        admin.fullName || "";

    document.getElementById("settingsAdminEmail").value =
        admin.email || "";
}

loadAdminSettings();


// ===============================
// SAVE ADMIN PROFILE
// ===============================

document.getElementById("saveAdminProfileBtn")
    .addEventListener("click", async function () {

        const fullName = document.getElementById("settingsAdminName").value.trim();
        const email = document.getElementById("settingsAdminEmail").value.trim();
        const currentPassword = document.getElementById("profileCurrentPassword").value;

        const message = document.getElementById("settingsProfileMessage");

        if (!fullName || !email || !currentPassword) {
            message.textContent = "Please fill all fields.";
            message.style.color = "red";
            return;
        }

        try {
            const response = await fetch(
                `${ADMIN_SETTINGS_API}/${admin.id}/profile`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        fullName,
                        email,
                        currentPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Profile update failed.");
            }

            admin.fullName = data.fullName;
            admin.email = data.email;

            localStorage.setItem("admin", JSON.stringify(admin));

            document.getElementById("adminName").textContent = data.fullName;
            document.getElementById("profileCurrentPassword").value = "";

            message.textContent = "Profile updated successfully!";
            message.style.color = "green";

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "red";
        }
    });


// ===============================
// CHANGE ADMIN PASSWORD
// ===============================

document.getElementById("changeAdminPasswordBtn")
    .addEventListener("click", async function () {

        const currentPassword =
            document.getElementById("currentAdminPassword").value;

        const newPassword =
            document.getElementById("newAdminPassword").value;

        const confirmPassword =
            document.getElementById("confirmAdminPassword").value;

        const message =
            document.getElementById("settingsPasswordMessage");

        if (!currentPassword || !newPassword || !confirmPassword) {
            message.textContent = "Please fill all password fields.";
            message.style.color = "red";
            return;
        }

        if (newPassword !== confirmPassword) {
            message.textContent = "New passwords do not match.";
            message.style.color = "red";
            return;
        }

        if (newPassword.length < 8) {
            message.textContent = "Password must contain at least 8 characters.";
            message.style.color = "red";
            return;
        }

        try {
            const response = await fetch(
                `${ADMIN_SETTINGS_API}/${admin.id}/password`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        currentPassword,
                        newPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Password update failed.");
            }

            message.textContent = "Password updated successfully!";
            message.style.color = "green";

            document.getElementById("currentAdminPassword").value = "";
            document.getElementById("newAdminPassword").value = "";
            document.getElementById("confirmAdminPassword").value = "";

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "red";
        }
    });
