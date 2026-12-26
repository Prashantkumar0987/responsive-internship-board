
/* =================================
   INTERNHUB - JAVASCRIPT
================================= */

// 1. INTERNSHIP DATA

const API_BASE_URL = "https://responsive-internship-board-hkft.onrender.com";

let internships = [];

// 2. SELECT HTML ELEMENTS

const searchInput = document.getElementById("searchInput");
const domainFilter = document.getElementById("domainFilter");
const modeFilter = document.getElementById("modeFilter");

const internshipGrid = document.getElementById("internshipGrid");
const resultCount = document.getElementById("resultCount");

const loadingState = document.getElementById("loadingState");
const emptyState = document.getElementById("emptyState");
const errorState = document.getElementById("errorState");

const clearSearch = document.getElementById("clearSearch");
const resetFilters = document.getElementById("resetFilters");
const emptyReset = document.getElementById("emptyReset");
const retryButton = document.getElementById("retryButton");

const detailsDialog = document.getElementById("detailsDialog");
const dialogContent = document.getElementById("dialogContent");
const closeDialog = document.getElementById("closeDialog");

const applicationDialog =
  document.getElementById("applicationDialog");

const applicationForm =
  document.getElementById("applicationForm");

const applicationRole =
  document.getElementById("applicationRole");

const applicationId =
  document.getElementById("applicationId");

const formMessage =
  document.getElementById("formMessage");

// 3. APPLICATION DATA

let lastFocusedElement = null;
const submittedApplications = new Set();

const icons = {
  "Full Stack Development": "💻",
  "UI/UX": "🎨",
  "Data Analytics": "📊",
  "Cyber Security": "🔐"
};

// 4. SHOW AND HIDE STATES

function hideAllStates() {
  loadingState.hidden = true;
  emptyState.hidden = true;
  errorState.hidden = true;
  internshipGrid.hidden = true;
}

function showLoading() {
  hideAllStates();
  loadingState.hidden = false;
  internshipGrid.setAttribute("aria-busy", "true");
  resultCount.textContent = "Loading internships...";
}

// 5. CREATE INTERNSHIP CARD

function createInternshipCard(internship) {

  const card = document.createElement("article");
  card.className = "internship-card";

  const top = document.createElement("div");
  top.className = "card-top";

  const domain = document.createElement("span");
  domain.className = "domain-tag";
  domain.textContent = internship.domain;

  const mode = document.createElement("span");
  mode.className = "mode-tag";
  mode.textContent = internship.mode;

  top.append(domain, mode);

  const icon = document.createElement("div");
  icon.className = "card-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = icons[internship.domain] || "💼";

  const title = document.createElement("h3");
  title.textContent = internship.title;

  const location = document.createElement("p");
  location.className = "card-location";
  location.textContent = `📍 ${internship.location}`;

  const description = document.createElement("p");
  description.className = "card-description";
  description.textContent = internship.description;

  const skillList = document.createElement("div");
  skillList.className = "skill-list";
  skillList.setAttribute("aria-label", "Required skills");

  internship.skills.forEach(skill => {
    const tag = document.createElement("span");
    tag.className = "skill-tag";
    tag.textContent = skill;
    skillList.appendChild(tag);
  });

  const bottom = document.createElement("div");
  bottom.className = "card-bottom";

  const status = document.createElement("span");
status.className = "openings";

const isOpen = Number(internship.applications_open) === 1;

status.textContent = isOpen
  ? "Applications Open"
  : "Applications Closed";

status.classList.toggle("closed", !isOpen);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const detailsButton = document.createElement("button");
  detailsButton.type = "button";
  detailsButton.className = "small-button";
  detailsButton.textContent = "Details";
  detailsButton.dataset.action = "details";
  detailsButton.dataset.id = internship.id;
  detailsButton.setAttribute(
    "aria-label",
    `View details for ${internship.title}`
  );

  const applyButton = document.createElement("button");
  applyButton.type = "button";
  applyButton.className = "small-button apply";
  applyButton.textContent = "Apply";
  applyButton.dataset.action = "apply";
  applyButton.dataset.id = internship.id;
  applyButton.setAttribute(
    "aria-label",
    `Apply for ${internship.title}`
  );
  applyButton.disabled = !isOpen;

if (!isOpen) {
  applyButton.textContent = "Closed";
  applyButton.setAttribute(
    "aria-label",
    `Applications closed for ${internship.title}`
  );
}

  actions.append(detailsButton, applyButton);
  bottom.append(status, actions);

  card.append(
    top,
    icon,
    title,
    location,
    description,
    skillList,
    bottom
  );

  return card;
}

