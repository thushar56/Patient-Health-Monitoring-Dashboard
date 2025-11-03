// chart.js - exposes loadBPChart(bpHistory)
// uses Chart.js loaded by CDN
let bpChartInstance = null;

function loadBPChart(bpHistory) {
    const ctx = document.getElementById("bpChart").getContext("2d");

    // If existing chart, destroy to avoid duplicates
    if (bpChartInstance) {
        bpChartInstance.destroy();
    }

    const labels = bpHistory.map(p => p.year.toString());
    const systolicData = bpHistory.map(p => p.systolic);
    const diastolicData = bpHistory.map(p => p.diastolic);

    bpChartInstance = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [
                {
                    label: "Systolic",
                    data: systolicData,
                    borderWidth: 2,
                    tension: 0.25,
                    fill: false,
                    borderColor: 'rgba(30,39,97,0.9)',
                    pointBackgroundColor: 'rgba(30,39,97,0.9)'
                },
                {
                    label: "Diastolic",
                    data: diastolicData,
                    borderWidth: 2,
                    tension: 0.25,
                    fill: false,
                    borderColor: 'rgba(100, 100, 200, 0.6)',
                    pointBackgroundColor: 'rgba(100, 100, 200, 0.6)'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: { position: 'top' }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Year' }
                },
                y: {
                    beginAtZero: false,
                    title: { display: true, text: 'mmHg' }
                }
            }
        }
    });
}
