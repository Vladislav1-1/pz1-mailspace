'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('Campaigns', [
      {
        title: "Весенняя распродажа 2026",
        subject: "Скидки до 50% только на этой неделе",
        template: "promo",
        status: "sent",
        recipientsCount: 1540,
        openRate: 28.4,
        priority: "high",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Обновление платформы MailSpace",
        subject: "Новые инструменты аналитики в марте",
        template: "newslletter",
        status: "scheduled",
        recipientsCount: 3200,
        openRate: 0,
        priority: "normal",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: "Опрос клиентов",
        subject: "Помогите улучшить наш сервис",
        template: "survey",
        status: "draft",
        recipientsCount: 0,
        openRate: 0,
        priority: "low",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Campaigns', null, {});
  }
};