import express from "express";
import bodyParser from "body-parser";

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

app.post("/twilio/sms", (req, res) => {
  const from = req.body.From;
  const body = req.body.Body;

  console.log("SMS from:", from);
  console.log("Message:", body);

  // WhatsApp OTP will be inside body
  res.send("<Response></Response>");
});

app.listen(3000, () => console.log("Twilio webhook running"));
