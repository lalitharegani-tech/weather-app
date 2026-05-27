const input = document.querySelector("input");
const searchBtn = document.querySelector(".locationBtn"); // My Location button
const cityName = document.querySelector(".city");
const temp = document.querySelector(".temp");
const condition = document.querySelector(".condition");
const humidity = document.querySelector(".humidity");
const wind = document.querySelector(".wind");
const feels = document.querySelector(".feels");
const icon = document.querySelector(".icon");
const loading = document.querySelector(".loading");

const API_KEY = "305d761d9db7707c30c65f83f5514713"; // 🔴 put your OpenWeather API key

// ========================
// 1. SEARCH BY CITY
// ========================
input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        getWeatherByCity();
    }
});

document.querySelector("button").addEventListener("click", getWeatherByCity);

async function getWeatherByCity() {
    const city = input.value.trim();

    if (!city) {
        loading.innerText = "Please enter a city name!";
        return;
    }

    fetchWeather(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
}

// ========================
// 2. MY LOCATION (GPS FIX)
// ========================
searchBtn.addEventListener("click", function () {
    loading.innerText = "Getting location...";

    if (!navigator.geolocation) {
        loading.innerText = "Geolocation not supported!";
        return;
    }

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            fetchWeather(
                `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
            );
        },
        (error) => {
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    loading.innerText = "Location permission denied!";
                    break;
                case error.POSITION_UNAVAILABLE:
                    loading.innerText = "Location unavailable!";
                    break;
                case error.TIMEOUT:
                    loading.innerText = "Location timeout!";
                    break;
                default:
                    loading.innerText = "Unknown GPS error!";
            }
        }
    );
});

// ========================
// 3. MAIN WEATHER FUNCTION
// ========================
async function fetchWeather(url) {
    try {
        loading.innerText = "Loading...";

        const res = await fetch(url);

        if (!res.ok) {
            throw new Error("Network response error");
        }

        const data = await res.json();

        // 🔴 FIX: invalid city or API error
        if (data.cod !== 200) {
            loading.innerText = data.message || "City not found!";
            clearUI();
            return;
        }

        updateUI(data);
        loading.innerText = "";

    } catch (error) {
        loading.innerText = "Something went wrong!";
        console.log(error);
        clearUI();
    }
}

// ========================
// 4. UPDATE UI
// ========================
function updateUI(data) {
    cityName.innerText = data.name || "Unknown Location";

    temp.innerText = `Temperature: ${data.main?.temp ?? "--"}°C`;
    condition.innerText = data.weather?.[0]?.description || "No data";

    humidity.innerText = `Humidity: ${data.main?.humidity ?? "--"}%`;
    wind.innerText = `Wind: ${data.wind?.speed ?? "--"} m/s`;
    feels.innerText = `Feels like: ${data.main?.feels_like ?? "--"}°C`;

    if (data.weather && data.weather[0]) {
        icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        icon.style.display = "block";
    }
}

// ========================
// 5. CLEAR UI ON ERROR
// ========================
function clearUI() {
    cityName.innerText = "";
    temp.innerText = "";
    condition.innerText = "";
    humidity.innerText = "";
    wind.innerText = "";
    feels.innerText = "";
    icon.src = "";
}