import { useState, useEffect } from "react";
import { ScrollView, TextInput, TouchableOpacity, Text, View } from "react-native";
import { authService } from "../services/authService";
import { globalStyles, THEME } from "../styles/themeStyles";
import React from "react";

interface ProfileEditScreenProps {
  onBack?: () => void;
}

export default function ProfileEditScreen({ onBack }: ProfileEditScreenProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "", email: "", dob: "", phoneNumber: "", 
    address: "", city: "", pincode: "", aadharcardNo: "", pancardNo: ""
  });

  useEffect(() => {
    // authService.getProfile().then(setProfile);
  }, []);

  const handleSave = async () => {
    // await authService.updateProfile(profile);
    setIsEditing(false);
  };

  return (
    <ScrollView style={{ padding: 20, backgroundColor: THEME.colors.background }}>
      {Object.entries(profile).map(([key, value]) => (
        <View key={key} style={{ marginBottom: 15 }}>
          <Text style={globalStyles.cardLabel}>{key.toUpperCase()}</Text>
          <TextInput
            style={[{ borderColor: isEditing ? THEME.colors.goldPrimary : THEME.colors.textDark }]}
            value={value}
            onChangeText={(val) => setProfile({...profile, [key]: val})}
            editable={isEditing}
          />
        </View>
      ))}
      
      <TouchableOpacity 
        style={globalStyles.glowButton} 
        onPress={() => isEditing ? handleSave() : setIsEditing(true)}
      >
        <Text style={globalStyles.glowButtonText}>{isEditing ? "Save Changes" : "Edit Profile"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}