const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const PlanSchema = new mongoose.Schema({
    name: { type: String, default: 'free' },
    price: { type: Number, default: 0 },
    period: { type: String, enum: ['monthly', 'yearly', 'lifetime', 'free'], default: 'free' }
}, { _id: false });

const ProviderSchema = new mongoose.Schema({
    provider: { type: String },
    providerId: { type: String }
}, { _id: false });

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    password: { type: String, minlength: 6, select: false },
    plan: { type: PlanSchema, default: () => ({}) },
    // Activity counters for the content creator portal
    totalActions: { type: Number, default: 0 },
    igTotal: { type: Number, default: 0 },
    musicDownloadedCount: { type: Number, default: 0 },
    bbLinkGeneratedCount: { type: Number, default: 0 },
    photoEditsCount: { type: Number, default: 0 },
    providers: { type: [ProviderSchema], default: [] },
    createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

UserSchema.pre('save', async function save(next) {
    if (!this.isModified('password')) return next();
    if (!this.password) return next();
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        return next();
    } catch (err) {
        return next(err);
    }
});

UserSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
    if (!this.password) return false;
    return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);


