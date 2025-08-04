const token = localStorage.getItem("accessToken");
const baseURL = 'https://devssr.fbspl.com/api/auth';

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formAuthentication");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const oldPassword = document.getElementById("old-password").value.trim();
        const newPassword = document.getElementById("password").value.trim();
        const confirmPassword = document.getElementById("confirm-password").value.trim();
        const userDataString = localStorage.getItem('userData');
        if (!userDataString) {
            alert('Please Login again.')
        }
        const userData = JSON.parse(userDataString);
        const { id, uniq_id: uniqId } = userData;
        if (!oldPassword || !newPassword || !confirmPassword) {
            alert("All fields are required.", false);
            return;
        }

        if (!id || !uniqId) {
            alert("Please login again. Missing user information.", false);
            return;
        }

        if (newPassword !== confirmPassword) {
            alert("Passwords do not match.", false);
            return;
        }
         if (!token) {
            alert("No access token found. Please log in.", false);
            getNewAccesstoken();
            return;
          }
          try {
            const response = await fetch(`${baseURL}/changepassword` , {
                        method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    id,
                    uniq_id: uniqId,
                    old_password: oldPassword,
                    password: newPassword,
                    confirmPassword,
                }),
            })
             if (response.status === 500) {
                getNewAccesstoken();
                return;
            }

            const data = await response.json();
            if (response.ok) {
                if (data.status == 200){
                    alert(data.message, true);
                    localStorage.clear();
                    window.location.href = "VAlogin.html";
                }else{
                    alert(data.message, false);
                }
            } else {
                console.error("Error response:", data);
                alert(data.message, false);
            }
          } catch (error) {
             console.error("Error updating password:", error);
            alert("Failed to connect to the server. Please try again later.", false);
          }
    })
})
async function getNewAccesstoken() {
    const myHeaders = new Headers();
    myHeaders.append("Content-Type", "application/json");

    const raw = JSON.stringify({
        "refreshToken": localStorage.getItem('refreshToken')
    });

    const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: raw,
        redirect: "follow",
    };

    try {
        const response = await fetch(`${baseURL}/refreshtoken`, requestOptions);

        // Debugging: Log response details
        console.log("Response status:", response.status);
        console.log("Response headers:", response.headers);
        if (response.status === 403) {
            logout()
        } else {
            const result = await response.json(); // Parse JSON only once

            if (response.ok) {
                localStorage.setItem("accessToken", result.accessToken);
                localStorage.setItem("refreshToken", result.refreshToken);
                window.location.reload();
            } else {
                // Show error message from the API response
                const errorMessage = result.error || "An error occurred during login.";
                console.error("errorMessage", errorMessage);

                alert(result.message, false);
            }
        }

    } catch (error) {
        console.error("Error logging in:", error);
        alert("An unexpected error occurred. Please try again later.", false);
    }
}