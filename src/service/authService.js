const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const authRepository = require('../repositories/authRepository');
const HttpError = require('../utils/HttpError');
const { generateToken } = require('../utils/jwt');
const { sequelize, User } = require('../models');

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 6;
const { sendNewRegistrationEmail, sendResetLink } = require('../utils/email')

class AuthService {
    async registerPublic(data) {
        const { 
            username, 
            email, 
            password 
        } = data;

        const existingUser = await authRepository.findByUsernameOrEmail(username, email);
        if (existingUser) {
            throw new HttpError(400, 'Username or Email is already taken.');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await authRepository.createUser({
            username,
            email,
            password: hashedPassword,
            role: 'PUBLIC',
            account_status: 'APPROVED'
        });

        return newUser;
    }

    async registerSchool(data) {
        const { 
            username, 
            email, 
            password, 
            school_name, 
            school_address, 
            registration_code 
        } = data;

        if (!school_name || !school_address) {
            throw new HttpError(400, 'School name and address are required.');
        }

        const existingUser = await authRepository.findByUsernameOrEmail(username, email);
        if (existingUser) {
            throw new HttpError(400, 'Username or Email is already taken.');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const t = await sequelize.transaction();
        try {
            const newUser = await authRepository.createUser({
                username,
                email,
                password: hashedPassword,
                role: 'SCHOOL',
                registration_code: registration_code || null,
                account_status: 'PENDING'
            }, t);

            await authRepository.createSchool({
                id_user: newUser.id_user,
                school_name,
                school_address
            }, t);

            await t.commit();

            try {
                const admins = await User.findAll({
                    where: {
                        role: 'ADMIN'
                    },
                    attributes: ['email']
                });
                const adminEmails = admins.map(admin => admin.email);

                if (adminEmails.length > 0) {
                    const emailData = {
                        name: school_name,
                        role: 'SCHOOL',
                        email: email 
                    };
                    await sendNewRegistrationEmail(adminEmails, emailData);
                }
            } catch (emailError) {
                console.error(
                    'Gagal mengirim notifikasi email ke Admin:', 
                    emailError.message
                );            
            }
            return newUser;
        } catch (error) {
            await t.rollback();
            throw error;
        }
    }

    async registerSppg(data) {
        const { 
            username, 
            email, 
            password, 
            sppg_name, 
            sppg_address, 
            bgn_code 
        } = data;

        if (!sppg_name || !sppg_address) {
            throw new HttpError(400, 'SPPG name and address are required.');
        }

        const existingUser = await authRepository.findByUsernameOrEmail(username, email);
        if (existingUser) {
            throw new HttpError(400, 'Username or Email is already taken.');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const t = await sequelize.transaction();
        try {
            const newUser = await authRepository.createUser({
                username,
                email,
                password: hashedPassword,
                role: 'SPPG',
                bgn_code: bgn_code || null,
                account_status: 'PENDING'
            }, t);

            await authRepository.createSppg({
                id_user: newUser.id_user,
                sppg_name,
                sppg_address
            }, t);

            await t.commit();

            try {
                const admins = await User.findAll({
                    where: {
                        role: 'ADMIN'
                    },
                    attributes: ['email']
                });
                const adminEmails = admins.map(admin => admin.email);

                if (adminEmails.length > 0) {
                    const emailData = {
                        name: sppg_name,
                        role: 'SPPG',
                        email: email 
                    };
                    await sendNewRegistrationEmail(adminEmails, emailData);
                }
            } catch (emailError) {
                console.error(
                    'Gagal mengirim notifikasi email ke Admin:', 
                    emailError.message
                );            
            }

            return newUser;
        } catch (error) {
            await t.rollback();
            throw error;
        }
    }

    async login(data) {
        const { 
            username, 
            password 
        } = data;

        const user = await authRepository.findByUsernameWithPassword(username);
        if (!user) {
            throw new HttpError(
                401, 
                'Invalid credentials.'
            );
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            throw new HttpError(401, 'Invalid credentials.');
        }

        if (user.account_status === 'PENDING') {
            throw new HttpError(403, 'Account is waiting for Admin approval.');
        }
        if (user.account_status === 'REJECTED') {
            throw new HttpError(403, 'Account registration was rejected.');
        }

        const token = generateToken({ 
            id_user: user.id_user, 
            role: user.role 
        });

        return { 
            token, 
            user 
        };
    }

    async forgotPassword(email) {
        const user = await User.findOne({ 
            where: { 
                email 
            } 
        });
        
        // Same response for unknown emails, so the endpoint cannot be used to
        // find out which emails are registered.
        if (!user) {
            return true;
        }

        const resetToken = crypto.randomBytes(32).toString('hex');

        user.reset_password_token = resetToken;
        user.reset_password_expires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
        await user.save();

        try {
            await sendResetLink(user.email, resetToken);
        } catch (emailError) {
            console.error('Failed to send reset password email:', emailError.message);
            throw new HttpError(502, 'Failed to send reset password email. Please try again later.');
        }

        return true;
    }

    async resetPassword(token, newPassword) {
        if (typeof newPassword !== 'string' || newPassword.length < MIN_PASSWORD_LENGTH) {
            throw new HttpError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
        }

        const user = await User.findOne({
            where: {
                reset_password_token: token,
                reset_password_expires: { [Op.gt]: new Date() }
            }
        });

        if (!user) {
            throw new HttpError(400, 'Token unvalid or expired.');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await User.update(
            {
                password: hashedPassword,
                reset_password_token: null,
                reset_password_expires: null
            },
            { where: { id_user: user.id_user } }
        );

        return true;
    }

}

module.exports = new AuthService();
