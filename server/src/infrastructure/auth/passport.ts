import passport from "passport";
import { Strategy as GoogleStrategy, Profile } from "passport-google-oauth20";
import { UserModel } from "../database/models/user.model";
import { config } from "../../config/env";

let configured = false;

export const isGoogleConfigured = () => Boolean(config.google.clientId && config.google.clientSecret);

export function configurePassport(): void {
  if (configured || !isGoogleConfigured()) return;
  configured = true;

  passport.use(
    new GoogleStrategy(
      {
        clientID: config.google.clientId,
        clientSecret: config.google.clientSecret,
        callbackURL: config.google.callbackUrl,
      },
      async (_accessToken: string, _refreshToken: string, profile: Profile, done) => {
        try {
          const googleEmail = profile.emails?.find((e) => e.verified)?.value?.toLowerCase();
          let user = await UserModel.findOne({ googleId: profile.id });

          // Vincula una cuenta existente solo si Google verificó ese email
          if (!user && googleEmail) {
            user = await UserModel.findOneAndUpdate(
              { email: googleEmail },
              { googleId: profile.id },
              { new: true }
            );
          }

          if (!user) {
            if (!googleEmail) return done(null, false);
            user = await UserModel.create({
              googleId: profile.id,
              nombre: profile.displayName || googleEmail,
              email: googleEmail,
              password: "",
              rol: "user",
            });
          }

          return done(null, {
            id: String(user._id),
            email: user.email,
            rol: user.rol,
            isDemo: user.isDemo,
          });
        } catch (error) {
          return done(error as Error);
        }
      }
    )
  );
}
