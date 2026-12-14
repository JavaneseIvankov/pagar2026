const publicRepository = require('../repositories/publicRepository');
const { sequelize } = require('../models');
const HttpError = require('../utils/HttpError');

class PublicService {
    _buildPaginationMeta(count, page, limit) {
        return {
            totalItems: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            limit: limit
        };
    }

    // "Warga Kec. Klojen" when the SPPG address names a kecamatan, else "Warga".
    _anonymousReporterName(sppg) {
        const match = sppg && sppg.sppg_address
            ? /Kec\.?\s*([^,\d]+?)(?:,|\s+Kota\b|$)/i.exec(sppg.sppg_address)
            : null;
        return match ? `Warga ${match[1].trim()}` : 'Warga';
    }

    async getProfile(id_user) {
        const profile = await publicRepository.getProfile(id_user);

        if (!profile) {
            throw new HttpError(404, 'Profile not found');
        }

        return profile;
    }
    
    async getSppgList() {
        return await publicRepository.findAllSppg();
    }

    async createReview(id_user, reviewBody, files) {
        const { id_sppg, title, description, rating_score } = reviewBody;

        const sppg = await publicRepository.findSppgById(id_sppg);
        if (!sppg) {
            throw new HttpError(404, 'SPPG not found');
        }

        const reviewData = {
            id_user: id_user,
            id_sppg: id_sppg,
            title,
            description,
            rating_score,
            status_review: 'MENUNGGU'
        };

        const t = await sequelize.transaction();
        try {
            const newReview = await publicRepository.createReviewWithTransaction(reviewData, files, t);
            await t.commit();
            return newReview;
        } catch (error) {
            await t.rollback();
            throw error;
        }
    }

    async getDashboardReviews(page, limit, keyword = '') {
        const offset = (page - 1) * limit;
        const { count, rows } = await publicRepository.findDashboardReviews(limit, offset, keyword);

        const formattedLaporan = rows.map(review => {
            const reviewData = review.toJSON();

            const userRole = reviewData.user ? reviewData.user.role : 'PUBLIC';
            const isAnonymous = Boolean(reviewData.is_anonymous);
            const sppgName = reviewData.sppg ? reviewData.sppg.sppg_name : null;
            // An anonymous review must not reveal its school anywhere.
            const schoolName = !isAnonymous && reviewData.school ? reviewData.school.school_name : null;
            const locationDisplay = schoolName || sppgName || 'Location is unknown';

            // Schools are institutions and keep their name unless the review
            // is anonymous. Every other reporter (warga) is anonymized: never
            // a username, email or id.
            let authorName;
            if (isAnonymous) {
                authorName = 'Anonim';
            } else if (userRole === 'SCHOOL' && schoolName) {
                authorName = schoolName;
            } else {
                authorName = this._anonymousReporterName(reviewData.sppg);
            }

            const { id_user, user, ...safeReview } = reviewData;
            if (isAnonymous) {
                safeReview.id_school = null;
                delete safeReview.school;
            }
            if (safeReview.sppg) {
                safeReview.sppg = {
                    id_sppg: safeReview.sppg.id_sppg,
                    sppg_name: safeReview.sppg.sppg_name
                };
            }

            return {
                ...safeReview,
                author_name: authorName,
                display_author: locationDisplay,
                school_name: schoolName,
                locationName: locationDisplay
            };
        });

        return {
            data: formattedLaporan,
            meta: this._buildPaginationMeta(
                count, 
                page, 
                limit
            )
        };
    }

    async getDashboardSppgReports(page, limit, keyword = '') {
        const offset = (page - 1) * limit;
        const { count, rows } = await publicRepository.findDashboardSppgReports(limit, offset, keyword);
        
        return {
            data: rows,
            meta: this._buildPaginationMeta(
                count, 
                page, 
                limit
            )
        };
    }

    async getDetailSppgReport(id_daily_report) {
        const report = await publicRepository.findDailyReportById(id_daily_report);
        
        if (!report) {
            throw new HttpError(404, 'Laporan SPPG not found');
        }
        
        return report;
    }
}

module.exports = new PublicService();
