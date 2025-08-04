const form = document.getElementById("uploadForm");
  form.onsubmit = async (e) => {
    e.preventDefault();
      console.log("Submit clicked!"); 
    const formData = new FormData(form);
    const res = await fetch("http://localhost:3000/api/admin/upload-scenario", {
      method: "POST",
      body: formData
    });
    const data = await res.json();
    alert(data.message);
  };

  async function loadScores(){
    try {
      const res = await fetch('http://localhost:3000/api/admin/all-submissions');
      const submissions = await res.json();
      console.log("submissions",submissions);
 
  const table = document.querySelector('#scoreTable tbody');
     table.innerHTML = "";

submissions.forEach(sub => {
const total = sub.user_answers ? Object.keys(sub.user_answers).length : 0;
  table.innerHTML += `
    <tr>
      <td>${sub.trainee_id}</td>
      <td>${sub.scenario_title || 'N/A'}</td>
      <td>${sub.form_type || 'N/A'}</td>
      <td>${sub.score}</td>
      <td>${sub.percentage}%</td>
      <td>${total}</td>
      <td>${new Date(sub.submitted_at).toLocaleString()}</td>
    </tr>
  `;
});

}catch (error) {
      console.log("error in submission",error);
      
    }
  }
//   function logout() {
//     localStorage.clear();
//     window.location.href = "adminLogin.html";
// }
  window.onload = loadScores;
