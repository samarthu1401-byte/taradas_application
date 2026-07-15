import { signOut } from "aws-amplify/auth";
import { useRouter } from "expo-router";
import React from "react";
import { useCustomerContext } from "../../context/CustomerContext";
import ProfileScreen from "../../screens/ProfileScreen";

export default function ProfileRoute() {
  const router = useRouter();
  const { customer } = useCustomerContext();

  const handleSignOut = async () => {
    try {
      await signOut({ global: true });
    } catch (error) {
      console.error("Sign out error", error);
    }
  };

  return (
    <ProfileScreen
      profile={{ name: customer?.name || "Customer", customerId: customer?.customerId, email: customer?.email, phoneNumber: customer?.phoneNumber }}
      onEditProfile={() => router.push("/profile-edit")}
      onSignOut={handleSignOut}
    />
  );
}
