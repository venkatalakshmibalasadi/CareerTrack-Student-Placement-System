
// ==========================================
// CAREERTRACK - STUDENT DASHBOARD
// ==========================================

const API_URL = "https://careertrack-backend-fiua.onrender.com/api";

let allJobs = [];
let allApplications = [];

let student = JSON.parse(localStorage.getItem("student"));

if (!student) {
    alert("Please login first!");
    window.location.href = "index.html";
} else {
    document.getElementById("studentName").textContent =
        student.fullName;

    document.getElementById("navStudentName").textContent =
        student.fullName;

    loadProfile();
    loadJobs();
    loadApplications();
}

// ==========================================
// LOAD STUDENT PROFILE
// ==========================================

async function loadProfile() {
    try {
        const response = await fetch(
            `${API_URL}/students/${student.id}`
        );

        if (!response.ok) {
            throw new Error("Unable to load student profile.");
        }

        const profile = await response.json();

        student = { ...student, ...profile };

        localStorage.setItem("student", JSON.stringify(student));

        displayProfile(profile);

    } catch (error) {
        console.error(error);
        alert("Unable to load student profile.");
    }
}

// ==========================================
// DISPLAY PROFILE DETAILS
// ==========================================

function displayProfile(profile) {

    document.getElementById("profileName").textContent =
        profile.fullName || "";

    document.getElementById("profileEmail").textContent =
        profile.email || "";

    document.getElementById("profilePhone").textContent =
        profile.phone || "Not provided";

    document.getElementById("profileDepartment").textContent =
        profile.department || "Not provided";

    document.getElementById("profileYear").textContent =
        profile.graduationYear ?? "Not provided";

    document.getElementById("profileCgpa").textContent =
        profile.cgpa ?? "Not provided";

    
// DISPLAY TECHNICAL SKILLS AS BADGES
const skillsContainer = document.getElementById("profileSkills");

skillsContainer.innerHTML = "";

const skills = (profile.skills || "")
    .split(",")
    .map(skill => skill.trim())
    .filter(skill => skill.length > 0);

if (skills.length > 0) {
    skills.forEach(skill => {
        const badge = document.createElement("span");
        badge.className = "profile-skill-badge";
        badge.textContent = skill;
        skillsContainer.appendChild(badge);
    });
} else {
    skillsContainer.textContent = "No skills added yet";
}

// CALCULATE PROFILE COMPLETION
const profileFields = [
    profile.fullName,
    profile.email,
    profile.phone,
    profile.department,
    profile.graduationYear,
    profile.cgpa,
    profile.skills
];

const completedFields = profileFields.filter(
    value => value !== null &&
             value !== undefined &&
             String(value).trim() !== ""
).length;

const completion = Math.round(
    (completedFields / profileFields.length) * 100
);

document.getElementById("profileCompletionText").textContent =
    completion + "%";

document.getElementById("profileCompletionBar").style.width =
    completion + "%";


    document.getElementById("profileStudentId").textContent =
        profile.id;

    document.getElementById("studentName").textContent =
        profile.fullName || "";

    document.getElementById("navStudentName").textContent =
        profile.fullName || "";
    loadProfilePhoto();
    // UPDATE PROFILE HEADER
document.getElementById("profileHeaderName").textContent =
    profile.fullName || "Student";

document.getElementById("profileHeaderDepartment").textContent =
    profile.department || "Department not added";

// UPDATE STUDENT INITIALS
const initials = document.getElementById("profileInitials");

initials.textContent = profile.fullName
    ? profile.fullName.trim().charAt(0).toUpperCase()
    : "S";
}

// ==========================================
// OPEN EDIT PROFILE MODAL
// ==========================================

// OPEN VIEW PROFILE MODAL
document.getElementById("viewProfileBtn").addEventListener("click", () => {
    document.getElementById("viewProfileModal").style.display = "flex";
});

// CLOSE VIEW PROFILE MODAL
document.getElementById("closeViewProfileBtn").addEventListener("click", () => {
    document.getElementById("viewProfileModal").style.display = "none";
});

// OPEN EDIT PROFILE FROM VIEW PROFILE
document.getElementById("editProfileBtn").addEventListener("click", () => {
    document.getElementById("viewProfileModal").style.display = "none";

    document.getElementById("editFullName").value = student.fullName || "";
    document.getElementById("editEmail").value = student.email || "";
    document.getElementById("editPhone").value = student.phone || "";
    document.getElementById("editDepartment").value = student.department || "";
    document.getElementById("editYear").value = student.graduationYear || "";
    document.getElementById("editCgpa").value = student.cgpa || "";
    document.getElementById("editSkills").value = student.skills || "";

    document.getElementById("currentPassword").value = "";
    document.getElementById("newPassword").value = "";
    document.getElementById("profileMessage").textContent = "";

    document.getElementById("profileModal").style.display = "flex";
});

