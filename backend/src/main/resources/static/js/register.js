async function validateExisting() {
    const user = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        password: document.getElementById("password").value
    };

    // Check if passwords match
    const confirmPassword = document.getElementById("confirm").value;
    if (user.password !== confirmPassword) {
        alert("❌ Passwords do not match!");
        return false;
    }

    try {
        const res = await fetch("http://localhost:8080/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(user)
        });

        const result = await res.text();

        if (res.ok) {
            alert("✅ " + result);
            window.location.href = "login.html";
        } else {
            alert("❌ " + result);
        }

    } catch (error) {
        alert("Server Error ❌ - Make sure the backend is running on port 8080");
        console.error(error);
    }

    return false;
}