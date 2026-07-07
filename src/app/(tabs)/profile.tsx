import AsyncStorage from "@react-native-async-storage/async-storage"; // Make sure this is installed
import { signOut } from "aws-amplify/auth";
import { useRouter } from "expo-router";
import React from "react";
import ProfileScreen from "../../screens/ProfileScreen";

export default function ProfileRoute() {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await AsyncStorage.clear();
      await signOut({ global: true });
    } catch (error) {
      console.error("Sign out error", error);
    }
  };

  return (
    <ProfileScreen
      userName="John Doe" // Replace with your actual user state
      onEditProfile={() => router.push("/profile-edit")}
      onSignOut={handleSignOut}
    />
  );
}
