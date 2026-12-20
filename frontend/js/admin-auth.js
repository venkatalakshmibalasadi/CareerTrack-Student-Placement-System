
const ADMIN_API = "https://careertrack-backend-fiua.onrender.com/api/admin";

const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginMessage = document.getElementById("adminLoginMessage");

adminLoginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    const loginButton = document.getElementById("adminLoginBtn");

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {
        const response = await fetch(`${ADMIN_API}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Admin login failed!");
        }

        localStorage.setItem("admin", JSON.stringify(data));

        adminLoginMessage.textContent = "Login successful!";
        adminLoginMessage.style.color = "green";

        setTimeout(() => {
            window.location.href = "admin-dashboard.html";
        }, 800);

    } catch (error) {
        adminLoginMessage.textContent = error.message;
        adminLoginMessage.style.color = "red";

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login to Dashboard";
    }
});
