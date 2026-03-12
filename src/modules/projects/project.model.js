const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, enum: ['admin', 'member'], default: 'member' },
        _id: false,
      },
    ],
    status: {
      type: String,
      enum: ['active', 'archived', 'completed'],
      default: 'active',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  },
);

projectSchema.index({ owner: 1, status: 1 });
projectSchema.index({ 'members.user': 1 });

projectSchema.methods.isOwner = function (userId) {
  const ownerId = this.owner._id || this.owner;
  return ownerId.toString() === userId.toString();
};

projectSchema.methods.isMember = function (userId) {
  const ownerId = this.owner._id || this.owner;
  return (
    ownerId.toString() === userId.toString() ||
    this.members.some((m) => {
      const memberId = m.user._id || m.user;
      return memberId.toString() === userId.toString();
    })
  );
};

module.exports = mongoose.model('Project', projectSchema);
