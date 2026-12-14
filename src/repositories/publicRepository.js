const { School, DailyReport, Sppg, Review, Attachment, User, Budget } = require('../models');
const { Op } = require('sequelize');
const { attachmentsInclude, reviewSppgInclude, stampInUploadOrder } = require('./includes');

// Only SPPGs whose account an admin has approved may be listed or reviewed.
const approvedSppgOwner = () => ({
    model: User,
    as: 'user',
    attributes: [],
    where: { account_status: 'APPROVED' },
    required: true
});

class PublicRepository {
    async getProfile(id_user) {
        return await User.findOne({
            where: { 
                id_user: id_user,
                role: 'PUBLIC'
            },
            attributes: [
                'username', 
                'email'
            ]
        });
    }

    async findAllSppg() {
        return await Sppg.findAll({
            attributes: [
                'id_sppg', 
                'sppg_name', 
                'sppg_address'
            ],
            include: [approvedSppgOwner()],
            order: [['sppg_name', 'ASC']]
        });
    }

    async findSppgById(id_sppg) {
        return await Sppg.findOne({
            where: { id_sppg },
            include: [approvedSppgOwner()]
        });
    }

    async createReviewWithTransaction(reviewData, attachmentData, t) {
        const newReview = await Review.create(reviewData, { transaction: t });

        if (attachmentData && attachmentData.length > 0) {
            const mappedAttachments = attachmentData.map(file => ({
                entity_type: 'REVIEW',
                id_entity: newReview.id_review,
                file_url: file.path,
                file_type: file.mimetype
            }));
            await Attachment.bulkCreate(stampInUploadOrder(mappedAttachments), { transaction: t });
        }

        return newReview;
    }

async findDashboardReviews(limit, offset, keyword = '') {
        const searchCondition = keyword ? {
            [Op.or]: [
                { title: { [Op.like]: `%${keyword}%` } },
                { description: { [Op.like]: `%${keyword}%` } },
                { '$sppg.sppg_name$': { [Op.like]: `%${keyword}%` } }
            ]
        } : {};

        return await Review.findAndCountAll({
            where: searchCondition,
            order: [['createdAt', 'DESC']],
            limit,
            offset,
            subQuery: false,
            include: [
                {
                    model: Sppg,
                    as: 'sppg',
                    // sppg_address only to derive the kecamatan; the service drops it
                    attributes: ['id_sppg', 'sppg_name', 'sppg_address']
                },
                {
                    model: School,
                    as: 'school',
                    attributes: ['school_name']
                },
                attachmentsInclude('REVIEW'),
                {
                    model: User,
                    as: "user",
                    // role only: the service never exposes the username
                    attributes: ['role']
                }
            ],
            distinct: true
        });
    }

    async findDashboardSppgReports(limit, offset, keyword = '') {
        const searchCondition = keyword ? {
            [Op.or]: [
                { menu_name: { [Op.like]: `%${keyword}%` } },
                { '$sppg.sppg_name$': { [Op.like]: `%${keyword}%` } }
            ]
        } : {};

        return await DailyReport.findAndCountAll({
            where: searchCondition,
            order: [['createdAt', 'DESC']],
            limit,
            offset,
            subQuery: false,
            include: [
                {
                    model: Sppg,
                    as: 'sppg',
                    attributes: [
                        'sppg_name', 
                        'sppg_address'
                    ]
                },
                attachmentsInclude('DAILY_REPORT')
            ],
            distinct: true
        });
    }

    async findDailyReportById(id_daily_report) {
        return await DailyReport.findByPk(id_daily_report, {
            include: [
                {
                    model: Sppg,
                    as: 'sppg',
                    attributes: [
                        'sppg_name', 
                        'sppg_address'
                    ]
                },
                {
                    model: Budget,
                    as: 'budgets'
                },
                attachmentsInclude('DAILY_REPORT', ['file_url', 'file_type'])
            ]
        });
    }
}

module.exports = new PublicRepository();
