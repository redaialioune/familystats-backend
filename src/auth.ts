import passport from "passport";
import { Strategy as GoogleStrategy, Profile as GoogleProfile, VerifyCallback } from "passport-google-oauth20"
import { db } from "./db/sqlite"
import { User } from "./types";
import { identities as identitiesTable, users as usersTable } from "./db/schema";

function getPrimary(profile: GoogleProfile): string | undefined {
  return profile.emails?.[0]?.value;
}

function getUsername(profile: GoogleProfile): string {
  const username = profile.username ?? profile.displayName.toLowerCase();
  return username.replaceAll(" ", "_");
}

function getPhoto(profile: GoogleProfile): string | null {
  return profile.photos?.[0]?.value ?? null;
}

function userCallback(userId: number, profile: GoogleProfile, cb: VerifyCallback) {
  const primary = getPrimary(profile);
  if (primary === undefined) {
    cb(Error("No email found."));
    return;
  }

  const user = {
    id: userId,
    username: getUsername(profile),
    email: primary,
    photo: profile.photos?.[0]?.value
  } as User;

  cb(null, user);
}

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID!,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  callbackURL: "/auth/google/callback"
},
async (accessToken, refreshToken, profile, cb) => {
  const existingIdentity = await db.query.identities.findFirst({ 
    where: (identities, {eq}) => eq(identities.provider, "Google") && eq(identities.subject, profile.id) 
  });

  if (existingIdentity !== undefined) {
    userCallback(existingIdentity.userId, profile, cb);
    return;
  }

  const primaryEmail = getPrimary(profile);
  if (primaryEmail === undefined) {
    cb(Error("No email found."));
    return;
  }

  const existingUser = await db.query.users.findFirst({
    where: (users, {eq}) => eq(users.email, primaryEmail)
  });

  if (existingUser !== undefined) {
    cb(null, {
      id: existingUser.id,
      username: existingUser.username,
      email: existingUser.email,
      createdAt: existingUser.createdAt,
      photo: existingUser.photo
    });
    return;
  }

  const username = getUsername(profile);
  const photo = getPhoto(profile);
  const users = await db.insert(usersTable).values({
    username: username,
    email: primaryEmail,
    photo: photo
  }).returning({ id: usersTable.id, createdAt: usersTable.createdAt });

  await db.insert(identitiesTable).values({
    userId: users[0].id,
    provider: "Google",
    subject: profile.id
  });

  cb(null, {
    id: users[0].id,
    username: username,
    email: primaryEmail,
    photo: photo,
    createdAt: users[0].createdAt
  });
}));

passport.serializeUser((user, done) => {
  return done(null, user);
});

passport.deserializeUser((user: User, done) => {
  return done(null, user);
});