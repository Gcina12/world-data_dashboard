const statusEl = document.getElementById('status');
const dropdown = document.getElementById('countryDropdown');

// Keep references to chart instances so we can destroy them before redrawing
let populationChartInstance = null;
let gdpChartInstance = null;
let lifeExpChartInstance = null;

let chartsLoaded = 0;
const totalCharts = 3;

Chart.defaults.font.family = "'Poppins', Arial, sans-serif";
Chart.defaults.color = '#555';

function showLoading() {
    statusEl.textContent = "Loading data...";
    statusEl.className = "loading";
}

function showError(message) {
    statusEl.textContent = message;
    statusEl.className = "error";
}

function chartLoadedSuccessfully() {
    chartsLoaded++;
    if (chartsLoaded === totalCharts) {
        statusEl.textContent = "";
        statusEl.className = "";
    }
}

function fetchIndicator(countryCode, indicatorCode) {
    const url = `https://api.worldbank.org/v2/country/${countryCode}/indicator/${indicatorCode}?format=json&date=2000:2023`;
    return fetch(url)
        .then(response => response.json())
        .then(data => {
            const records = data[1];
            const years = records.map(record => record.date).reverse();
            const values = records.map(record => record.value).reverse();
            return { years, values };
        });
}

function loadPopulationChart(countryCode, countryName) {
    fetchIndicator(countryCode, 'SP.POP.TOTL')
        .then(({ years, values }) => {
            if (populationChartInstance) populationChartInstance.destroy();

            populationChartInstance = new Chart(document.getElementById('populationChart'), {
                type: 'line',
                data: {
                    labels: years,
                    datasets: [{
                        label: 'Population',
                        data: values,
                        borderColor: '#2980b9',
                        backgroundColor: 'rgba(41, 128, 185, 0.15)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 2,
                        pointHoverRadius: 5,
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        title: {
                            display: true,
                            text: `${countryName} Population (2000–2023)`,
                            font: { size: 16, weight: 'bold' },
                            color: '#2c3e50',
                            padding: { bottom: 15 }
                        },
                        legend: { display: true, position: 'bottom' },
                        tooltip: {
                            backgroundColor: '#2c3e50',
                            titleColor: '#fff',
                            bodyColor: '#fff',
                            padding: 10,
                            cornerRadius: 6,
                            callbacks: {
                                label: context => `Population: ${context.parsed.y.toLocaleString()}`
                            }
                        }
                    },
                    scales: {
                        x: { title: { display: true, text: 'Year' }, grid: { display: false } },
                        y: {
                            title: { display: true, text: 'Population' },
                            grid: { color: '#eee' },
                            ticks: { callback: value => value.toLocaleString() }
                        }
                    }
                }
            });

            chartLoadedSuccessfully();
        })
        .catch(error => {
            console.error("Population fetch failed:", error);
            showError("Failed to load population data. Please try again later.");
        });
}

function loadGdpChart(countryCode, countryName) {
    fetchIndicator(countryCode, 'NY.GDP.PCAP.CD')
        .then(({ years, values }) => {
            if (gdpChartInstance) gdpChartInstance.destroy();

            gdpChartInstance = new Chart(document.getElementById('gdpChart'), {
                type: 'bar',
                data: {
                    labels: years,
                    datasets: [{
                        label: 'GDP per Capita (US$)',
                        data: values,
                        backgroundColor: '#27ae60',
                        borderRadius: 4,
                        maxBarThickness: 22
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        title: {
                            display: true,
                            text: `${countryName} GDP per Capita (2000–2023)`,
                            font: { size: 16, weight: 'bold' },
                            color: '#2c3e50',
                            padding: { bottom: 15 }
                        },
                        legend: { display: true, position: 'bottom' },
                        tooltip: {
                            backgroundColor: '#2c3e50',
                            titleColor: '#fff',
                            bodyColor: '#fff',
                            padding: 10,
                            cornerRadius: 6,
                            callbacks: {
                                label: context => `GDP per Capita: $${context.parsed.y.toLocaleString()}`
                            }
                        }
                    },
                    scales: {
                        x: { title: { display: true, text: 'Year' }, grid: { display: false } },
                        y: {
                            title: { display: true, text: 'US$' },
                            grid: { color: '#eee' },
                            ticks: { callback: value => `$${value.toLocaleString()}` }
                        }
                    }
                }
            });

            chartLoadedSuccessfully();
        })
        .catch(error => {
            console.error("GDP fetch failed:", error);
            showError("Failed to load GDP data. Please try again later.");
        });
}

function loadLifeExpectancyChart(countryCode, countryName) {
    fetchIndicator(countryCode, 'SP.DYN.LE00.IN')
        .then(({ years, values }) => {
            if (lifeExpChartInstance) lifeExpChartInstance.destroy();

            lifeExpChartInstance = new Chart(document.getElementById('lifeExpectancyChart'), {
                type: 'line',
                data: {
                    labels: years,
                    datasets: [{
                        label: 'Life Expectancy (years)',
                        data: values,
                        borderColor: '#c0392b',
                        backgroundColor: 'rgba(192, 57, 43, 0.15)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 2,
                        pointHoverRadius: 5,
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    plugins: {
                        title: {
                            display: true,
                            text: `${countryName} Life Expectancy at Birth (2000–2023)`,
                            font: { size: 16, weight: 'bold' },
                            color: '#2c3e50',
                            padding: { bottom: 15 }
                        },
                        legend: { display: true, position: 'bottom' },
                        tooltip: {
                            backgroundColor: '#2c3e50',
                            titleColor: '#fff',
                            bodyColor: '#fff',
                            padding: 10,
                            cornerRadius: 6,
                            callbacks: {
                                label: context => `Life Expectancy: ${context.parsed.y.toFixed(1)} years`
                            }
                        }
                    },
                    scales: {
                        x: { title: { display: true, text: 'Year' }, grid: { display: false } },
                        y: { title: { display: true, text: 'Years' }, grid: { color: '#eee' } }
                    }
                }
            });

            chartLoadedSuccessfully();
        })
        .catch(error => {
            console.error("Life expectancy fetch failed:", error);
            showError("Failed to load life expectancy data. Please try again later.");
        });
}

function loadAllCharts(countryCode, countryName) {
    chartsLoaded = 0;
    showLoading();
    loadPopulationChart(countryCode, countryName);
    loadGdpChart(countryCode, countryName);
    loadLifeExpectancyChart(countryCode, countryName);
}

// Run once on page load, using whatever is selected by default
const initialOption = dropdown.options[dropdown.selectedIndex];
loadAllCharts(initialOption.value, initialOption.text);

// Re-run whenever the user picks a new country
dropdown.addEventListener('change', () => {
    const selectedOption = dropdown.options[dropdown.selectedIndex];
    loadAllCharts(selectedOption.value, selectedOption.text);
});