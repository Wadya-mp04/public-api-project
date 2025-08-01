import express from "express"
import axios from "axios"
import bodyParser from "body-parser"
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const port = 3000;
const Key = process.env.API_KEY;
const geoURL = `http://api.openweathermap.org/geo/1.0/direct?q=`;
const weatherURL = `http://api.openweathermap.org/data/2.5/forecast?lat=`;


app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

app.listen(port, ()=>{
    console.log(`Server is now running on port ${port}`)
});

app.get("/",(req,res)=>{
  console.log("API_KEY:", process.env.API_KEY);
    res.render(`index.ejs`);
});
app.post("/", async (req, res) => {
    try {
      const responseL = await axios.get(`http://api.openweathermap.org/geo/1.0/direct?q=${req.body.city}&appid=${Key}`);
      const [resultL] = responseL.data;
  
      if (!resultL) {
        res.render("index.ejs", {
          message: "Please insert a valid city."
        });
        return;
      }
  
      const responseW = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${resultL.lat}&lon=${resultL.lon}&appid=${Key}`);
      const resultW = responseW.data;
  
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(now.getDate() + 1);
      const tomorrowDate = tomorrow.getDate();
  
      const forecasts = resultW.list;
      const rainyIntervals = forecasts.filter(entry => {
        const forecastDate = new Date(entry.dt * 1000);
        const isTomorrow = forecastDate.getDate() === tomorrowDate;
        const mainWeather = entry.weather[0].main.toLowerCase();
        return isTomorrow && mainWeather.includes("rain");
      });
  
      if (!rainyIntervals || rainyIntervals.length === 0) {
        res.render("index.ejs", {
          message: "No rain tomorrow!"
        });
      } else {
        const rainArray = rainyIntervals.map(entry =>
          new Date(entry.dt * 1000).toLocaleString() + ", " + entry.weather[0].description
        );
  
        res.render("index.ejs", {
          rain: rainArray,
          city: req.body.city
        });
      }
  
    } catch (error) {
      console.error(error);
      res.render("index.ejs", {
        message: "Error fetching the API, please try again later!"
      });
    }
  });  