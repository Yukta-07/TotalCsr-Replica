// Global store for user input across tabs
window.formAnswers = {};
const checkboxFields = ['smokeDetector', 'localAlarm', 'sprinkler', 'extinguisher', 'centralTheft', 'centralFire', 'deadBolt', 'other'];
const userAnswers = {};

checkboxFields.forEach(id => {
  const checkbox = document.getElementById(id);
  if (checkbox) {
    userAnswers[id] = checkbox.checked ? 'yes' : 'no';
  }
});




// Save inputs from the current tab before switching
function saveCurrentTabData() {
  const inputs = document.querySelectorAll('#tab-content input, #tab-content select, #tab-content textarea');

  inputs.forEach(input => {
    if (!input.name) return;

    if (input.type === 'checkbox') {
  window.formAnswers[input.name] = input.checked ? 'yes' : 'no';

    } else if (input.type === 'radio') {
      if (input.checked) {
        window.formAnswers[input.name] = input.value;
      }
    } else {
      window.formAnswers[input.name] = input.value;
    }
  });
// const fname = window.formAnswers["First Name"] || "";
// const lname = window.formAnswers["Last Name"] || "";
// window.formAnswers["Name"] = `${fname} ${lname}`.trim();

  console.log("✅ Saved Form Answers:", window.formAnswers);
}

function startScenario(event) {
  if (event) event.preventDefault();
  
  const container = document.getElementById('scenarioContainer');
  container.innerHTML = `
  <ul class="nav nav-tabs mb-3" id="tabNav">
    <li class="nav-item">
      <a class="nav-link active"  onclick="loadTab('applicant', this)">Applicant</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="#" onclick="loadTab('details', this)">Details</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="#" onclick="loadTab('rating', this)">Rating</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="#" onclick="loadTab('policyinfo', this)">Policy Info</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="#" onclick="loadTab('dwellinginfo', this)">Dwelling Info</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="#" onclick="loadTab('coverage', this)">Coverage</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="#" onclick="loadTab('endorsement', this)">Endorsement</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="#" onclick="loadTab('lossinfo', this)">Loss Info</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="#" onclick="loadTab('carriers', this)">Carriers</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="#" onclick="loadTab('finish', this)">Finish</a>
    </li>
  </ul>
    <div id="tab-content"></div>
  `;

  loadTab('Applicant', container.querySelector('#tabNav .nav-link.active'));
}

function loadTab(tabName, el) {
    saveCurrentTabData(); // Save current tab data before switching
  // Change active tab
  document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
  el.classList.add('active');

  // Load tab HTML
  fetch(`tabs/${tabName}.html`)
    .then(res => res.text())
    .then(html => {
      document.getElementById('tab-content').innerHTML = html;

      // Remove any existing script
      const oldScript = document.getElementById('tab-script');
      if (oldScript) oldScript.remove();

      // Load new script
      const script = document.createElement('script');
      script.src = `tabs/${tabName}.js`;
      script.id = 'tab-script';
      document.body.appendChild(script);
      // Delay restore to let DOM render
   setTimeout(() => {
  for (let key in window.formAnswers) {
    const el = document.querySelector(`[name="${key}"]`);
    if (el) {
      if (el.type === 'checkbox') {
        el.checked = window.formAnswers[key] === 'yes';
      } else {
        el.value = window.formAnswers[key];
      }
    }
  }
}, 50);

    });
    
}
// Load the first tab on page load
window.onload = () => loadTab('applicant', document.querySelector('.nav-link'));

async function SubmitHomeownerForm() {
  saveCurrentTabData();
  // const trainee = JSON.parse(localStorage.getItem('userData'));
  // if (!trainee || !trainee.empId) {
  //   alert("❌ User not logged in.");
  //   return;
  // }

  // const traineeId = trainee.empId;
  const userAnswers = window.formAnswers;
const traineeId = "FUS-VA-1"

  try {
    const response = await fetch("http://localhost:3000/api/submissions/submit-answers",{
      method:"POST",
      headers: { "Content-Type" : 'application/json'},
     body: JSON.stringify({ traineeId, userAnswers })
    })
     const data = await response.json();
     console.log("data",data)
      if (response.ok) {
      const { score, total, percentage, incorrectFields } = data;

      // ✅ Show result
      document.getElementById("resultDisplay").innerText =
        `You scored ${score} out of ${total} (${percentage}%)`;

      // ✅ Store incorrect fields in localStorage for use in each tab
      localStorage.setItem('incorrectFields', JSON.stringify(incorrectFields));
      localStorage.setItem('scorePercentage', percentage);
    } else {
      alert(`❌ Error: ${data.message}`);
      
    }
  } catch (err) {
    console.error('Submission failed:', err);
    alert('Failed to submit form');
  }
}

async function assignScenario(formType) {
//  const trainee = JSON.parse(localStorage.getItem('userData'));
//   if (!trainee || !trainee.empId) {
//     alert("❌ User not logged in.");
//     return;
//   }

//   const traineeId = trainee.empId;
 const traineeId = "FUS-VA-1"
  const res = await fetch('http://localhost:3000/api/assignment/assign-scenario', {
 method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ traineeId, formType })
  });
const data =await res.json()
console.log("Assignment Response:", data);
if (res.ok && data.scenarioId) {
  
    window.assignedScenarioId = data.scenarioId;

    showScenarioPDF(data.scenarioId);
  } else {
    alert("Error assigning scenario",data.scenarioId);
  }
}
function showScenarioPDF(scenarioId) {
  const pdfUrl = `http://localhost:3000/api/scenario/scenario-pdf/${scenarioId}`;

  const container = document.getElementById('scenarioContainer');
  if (!container) return console.error("scenarioContainer not found");

  container.innerHTML = `
    <div class="container bg-light shadow-sm rounded-4 py-5 px-4 my-5 border">
      <div class="text-center mb-4">
        <p class="lead text-muted mt-3">
          Complete the scenario using the provided document.
        </p>
      </div>

      <div class="d-flex flex-column align-items-center gap-3 mb-4 px-md-5">
        <a href="${pdfUrl}" target="_blank" class="btn btn-outline-primary btn-lg">
          <i class="bi bi-file-earmark-pdf-fill me-2"></i>Open Scenario PDF
        </a>
        <p class="mb-0 text-danger-emphasis">
          <i class="bi bi-exclamation-circle-fill me-2"></i>
          Once you've completed the form, click the <strong>Submit</strong> button on the <strong>"Finish"</strong> tab to complete the module.
        </p>
      </div>

      <div class="text-center">
        <button type="button" class="btn btn-lg btn-primary px-5" onclick="startScenario(event)">
          <i class="bi bi-play-fill me-2"></i>Start
        </button>
      </div>
    </div>
  `;
}
document.addEventListener("DOMContentLoaded", () => {
  const formType = document.getElementById('formMeta').dataset.formtype;
  assignScenario(formType);
    const incorrectFields = JSON.parse(localStorage.getItem('incorrectFields')) || [];

  incorrectFields.forEach(fieldName => {
    const field = document.querySelector(`[name="${fieldName}"]`);
    if (field) {
      field.classList.add('incorrect-highlight');
    }
  });
});

