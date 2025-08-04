
    function loadTab(url, el) {
        document.getElementById('tab-frame').src = url;

        // Highlight active tab
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        el.classList.add('active');
      }
//         function logout() {
//     localStorage.clear();
//     window.location.href = "/Frontend/VA/VALogin.html";
// }