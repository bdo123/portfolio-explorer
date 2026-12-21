const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

// Home Page
app.get('/', (req, res) => {
    res.sendFile('public/Customers.html', { root: __dirname });
});

// GET: Retrieve available investments from Supabase
app.get('/customers', async (req, res) => {
    console.log('Attempting to retrieve investments');

    const { data, error } = await supabase
        .from('sample_assets')
        .select();

    if (error) {
        console.error('Error retrieving investments:', error);

        return res.status(500).json({
            message: 'Unable to retrieve investments.',
            details: error.message,
            code: error.code
        });
    }

    res.json(data);
});

// POST: Send portfolio data to the Portfolio Optimizer API
app.post('/optimize', async (req, res) => {
    console.log('Attempting portfolio optimization');

    const { assets, assetsCovarianceMatrix } = req.body;

    try {
        const response = await fetch(
            'https://api.portfoliooptimizer.io/v1/portfolios/optimization/minimum-variance',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    assets,
                    assetsCovarianceMatrix
                })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Optimizer API error:', errorText);

            return res.status(response.status).json({
                message: 'Portfolio optimization failed.'
            });
        }

        const results = await response.json();

        console.log('Optimization results:', results);
        res.json(results);

    } catch (error) {
        console.error('Optimization error:', error);

        res.status(500).json({
            message: 'Unable to connect to the optimization service.'
        });
    }
});

// POST: Save selected investments to Supabase
app.post('/portfolio', async (req, res) => {
    console.log('Attempting to save portfolio');

    const { asset_symbols } = req.body;

    if (!Array.isArray(asset_symbols) || asset_symbols.length === 0) {
        return res.status(400).json({
            message: 'Please select at least one investment.'
        });
    }

    const { data, error } = await supabase
        .from('saved_portfolios')
        .insert([
            {
                asset_symbols: asset_symbols.join(', ')
            }
        ]);

    if (error) {
        console.error('Error saving portfolio:', error);

        return res.status(500).json({
            message: 'Unable to save portfolio.',
            details: error.message,
            code: error.code
        });
    }

    console.log('Saved portfolio:', data);

    res.status(201).json({
        message: 'Portfolio saved successfully.',
        data
    });
});

// Start Server only when running this file directly
if (require.main === module) {
    app.listen(port, () => {
        console.log(`App is available on port: ${port}`);
    });
}
