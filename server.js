import express from "express";
import axios from "axios";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors());

const PHONE_NUMBER_ID = "YOUR_PHONE_NUMBER_ID";
const TOKEN = "YOUR_ACCESS_TOKEN";

const otpStore = {};

app.post("/send-otp", async (req, res) => {
  const { mobile } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000);
  otpStore[mobile] = otp;

  await axios.post(
    `https://graph.facebook.com/v17.0/${PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      to: mobile,
      type: "template",
      template: {
        name: "otp_template",
        language: { code: "en" },
        components: [
          {
            type: "body",
            parameters: [{ type: "text", text: otp.toString() }],
          },
        ],
      },
    },
    {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );

  res.json({ success: true });
});

app.post("/verify-otp", (req, res) => {
  const { mobile, otp } = req.body;
  if (otpStore[mobile] == otp) {
    return res.json({ success: true });
  }
  res.json({ success: false });
});

app.listen(5000, () => console.log("Server running on 5000"));
