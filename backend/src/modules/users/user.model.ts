import mongoose, { Schema, model } from "mongoose";
import type { InferSchemaType, HydratedDocument } from "mongoose";
import argon2 from "argon2";


const userSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 15,
            select: false
        },

        avatar: {
            type: String,
            default: null
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
    timestamps: true,

    methods: {
        async comparePassword(password: string): Promise<boolean> {

            if (!this.password) {
                throw new Error("Password was not selected");
            }

            return await argon2.verify(this.password, password);
         }
      }
   }
);


// Password hashing middleware
userSchema.pre("save", async function () {

    if (!this.isModified("password")) return;
    this.password = await argon2.hash(this.password);

});


// Unique email index
userSchema.index(
    { email: 1 },
    { unique: true }
);


// TypeScript types
export type UserData = InferSchemaType<typeof userSchema>;

export type UserDocument = HydratedDocument<
    UserData,
    {
        comparePassword(password: string): Promise<boolean>;
    }
>;


// Model registration

const User = model("User", userSchema);

export default User;