
function loadTab(tabName, el) {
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
    });
}
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById('scenarioContainer');
  container.innerHTML = `
 <div class="container bg-light shadow-sm rounded-4 py-5 px-4 my-5 border">
    <div class="text-center mb-4">
      <p class="lead text-muted mt-3">
        Complete the scenario using the provided documents. These will open in a new browser tab.
      </p>
    </div>

    <div class="d-flex flex-column align-items-center gap-3 mb-4 px-md-5">
      <p class="mb-0">
        <i class="bi bi-file-earmark-text-fill text-secondary me-2"></i>
        <a href="https://www.fbspl.com/" target="_blank" class="link-primary text-decoration-underline">
          Click here to open the scenario document
        </a>
      </p>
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
});
function startScenario(event) {
  if (event) event.preventDefault();

  const container = document.getElementById('scenarioContainer');

  container.innerHTML = `
    <ul class="nav nav-tabs mb-3 position-sticky" id="tabNav">
      <li class="nav-item">
        <a class="nav-link active" href="#" onclick="event.preventDefault(); loadTab('applicant', this)">Applicant</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" onclick="event.preventDefault(); loadTab('policyInfo', this)">Policy Info</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" onclick="event.preventDefault(); loadTab('driverInfo', this)">Driver Info</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" onclick="event.preventDefault(); loadTab('vehicles', this)">Vehicles</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" onclick="event.preventDefault(); loadTab('vehiclesuse', this)">Vehicles Use</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" onclick="event.preventDefault(); loadTab('incidents', this)">Incidents</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" onclick="event.preventDefault(); loadTab('coverage', this)">Coverage</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" onclick="event.preventDefault(); loadTab('assignments', this)">Assignment</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" onclick="event.preventDefault(); loadTab('carriers', this)">Carriers</a>
      </li>
      <li class="nav-item">
        <a class="nav-link" href="#" onclick="event.preventDefault(); loadTab('finish', this)">Finish</a>
      </li>
    </ul>
    <div id="tab-content"></div>
  `;

  loadTab('applicant', container.querySelector('#tabNav .nav-link.active'));
}
