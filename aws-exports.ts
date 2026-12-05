import { DEV_AWS_RESOURCES } from "./src/config/environment";

const awsConfig = {
  Auth: {
    Cognito: {
      userPoolId: DEV_AWS_RESOURCES.userPoolId,
      userPoolClientId: DEV_AWS_RESOURCES.userPoolClientId,
      region: DEV_AWS_RESOURCES.region,
      loginWith: {
        username: true,
      },
    },
  },
  Storage: {
    S3: {
      bucket: DEV_AWS_RESOURCES.bucket,
      region: DEV_AWS_RESOURCES.region,
    },
  },
  API: {
    GraphQL: {
      endpoint:
        DEV_AWS_RESOURCES.graphqlEndpoint,
      region: DEV_AWS_RESOURCES.region,
      defaultAuthMode: "userPool" as const,
    },
  },
};
export default awsConfig;
