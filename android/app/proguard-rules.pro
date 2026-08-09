# Add project specific ProGuard rules here.

# React Native & Hermes
-keep class com.facebook.react.** { *; }
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

# AWS Amplify
-keep class com.amplifyframework.** { *; }
-dontwarn com.amplifyframework.**

# Expo Modules
-keep class expo.modules.** { *; }
