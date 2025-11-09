// ============================================================================
// Weather Dashboard JavaScript
// This script handles fetching and displaying weather data from OpenWeatherMap API
// ============================================================================

// API Configuration
// Replace 'YOUR_API_KEY' with your actual OpenWeatherMap API key
// You can get a free API key from: https://openweathermap.org/api
const API_KEY = 'd278a912cf7189f3fcf232858ab97815';
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Get DOM elements
const cityInput = document.getElementById('cityInput');
const getWeatherBtn = document.getElementById('getWeatherBtn');
const weatherResult = document.getElementById('weatherResult');

// ============================================================================
// Function: Fetch weather data from OpenWeatherMap API
// ============================================================================
async function fetchWeatherData(cityName) {
    // Construct the API URL with city name, API key, and metric units
    const apiUrl = `${API_BASE_URL}?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`;

    try {
        // Fetch data from the API
        // The fetch() function returns a Promise that resolves to a Response object
        const response = await fetch(apiUrl);

        // Check if the response is successful (status code 200-299)
        if (!response.ok) {
            // If not successful, throw an error with the status
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        // Parse the JSON response into a JavaScript object
        const data = await response.json();

        // Return the weather data
        return data;

    } catch (error) {
        // If any error occurs during the fetch, rethrow it for handling by the caller
        throw error;
    }
}

// ============================================================================
// Function: Display weather information on the page
// ============================================================================
function displayWeather(data) {
    // Extract weather information from the API response
    const cityName = data.name;
    const country = data.sys.country;
    const temperature = Math.round(data.main.temp); // Round to nearest integer
    const condition = data.weather[0].main; // Weather condition (e.g., "Clear", "Clouds")
    const description = data.weather[0].description; // Detailed description
    const humidity = data.main.humidity; // Humidity percentage
    const feelsLike = Math.round(data.main.feels_like); // Feels like temperature
    const windSpeed = data.wind.speed; // Wind speed in m/s
    const iconCode = data.weather[0].icon; // Weather icon code

    // Construct the icon URL from OpenWeatherMap
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    // Create HTML structure for displaying weather information
    const weatherHTML = `
        <div class="weather-info">
            <h2 class="city-name">${cityName}, ${country}</h2>
            <img src="${iconUrl}" alt="${condition}" class="weather-icon">
            <div class="temperature">${temperature}°C</div>
            <div class="condition">${description}</div>
            <div class="weather-details">
                <div class="detail-item">
                    <div class="detail-label">Feels Like</div>
                    <div class="detail-value">${feelsLike}°C</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Humidity</div>
                    <div class="detail-value">${humidity}%</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Wind Speed</div>
                    <div class="detail-value">${windSpeed} m/s</div>
                </div>
                <div class="detail-item">
                    <div class="detail-label">Condition</div>
                    <div class="detail-value">${condition}</div>
                </div>
            </div>
        </div>
    `;

    // Insert the weather HTML into the result container
    weatherResult.innerHTML = weatherHTML;
}

// ============================================================================
// Function: Display error message
// ============================================================================
function displayError(message) {
    // Create error message HTML
    const errorHTML = `
        <div class="error-message">
            <strong>Error:</strong> ${message}
        </div>
    `;

    // Display the error message in the result container
    weatherResult.innerHTML = errorHTML;
}

// ============================================================================
// Function: Display loading message
// ============================================================================
function displayLoading() {
    // Show loading message while fetching data
    weatherResult.innerHTML = '<div class="loading">Loading weather data...</div>';
}

// ============================================================================
// Function: Handle get weather button click
// ============================================================================
async function handleGetWeather() {
    // Get the city name from the input field and trim whitespace
    const cityName = cityInput.value.trim();

    // Validate that a city name was entered
    if (!cityName) {
        displayError('Please enter a city name!');
        return;
    }

    // Check if API key is configured
    if (API_KEY === 'YOUR_API_KEY') {
        displayError('Please configure your OpenWeatherMap API key in script.js!');
        return;
    }

    // Disable the button and show loading state
    getWeatherBtn.disabled = true;
    getWeatherBtn.textContent = 'Loading...';
    displayLoading();

    try {
        // Fetch weather data for the entered city
        const weatherData = await fetchWeatherData(cityName);

        // Display the weather information
        displayWeather(weatherData);

    } catch (error) {
        // Handle different types of errors
        console.error('Error fetching weather data:', error);

        // Check if it's a 404 error (city not found)
        if (error.message.includes('404') || error.message.includes('status: 404')) {
            displayError('City not found! Please check the city name and try again.');
        }
        // Check if it's a network error
        else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            displayError('Network error! Please check your internet connection.');
        }
        // Check if it's an API key error
        else if (error.message.includes('401') || error.message.includes('Invalid API key')) {
            displayError('Invalid API key! Please check your OpenWeatherMap API key.');
        }
        // Generic error message for other errors
        else {
            displayError('Unable to fetch weather data. Please try again later.');
        }

    } finally {
        // Re-enable the button and restore original text
        // This runs regardless of whether the try block succeeded or failed
        getWeatherBtn.disabled = false;
        getWeatherBtn.textContent = 'Get Weather';
    }
}

// ============================================================================
// Event Listeners
// ============================================================================

// Add click event listener to the "Get Weather" button
getWeatherBtn.addEventListener('click', handleGetWeather);

// Add keyboard event listener to the input field
// This allows users to press Enter to search for weather
cityInput.addEventListener('keypress', function(event) {
    // Check if the pressed key is Enter (key code 13)
    if (event.key === 'Enter') {
        // Trigger the get weather function
        handleGetWeather();
    }
});

// ============================================================================
// Initialization
// ============================================================================
// Display a welcome message when the page loads
weatherResult.innerHTML = '<div style="color: #666; padding: 20px;">Enter a city name to get started!</div>';