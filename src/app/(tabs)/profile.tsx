import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { signOut } from "aws-amplify/auth";
import { globalStyles, THEME } from "../../styles/themeStyles";

export default function ProfileHub() {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      // Handle your auth state reset here
    } catch (error) {
      console.error("Sign out error", error);
    }
  };

  return (
    <View style={globalStyles.safeArea}>
      <Text style={globalStyles.greetingText}>My Profile</Text>
      
      <TouchableOpacity 
        style={globalStyles.outlineButton} 
        onPress={() => router.push("/profile-edit")} // Navigates to the slide-in screen
      >
        <Text>Edit Profile Details</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={[globalStyles.glowButton, { marginTop: 20 }]} 
        onPress={handleSignOut}
      >
        <Text style={globalStyles.glowButtonText}>Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}