// app.js
// Ensure chart.js is loaded before this

const DEFAULT_DATA_PATH = "mock-patient.json";
let patientData = null;

/* Utility: fetch initial mock patient data or use localStorage */
async function loadInitialPatient() {
    // First attempt: localStorage (persisted edits)
    const stored = localStorage.getItem("patientData_v1");
    if (stored) {
        try {
            patientData = JSON.parse(stored);
            return patientData;
        } catch (e) {
            console.warn("Invalid stored patient data, falling back to mock JSON");
            localStorage.removeItem("patientData_v1");
        }
    }

    // Otherwise fetch from local file
    try {
        const res = await fetch(DEFAULT_DATA_PATH);
        const json = await res.json();
        patientData = json.patients && json.patients[0] ? json.patients[0] : null;
        return patientData;
    } catch (err) {
        console.error("Error fetching mock patient:", err);
        return null;
    }
}

function updateOverviewUI(p) {
    if (!p) return;

    document.getElementById("patient-name").innerText = p.fullName || "Unknown";
    document.getElementById("patient-details").innerText = `${p.age || '--'} years • ${p.gender || '--'}`;

    const hr = p.vitals && p.vitals.heartRate ? `${p.vitals.heartRate} bpm` : "-- bpm";
    document.getElementById("heart-rate").innerText = hr;

    const bpLatest = p.vitals && p.vitals.bloodPressure && p.vitals.bloodPressure.latest
        ? `${p.vitals.bloodPressure.latest.systolic} / ${p.vitals.bloodPressure.latest.diastolic}`
        : "-- / --";
    document.getElementById("blood-pressure").innerText = bpLatest;

    const weight = p.vitals && p.vitals.weight ? p.vitals.weight : "-- kg";
    document.getElementById("weight").innerText = weight;

    // Chart
    if (Array.isArray(p.bloodPressureHistory)) {
        loadBPChart(p.bloodPressureHistory);
    }
}

/* Save patientData to localStorage for persistence */
function persistPatientData() {
    try {
        localStorage.setItem("patientData_v1", JSON.stringify(patientData));
    } catch (e) {
        console.warn("Failed to persist patient data:", e);
    }
}

/* Tabs */
function setupTabs() {
    const tabs = document.querySelectorAll(".sidebar li");
    const pages = document.querySelectorAll(".page");

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            pages.forEach(p => (p.style.display = "none"));

            tab.classList.add("active");
            pages[index].style.display = "block";

            // scroll to top of main content on change
            document.querySelector(".main-content").scrollTop = 0;
        });
    });
}

/* Vitals modal + form handling */
function setupVitalsEditor() {
    const modal = document.getElementById("vitals-modal");
    const btn = document.getElementById("edit-vitals-btn");
    const form = document.getElementById("vitals-form");
    const cancel = document.getElementById("modal-cancel");

    function openModal() {
        // populate with current values (if any)
        document.getElementById("input-heart").value = patientData?.vitals?.heartRate || "";
        const latest = patientData?.vitals?.bloodPressure?.latest || {};
        document.getElementById("input-systolic").value = latest.systolic || "";
        document.getElementById("input-diastolic").value = latest.diastolic || "";
        document.getElementById("input-weight").value = patientData?.vitals?.weight || "";
        // default year to current year
        document.getElementById("input-year").value = new Date().getFullYear();

        modal.classList.add("open");
        modal.setAttribute("aria-hidden", "false");
    }

    function closeModal() {
        modal.classList.remove("open");
        modal.setAttribute("aria-hidden", "true");
    }

    btn.addEventListener("click", openModal);
    cancel.addEventListener("click", closeModal);

    // Close modal when clicking outside modal-content
    modal.addEventListener("click", (ev) => {
        if (ev.target === modal) closeModal();
    });

    form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        const heart = Number(document.getElementById("input-heart").value) || null;
        const systolic = Number(document.getElementById("input-systolic").value) || null;
        const diastolic = Number(document.getElementById("input-diastolic").value) || null;
        const weight = (document.getElementById("input-weight").value || "").trim();
        const year = Number(document.getElementById("input-year").value) || new Date().getFullYear();

        // Update patientData structure
        if (!patientData.vitals) patientData.vitals = {};
        if (heart) patientData.vitals.heartRate = heart;
        if (!patientData.vitals.bloodPressure) patientData.vitals.bloodPressure = { latest: {} };
        if (systolic) patientData.vitals.bloodPressure.latest.systolic = systolic;
        if (diastolic) patientData.vitals.bloodPressure.latest.diastolic = diastolic;
        if (weight) patientData.vitals.weight = weight;

        // Update history: if year exists update it otherwise push
        if (!Array.isArray(patientData.bloodPressureHistory)) patientData.bloodPressureHistory = [];

        const existingIndex = patientData.bloodPressureHistory.findIndex(x => Number(x.year) === Number(year));
        if (existingIndex >= 0) {
            // update existing year
            if (systolic) patientData.bloodPressureHistory[existingIndex].systolic = systolic;
            if (diastolic) patientData.bloodPressureHistory[existingIndex].diastolic = diastolic;
        } else {
            // add new record
            patientData.bloodPressureHistory.push({ year: year, systolic: systolic || 0, diastolic: diastolic || 0 });
            // keep sorted ascending by year
            patientData.bloodPressureHistory.sort((a, b) => a.year - b.year);
        }

        persistPatientData();
        updateOverviewUI(patientData);
        closeModal();
    });
}

/* Initialization */
(async function init() {
    setupTabs();
    setupVitalsEditor();

    const p = await loadInitialPatient();
    if (!p) {
        console.error("No patient data available.");
        document.getElementById("patient-details").innerText = "No data";
        return;
    }
    patientData = p;
    updateOverviewUI(patientData);
})();
