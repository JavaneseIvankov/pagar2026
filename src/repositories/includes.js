const { Sppg, Attachment } = require('../models');

// Photos of one entity, in upload order. Rows inserted in the same second
// share a createdAt, so id_attachment breaks the tie and keeps the order
// identical between requests.
//
// separate: true loads them with a second query. That keeps one-to-many rows
// out of the main JOIN, so LIMIT/OFFSET count reports or reviews and not
// report-attachment pairs (a report with 3 photos used to take 3 of the page).
// Sequelize adds id_entity to the attributes of a separate include.
const attachmentsInclude = (entityType, attributes = ['file_url']) => ({
    model: Attachment,
    as: 'attachments',
    where: { entity_type: entityType },
    required: false,
    separate: true,
    // null selects every column (detail and export views)
    ...(attributes ? { attributes } : {}),
    order: [['createdAt', 'ASC'], ['id_attachment', 'ASC']]
});

// The SPPG a review or complaint is about. The frontend reads
// review.sppg.sppg_name; without this include it shows "SPPG <uuid>".
const reviewSppgInclude = () => ({
    model: Sppg,
    as: 'sppg',
    attributes: ['id_sppg', 'sppg_name']
});

// Rows of one bulkCreate all get the same createdAt, and the column has second
// precision, so the order of the upload was lost. Give each file its own
// second so the order above is the order the user attached them in.
const stampInUploadOrder = (rows) => {
    const start = Date.now();
    return rows.map((row, i) => ({ ...row, createdAt: new Date(start + i * 1000) }));
};

module.exports = { attachmentsInclude, reviewSppgInclude, stampInUploadOrder };
