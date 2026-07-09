import { generateClient } from "aws-amplify/api";
import {
  confirmSignUp,
  getCurrentUser,
  signIn,
  signUp,
} from "aws-amplify/auth";

// Private memory space for the password
let pendingPassword = "";
const signUpUserMutation = `
mutation SignUpUser(
  $userId: String,
  $name: String!,
  $email: AWSEmail!,
  $dob: AWSDate!,
  $phoneNumber: AWSPhone!,
  $address: String!,
  $city: String!,
  $pincode: String!,
  $aadharcardNo: String!,
  $pancardNo: String!
) {
  signUpUser(
    userId: $userId,
    name: $name,
    email: $email,
    dob: $dob,
    phoneNumber: $phoneNumber,
    address: $address,
    city: $city,
    pincode: $pincode,
    aadharcardNo: $aadharcardNo,
    pancardNo: $pancardNo
  ) {
    userId
  }
}
`;

export const authService = {
  // 1. Set the password during the register call
  registerWithCognito: async (username: string, password: string) => {
    pendingPassword = password; // Save for later verification
    return await signUp({
      username,
      password,
      options: {
        userAttributes: { email: username },
        autoSignIn: true, // 👈 add this
      },
    });
  },

  // 2. Fetch the password during the verify call

  verifyAndSignIn: async (username: string, otp: string) => {
    try {
      console.log("Step 1: confirmSignUp");
      const confirmResult = await confirmSignUp({
        username,
        confirmationCode: otp,
      });

      console.log("Step 2: confirmed:", confirmResult.isSignUpComplete);

      if (!confirmResult.isSignUpComplete) {
        throw new Error("Sign up confirmation failed");
      }

      // Skip autoSignIn — go straight to manual signIn
      const password = pendingPassword;
      if (!password) {
        throw new Error(
          "Session expired. Please go back and re-enter your password.",
        );
      }

      console.log("Step 3: manual signIn");

      // Small delay to let Cognito settle after confirmation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const signInOutput = await signIn({
        username,
        password,
        options: {
          authFlowType: "USER_PASSWORD_AUTH",
        },
      });

      console.log("Step 4: signIn result:", signInOutput.isSignedIn);

      if (signInOutput.isSignedIn) {
        pendingPassword = "";
        return signInOutput;
      } else {
        throw new Error(
          `Challenge required: ${signInOutput.nextStep.signInStep}`,
        );
      }
    } catch (err: any) {
      console.error("verifyAndSignIn error:", err?.name, err?.message);
      throw err;
    }
  },
  saveProfileToVault: async (profileData: any) => {
    console.log(
      "profileData being sent:",
      JSON.stringify(profileData, null, 2),
    );
    try {
      const client = generateClient();
      const user = await getCurrentUser();

      const variables = {
        ...profileData,
        userId: user.userId,
      };

      const response = await client.graphql({
        query: signUpUserMutation,
        variables,
        authMode: "userPool",
      });
      console.log("GraphQL response:", JSON.stringify(response, null, 2));
      return (response as any).data.signUpUser.userId;
    } catch (err: any) {
      console.error(
        "GraphQL error:",
        JSON.stringify(err?.errors || err, null, 2),
      );
      throw err;
    }
  },
  signInUser: async (email: string, password: string) => {
    // AWS Amplify handles email as the username if configured in Cognito
    const signInOutput = await signIn({
      username: email.toLowerCase(), // Always use lowercase for emails
      password,
      options: { authFlowType: "USER_PASSWORD_AUTH" },
    });

    if (signInOutput.isSignedIn) {
      return signInOutput;
    } else {
      throw new Error(
        `Challenge required: ${signInOutput.nextStep.signInStep}`,
      );
    }
  },
  manageMPIN: async (action: "VERIFY" | "UPDATE", mpin: string) => {
    try {
      const { userId } = await getCurrentUser();
      const client = generateClient();

      const response = await client.graphql({
        query: `mutation ManageMPIN($action: String!, $userId: ID!, $mpin: String!) {
          manage_mpin(action: $action, userId: $userId, mpin: $mpin) {
            success
            message
          }
        }`,
        variables: { action, userId, mpin },
        authMode: "userPool",
      });

      return (response as any).data.manage_mpin;
    } catch (err) {
      console.error("MPIN Service Error:", err);
      throw err;
    }
  },
};
