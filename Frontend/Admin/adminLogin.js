const token = localStorage.getItem("accessToken");
const baseURL = 'https://devssr.fbspl.com/api/auth';

// Modal HTML (same as before)
const modalHTML =
    `<div class="modal fade" id="modalTop" tabindex="-1" aria-labelledby="modalTopTitle" aria-hidden="true">
<div class="modal-dialog">
<div class="modal-content">
<div class="modal-header">
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
          <p id="modalError"></p> <!-- This will display the error message -->
        </div>
        </div>
    </div>
  </div>`;

function showModal(errorMessage, color) {
    return new Promise((resolve, reject) => {
        try {
            let existingModal = document.getElementById('modalTop');
            if (!existingModal) {
                console.log("Modal not found. Appending to DOM...");
                document.body.insertAdjacentHTML('beforeend', modalHTML);
                existingModal = document.getElementById('modalTop');
            }

            if (!existingModal) {
                console.error('Modal element still not found after appending.');
                reject('Modal not found after appending.');
                return;
            }

            // Apply border styles directly
            const modalContent = document.querySelector('#modalTop .modal-content');
            modalContent.style.borderRadius = '0';

            // Set the border-left color based on the 'color' argument
            if (color) {
                modalContent.style.borderLeft = '5px solid green'; // green if true
            } else {
                modalContent.style.borderLeft = '5px solid red'; // red if false
            }

            const modalError = document.getElementById('modalError');
            if (!modalError) {
                console.error('Modal error element not found.');
                reject('Modal error element not found.');
                return;
            }

            console.log("Modal found. Initializing...");
            modalError.innerHTML = errorMessage;

            const modalInstance = bootstrap.Modal.getOrCreateInstance(existingModal);
            modalInstance.show();

            // Set a timeout for closing the modal after 3 seconds
            setTimeout(() => {
                modalInstance.hide();
                resolve(); // Resolve the promise after hiding the modal
            }, 3000);
        } catch (error) {
            console.error("An error occurred while showing the modal:", error);
            reject(error); // Reject the promise if an error occurs
        }
    });
}

// document.addEventListener('DOMContentLoaded', () => {
//     const form = document.getElementById('formAuthentication');

//     form.addEventListener('submit', async (event) => {
//         event.preventDefault();

//         const emailOrUsername = document.getElementById('email').value;
//         const password = document.getElementById('password').value;

//         if (!emailOrUsername || !password) {
//             await showModal('Please fill in both email/username and password.', false);
//             return;
//         }

//         const myHeaders = new Headers();
//         myHeaders.append("Content-Type", "application/json");

//         const raw = JSON.stringify({
//             username: emailOrUsername,
//             password: password,
//             type: "web"
//         });

//         const requestOptions = {
//             method: "POST",
//             headers: myHeaders,
//             body: raw,
//             redirect: "follow",
//         };

//         try {
//             const response = await fetch(`${baseURL}/login`, requestOptions);

//             // Debugging: Log response details
//             console.log("Response status:", response.status);
//             console.log("Response headers:", response.headers);
//             const data = await response.json(); // Parse JSON only once
//             if (response.ok) {
//                 // Correct the issue here by using 'data' instead of 'result'
//                 localStorage.setItem("accessToken", data.accessToken);
//                 localStorage.setItem("refreshToken", data.refreshToken);
//                 localStorage.setItem("userData", JSON.stringify(data.userData));
//                               const role = data.userData.userRole?.toLowerCase();

// if (role !== "tl" && role !== "manager" && role !== "admin") {
//   await showModal("Only TL and above roles are allowed to login.", false);
//   return; // ❗Stop here
// }
// // Clear the login form fields
// document.getElementById('email').value = '';
// document.getElementById('password').value = '';

//                 window.location.href = "/Frontend/Admin/dashboard.html";

//                 console.log("✅ Login success:", data);

//             } else {
//                 // Show error message from the API response
//                 if (!data.message) {
//                     await showModal(data.error, false);
//                     console.error("Error response:", data);
//                 } else {
//                     await showModal(data.message, false);
//                     console.error("Error response:", data);
//                 }
//             }
//         } catch (error) {
//             console.error("Error logging in:", error);
//             await showModal("An unexpected error occurred. Please try again later.", false);
//         }
//     });
// });




// function userInfoUpdate() {
//     const name = document.querySelector('#userName');
//     const user_role = document.querySelector('#userRole');
//     // Assuming the data is stored under a key in localStorage, e.g., "userData"
//     const userData = JSON.parse(localStorage.getItem('userData'));

//     if (userData) {
//         name.innerHTML = userData.name;
//         user_role.innerHTML = userData.userRole;

//     } else {
//         console.log('No user data found in localStorage.');
//     }
// }
