const API_KEY = "bc3030376b7d154c3658a7121b681450";
let chart;

async function getWeather() {
  const city = document.getElementById("cityInput").value;

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
    );

    if (!response.ok) {
      throw new Error("City not found");
    }

    const data = await response.json();

    displayCurrentWeather(data);
    const processed = processForecast(data);
    drawChart(processed);
    generateInsight(processed);

  } catch (error) {
    alert(error.message);
  }
}

function displayCurrentWeather(data) {
  document.getElementById("weatherInfo").classList.remove("hidden");

  document.getElementById("cityName").textContent = data.city.name;
  document.getElementById("temp").textContent =
    "Temperature: " + data.list[0].main.temp + "°C";
  document.getElementById("condition").textContent =
    "Condition: " + data.list[0].weather[0].main;
}

function processForecast(data) {
  const daily = {};

  data.list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];

    if (!daily[date]) {
      daily[date] = [];
    }

    daily[date].push(item.main.temp);
  });

  return Object.keys(daily).map(date => {
    const temps = daily[date];

    const avg =
      temps.reduce((a, b) => a + b, 0) / temps.length;

    return { date, temp: avg };
  });
}

function drawChart(data) {
  document.getElementById("chartContainer").classList.remove("hidden");

  const ctx = document.getElementById("weatherChart").getContext("2d");

  const labels = data.map(d => d.date);
  const temps = data.map(d => d.temp);

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Temperature (°C)",
        data: temps,
        fill: false,
        tension: 0.3
      }]
    }
  });
}

function generateInsight(data) {
  document.getElementById("insightBox").classList.remove("hidden");

  let bestDay = data[0];

  data.forEach(day => {
    if (day.temp < bestDay.temp) {
      bestDay = day;
    }
  });

  let message = `Best day to go out: ${bestDay.date} (${bestDay.temp.toFixed(1)}°C)`;

  const hotDay = data.find(d => d.temp > 35);
  const coldDay = data.find(d => d.temp < 5);

  if (hotDay) {
    message += ` | Heat warning on ${hotDay.date}`;
  }

  if (coldDay) {
    message += ` | Cold warning on ${coldDay.date}`;
  }

  document.getElementById("insight").textContent = message;
}
