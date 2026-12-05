import mongoose from "mongoose";
import { config } from "../../config/app.config.js";
import User from "../users/user.model.js";
import { findByEmail } from "../users/user.repository.js";



const email =
    `rahul-${new mongoose.Types.ObjectId()}@example.com`;

const password = "MySecurePassword123";


async function testUserModel(): Promise<void> {

    await mongoose.connect(config.mongodbUri, {
        dbName: "resolveai_user_ts_learning"
    });

    try {

        // 1. Ensure unique index exists

        await User.createIndexes();


        // 2. Create user

        const newUser = await User.create({
            name: "Rahul",
            email,
            password
        });

        console.log("User created:", newUser.name);

        console.log(
            "Password hashed:",
            newUser.password !== password
        );


        // 3. Fetch user normally
        const normalUser = await findByEmail(email).select("+password");
        console.log("Password hidden:", normalUser?.password === undefined);


        // 4. Fetch user with password
        const user = await findByEmail(email).select("+password");
        if (!user) throw new Error("User not found")

 
        // 5. Verify passwords
        const correctPassword = await user.comparePassword(password);
        const wrongPassword = await user.comparePassword("WrongPassword123")

        console.log("Correct password:", correctPassword);
        console.log("Wrong password:", wrongPassword);


        // 6. Verify password is not rehashed
        // when changing the user's name

        const oldHash = user.password;
        user.name = "Rahul Kumar";
        await user.save();
        console.log("Password hash unchanged:",user.password === oldHash);


    } finally {

        try {
            await User.deleteOne({ email });
        } finally {
            await mongoose.disconnect();
        }

    }

}


testUserModel().catch((error: unknown) => {

    console.error(
        "User model test failed:",
        error instanceof Error ? error.name : "UnknownError"
    );

    process.exitCode = 1;

});