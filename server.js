const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();
app.use(cors());

// 🔍 Detect platform
function detectPlatform(url){
  if(url.includes("tiktok.com")) return "tiktok";
  if(url.includes("instagram.com")) return "instagram";
  if(url.includes("facebook.com") || url.includes("fb.watch")) return "facebook";
  return "unknown";
}

/* =========================
   🎯 MAIN API
========================= */
app.get("/api/extract", async (req, res) => {
  try {
    const url = req.query.url;

    if(!url){
      return res.json({ success:false, message:"No URL provided" });
    }

    const platform = detectPlatform(url);

    // -------------------------
    // 🎵 TIKTOK
    // -------------------------
    if(platform === "tiktok"){
      const api = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}`;

      const response = await axios.get(api);
      const data = response.data?.data;

      return res.json({
        success: true,
        platform: "tiktok",
        title: data?.title,
        thumbnail: data?.cover,
        video: data?.play,
        download: data?.play
      });
    }

    // -------------------------
    // 📸 INSTAGRAM
    // -------------------------
    if(platform === "instagram"){
      const api = `https://api.sssinstagram.com/v1/info?url=${encodeURIComponent(url)}`;

      const response = await axios.get(api).catch(()=>null);

      const media = response?.data?.media || response?.data?.data;

      return res.json({
        success: true,
        platform: "instagram",
        video: media?.[0]?.url || null,
        image: media?.[0]?.thumbnail || null
      });
    }

    // -------------------------
    // 📘 FACEBOOK
    // -------------------------
    if(platform === "facebook"){
      const api = `https://fdownloader.net/api/ajaxSearch?q=${encodeURIComponent(url)}`;

      const response = await axios.get(api).catch(()=>null);

      return res.json({
        success: true,
        platform: "facebook",
        raw: response?.data || {},
        note: "Facebook extraction depends on third-party response"
      });
    }

    // -------------------------
    // ❌ UNKNOWN
    // -------------------------
    return res.json({
      success:false,
      message:"Unsupported platform"
    });

  } catch (err) {
    res.json({ success:false, error: err.message });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("🚀 Universal Downloader API running");
});
