
const express = require('express');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const db = require('../database/database');
const isAuthenticated = require('../middleware/authMiddleware');
const sendResetEmail = require('../utils/mailer');

const router = express.Router();

// ==================================
// 1. USER SIGNUP
// ==================================
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        if (typeof name !== 'string' || typeof email !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Invalid input'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        db.run(
            `INSERT INTO users (name, email, password)
             VALUES (?, ?, ?)`,
            [name.trim(), email.trim().toLowerCase(), hashedPassword],
            function (err) {
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(409).json({
                            success: false,
                            message: 'Email already registered'
                        });
                    }

                    return res.status(500).json({
                        success: false,
                        message: 'Registration failed'
                    });
                }

                res.status(201).json({
                    success: true,
                    message: 'Registration successful',
                    userId: this.lastID
                });
            }
        );

    } catch (error) {
        console.error('Signup error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// ==================================
// 2. USER LOGIN
// ==================================
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password ||
        typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required'
        });
    }

    db.get(
        'SELECT * FROM users WHERE email = ?',
        [email.trim().toLowerCase()],
        async (err, user) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Database error'
                });
            }

            try {
                if (!user || !(await bcrypt.compare(password, user.password))) {
                    return res.status(401).json({
                        success: false,
                        message: 'Invalid email or password'
                    });
                }

                req.session.regenerate((err) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: 'Session creation failed'
                        });
                    }

                    req.session.user = {
                        id: user.id,
                        name: user.name,
                        email: user.email
                    };

                    res.json({
                        success: true,
                        message: 'Login successful',
                        user: req.session.user
                    });
                });

            } catch (error) {
                res.status(500).json({
                    success: false,
                    message: 'Internal server error'
                });
            }
        }
    );
});

// ==================================
// 3. CHECK LOGGED-IN USER
// ==================================
router.get('/me', isAuthenticated, (req, res) => {
    res.json({
        success: true,
        user: req.session.user
    });
});

// ==================================
// 4. USER LOGOUT
// ==================================
router.post('/logout', isAuthenticated, (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            success: true,
            message: 'Logout successful'
        });
    });
});

// ==================================
// 5. FORGOT PASSWORD - BREVO EMAIL
// ==================================
router.post('/forgot-password', (req, res) => {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Valid email is required'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const genericMessage =
        'If the account exists, password reset instructions will be sent to the registered email.';

    db.get(
        'SELECT id, email FROM users WHERE email = ?',
        [normalizedEmail],
        async (err, user) => {
            if (err) {
                console.error('Database error:', err.message);

                return res.status(500).json({
                    success: false,
                    message: 'Unable to process request'
                });
            }

            // Do not reveal whether an account exists.
            if (!user) {
                return res.json({
                    success: true,
                    message: genericMessage
                });
            }

            // Generate a secure reset token.
            const token = crypto.randomBytes(32).toString('hex');
            const expiry = Date.now() + 15 * 60 * 1000;

            // Store the hash of the token rather than the original token.
            const hashedToken = crypto
                .createHash('sha256')
                .update(token)
                .digest('hex');

            db.run(
                `UPDATE users
                 SET reset_token = ?, reset_token_expiry = ?
                 WHERE id = ?`,
                [hashedToken, expiry, user.id],
                async function (updateErr) {
                    if (updateErr) {
                        console.error('Token update error:', updateErr.message);

                        return res.status(500).json({
                            success: false,
                            message: 'Unable to process request'
                        });
                    }

                    const baseUrl = process.env.APP_BASE_URL;

                    if (!baseUrl) {
                        console.error('APP_BASE_URL is missing');

                        return res.status(500).json({
                            success: false,
                            message: 'Email configuration error'
                        });
                    }

                    const resetLink =
                        `${baseUrl}/reset-password.html?token=${token}`;

                    try {
                        await sendResetEmail(user.email, resetLink);

                        return res.json({
                            success: true,
                            message: genericMessage
                        });

                    } catch (mailError) {
                        console.error(
                            'Email sending failed:',
                            mailError.message
                        );

                        db.run(
                            `UPDATE users
                             SET reset_token = NULL,
                                 reset_token_expiry = NULL
                             WHERE id = ?`,
                            [user.id]
                        );

                        return res.status(500).json({
                            success: false,
                            message: 'Unable to send reset email. Please try again later.'
                        });
                    }
                }
            );
        }
    );
});

// ==================================
// 6. RESET PASSWORD
// ==================================
router.post('/reset-password', async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword ||
            typeof token !== 'string' ||
            typeof newPassword !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Token and new password are required'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters'
            });
        }

        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        db.get(
            `SELECT * FROM users
             WHERE reset_token = ?
             AND reset_token_expiry > ?`,
            [hashedToken, Date.now()],
            async (err, user) => {
                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: 'Database error'
                    });
                }

                if (!user) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid or expired reset link'
                    });
                }

                try {
                    const hashedPassword = await bcrypt.hash(newPassword, 12);

                    db.run(
                        `UPDATE users
                         SET password = ?,
                             reset_token = NULL,
                             reset_token_expiry = NULL
                         WHERE id = ?`,
                        [hashedPassword, user.id],
                        (updateErr) => {
                            if (updateErr) {
                                return res.status(500).json({
                                    success: false,
                                    message: 'Password reset failed'
                                });
                            }

                            res.json({
                                success: true,
                                message: 'Password reset successful'
                            });
                        }
                    );

                } catch (error) {
                    res.status(500).json({
                        success: false,
                        message: 'Internal server error'
                    });
                }
            }
        );

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
});

// ==================================
// 7. PROTECTED DASHBOARD
// ==================================
router.get('/dashboard', isAuthenticated, (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to your dashboard!',
        user: req.session.user
    });
});

// Export router
module.exports = router;
