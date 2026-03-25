require('dotenv').config();
const fs = require('fs');
const axios = require('axios');

const API_KEY = process.env.API_KEY;

async function getWeather(city) {
  try {
    const res = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}`);
    return res.data.weather[0].main;
  } catch (err) {
    console.error(`Error fetching weather for ${city}`);
    return null;
  }
}

async function processOrders() {
  const orders = JSON.parse(fs.readFileSync('orders.json'));

  const results = await Promise.all(
    orders.map(async (order) => {
      const weather = await getWeather(order.city);
      if (!weather) return order;

      if (["Rain", "Snow", "Extreme"].includes(weather)) {
        order.status = "Delayed";
        order.message = `Hi ${order.customer}, your order to ${order.city} is delayed due to ${weather}. We appreciate your patience!`;
      }
      return order;
    })
  );

  fs.writeFileSync('updated_orders.json', JSON.stringify(results, null, 2));
  console.log("Processing complete");
}

processOrders();
