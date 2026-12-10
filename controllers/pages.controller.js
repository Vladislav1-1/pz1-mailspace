const fs = require("fs/promises");
const db = require("../models/index");
const constraints = require("../config/constraints.json");
const {
  logFile,
  describeLogProblem,
  takeDeletedNotice,
} = require("../middleware/requestLogger");

const { Campaign } = db;

const MAX_LENGTH = constraints.MAX_LENGTH;
const MAX_RECIPIENTS = constraints.MAX_RECIPIENTS;
const MAX_ID = 2147483647;
const HAS_LETTER = /\p{L}/u;
const CONTROL_CHARS = /[\u0000-\u001F\u007F]/;

function login(req, res) {
  res.render("login", { title: "Вход" });
}

async function index(req, res, next) {
  try {
    const campaigns = await Campaign.findAll({
      order: [
        ["createdAt", "DESC"],
        ["id", "DESC"],
      ],
    });
    res.render("index", { title: "Рассылки", campaigns });
  } catch (err) {
    next(err);
  }
}

async function item(req, res, next) {
  try {
    const id = Number(req.params.id);
    const isValidId = Number.isInteger(id) && id > 0 && id <= MAX_ID;
    const campaign = isValidId ? await Campaign.findByPk(id) : null;

    if (!campaign) {
      return next();
    }

    res.render("item", { title: `Рассылка №${campaign.id}`, campaign });
  } catch (err) {
    next(err);
  }
}

function addForm(req, res) {
  res.render("add", { title: "Новая рассылка", errors: [], values: {} });
}

function field(value) {
  return typeof value === "string" ? value : "";
}

async function addSubmit(req, res, next) {
  try {
    const body = req.body || {};
    const title = field(body.title).trim();
    const subject = field(body.subject).trim();
    const recipientsStr = field(body.recipientsCount).trim();
    const status = field(body.status);
    const priority = field(body.priority);
    const template = field(body.template);

    const errors = [];

    if (title === "") {
      errors.push("Название не может быть пустым");
    } else if (title.length > MAX_LENGTH) {
      errors.push(`Название не должно быть длиннее ${MAX_LENGTH} символов`);
    } else if (CONTROL_CHARS.test(title)) {
      errors.push("Название содержит недопустимые символы");
    } else if (!HAS_LETTER.test(title)) {
      errors.push("Название должно содержать хотя бы одну букву");
    }

    if (subject === "") {
      errors.push("Тема письма не может быть пустой");
    } else if (subject.length > MAX_LENGTH) {
      errors.push(`Тема письма не должна быть длиннее ${MAX_LENGTH} символов`);
    } else if (CONTROL_CHARS.test(subject)) {
      errors.push("Тема письма содержит недопустимые символы");
    } else if (!HAS_LETTER.test(subject)) {
      errors.push("Тема письма должна содержать хотя бы одну букву");
    }

    if (!constraints.ALLOWED_TEMPLATES.includes(template)) {
      errors.push("Выберите корректный шаблон письма");
    }

    const recipientsNum = Number(recipientsStr);
    if (recipientsStr === "" || !/^\d+$/.test(recipientsStr) || Number.isNaN(recipientsNum)) {
      errors.push("Количество получателей должно быть целым неотрицательным числом");
    } else if (recipientsNum < 0 || recipientsNum > MAX_RECIPIENTS) {
      errors.push(`Количество получателей должно быть от 0 до ${MAX_RECIPIENTS}`);
    }

    if (!constraints.ALLOWED_STATUSES.includes(status)) {
      errors.push("Выберите корректный статус рассылки");
    }

    if (!constraints.ALLOWED_PRIORITIES.includes(priority)) {
      errors.push("Выберите корректный приоритет рассылки");
    }

    if (errors.length > 0) {
      return res.status(400).render("add", {
        title: "Новая рассылка",
        errors,
        values: { title, subject, template, recipientsCount: recipientsStr, status, priority },
      });
    }

    await Campaign.create({
      title,
      subject,
      template,
      recipientsCount: recipientsNum,
      status,
      priority,
      openRate: 0.0,
    });

    res.redirect("/?auth=1");
  } catch (err) {
    next(err);
  }
}

async function logs(req, res) {
  let content = "";
  let problem = "";
  try {
    content = await fs.readFile(logFile, "utf8");
  } catch {
    problem = await describeLogProblem();
  }
  res.render("admin-logs", {
    title: "Логи запросов",
    content,
    problem,
    notice: takeDeletedNotice(),
  });
}

module.exports = { login, index, item, addForm, addSubmit, logs };