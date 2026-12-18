const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

// Weather descriptions and icons
function getWeatherInfo(code) {

    if (code === 0) return ["Clear Sky", "☀️"];
    if (code === 1) return ["Mainly Clear", "🌤️"];
    if (code === 2) return ["Partly Cloudy", "⛅"];
    if (code === 3) return ["Overcast", "☁️"];
    if (code === 45 || code === 48) return ["Foggy", "🌫️"];

    if (code >= 51 && code <= 57) return ["Drizzle", "🌦️"];
    if (code >= 61 && code <= 67) return ["Rainy", "🌧️"];
    if (code >= 71 && code <= 77) return ["Snowy", "❄️"];
    if (code >= 80 && code <= 82) return ["Rain Showers", "🌧️"];
    if (code === 85 || code === 86) return ["Snow Showers", "🌨️"];
    if (code >= 95) return ["Thunderstorm", "⛈️"];

    return ["Unknown Weather", "🌡️"];
}

async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        weatherResult.innerHTML = "<h3>Please enter a city!</h3>";
        return;
    }

    weatherResult.innerHTML = "<h3>Loading weather...</h3>";

    try {

        let latitude, longitude;
        let cityName, country;

        if (
            city.toLowerCase() === "bangalore" ||
            city.toLowerCase() === "bengaluru"
        ) {
            latitude = 12.9716;
            longitude = 77.5946;
            cityName = "Bengaluru";
            country = "India";
        } else {

            const geoURL =
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;

            const geoResponse = await fetch(geoURL);

            if (!geoResponse.ok) {
                throw new Error("City search failed!");
            }

            const geoData = await geoResponse.json();

            const place = geoData.results?.find(
                item => item.country_code === "IN"
            );

            if (!place) {
                throw new Error("Indian city not found!");
            }

            latitude = place.latitude;
            longitude = place.longitude;
            cityName = place.name;
            country = place.country;
        }

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;

        const response = await fetch(weatherURL);

        if (!response.ok) {
            throw new Error("Weather service unavailable!");
        }

        const data = await response.json();
        const current = data.current;

        const info = getWeatherInfo(current.weather_code);

        weatherResult.innerHTML = `
            <h2>${cityName}, ${country}</h2>

            <div style="font-size:65px">
                ${info[1]}
            </div>

            <h1>${current.temperature_2m}°C</h1>

            <h3>${info[0]}</h3>

            <p>💧 Humidity: ${current.relative_humidity_2m}%</p>

            <p>💨 Wind Speed: ${current.wind_speed_10m} km/h</p>
        `;

    } catch (error) {
        weatherResult.innerHTML =
            `<h3>${error.message}</h3>`;
        console.error(error);
    }
}