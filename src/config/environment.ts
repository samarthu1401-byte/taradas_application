export const APP_ENV = "dev" as const;
export const SERVICE_SUFFIX = "dev" as const;
export const RAZORPAY_MODE = "test" as const;

export const DEV_RESOURCE_NAMES = {
  userPool: "taradas-users-dev",
  userPoolClient: "taradas-mobile-dev",
  graphqlApi: "taradas-api-dev",
  storageBucket: "taradas-assets-dev",
} as const;

export const PROD_RESOURCE_NAMES = {
  userPool: "taradas-users-prod",
  userPoolClient: "taradas-mobile-prod",
  graphqlApi: "taradas-api-prod",
  storageBucket: "taradas-assets-prod",
} as const;

export const DEV_AWS_RESOURCES = {
  region: "ap-south-1",
  userPoolId: "ap-south-1_2s6ytJuaM",
  userPoolClientId: "5bud4c0b72655a3p93acf3efp9",
  bucket: "taradas-assets-dev-650451443691",
  graphqlEndpoint: "https://ju4clvulhrgbnns3hoy4cztuqm.appsync-api.ap-south-1.amazonaws.com/graphql",
} as const;

export const devS3ObjectUrl = (key: string) =>
  `https://${DEV_AWS_RESOURCES.bucket}.s3.${DEV_AWS_RESOURCES.region}.amazonaws.com/${key}`;
