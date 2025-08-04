const token = localStorage.getItem("accessToken");
const baseURL = 'https://devssr.fbspl.com/api/auth';

document.addEventListener('DOMContentLoaded',() =>{
const urlParams = new URLSearchParams(window.location.search)
   const email = urlParams.get("email");
   if(email) {
    console.log("Email after forgotPassword",email);
    
   }
   const displayEmail = document.getElementById("email")
   if(displayEmail) {
    displayEmail.textContent = email;
   }else {
    console.log("No email found");
    
   }
    const form = document.getElementById("formAuthentication");
    form.addEventListener('submit' , async(event) => {
        event.preventDefault();

         const otp = document.getElementById("otp").value.trim();
      const newPassword = document.getElementById("password").value.trim();
      const confirmPassword = document.getElementById("confirm-password").value.trim();
  
     
      if (!otp || !newPassword || !confirmPassword) {
        alert("All fields are required.", false);
        return;
      }
      if (newPassword !== confirmPassword) {
        await showModal("Passwords do not match.", false);
        return;
      }

   try {
        // API Request
        const response = await fetch(`${baseURL}/updatepassword`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            otp,
            newpassword: newPassword,
          }),
        })
        const data = await response.json();
        if(response.ok) {
            alert('new password is set');
            window.location.href = 'adminLogin.html'
        }  else {
          console.error("Error response:", data);
         alert(data.message, false);
        }
      } catch (error) {
          console.error("Error updating password:", error);
        alert("Failed to connect to the server. Please try again later.", false);
      }
    })
})