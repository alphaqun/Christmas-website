/**
 * Cấu hình cá nhân của website.
 * Thay các giá trị placeholder tại đây; không cần sửa logic giao diện.
 */
export const siteConfig = {
  ownerName: "Ngô Khoa",
  shortTitle: "Winter Note",
  introTagline: "một góc nhỏ dành cho những điều dễ thương",
  welcomeMessage: "Cảm ơn bạn vì đã ghé xem. Chúc bạn có một mùa Giáng sinh thật ấm áp.",
  jokeMessage: "Đây là một trang web có một mục đích là không có mục đích nào cả =)",
  closingMessage: "chả biết",

  // Bộ đếm dùng chung qua /api/visit. Khi deploy Cloudflare Pages, API lưu visitor ID vào D1.
  // Một lượt ở đây tương đương một trình duyệt/thiết bị đã ghé thăm, không khẳng định danh tính con người.
  visitorCounter: {
    enabled: true,
    endpoint: "/api/visit"
  },

  // Playlist nhạc cá nhân; thêm hoặc đổi bài trong mảng này.
  // Audio trực tiếp: { id, title, artist, type: "audio", src: "assets/music/song.mp3" }
  // YouTube:         { id, title, artist, type: "youtube", videoId: "YOUTUBE_VIDEO_ID" }
  // Có thể trộn cả hai dạng trong cùng playlist.
  musicPlaylist: [
    {id: "01",title: "Nghe như tình yêu",artist: "MCK",type: "youtube",videoId: "L_z9YHX5ous"},
    { id:"02", title:"CẦN GÌ NÓI IU", artist:"Wrxdie", type: "youtube", videoId: "IcNbh3T_tEI"},
    { id:"03", title:"Nghe kể năm 90s", artist:"Ân ngờờ", type: "youtube", videoId: "UjcxBykIQAw"},
    { id:"04", title:"chẳng giống giáng sinh", artist:"Lu", type: "youtube", videoId: "7Bh8FOTNWAE"},
    { id:"05", title:"xmas day, em dau", artist:"KAI ĐINH x PiaLinh x Dangrangto", type: "youtube", videoId: "RQjkqZxQO3E"},
    { id:"06", title:"một bài hát không vui mấy (extended ver.)", artist:"T.R.I, Dangrangto, DONAL", type: "youtube", videoId: "EvPEeSBfB3E"},
    { id:"07", title:"Magnetic", artist:"ILLIT", type: "audio", src: "assets/music/Magnetic.mp3"},
    { id:"08", title:"Lucky Girl Syndrome", artist:"ILLIT", type: "audio", src: "assets/music/lucky.mp3"},
    { id:"09", title:"Em trang trí", artist:"Ngọttttt", type: "audio", src: "assets/music/em trang tri.mp3"},
    { id:"10", title:"THÍCH EM HƠI NHIỀU", artist:"Wren Evans", type: "youtube", videoId: "faSVTByG0LQ"},
    { id:"11", title:"Tò Te Tí", artist:"Wren Evans, itsnk", type: "youtube", videoId: "aCqmdPaTVSg"},
    { id:"12", title:"Cầu Vĩnh Tuy", artist:"Wren Evans, itsnk", type: "youtube", videoId: "A5f0LBEmhVk"},
    { id:"13", title:"BERLIN", artist:"Khoi Vu", type: "youtube", videoId: "6KCff8T5tR0"},
    { id:"14", title:"một bài hát không vui mấy (extended ver.)", artist:"T.R.I, Dangrangto, DONAL", type: "youtube", videoId: "EvPEeSBfB3E"},
    { id:"15", title:"Hẹn em dưới pháo hoa", artist:"Ân Ngờ, Kphuong", type: "youtube", videoId: "1qu1rIBM63M"},
  ],

  profile: {
    displayName: "Ngô Khoa",
    subtitle: "một người mà bạn có thể hoặc không biết",
    avatarUrl: "assets/avatar.jpg", // Đặt ảnh đại diện tại assets/avatar.jpg. 
    links: [
      { platform: "Facebook", label: "Facebook", url: "https://www.facebook.com/khoa.ngo.708297/", icon: "assets/icons/facebook.png"},
      { platform: "TikTok", label: "TikTok", url: "https://www.tiktok.com/@alpha_chan51", icon: "assets/icons/tiktok.png" },
      { platform: "Instagram", label: "Instagram", url: "https://www.instagram.com/alph_uwu/", icon: "assets/icons/instagram.png" },
      { platform: "Locket", label: "Locket", url: "https://locket.cam/alphaqun", icon: "assets/icons/locket.webp" },
      { platform: "csp.vnoi", label: "csp.vnoi", url: "https://csp.vnoi.info/user/Alpha_qun", icon: "assets/icons/vnoi.webp" }
    ]
  },

  // Mở website bằng ?khoa-admin=1 trên trình duyệt của bạn một lần để loại lượt truy cập của chính mình.
  // Dùng ?khoa-admin=0 để bật đếm lại trên trình duyệt đó. Đây là loại trừ cục bộ, không phải xác thực bảo mật.
  adminExclusion: {
    enabled: true,
    queryParam: "khoa-admin",
    storageKey: "christmas-winternote-admin-mode"
  },

  // Các lá thư tải nội dung từ file TXT tương ứng.
  // Thêm file vào assets/facts/ và thêm một mục mới tại đây để thêm thư.
  factLetters: [
    { id: "001", title: "Một điều nho nhỏ về tui", file: "assets/facts/fact-001.txt" },
    { id: "002", title: "Một chuyện ít người biết", file: "assets/facts/fact-002.txt" },
    { id: "003", title: "Thêm một fact nữa", file: "assets/facts/fact-003.txt" }
  ],

  // Khi bạn thêm 14–30 câu, mọi người sẽ nhận cùng một câu trong cùng ngày Việt Nam.
  // Thuật toán ngày dùng Asia/Ho_Chi_Minh và chọn ổn định cho toàn bộ khách truy cập.
  dailyMessages: ["Người ta không khóc vì yếu đuối, người ta khóc vì đã mạnh mẽ quá lâu - Táo","Em không là nàng thơ, anh cũng không còn là nhạc sĩ mộng mơ -Hoàng Dũng","Hãy kết bạn lóc két với tôi =(","Em ơi sư phạm thì đừng, chuyên ams chuyên ngữ anh mừng cho em","đừng chọn csp!","top trang web luyện code, top1:csp.vnoi.info","ngô khoa thích ngoa khô"],

  // Local: server.py ghi nối tiếp vào data/wishes.txt.
  // Cloudflare Pages: /api/wishes ghi vào D1 để dữ liệu dùng chung và bền vững sau deploy.
  // ADMIN_TOKEN chỉ nằm trong secret của hosting, không thêm vào file này.
  anonymousWishFile: {
    enabled: true,
    endpoint: "/api/wishes",
    maxLength: 500,
    cooldownMs: 15000
  },

  treeGame: {
    defaultDecoration: "gold",
    decorations: ["red", "gold", "blue", "green", "star", "candy"]
  },

  simulator: {
    totalLines: 3000,
    linesPerTick: 36,
    tickIntervalMs: 28,
    lineText: "Giáng sinh vui vẻ!"
  }
};
