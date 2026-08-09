import Constants, { ExecutionEnvironment } from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { CustomerScheme } from "./customerSchemeService";

const ENABLED_KEY = "taradas.payment-reminders.enabled.v1";

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
let handlerConfigured = false;

async function notificationsModule() {
  if (isExpoGo) return null;
  const Notifications = await import("expo-notifications");
  if (!handlerConfigured) {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
    });
    handlerConfigured = true;
  }
  return Notifications;
}

function nextDueDate(scheme: CustomerScheme) {
  const date = new Date(scheme.enrolled_date);
  const paid = scheme.installments_paid || 0;
  if (scheme.scheme_type === "DAILY") date.setDate(date.getDate() + paid);
  if (scheme.scheme_type === "WEEKLY") date.setDate(date.getDate() + paid * 7);
  if (scheme.scheme_type === "MONTHLY") date.setMonth(date.getMonth() + paid);
  date.setHours(9, 0, 0, 0);
  return date;
}

class NotificationService {
  async isEnabled() { return !isExpoGo && (await SecureStore.getItemAsync(ENABLED_KEY)) === "true"; }

  async addResponseListener(listener: (response: any) => void) {
    const Notifications = await notificationsModule();
    return Notifications?.addNotificationResponseReceivedListener(listener) || null;
  }

  async enable(schemes: CustomerScheme[]) {
    const Notifications = await notificationsModule();
    if (!Notifications) throw new Error("Payment reminders require a development or installed app build. They are unavailable in Expo Go.");
    if (Platform.OS === "android") await Notifications.setNotificationChannelAsync("payment-reminders", { name: "Payment reminders", importance: Notifications.AndroidImportance.HIGH, sound: "default" });
    const permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) throw new Error("Allow notifications in your phone settings to receive payment reminders.");
    await SecureStore.setItemAsync(ENABLED_KEY, "true");
    await this.sync(schemes);
  }

  async disable() {
    await SecureStore.setItemAsync(ENABLED_KEY, "false");
    const Notifications = await notificationsModule();
    await Notifications?.cancelAllScheduledNotificationsAsync();
  }

  async sync(schemes: CustomerScheme[]) {
    if (!(await this.isEnabled())) return;
    const Notifications = await notificationsModule();
    if (!Notifications) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    const active = schemes.filter((scheme) => scheme.status === "ACTIVE" && (scheme.installments_paid || 0) < scheme.total_installments);
    const now = new Date();
    for (const scheme of active) {
      const due = nextDueDate(scheme);
      const overdue = due.getTime() <= now.getTime();
      const triggerDate = overdue ? new Date(Date.now() + 8_000) : due;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: overdue ? "Gold plan payment due" : "Upcoming gold plan payment",
          body: overdue ? `${scheme.scheme_name || "Your gold plan"} has a payment due. Open Taradas to review missed dates.` : `${scheme.scheme_name || "Your gold plan"} payment is due today.`,
          data: { route: "/wallet/scheme-detail", schemeId: scheme._id },
          sound: "default",
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate, channelId: Platform.OS === "android" ? "payment-reminders" : undefined },
      });
    }
  }
}

export default new NotificationService();
