# Taradas Gold Savings

Customer mobile application for Taradas Jewellers gold-savings schemes.

## Development

```bash
npm install
npm run android
```

The current application is intentionally configured for the `dev` environment only.
It uses the development Cognito user pool, development S3 bucket, development MongoDB
database, synthetic customer records, and Razorpay test mode. The app identity is
`Taradas Dev` with Android package `com.taradas.dev`, so it can be installed beside a
future production build. AppSync and Lambda deployment still require the backend schema
and resolver source; this repository contains the mobile client only.

Development resource names use the `taradas-*-dev` suffix. Production will use the
matching `taradas-*-prod` names and a separate MongoDB cluster when that connection is
provided. Password creation currently requires at least 8 characters, including uppercase,
lowercase, a number, and a symbol.

## Environment separation

Production must use a separate Cognito user pool, AppSync API, S3 bucket, Lambda
environment variables, MongoDB database, and Razorpay live credentials/webhook. Do
not change the `dev` resource constants in `src/config/environment.ts` to production
values. Add a separate production configuration and build profile instead.

## AWS CLI

The development account uses the named profile `taradas-dev`:

```powershell
aws sts get-caller-identity --profile taradas-dev
```

Use `--profile taradas-dev` for all development provisioning commands. The profile is
based on AWS Console login credentials and avoids storing a long-lived access key.

## Validation

```bash
npm run lint
npx tsc --noEmit
npx expo-doctor
```

Open the `android` directory in Android Studio to generate a signed APK.
