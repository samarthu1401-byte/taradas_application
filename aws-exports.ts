// aws-exports.ts

// Remove ': ResourcesConfig' or use a more flexible type
const awsConfig = {
  Auth: {
    Cognito: {
      userPoolId: "ap-south-1_MF7zXXYWW",
      userPoolClientId: "7itt2haq4agt0kpb2vgp24kafo",
      region: "ap-south-1",
      loginWith: {
        email: true,
      },
    },
  },
  API: {
    GraphQL: {
      endpoint:
        "https://32ipf5csjjfprksuqqqdmgt2rq.appsync-api.ap-south-1.amazonaws.com/graphql",
      region: "ap-south-1",
      defaultAuthMode: "userPool" as const,
    },
  },
};
export default awsConfig;
