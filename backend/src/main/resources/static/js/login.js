// Wait for the page to load
document.addEventListener('DOMContentLoaded', function() {
    console.log("Login page loaded");
    
    // Get the login button
    const loginBtn = document.getElementById('loginBtn');
    
    // Add click event listener
    if (loginBtn) {
        loginBtn.addEventListener('click', function() {
            login();
        });
    }
    
    // Add enter key support
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                login();
            }
        });
    }
    
    // Clear any existing session
    sessionStorage.clear();
});

// Login function
async function login() {
    // Get form values
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    
    console.log("Attempting login for:", email);
    
    // Validate inputs
    if (!email || !password) {
        alert("Please fill in all fields");
        return;
    }
    
    // Disable button to prevent multiple clicks
    const loginBtn = document.getElementById('loginBtn');
    loginBtn.disabled = true;
    loginBtn.textContent = "Logging in...";
    
    const user = {
        email: email,
        password: password
    };

    try {
        const res = await fetch("http://localhost:8080/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(user)
        });

        const result = await res.text();
        console.log("Login response:", result, "Status:", res.status);

        if (res.ok && result === "Login Successful") {
            alert("✅ Login Successful");
            
            // Store user info
            sessionStorage.setItem("isLoggedIn", "true");
            sessionStorage.setItem("userEmail", email);
            sessionStorage.setItem("userName", email.split('@')[0]);
            
            // Redirect
            window.location.href = "home.html";
        } else {
            alert("❌ Invalid Credentials");
            loginBtn.disabled = false;
            loginBtn.textContent = "Login";
        }

    } catch (error) {
        console.error("Login error:", error);
        alert("Server Error ❌ - Make sure the backend is running");
        loginBtn.disabled = false;
        loginBtn.textContent = "Login";
    }
}