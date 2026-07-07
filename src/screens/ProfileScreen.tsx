import { ChevronRight, Edit3, LogOut, User } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { profileStyles, THEME } from "../styles/themeStyles"; // Import profileStyles

interface ProfileScreenProps {
  onEditProfile: () => void;
  onSignOut: () => void;
  userName: string;
}

export default function ProfileScreen({
  onEditProfile,
  onSignOut,
  userName,
}: ProfileScreenProps) {
  return (
    <ScrollView
      style={profileStyles.container}
      contentContainerStyle={profileStyles.content}
    >
      <View style={profileStyles.header}>
        <View style={profileStyles.avatarContainer}>
          <User size={40} color={THEME.colors.goldPrimary} />
        </View>
        <Text style={profileStyles.userName}>{userName}</Text>
        <Text style={profileStyles.userSubtitle}>Student Account</Text>
      </View>

      <View style={profileStyles.menuGroup}>
        <TouchableOpacity
          style={profileStyles.menuItem}
          onPress={onEditProfile}
        >
          <View style={profileStyles.menuLeft}>
            <Edit3 size={20} color={THEME.colors.white} />
            <Text style={profileStyles.menuText}>Edit Profile Details</Text>
          </View>
          <ChevronRight size={20} color={THEME.colors.textDark} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={profileStyles.logoutButton} onPress={onSignOut}>
        <LogOut size={20} color="#EF4444" />
        <Text style={profileStyles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
