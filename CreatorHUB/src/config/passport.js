const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const { signToken } = require('../controllers/authController');
const User = require('../models/User');

const googleClientID = process.env.GOOGLE_CLIENT_ID || '';
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
const googleCallbackURL = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4000/api/v1/auth/google/callback';

if (googleClientID && googleClientSecret) {
    passport.use(new GoogleStrategy({
        clientID: googleClientID,
        clientSecret: googleClientSecret,
        callbackURL: googleCallbackURL
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails && profile.emails[0] && profile.emails[0].value;
            const name = profile.displayName || (profile.name && `${profile.name.givenName || ''} ${profile.name.familyName || ''}`.trim());
            let user = await User.findOne({ email });
            if (!user) {
                user = await User.create({
                    name: name || 'Google User',
                    email,
                    password: undefined,
                    providers: [{ provider: 'google', providerId: profile.id }]
                });
            }
            const token = signToken(user.id);
            return done(null, { id: user.id, token });
        } catch (err) {
            return done(err);
        }
    }));
}

const fbClientID = process.env.FACEBOOK_CLIENT_ID || '';
const fbClientSecret = process.env.FACEBOOK_CLIENT_SECRET || '';
const fbCallbackURL = process.env.FACEBOOK_CALLBACK_URL || 'http://localhost:4000/api/v1/auth/facebook/callback';

if (fbClientID && fbClientSecret) {
    passport.use(new FacebookStrategy({
        clientID: fbClientID,
        clientSecret: fbClientSecret,
        callbackURL: fbCallbackURL,
        profileFields: ['id', 'displayName', 'emails']
    }, async (accessToken, refreshToken, profile, done) => {
        try {
            const email = profile.emails && profile.emails[0] && profile.emails[0].value;
            const name = profile.displayName || 'Facebook User';
            let user = await User.findOne({ email });
            if (!user) {
                user = await User.create({
                    name,
                    email,
                    password: undefined,
                    providers: [{ provider: 'facebook', providerId: profile.id }]
                });
            }
            const token = signToken(user.id);
            return done(null, { id: user.id, token });
        } catch (err) {
            return done(err);
        }
    }));
}

module.exports = passport;