// 6. RENDER INTERNSHIPS

function renderInternships(list) {

  internshipGrid.replaceChildren();

  const fragment = document.createDocumentFragment();

  list.forEach(internship => {
    fragment.appendChild(createInternshipCard(internship));
  });

  internshipGrid.appendChild(fragment);

  hideAllStates();

  internshipGrid.hidden = list.length === 0;
  internshipGrid.setAttribute("aria-busy", "false");

  resultCount.textContent =
    `Showing ${list.length} of ${internships.length} internships`;

  if (list.length === 0) {
    emptyState.hidden = false;
  }
}

// 7. SEARCH AND FILTER LOGIC

function filterInternships() {

  const searchText = searchInput.value
    .trim()
    .toLowerCase();

  const selectedDomain = domainFilter.value;
  const selectedMode = modeFilter.value;

  const filteredList = internships.filter(internship => {

    const searchableText = [
      internship.title,
      internship.domain,
      internship.location,
      internship.mode,
      ...internship.skills
    ].join(" ").toLowerCase();

    const matchesSearch =
      searchableText.includes(searchText);

    const matchesDomain =
      selectedDomain === "all" ||
      internship.domain === selectedDomain;

    const matchesMode =
      selectedMode === "all" ||
      internship.mode === selectedMode;

    return matchesSearch && matchesDomain && matchesMode;
  });

  renderInternships(filteredList);

  clearSearch.hidden = searchInput.value.length === 0;
}

// 8. RESET ALL FILTERS

function resetAllFilters() {

  searchInput.value = "";
  domainFilter.value = "all";
  modeFilter.value = "all";

  clearSearch.hidden = true;

  filterInternships();
}

// 9. SHOW INTERNSHIP DETAILS

function openDetails(id, trigger) {

  const internship = internships.find(item => item.id === id);

  if (!internship) return;

  lastFocusedElement = trigger;

  dialogContent.replaceChildren();

  const title = document.createElement("h2");
  title.id = "dialogTitle";
  title.textContent = internship.title;

  const description = document.createElement("p");
  description.className = "card-description";
  description.textContent = internship.description;

  const info = document.createElement("div");
  info.className = "dialog-info";

  const fields = [
  ["Company", internship.company || "Not specified"],
  ["Internship ID", internship.id],
  ["Domain", internship.domain],
  ["Work Mode", internship.mode],
  ["Location", internship.location],
  ["Stipend", internship.stipend || "Not specified"],
  ["Duration", internship.duration || "Not specified"],
  [
    "Application Status",
    Number(internship.applications_open) === 1
      ? "Applications Open"
      : "Applications Closed"
  ]
];

  fields.forEach(([label, value]) => {

    const item = document.createElement("div");
    item.className = "info-item";

    const small = document.createElement("span");
    small.textContent = label;

    const strong = document.createElement("strong");
    strong.textContent = value;

    item.append(small, strong);
    info.appendChild(item);
  });

  const skillHeading = document.createElement("h3");
  skillHeading.textContent = "Required Skills";

  const skills = document.createElement("div");
  skills.className = "skill-list dialog-skills";

  internship.skills.forEach(skill => {
    const tag = document.createElement("span");
    tag.className = "skill-tag";
    tag.textContent = skill;
    skills.appendChild(tag);
  });

  const apply = document.createElement("button");
  apply.type = "button";
  apply.className = "primary-button";
  apply.textContent = "Apply Now →";
  const isOpen = Number(internship.applications_open) === 1;

  apply.disabled = !isOpen;

  if (!isOpen) {
    apply.textContent = "Applications Closed";
  }
  if (isOpen) {
    apply.addEventListener("click", () => {
     const trigger = lastFocusedElement;
     detailsDialog.close();
     openApplication(id, trigger);
    });
  }
  dialogContent.append(
    title,
    description,
    info,
    skillHeading,
    skills,
    apply
  );

  detailsDialog.showModal();
}

