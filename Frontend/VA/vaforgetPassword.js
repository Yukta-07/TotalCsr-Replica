const token = localStorage.getItem("accessToken");
const baseURL = 'https://devssr.fbspl.com/api/auth';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('formAuthentication');
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const emailInput = document.getElementById("email").value.trim();
        console.log("email entered",emailInput);
        
        if (!emailInput) {
            alert("Please enter a valid email")
        }
        try {
            const response = await fetch(`${baseURL}/forgetpassword`, {
                method: "POST",
                headers:{
                    "Content-Type":"application/json"
                },
                body:JSON.stringify({email:emailInput}),
                redirect: "follow",
            })
            const data = await response.json();
            if(response.ok) {
                console.log("Success",data);
                alert(data.message);
                window.location.href = `varesetPassword.html?email=${emailInput}`
            } else {
                 console.error("Error response:", data);
                  alert(data.message);
            }
        } catch (error) {
             console.error("Error:", error);
        if (error.message.includes("Email ID does not exist")) {
          alert(error.message, false);

        }else {
           alert("An unexpected error occurred. Please try again later.", false);
        }
    }
})
})