
const apiKey = '8d9271bd55fb2eab8678dfffe7729488';


document.getElementById('fetchBtn').addEventListener('click', () => {
    const city = document.getElementById('cityInput').value.trim();
    const status = document.getElementById('status');

    if (!city) {
        status.textContent = 'Podaj nazwę miasta!';
        status.className = 'error';
        return;
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}&mode=xml&lang=pl`;

    status.textContent = 'Pobieranie danych...';
    status.className = 'loading';


    const xhr = new XMLHttpRequest();


    xhr.open('GET', url, true);
    xhr.responseType = 'document';


    xhr.onload = function() {
        if (xhr.status === 200) {
            try {
                const xmlDoc = xhr.responseXML;
                console.log('Otrzymano odpowiedź XML:', xmlDoc);

                if (!xmlDoc) {
                    throw new Error('Nieprawidłowa odpowiedź XML');
                }


                const cityElement = xmlDoc.getElementsByTagName('city')[0];
                const temperatureElement = xmlDoc.getElementsByTagName('temperature')[0];
                const feelsLikeElement = xmlDoc.getElementsByTagName('feels_like')[0];
                const humidityElement = xmlDoc.getElementsByTagName('humidity')[0];
                const pressureElement = xmlDoc.getElementsByTagName('pressure')[0];
                const windElement = xmlDoc.getElementsByTagName('wind')[0];
                const speedElement = windElement ? windElement.getElementsByTagName('speed')[0] : null;
                const cloudsElement = xmlDoc.getElementsByTagName('clouds')[0];
                const weatherElement = xmlDoc.getElementsByTagName('weather')[0];


                const cityName = cityElement ? cityElement.getAttribute('name') : '';
                const temperature = temperatureElement ? temperatureElement.getAttribute('value') : '0';
                const feelsLike = feelsLikeElement ? feelsLikeElement.getAttribute('value') : '0';
                const humidity = humidityElement ? humidityElement.getAttribute('value') : '0';
                const pressure = pressureElement ? pressureElement.getAttribute('value') : '0';
                const windSpeed = speedElement ? speedElement.getAttribute('value') : '0';
                const clouds = cloudsElement ? cloudsElement.getAttribute('value') : '0';
                const weatherIcon = weatherElement ? weatherElement.getAttribute('icon') : '';
                const weatherDescription = weatherElement ? weatherElement.getAttribute('value') : '';


                if (weatherIcon) {
                    document.getElementById('icon').src = `https://openweathermap.org/img/wn/${weatherIcon}@2x.png`;
                    document.getElementById('icon').style.display = 'block';
                }

                document.getElementById('textOutput').textContent = weatherDescription || 'Brak opisu';
                document.getElementById('weather-main').textContent = weatherDescription || 'Brak danych';


                document.getElementById('city-name').textContent = cityName;
                document.getElementById('temperature').textContent = parseFloat(temperature).toFixed(1);
                document.getElementById('feels-like').textContent = parseFloat(feelsLike).toFixed(1);
                document.getElementById('humidity').textContent = humidity;
                document.getElementById('pressure').textContent = pressure;
                document.getElementById('wind-speed').textContent = windSpeed;
                document.getElementById('clouds').textContent = clouds;


                document.getElementById('weather-info').style.display = 'block';

                status.textContent = `Dane pobrane pomyślnie dla: ${cityName} (XMLHttpRequest)`;
                status.className = 'success';

                if (cityElement && temperatureElement) {
                    console.log('Nazwa miasta:', cityElement.getAttribute('name'));
                    console.log('Temperatura:', temperatureElement.getAttribute('value'));
                }

            } catch (err) {
                console.error('Błąd parsowania:', err);
                status.textContent = `Błąd parsowania XML: ${err.message}`;
                status.className = 'error';


                document.getElementById('icon').style.display = 'none';
                document.getElementById('weather-info').style.display = 'none';
                document.getElementById('textOutput').textContent = 'Nie udało się przetworzyć danych pogodowych';
                document.getElementById('weather-main').textContent = '';
            }
        } else {

            let errorMessage = 'Błąd pobierania danych';
            if (xhr.status === 404) {
                errorMessage = 'Nie znaleziono miasta';
            } else if (xhr.status === 401) {
                errorMessage = 'Błąd autoryzacji API';
            } else {
                errorMessage = `Błąd HTTP: ${xhr.status}`;
            }

            status.textContent = errorMessage;
            status.className = 'error';

            document.getElementById('icon').style.display = 'none';
            document.getElementById('weather-info').style.display = 'none';
            document.getElementById('textOutput').textContent = 'Nie udało się pobrać danych pogodowych';
            document.getElementById('weather-main').textContent = '';
        }
    };


    xhr.onerror = function() {
        status.textContent = 'Błąd sieci - sprawdź połączenie internetowe';
        status.className = 'error';

        document.getElementById('icon').style.display = 'none';
        document.getElementById('weather-info').style.display = 'none';
        document.getElementById('textOutput').textContent = 'Błąd sieci';
        document.getElementById('weather-main').textContent = '';
    };


    xhr.timeout = 10000;
    xhr.ontimeout = function() {
        status.textContent = 'Przekroczono czas oczekiwania na odpowiedź';
        status.className = 'error';

        document.getElementById('icon').style.display = 'none';
        document.getElementById('weather-info').style.display = 'none';
        document.getElementById('textOutput').textContent = 'Timeout';
        document.getElementById('weather-main').textContent = '';
    };


    xhr.send();
});


