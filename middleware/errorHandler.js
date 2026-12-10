const { ConnectionError, DatabaseError } = require("sequelize");

function describeServerError(err) {
  if (err instanceof ConnectionError || err instanceof DatabaseError) {
    return "Проблема с базой данных";
  }
  return "Внутренняя ошибка сервера. Попробуйте обновить страницу или вернуться позже";
}

function notFound(req, res) {
  const authQuery = req.query.auth === "1" ? "?auth=1" : "";
  res.status(404).render("404", { title: "Страница не найдена", authQuery });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  const authQuery = req.query.auth === "1" ? "?auth=1" : "";

  if (status === 500) {
    try {
      return res.status(500).render("500", {
        title: "Ошибка сервера",
        message: describeServerError(err),
        authQuery,
      });
    } catch (renderErr) {
      return res.status(500).send(
        `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>500</title></head><body style="font-family:sans-serif;text-align:center;padding:50px;"><h1>500 — Внутренняя ошибка</h1><p><a href="/${authQuery}">На главную</a></p></body></html>`
      );
    }
  }
  return res.status(status).render("404", { title: "Страница не найдена", authQuery });
}

module.exports = { notFound, errorHandler };