// 10. OPEN APPLICATION FORM

function openApplication(id, trigger) {

  const internship = internships.find(item => item.id === id);

  if (!internship) return;

  lastFocusedElement = trigger;

  applicationForm.reset();
  const submitButton =
    applicationForm.querySelector(".submit-button");

  submitButton.disabled = false;
  submitButton.textContent = "Submit Application";

  applicationId.value = internship.id;
  applicationRole.textContent = internship.title;
  formMessage.textContent = "";

  applicationDialog.showModal();

  document.getElementById("applicantName").focus();
}

// 11. CLOSE DIALOGS AND RESTORE FOCUS

closeDialog.addEventListener("click", () => {
  detailsDialog.close();
});

document.getElementById("closeApplication")
  .addEventListener("click", () => {
    applicationDialog.close();
  });

detailsDialog.addEventListener("close", restoreFocus);
applicationDialog.addEventListener("close", restoreFocus);

function restoreFocus() {

  if (lastFocusedElement?.isConnected) {
    lastFocusedElement.focus();
  }

  lastFocusedElement = null;
}

// 12. CARD BUTTON EVENTS

internshipGrid.addEventListener("click", event => {

  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const { action, id } = button.dataset;

  if (action === "details") {
    openDetails(id, button);
  }

  if (action === "apply") {
    openApplication(id, button);
  }
});

// 13. APPLICATION FORM SUBMISSION

applicationForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!applicationForm.reportValidity()) {
    return;
  }

  const internshipId = applicationId.value;

  const name = document.getElementById("applicantName")
    .value.trim();

  const email = document.getElementById("applicantEmail")
    .value.trim().toLowerCase();

  const message = document.getElementById("applicantMessage")
    .value.trim();

  const submitButton = applicationForm.querySelector(".submit-button");

  const originalButtonText = "Submit Application";

  formMessage.textContent = "";

  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/internships/${encodeURIComponent(internshipId)}/applications`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          message
        })
      }
    );

    const result = await response.json();

    if (!response.ok || result.status !== "ok") {
      throw new Error(
        result.error?.message || "Application submission failed."
      );
    }

    formMessage.textContent =
      `Application submitted successfully, ${name}!`;

    formMessage.style.color = "var(--success)";

    submitButton.textContent = "Submitted";

  } catch (error) {
    console.error("Application submission failed:", error);

    formMessage.textContent = error.message ||
      "Unable to submit application. Please try again.";

    formMessage.style.color = "var(--danger)";

    submitButton.disabled = false;
    submitButton.textContent = originalButtonText;
  }
});
// 14. CLEAR AND FILTER EVENTS

searchInput.addEventListener("input", filterInternships);

domainFilter.addEventListener("change", filterInternships);

modeFilter.addEventListener("change", filterInternships);

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  clearSearch.hidden = true;
  filterInternships();
  searchInput.focus();
});

resetFilters.addEventListener("click", resetAllFilters);

emptyReset.addEventListener("click", resetAllFilters);

// 15. LOAD INTERNSHIP DATA

async function loadInternships() {
  showLoading();

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/internships`
    );

    if (!response.ok) {
      throw new Error("Unable to fetch internships from server.");
    }

    const result = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
      throw new Error("Invalid internship data received.");
    }

    internships = result.data.map(item => ({
      id: item.id,
      title: item.title,
      domain: item.domain,
      mode: item.work_mode,
      location: item.location,
      skills: typeof item.skills === "string"
        ? item.skills.split(",").map(skill => skill.trim()).filter(Boolean)
        : [],
      openings: item.applications_open === 1
        ? "Applications Open"
        : "Applications Closed",
      description: item.description,
      stipend: item.stipend,
      duration: item.duration,
      company: item.company,
      applications_open: item.applications_open
    }));

    document.getElementById("totalCount").textContent =
      String(internships.length).padStart(2, "0");

    filterInternships();

  } catch (error) {
    console.error("Internship loading failed:", error);

    hideAllStates();
    errorState.hidden = false;

    resultCount.textContent = "Unable to load internships.";
    internshipGrid.setAttribute("aria-busy", "false");
  }
}

// 16. RETRY BUTTON

retryButton.addEventListener("click", loadInternships);

// 17. START APPLICATION

loadInternships();