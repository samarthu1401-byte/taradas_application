// src/hooks/useSignupFlow.ts
import { useState } from "react";
import { Alert } from "react-native";
import { authService } from "../services/authService";

export function useSignupFlow(onSuccessComplete: () => void) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    dob: "1990-01-01",
    phoneNumber: "+91",
    address: "",
    city: "Davanagere",
    pincode: "",
    aadharcardNo: "[Redacted]",
    pancardNo: "",
  });

  // Step 1 -> Step 2
  const initiateRegistration = () => {
    // Basic validation
    if (!profile.name || !username || !password) {
      return Alert.alert(
        "Missing Fields",
        "Please fill in Name, Phone/Email, and Password.",
      );
    }
    setStep(2);
  };

  // Step 2 -> Finalize (Cognito + AppSync)
  // src/hooks/useSignupFlow.ts

  // Change this line in your hook:
  const verifyAndSave = async (data: any, otp: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.verifyAndSignIn(data.email, otp);
      console.log("signup succesfull flow");
      await authService.saveProfileToVault(data);
      onSuccessComplete();
    } catch (err: any) {
      console.log("verify and save err");
      setError("Verification failed. Please check your code.");
      throw err;
    } finally {
      setIsLoading(false);
    }
  };
  // const verifyAndSave = async (data: any) => { // Accept the data here
  //   setIsLoading(true);
  //   try {
  //     await authService.verifyAndSignIn(username, otp, password);
  //     // Use the passed-in data here
  //     await authService.saveProfileToVault({ ...data, email: username });
  //           Alert.alert("Success!", "Account created and profile secured.");

  //     onSuccessComplete();
  //   } catch (error: any) {
  //     Alert.alert('Registration Error', error.message);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  return {
    step,
    isLoading,
    username,
    setUsername,
    password,
    setPassword,
    otp,
    setOtp,
    profile,
    setProfile,
    initiateRegistration,
    verifyAndSave,
    error,
  };
}
