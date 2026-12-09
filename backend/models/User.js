// User: who can log in. Password is hashed before it's saved.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/.+\@.+\..+/, "Please fill a valid email address"],
    },
    password: {
      type: String, // Google users have no password, so only require it when there's no googleId
      required: function () {
        return !this.googleId;
      },
      minlength: 8,
      select: false, // don't return password by default
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true, // lets many users have no googleId
    },
    xp: {
      type: Number,
      default: 0,
    },
    streak: {
      type: Number,
      default: 0,
    },
    bestStreak: {
      type: Number,
      default: 0,
    },
    lastStudied: {
      type: Date,
    },
  },
  { timestamps: true },
);

// Hash the password before saving, but only if it's new or has been changed
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Compare the provided password with the hashed password in the database
userSchema.methods.isCorrectPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

// Create and export the User model
export default mongoose.model("User", userSchema);
