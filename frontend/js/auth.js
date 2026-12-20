
const API_URL = "https://careertrack-backend-fiua.onrender.com/api/students";

// STUDENT LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const message = document.getElementById("message");

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: document.getElementById("email").value,
                    password: document.getElementById("password").value
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            localStorage.setItem("student", JSON.stringify(data));

            message.textContent = "Login successful!";

            window.location.href = "dashboard.html";

        } catch (error) {
            message.textContent = error.message;
        }
    });
}

// STUDENT REGISTRATION
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const message = document.getElementById("message");

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName: document.getElementById("fullName").value,
                    email: document.getElementById("email").value,
                    password: document.getElementById("password").value,
                    phone: document.getElementById("phone").value,
                    department: document.getElementById("department").value,
                    graduationYear: Number(document.getElementById("graduationYear").value),
                    cgpa: Number(document.getElementById("cgpa").value),
                    skills: document.getElementById("skills").value
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            alert("Registration successful! Please login.");

            window.location.href = "index.html";

        } catch (error) {
            message.textContent = error.message;
        }
    });
}
