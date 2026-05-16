import admin from "firebase-admin";
const serviceAccount = require("./entry360-4dfaf-firebase-adminsdk-fbsvc-05c53ad8a1.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
});

export default admin;
