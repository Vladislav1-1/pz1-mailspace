require("dotenv").config();
const express = require("express");
const path = require("path");
const db = require("./models");

const requestLogger = require("./middleware/requestLogger");
const pagesRoutes = require("./routes/pages.routes");
const campaignRoutes = require('./routes/campaignRoutes'); 
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.locals.formatDateTime = (date) => {
  if (!date) return "–";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "–";
  return d.toLocaleString("ru-RU");
};

app.locals.formatAmount = (num) => {
  return Number(num || 0).toLocaleString("ru-RU");
};

app.use(express.static(path.join(__dirname, "public")));
app.use(requestLogger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/", pagesRoutes);
app.use('/api/campaigns', campaignRoutes);

(async () => {
  try {
    await db.sequelize.authenticate();
    console.log("Подключение к PostgreSQL установлено");
  } catch (err) {
    console.error("Ошибка подключения к БД:", err.message);
  }
})();

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, (err) => {
  if (err) {
    console.error(`Не удалось запустить сервер: ${err.message}`);
    process.exit(1);
  }
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});