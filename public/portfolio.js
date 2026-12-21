let allocationChart = null;

async function loadAssets() {
    const assetList = document.getElementById('asset-list');

    try {
        const response = await fetch('/customers');

        if (!response.ok) {
            throw new Error('Unable to retrieve investments.');
        }

        const assets = await response.json();

        assetList.innerHTML = '';

        assets.forEach((asset) => {
            const assetCard = document.createElement('div');

            const name = document.createElement('h3');
            name.textContent = asset.asset_name;

            const symbol = document.createElement('p');
            symbol.textContent = `Symbol: ${asset.asset_symbol}`;

            const type = document.createElement('p');
            type.textContent = `Type: ${asset.asset_type}`;

            const description = document.createElement('p');
            description.textContent = asset.description;

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.value = asset.asset_symbol;
            checkbox.id = `asset-${asset.id}`;

            const label = document.createElement('label');
            label.htmlFor = checkbox.id;
            label.textContent = ' Include in portfolio';

            assetCard.appendChild(name);
            assetCard.appendChild(symbol);
            assetCard.appendChild(type);
            assetCard.appendChild(description);
            assetCard.appendChild(checkbox);
            assetCard.appendChild(label);

            assetList.appendChild(assetCard);
        });

    } catch (error) {
        assetList.textContent = 'Unable to load investments. Please try again.';
        console.error(error);
    }
}

function displayAllocationChart(assetNames, weights) {
    const chartCanvas = document.getElementById('allocation-chart');

    if (allocationChart) {
        allocationChart.destroy();
    }

    allocationChart = new Chart(chartCanvas, {
        type: 'doughnut',
        data: {
            labels: assetNames,
            datasets: [{
                label: 'Portfolio Allocation',
                data: weights.map((weight) => weight * 100),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.parsed.toFixed(2)}%`;
                        }
                    }
                }
            }
        }
    });
}

async function optimizePortfolio() {
    const selectedAssets = document.querySelectorAll(
        '#asset-list input[type="checkbox"]:checked'
    );

    const resultsSection = document.getElementById('optimization-results');

    if (selectedAssets.length !== 2) {
        resultsSection.textContent =
            'Please select exactly two investments to optimize your portfolio.';
        return;
    }

    resultsSection.textContent = 'Calculating portfolio allocation...';

    try {
        const response = await fetch('/optimize', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                assets: 2,
                assetsCovarianceMatrix: [
                    [0.0025, 0.0005],
                    [0.0005, 0.0100]
                ]
            })
        });

        if (!response.ok) {
            throw new Error('Portfolio optimization failed.');
        }

        const results = await response.json();
        const weights = results.assetsWeights;

        if (!weights || weights.length !== 2) {
            throw new Error('The optimizer returned unexpected results.');
        }

        const assetNames = Array.from(selectedAssets).map((checkbox) => {
            return checkbox.closest('div').querySelector('h3').textContent;
        });

        resultsSection.innerHTML = '';

        const heading = document.createElement('h3');
        heading.textContent = 'Portfolio Optimization Results';
        resultsSection.appendChild(heading);

        assetNames.forEach((assetName, index) => {
            const result = document.createElement('p');
            result.textContent =
                `${assetName}: ${(weights[index] * 100).toFixed(2)}%`;

            resultsSection.appendChild(result);
        });

        const note = document.createElement('p');
        note.textContent =
            'These results use a sample covariance matrix for educational purposes. They are not investment recommendations.';

        resultsSection.appendChild(note);

        displayAllocationChart(assetNames, weights);

    } catch (error) {
        resultsSection.textContent =
            'Unable to optimize your portfolio. Please try again.';

        console.error(error);
    }
}

// Save selected investments to Supabase
async function savePortfolio() {
    const selectedAssets = document.querySelectorAll(
        '#asset-list input[type="checkbox"]:checked'
    );

    const resultsSection = document.getElementById('optimization-results');

    if (selectedAssets.length === 0) {
        resultsSection.textContent =
            'Please select at least one investment to save.';
        return;
    }

    const assetSymbols = Array.from(selectedAssets).map(
        (checkbox) => checkbox.value
    );

    resultsSection.textContent = 'Saving your portfolio...';

    try {
        const response = await fetch('/portfolio', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                asset_symbols: assetSymbols
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to save portfolio.');
        }

        resultsSection.textContent =
            'Your portfolio was saved successfully!';

    } catch (error) {
        resultsSection.textContent =
            'Unable to save your portfolio. Please try again.';

        console.error(error);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    loadAssets();

    document
        .getElementById('optimize-button')
        .addEventListener('click', optimizePortfolio);

    document
        .getElementById('save-button')
        .addEventListener('click', savePortfolio);
});