// ==========================================
// CLOSE EDIT PROFILE MODAL
// ==========================================

document.getElementById("cancelProfileBtn")
    .addEventListener("click", function () {

        document.getElementById("profileModal").style.display =
            "none";
    });

// ==========================================
// UPDATE STUDENT PROFILE
// ==========================================

document.getElementById("profileForm")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        const message = document.getElementById("profileMessage");

        const currentPassword =
            document.getElementById("currentPassword").value;

        const newPassword =
            document.getElementById("newPassword").value;

        if (newPassword && newPassword.length < 8) {
            message.textContent =
                "New password must contain at least 8 characters.";
            message.style.color = "red";
            return;
        }

        if (newPassword && !currentPassword) {
            message.textContent =
                "Enter your current password to change it.";
            message.style.color = "red";
            return;
        }

        const profileData = {
            fullName: document.getElementById("editFullName").value.trim(),
            email: document.getElementById("editEmail").value.trim(),
            phone: document.getElementById("editPhone").value.trim(),
            department: document.getElementById("editDepartment").value.trim(),
            graduationYear: Number(
                document.getElementById("editYear").value
            ) || null,
            cgpa: Number(
                document.getElementById("editCgpa").value
            ) || null,
            skills: document.getElementById("editSkills").value.trim(),
            currentPassword: currentPassword,
            newPassword: newPassword
        };

        try {
            const response = await fetch(
                `${API_URL}/students/${student.id}/profile`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(profileData)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Profile update failed."
                );
            }

            student = { ...student, ...result };

            localStorage.setItem(
                "student",
                JSON.stringify(student)
            );

            displayProfile(student);

            message.textContent =
                "Profile updated successfully!";

            message.style.color = "green";

            document.getElementById("currentPassword").value = "";
            document.getElementById("newPassword").value = "";

            setTimeout(() => {
                document.getElementById("profileModal").style.display =
                    "none";
            }, 1200);

        } catch (error) {

            message.textContent = error.message;
            message.style.color = "red";

            console.error(error);
        }
    });

// ==========================================
// LOAD AVAILABLE JOBS
// ==========================================

async function loadJobs() {

    const container = document.getElementById("jobsContainer");

    try {

        const response = await fetch(`${API_URL}/jobs`);

        if (!response.ok) {
            throw new Error("Unable to load jobs.");
        }

        allJobs = await response.json();

        displayJobs(allJobs);
        updateDashboardStats();

        document.getElementById("jobSearch")
            .addEventListener("input", filterJobs);

        document.getElementById("locationFilter")
            .addEventListener("change", filterJobs);

    } catch (error) {

        container.textContent =
            "Unable to load jobs. Please try again.";

        console.error(error);
    }
}

// ==========================================
// DISPLAY JOB CARDS
// ==========================================

function displayJobs(jobs) {

    const container = document.getElementById("jobsContainer");

    container.innerHTML = "";

    if (jobs.length === 0) {
        container.textContent =
            "No matching jobs found. Try another search.";
        return;
    }

    jobs.forEach(job => {

        const card = document.createElement("div");
        card.className = "dashboard-item";

        const header = document.createElement("div");
        header.className = "job-header";

        const logo = document.createElement("div");
        logo.className = "company-logo";

        logo.textContent = job.companyName
            ? job.companyName.substring(0, 2).toUpperCase()
            : "CO";

        const badge = document.createElement("span");
        badge.className = "job-badge";
        badge.textContent = "âœ“ Active";

        header.append(logo, badge);

        const title = document.createElement("h3");
        title.textContent = job.jobTitle;

        const company = document.createElement("p");
        company.textContent = job.companyName;

        const location = document.createElement("p");
        location.textContent =
            `ðŸ“ ${job.location || "Not specified"}`;

        const salary = document.createElement("p");
        salary.className = "job-salary";

        salary.textContent = job.salary
            ? `ðŸ’° â‚¹${Number(job.salary).toLocaleString("en-IN")} per year`
            : "Salary not specified";

        const description = document.createElement("p");
        description.textContent = job.description || "";

        const skills = document.createElement("div");
        skills.className = "job-skills";

        (job.requiredSkills || "")
            .split(",")
            .filter(skill => skill.trim())
            .forEach(skill => {

                const tag = document.createElement("span");
                tag.textContent = skill.trim();

                skills.appendChild(tag);
            });

        const button = document.createElement("button");
        button.className = "job-apply-btn";
        button.textContent = "Apply Now";

        button.addEventListener("click", () =>
            applyForJob(job.id)
        );

        card.append(
            header,
            title,
            company,
            location,
            salary,
            description,
            skills,
            button
        );

        container.appendChild(card);
    });
}

