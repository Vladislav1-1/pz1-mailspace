const db = require('../models');
const { Campaign } = db;

const MAX_ID = 2147483647;

function checkId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0 || id > MAX_ID) {
    return null;
  }
  return id;
}

const getAllCampaigns = async (req, res, next) => {
  try {
    const { status } = req.query;
    let queryOptions = {
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC']
      ]
    };

    if (status) {
      queryOptions.where = { status: status.toLowerCase() };
    }

    const campaigns = await Campaign.findAll(queryOptions);

    res.status(200).json({
      total: campaigns.length,
      data: campaigns
    });
  } catch (error) {
    next(error);
  }
};

const getCampaignById = async (req, res, next) => {
  try {
    const id = checkId(req.params.id);
    
    if (!id) {
      return res.status(400).json({
        error: "Некорректный ID",
        message: `ID должен быть целым положительным числом не более ${MAX_ID}`
      });
    }

    const campaign = await Campaign.findByPk(id);
    if (!campaign) {
      return res.status(404).json({
        error: "Не найдено",
        message: `Рассылка с ID ${id} не найдена`
      });
    }

    res.status(200).json({ data: campaign });
  } catch (error) {
    next(error);
  }
};

const createCampaign = async (req, res, next) => {
  try {
    const { title, subject, template, recipientsCount, status, priority } = req.body || {};

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        error: "Ошибка валидации",
        message: "Поле 'title' обязательно и не должно быть пустым"
      });
    }

    if (!subject || typeof subject !== 'string' || !subject.trim()) {
      return res.status(400).json({
        error: "Ошибка валидации",
        message: "Поле 'subject' обязательно и не должно быть пустым"
      });
    }

    const recNum = Number(recipientsCount) || 0;
    if (recNum < 0 || recNum > 1000000) {
      return res.status(400).json({
        error: "Ошибка валидации",
        message: "Количество получателей должно быть числом от 0 до 1 000 000"
      });
    }

    const newCampaign = await Campaign.create({
      title: title.trim(),
      subject: subject.trim(),
      template: template || "default_template",
      status: status || "draft",
      priority: priority || "normal",
      recipientsCount: recNum,
      openRate: 0.0
    });

    res.status(201).json({
      message: "Email-рассылка успешно создана",
      data: newCampaign
    });
  } catch (error) {
    next(error);
  }
};

const updateCampaign = async (req, res, next) => {
  try {
    const id = checkId(req.params.id);
    if (!id) {
      return res.status(400).json({
        error: "Некорректный ID",
        message: `ID должен быть целым положительным числом не более ${MAX_ID}`
      });
    }

    const campaign = await Campaign.findByPk(id);
    if (!campaign) {
      return res.status(404).json({
        error: "Не найдено",
        message: `Рассылка с ID ${id} не найдена`
      });
    }

    const { title, subject, template, status, recipientsCount, priority, openRate } = req.body || {};

    if (!title || typeof title !== 'string' || !title.trim() ||
        !subject || typeof subject !== 'string' || !subject.trim()) {
      return res.status(400).json({
        error: "Ошибка валидации",
        message: "Поля 'title' и 'subject' обязательны и должны содержать текст"
      });
    }

    const recNum = recipientsCount !== undefined ? Number(recipientsCount) : campaign.recipientsCount;
    if (Number.isNaN(recNum) || recNum < 0 || recNum > 1000000) {
      return res.status(400).json({
        error: "Ошибка валидации",
        message: "Количество получателей должно быть числом от 0 до 1 000 000"
      });
    }

    await campaign.update({
      title: title.trim(),
      subject: subject.trim(),
      template: template ? String(template).trim() : campaign.template,
      status: status || campaign.status,
      priority: priority || campaign.priority,
      recipientsCount: recNum,
      openRate: openRate !== undefined ? Number(openRate) : campaign.openRate
    });

    res.status(200).json({
      message: "Email-рассылка успешно обновлена",
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};

const deleteCampaign = async (req, res, next) => {
  try {
    const id = checkId(req.params.id);
    if (!id) {
      return res.status(400).json({
        error: "Некорректный ID",
        message: `ID должен быть целым положительным числом не более ${MAX_ID}`
      });
    }

    const campaign = await Campaign.findByPk(id);
    if (!campaign) {
      return res.status(404).json({
        error: "Не найдено",
        message: `Рассылка с ID ${id} не найдена или уже была удалена ранее`
      });
    }

    await campaign.destroy();

    res.status(200).json({
      message: "Рассылка успешно удалена",
      deletedId: id
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign
};