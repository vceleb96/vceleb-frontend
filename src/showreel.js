const clips = [
  ["2d-cartoon", "2D Cartoon", "Animation"],
  ["animated-pixie", "Pixie", "Animation"],
  ["drama", "Heist", "Movie scene"],
  ["ghost", "Temple Ghost", "AI film"],
  ["ghost-2", "Ghost Story", "AI film"],
  ["hf-20261120-184841-d43fc4b4-4530-4078-8034-d9b23ac40fe7", "AI Film Study 01", "AI film"],
  ["hf-20261120-185952-bc6f74f0-8d73-471c-9a9b-621d717f43d7", "AI Film Study 02", "AI film"],
  ["hf-20261121-202618-970d9033-3bc5-4af8-a9ea-ca55a6912cd1", "AI Film Study 03", "AI film"],
  ["hf-20261129-122922-a8ed7988-e450-4983-be5d-fa3516a9861a-1", "AI Film Study 04", "AI film"],
  ["hf-20261129-130620-cf512291-6496-415e-b4fd-768530e4bf9e", "AI Film Study 05", "AI film"],
  ["horror", "Horror", "Movie scene"],
  ["jumanji", "Fantasy adventure", "Movie scene"],
  ["noir", "Noir", "Movie scene"],
  ["ramayan", "Indian epic", "Movie scene"],
  ["sci-fi", "Sci-fi", "Movie scene"],
  ["single-shot-bee", "Continuous single take 1", "Camera Movement"],
  ["single-shot-market", "Continuous single take 2", "Camera Movement"],
  ["slow-motion-fight", "High speed fight", "Camera Movement"],
  ["suspense", "Suspense", "AI film"],
  ["tvc-clothing", "Clothing 1", "TVC"],
  ["tvc-ethnic", "Clothing ethnic", "TVC"],
  ["tvc-shoes", "Shoes / Brand", "Animation"],
  ["tvc-sports", "Sports", "TVC"],
  ["upscaled-4k", "Upscaled 4K", "Motion"],
  ["ep-1", "Ep 1", "Vertical series"],
];

const driveVideosBySlug = {
  "ep-1": "1EJ57Yh_NVn9ocoYagstEpzqVlTOm-bUi",
  "ep-2": "10LoHEOs7Mb1fnEJTclcAYwV2aNiJAfka",
  "ep-3": "1ZJ3W8ipuBmiX_NsGEKaS-pfZK_gx-Xjw",
  "ep-4": "1YxeNDuheB-rm6-XSzHxh70pDL6a868rG",
  "stop-motion": "1PQePztQ8KoBSdR5ZZfibCKyMPpmyI5y2",
  "2d-cartoon": "14P5I3rINbXd1ptWelxkfWdcb3KXbi1SJ",
  "animated-pixie": "1kJc5TPZMP3dbUvE4Xm4ihHfa75asZ1nt",
  anime: "1vfwEVe370StDRG7lIPFlfbJbvN-7IyHm",
  "informative-video": "1j1MjMioE2vCPkVsD8YyH4XUtAnZbr8Q-",
  drama: "1hQtcVSuNitPaS66k2vKtx3SY61MhFItQ",
  horror: "1T0EWpGgA_jQgoX95Y83QWVdF1t2dbzi7",
  noir: "1UHeM3LGrQYTDId_jEqiWzQiibMBTFcJu",
  jumanji: "1aFjIjRFa4Mi09d69HW03E7_dqb67m0s1",
  ramayan: "1l6Lhv8z6m8qc8JK42hfUZRKGjTpix8C1",
  "sci-fi": "138qczFYnKjxCcqE9b12jCo3ZnvCCamtU",
  "single-shot-bee": "1jQHBpYnYe5fJg4lNVov2-_58ZRVder2-",
  "single-shot-market": "1aN3p4yFlLwAtdoz5H9Wp8kXsKQ_0mFw9",
  "slow-motion-fight": "1XyOqtjeIVmQiyisV5SOf9g-jjFQSg86F",
  "tvc-clothing": "1OkdijulhN-b4weva25_BLRw9ziUPOmx4",
  "tvc-ethnic": "1QYTG4lPCNGY-nEudIg4aZwWtuFVd-cKN",
  "tvc-shoes": "1nfBp-hiclFcaeUiTYc4LynasFz03lfTx",
  "tvc-sports": "1pJLSvQRAEIgIHRIHwiBKfaQS7-_DWoKM",
};

export const LEGACY_DEFAULT_TITLES = {
  "animated-pixie": "Animated Pixie",
  drama: "Drama",
  jumanji: "Jumanji",
  ramayan: "Ramayan",
  "single-shot-bee": "Single Shot — Bee",
  "single-shot-market": "Single Shot — Market",
  "slow-motion-fight": "Slow Motion Fight",
  "tvc-clothing": "TVC — Clothing",
  "tvc-ethnic": "TVC — Ethnic Wear",
  "tvc-shoes": "TVC — Shoes",
  "tvc-sports": "TVC — Sports",
};

clips.push(
  ["stop-motion", "Stop-motion", "Animation"],
  ["anime", "Anime", "Animation"],
  ["informative-video", "Informative video", "Animation"],
  ["ep-2", "Ep 2", "Vertical series"],
  ["ep-3", "Ep 3", "Vertical series"],
  ["ep-4", "Ep 4", "Vertical series"],
);
export const SHOWREEL = clips.map(([slug, title, type], index) => ({
  id: String(index + 1).padStart(2, "0"),
  slug,
  title,
  type,
  year: slug.startsWith("hf-") ? "2026" : "2025–26",
  video: `./showreel/videos/${slug}.mp4`,
  poster: driveVideosBySlug[slug]
    ? `https://drive.google.com/thumbnail?id=${driveVideosBySlug[slug]}&sz=w1280`
    : `./showreel/posters/${slug}.jpg`,
  driveId: driveVideosBySlug[slug] || null,
  note: "An AI-made moving image from the Vceleb showreel.",
}));

export const PUBLIC_SHOWREEL_CATEGORIES = ["Vertical series", "Animation", "Movie scene", "Camera Movement", "TVC"];
export const SHOWREEL_FILTERS = ["Everything", ...PUBLIC_SHOWREEL_CATEGORIES];
export const SHOWREEL_CATEGORIES = ["Commercial", "AI film", "Animation", "Motion", ...PUBLIC_SHOWREEL_CATEGORIES];
