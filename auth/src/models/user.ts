import mongoose from "mongoose";
import { PasswordManager } from '../services/password';

// Describes the parameters required to create new user
interface UserAttrs {
  email: string,
  password: string
}

// Describes the properties of a User document
interface UserDoc extends mongoose.Document {
  email: string;
  password: string;
}

// Describes properties of the User model
interface UserModel extends mongoose.Model<UserDoc> {
  build(attrs: UserAttrs): UserDoc;
}

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true,
  }
}, {
  // Customize JSON formatting for consistency across all services
  toJSON: {
    transform(doc, ret) {
      ret.id = ret._id
      
      delete ret._id;
      delete ret.password;
    },
    versionKey: false
  }
}
);

userSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    const hashed = await PasswordManager.toHash(this.get('password'));
    this.set('password', hashed);
  } 

  next();
});

// Attach custom function
userSchema.statics.build = (attrs: UserAttrs) => {
  return new User(attrs);
}

const User = mongoose.model<UserDoc, UserModel>('User', userSchema);

export { User };