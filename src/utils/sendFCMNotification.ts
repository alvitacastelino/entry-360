import admin from "./firebase";

interface SendNotificationParams {
  title: string;
  body: string;
  token: string | undefined;
}

interface SendMulticastNotificationParams {
  title: string;
  body: string;
  tokens: string[] | undefined;
}

export const sendFCMNotification = async ({
  title,
  body,
  token,
}: SendNotificationParams): Promise<void> => {
  if (!token) {
    console.warn("No FCM token provided. Notification skipped.");
    return;
  }

  const message = {
    notification: { title, body },
    token,
  };

  try {
    await admin.messaging().send(message);
  } catch (error) {
    console.error("Error sending single notification:", error);
  }
};

export const sendMulticastFCMNotification = async ({
  title,
  body,
  tokens,
}: SendMulticastNotificationParams): Promise<void> => {
  if (!tokens || tokens.length === 0) {
    console.warn("No FCM tokens provided. Multicast notification skipped.");
    return;
  }

  const message = {
    notification: { title, body },
    tokens,
  };

  try {
    await admin.messaging().sendEachForMulticast(message);
  } catch (error) {
    console.error("Error sending multicast notification:", error);
  }
};