document.getElementById('fetchForecastBtn').addEventListener('click', async () => {
    const city = document.getElementById('cityInput').value.trim();
    const forecastStatus = document.getElementById('forecastStatus');

    if (!city) {
        forecastStatus.textContent = 'Podaj nazwę miasta!';
        forecastStatus.className = 'error';
        return;
    }

    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${apiKey}&lang=pl`;

    forecastStatus.textContent = 'Pobieranie prognozy (Fetch API)...';
    forecastStatus.className = 'loading';
    document.getElementById('forecast-container').style.display = 'block';

    try {
        const response = await fetch(url);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Nie znaleziono miasta');
            } else if (response.status === 401) {
                throw new Error('Błąd autoryzacji API');
            } else {
                throw new Error(`Błąd HTTP: ${response.status}`);
            }
        }

        const data = await response.json();

        console.log('Otrzymano odpowiedź JSON:', data);

        const groupedByDay = {};

        data.list.forEach(forecast => {
            const date = new Date(forecast.dt * 1000);
            const dayKey = date.toISOString().split('T')[0]; // Format: YYYY-MM-DD

            if (!groupedByDay[dayKey]) {
                groupedByDay[dayKey] = {
                    date: date,
                    forecasts: [],
                    minTemp: Infinity,
                    maxTemp: -Infinity
                };
            }

            groupedByDay[dayKey].forecasts.push(forecast);


            const temp = forecast.main.temp;
            if (temp < groupedByDay[dayKey].minTemp) groupedByDay[dayKey].minTemp = temp;
            if (temp > groupedByDay[dayKey].maxTemp) groupedByDay[dayKey].maxTemp = temp;
        });


        const days = Object.values(groupedByDay)
            .sort((a, b) => a.date - b.date)
            .slice(0, 5);


        displayForecast(days);

        forecastStatus.textContent = `Prognoza pobrana pomyślnie dla: ${data.city.name} (Fetch API)`;
        forecastStatus.className = 'success';

    } catch (err) {
        console.error('Błąd:', err);
        forecastStatus.textContent = `Błąd: ${err.message}`;
        forecastStatus.className = 'error';
        document.getElementById('forecast-days').innerHTML = '<p>Nie udało się pobrać prognozy.</p>';
    }
});


function displayForecast(days) {
    const forecastContainer = document.getElementById('forecast-days');
    forecastContainer.innerHTML = '';

    days.forEach(day => {

        let mainForecast = day.forecasts.find(f => {
            const hour = new Date(f.dt * 1000).getHours();
            return hour === 12;
        }) || day.forecasts[0];


        const dateStr = day.date.toLocaleDateString('pl-PL', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        });


        const dayHTML = `
                <div class="forecast-day">
                    <div class="day-header">
                        <div class="day-date">${dateStr}</div>
                        <div class="day-temp">${day.minTemp.toFixed(1)}°C / ${day.maxTemp.toFixed(1)}°C</div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <img src="https://openweathermap.org/img/wn/${mainForecast.weather[0].icon}.png" 
                             alt="${mainForecast.weather[0].description}" 
                             class="weather-icon-small" />
                        <div>
                            <div><strong>${mainForecast.weather[0].main}</strong></div>
                            <div>${mainForecast.weather[0].description}</div>
                        </div>
                    </div>
                    <div class="forecast-details">
                        <div class="forecast-detail"><span>Wilgotność:</span> ${mainForecast.main.humidity}%</div>
                        <div class="forecast-detail"><span>Ciśnienie:</span> ${mainForecast.main.pressure} hPa</div>
                        <div class="forecast-detail"><span>Wiatr:</span> ${mainForecast.wind.speed} m/s</div>
                        <div class="forecast-detail"><span>Zachmurzenie:</span> ${mainForecast.clouds.all}%</div>
                    </div>
                </div>
            `;

        forecastContainer.innerHTML += dayHTML;
    });
}


document.getElementById('cityInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('fetchBtn').click();
    }
});