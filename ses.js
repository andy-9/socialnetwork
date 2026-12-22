const { SESClient, SendEmailCommand } = require("@aws-sdk/client-ses");

let secrets;
if (process.env.NODE_ENV == "production") {
  secrets = process.env;
} else {
  try {
    secrets = require("./secrets");
  } catch (err) {
    secrets = process.env;
  }
}

const ses = new SESClient({
  region: "eu-central-1",
  credentials:
    secrets.AWS_KEY && secrets.AWS_SECRET
      ? {
          accessKeyId: secrets.AWS_KEY,
          secretAccessKey: secrets.AWS_SECRET,
        }
      : undefined,
});

exports.sendEmail = (to, subject, text) => {
  return ses.send(
    new SendEmailCommand({
      Source: "Admin Kite.Inc. <noreply@andreashechler.com>",
      Destination: {
        ToAddresses: [to],
      },
      Message: {
        Subject: {
          Data: subject,
        },
        Body: {
          Text: {
            Data: text,
          },
        },
      },
    }),
  );
};

exports.sendRegistrationNotification = (first, last, email, userId) => {
  const to =
    secrets.REGISTRATION_NOTIFICATION_EMAIL ||
    process.env.REGISTRATION_NOTIFICATION_EMAIL ||
    "info@andreashechler.com";

  if (!to) {
    console.warn(
      "REGISTRATION_NOTIFICATION_EMAIL is not configured; skipping registration notification.",
    );
    return Promise.resolve();
  }

  return exports.sendEmail(
    to,
    "New Kite.Inc registration",
    `A new user has registered for Kite.Inc.\n\nName: ${first} ${last}\nEmail: ${email}\nUser ID: ${userId}`,
  );
};