// ==========================================
// SEARCH AND FILTER JOBS
// ==========================================

function filterJobs() {

    const searchValue =
        document.getElementById("jobSearch")
            .value.trim().toLowerCase();

    const locationValue =
        document.getElementById("locationFilter")
            .value.toLowerCase();

    const filteredJobs = allJobs.filter(job => {

        const matchesSearch =
            (job.jobTitle || "").toLowerCase().includes(searchValue) ||
            (job.companyName || "").toLowerCase().includes(searchValue);

        const matchesLocation =
            !locationValue ||
            (job.location || "").toLowerCase() === locationValue;

        return matchesSearch && matchesLocation;
    });

    displayJobs(filteredJobs);
}

// ==========================================
// APPLY FOR JOB
// ==========================================

async function applyForJob(jobId) {

    try {

        const response = await fetch(
            `${API_URL}/applications/apply?studentId=${student.id}&jobId=${jobId}`,
            {
                method: "POST"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Application failed.");
            return;
        }

        alert("Job application submitted successfully!");

        loadApplications();

    } catch (error) {

        alert("Unable to submit application.");
        console.error(error);
    }
}

// ==========================================
// LOAD APPLICATION HISTORY
// ==========================================

async function loadApplications() {

    const container =
        document.getElementById("applicationsContainer");

    try {

        const response = await fetch(
            `${API_URL}/applications/student/${student.id}`
        );

        if (!response.ok) {
            throw new Error("Unable to load applications.");
        }

        const applications = await response.json();

        allApplications = applications;

        updateDashboardStats();

        container.innerHTML = "";

        if (applications.length === 0) {

            container.textContent =
                "You haven't applied for any jobs yet.";

            return;
        }

        applications.forEach(application => {

            const item = document.createElement("div");
            item.className = "dashboard-item";

            const title = document.createElement("h3");
            title.textContent = application.job.jobTitle;

            const company = document.createElement("p");
            company.textContent =
                `Company: ${application.job.companyName}`;

            const status = document.createElement("span");
            status.className =
                `status-badge ${application.status.toLowerCase()}`;

            status.textContent = application.status;

            item.append(title, company, status);

            container.appendChild(item);
        });

    } catch (error) {

        container.textContent =
            "Unable to load applications.";

        console.error(error);
    }
}

// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

function updateDashboardStats() {

    document.getElementById("totalJobs").textContent =
        allJobs.length;

    document.getElementById("appliedJobs").textContent =
        allApplications.length;

    document.getElementById("pendingJobs").textContent =
        allApplications.filter(app =>
            app.status.toUpperCase() === "PENDING"
        ).length;

    document.getElementById("acceptedJobs").textContent =
        allApplications.filter(app =>
            app.status.toUpperCase() === "ACCEPTED"
        ).length;
}

// LOAD STUDENT PROFILE PHOTO
async function loadProfilePhoto() {
    const photo = document.getElementById("profilePhoto");
    const initials = document.getElementById("profileInitials");

    try {
        const response = await fetch(
            `${API_URL}/students/${student.id}/photo`
        );

        if (response.ok) {
            const imageBlob = await response.blob();
            photo.src = URL.createObjectURL(imageBlob);
            photo.style.display = "block";
            initials.style.display = "none";
        } else {
            photo.style.display = "none";
            initials.style.display = "flex";

            const firstLetter = student.fullName
                ? student.fullName.charAt(0).toUpperCase()
                : "S";

            initials.textContent = firstLetter;
        }
    } catch (error) {
        console.error("Photo loading error:", error);
    }
}

// UPLOAD STUDENT PROFILE PHOTO
document.getElementById("profilePhotoInput")
    .addEventListener("change", async function () {

        const file = this.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG or WEBP image.");
            this.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Photo must be smaller than 5 MB.");
            this.value = "";
            return;
        }

        const formData = new FormData();
        formData.append("photo", file);

        try {
            const response = await fetch(
                `${API_URL}/students/${student.id}/photo`,
                {
                    method: "POST",
                    body: formData
                }
            );

            const result = await response.json();

            if (response.ok) {
                alert("Profile photo uploaded successfully!");
                await loadProfilePhoto();
            } else {
                alert(result.message || "Photo upload failed.");
            }

        } catch (error) {
            console.error("Photo upload error:", error);
            alert("Unable to upload photo. Check whether the backend is running.");
        }

        this.value = "";
    });

// ==========================================
// LOGOUT
// ==========================================

document.getElementById("logoutBtn")
    .addEventListener("click", function () {

        localStorage.removeItem("student");

        window.location.href = "index.html";
    });
