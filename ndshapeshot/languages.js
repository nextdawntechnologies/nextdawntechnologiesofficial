const languages = {
  "en": {
    "native": "English",
    "name": "ND Shapeshot",
    "meta": "Scan real-world objects into textured 3D models on LiDAR-equipped iPhone Pro and iPad Pro. 100% offline reconstruction, true-scale measurement, and export to USDZ, GLB, glTF, OBJ, STL, and PLY.",
    "language": "Language",
    "navOverview": "Overview",
    "navLab": "3D Lab",
    "navFeatures": "Features",
    "navPrivacy": "Privacy",
    "support": "Support",
    "privacy": "Privacy Policy",
    "eyebrow": "LiDAR 3D Scanner · iPhone Pro & iPad Pro",
    "headline": "Turn real objects into 3D models, right on your device.",
    "intro": "Scan tabletop objects or full-size furniture with LiDAR, reconstruct textured 3D meshes completely offline with RealityKit, and export in six pro formats—no cloud and no account required.",
    "download": "Download on the App Store",
    "soon": "Coming soon to the App Store",
    "tryLab": "Explore 3D Workbench",
    "heroBadges": [
      "100% On-Device",
      "6 Pro Formats",
      "LiDAR True Scale",
      "AR Quick Look"
    ],
    "heroHint": "Drag to orbit · Tap modes below",
    "heroSubjectSmall": "Small Object",
    "heroSubjectLarge": "Large Object",
    "heroModes": {
      "split": "LiDAR Morph",
      "wire": "Wireframe",
      "points": "Point Cloud",
      "solid": "Textured Solid"
    },
    "heroTelemetry": {
      "sensor": "LiDAR + Photogrammetry",
      "status": "On-Device Local Reconstruction",
      "smallDims": "W 9.4 × D 12.1 × H 8.8 cm",
      "largeDims": "W 0.78 × D 0.82 × H 0.86 m"
    },
    "labTitle": "Interactive Mesh & Export Workbench",
    "labBody": "Preview how ND Shapeshot decimates geometry locally and adapts your scan for AR, web, 3D engines, or 3D printing—while preserving outer dimensions and texture alignment.",
    "labDetailLabel": "Detail Level",
    "labDetails": {
      "low": {
        "label": "Low",
        "ratio": "12% tris",
        "desc": "Lightweight mesh for fast previews and mobile web."
      },
      "medium": {
        "label": "Medium",
        "ratio": "40% tris",
        "desc": "Balanced geometry for real-time 3D apps and games."
      },
      "high": {
        "label": "High",
        "ratio": "100% tris",
        "desc": "Full triangles retained. Exports original scan for USDZ."
      }
    },
    "labFormatLabel": "Export Format",
    "labFormats": {
      "usdz": {
        "name": "USDZ",
        "summary": "AR and Quick Look on iPhone, iPad, and Mac. Uses meters with Y up; High exports the original scan.",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "glb": {
        "name": "GLB",
        "summary": "Single self-contained binary file for the web, Blender, and most 3D engines. Meters, Y up.",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "gltf": {
        "name": "glTF",
        "summary": "Separate geometry and lossless PNG textures packaged cleanly for further editing.",
        "unitAxis": false,
        "texture": true,
        "mode": "split"
      },
      "obj": {
        "name": "OBJ",
        "summary": "Universal interchange format bundled with MTL material and PNG texture map.",
        "unitAxis": true,
        "texture": true,
        "mode": "wire"
      },
      "stl": {
        "name": "STL",
        "summary": "Watertight-ready triangle mesh built for 3D printing slicers. Geometry only, no color.",
        "unitAxis": true,
        "texture": false,
        "mode": "clay"
      },
      "ply": {
        "name": "PLY",
        "summary": "Polygon and vertex format tailored for point cloud and mesh processing tools.",
        "unitAxis": true,
        "texture": true,
        "mode": "points"
      }
    },
    "labOptionsTitle": "Export Parameters",
    "labUnit": "Unit",
    "labUnits": {
      "m": "Meters (m)",
      "cm": "Centimeters (cm)",
      "mm": "Millimeters (mm)"
    },
    "labUpAxis": "Up Axis",
    "labAxes": {
      "y": "Y-Up",
      "z": "Z-Up"
    },
    "labTexture": "Include Textures",
    "labTextureYes": "Lossless PNG",
    "labTextureNo": "Geometry Only",
    "labFixedSpec": "Fixed by format spec (m · Y-Up)",
    "labTriangles": "Triangles",
    "labEstSize": "Est. Size",
    "labDimsToggle": "Show LiDAR Dimensions",
    "featuresTitle": "Built for precision, designed for iOS",
    "featuresBody": "Every stage—from multi-pass capture to local mesh decimation—runs natively on Apple silicon with clean iOS ergonomics.",
    "features": [
      {
        "tag": "Small Object",
        "title": "Multi-pass flip scanning",
        "body": "Scan cups, shoes, crafts, or collectibles on a table. Flip the object between passes to capture hidden bases and recesses seamlessly."
      },
      {
        "tag": "Large Object",
        "title": "LiDAR true-scale measurement",
        "body": "Walk around refrigerators, sofas, or cabinets. RoomPlan LiDAR measures true Width, Depth, and Height—and lets you export a dimension-accurate Simplified Model."
      },
      {
        "tag": "Capture Control",
        "title": "Auto capture + manual detail shots",
        "body": "Steady your device during automatic capture and tap the shutter to shoot extra detail frames, with live guidance for lighting and surface texture."
      },
      {
        "tag": "On-Device Engine",
        "title": "High-sensitivity local reconstruction",
        "body": "Powered by Apple RealityKit PhotogrammetrySession directly on your device. Raw photos and checkpoints are cleaned up automatically after saving."
      },
      {
        "tag": "Preview & AR",
        "title": "3D viewer & AR Quick Look",
        "body": "Inspect every scan in an interactive 3D library, check storage size and measurements, and drop models straight into your room with AR Quick Look."
      },
      {
        "tag": "Export Pipeline",
        "title": "Smart local mesh decimation",
        "body": "Reduce triangle counts locally while safeguarding outer dimensions and UV texture orientation across USDZ, GLB, glTF, OBJ, STL, and PLY."
      }
    ],
    "privacyTitle": "Your scans never leave your device",
    "privacyBody": "ND Shapeshot runs 100% offline. No account sign-in, no cloud processing, no iCloud upload of your models, and zero ads or third-party trackers.",
    "pipelinePerimeter": "iPhone / iPad Local Sandbox · Zero Network",
    "pipelineOutside": "No Servers · No Cloud Upload · No Tracking",
    "pipelineSteps": [
      [
        "LiDAR & Camera",
        "Local capture only"
      ],
      [
        "Photogrammetry",
        "Offline RealityKit"
      ],
      [
        "Auto-Cleanup",
        "Raw photos removed"
      ],
      [
        "Local Library",
        "Only model.usdz saved"
      ],
      [
        "Offline Export",
        "You choose when to share"
      ]
    ],
    "privacyCards": [
      [
        "Automatic photo cleanup",
        "Once reconstruction finishes and saves model.usdz, original capture photos and intermediate checkpoints are automatically deleted to save space."
      ],
      [
        "No cloud sync or backups",
        "Scanned models live strictly in the local app sandbox and are excluded from iCloud sync and cloud backups. Deleting a model removes it permanently."
      ],
      [
        "Local-only diagnostic logs",
        "Diagnostic logs keep only technical status (7 days, 10 MB max) with zero model names, photos, or location—and never leave your device unless you export them."
      ]
    ],
    "deviceNote": "Requires iOS 18 or later and a LiDAR-equipped iPhone Pro or iPad Pro.",
    "facts": [
      "100% Offline",
      "No Account",
      "6 Export Formats",
      "LiDAR iPhone Pro & iPad Pro"
    ],
    "supportTitle": "Support",
    "supportLead": "Answers to common questions about scanning, LiDAR measurement, export formats, storage, and diagnostics in ND Shapeshot.",
    "faq": [
      [
        "Which devices are supported?",
        "ND Shapeshot requires iOS 18 or later and a LiDAR-equipped iPhone Pro or iPad Pro. Devices without a LiDAR Scanner cannot run 3D object capture."
      ],
      [
        "What is the difference between Small Object and Large Object scanning?",
        "Small Object mode is for tabletop items you can pick up and flip (such as cups, shoes, or toys) across multiple passes for a complete model. Large Object mode is for stationary items (such as refrigerators, sofas, or cabinets) where you walk around the object and can measure true Width, Depth, and Height with LiDAR (RoomPlan)."
      ],
      [
        "How do I get the sharpest scan and textures?",
        "Move slowly around the object in soft, even lighting. Capture one full orbit first, then change height to shoot the top or recesses. Keep overlapping textured areas between frames, and avoid glossy, transparent, or plain featureless surfaces. During auto capture, steady your device and tap the camera icon in the navigation bar to shoot extra detail frames."
      ],
      [
        "Does ND Shapeshot work completely offline?",
        "Yes. Scanning, LiDAR measurement, RealityKit photogrammetry reconstruction, 3D preview, mesh decimation, and format export all run 100% locally on your device."
      ],
      [
        "Which 3D formats and options can I export?",
        "You can export USDZ, GLB, glTF, OBJ (with MTL and texture), STL (geometry for 3D printing), and PLY. You can choose Detail (High, Medium, Low), Model Type (Scanned Model or Simplified Model for measured large objects), Units (m, cm, mm) and Up Axis (Y or Z) for OBJ/STL/PLY, and whether to include textures."
      ],
      [
        "Why are exported GLB, glTF, OBJ, or PLY files sometimes larger than USDZ?",
        "To avoid lossy recompression, ND Shapeshot writes the decoded base color texture as lossless PNG for GLB, glTF, OBJ, and PLY. If you want the original Apple materials and smallest native file, choose USDZ at High detail."
      ],
      [
        "How does ND Shapeshot manage storage on my device?",
        "Once reconstruction completes and saves model.usdz, ND Shapeshot automatically deletes the raw capture photos and intermediate checkpoints. Only the final 3D model and basic scan record stay on your device."
      ],
      [
        "How do I change the app language?",
        "Open Settings › Language inside ND Shapeshot. By default it follows your system language (falling back to English if unsupported), or you can switch instantly among English, Simplified Chinese, Traditional Chinese, Spanish, Japanese, Korean, and Russian."
      ],
      [
        "How do I share diagnostic logs or request a refund?",
        "If you encounter a crash or issue, you can export local diagnostic logs in Settings › Export Diagnostic Logs and attach them to your email. App Store billing and refunds are handled directly by Apple at reportaproblem.apple.com."
      ]
    ],
    "contact": "Send Feedback & Contact",
    "contactBody": "Have a question, bug report, or feature idea? Email us with your device model and iOS version—you can also attach diagnostic logs exported from Settings.",
    "openMail": "Send Email",
    "copyEmail": "Copy Email",
    "copiedEmail": "Email Copied",
    "privacyHeroTitle": "Your data always stays on your device",
    "privacyHeroLead": "ND Shapeshot is a completely offline 3D scanning tool. No account required, no personal data collected, and no ads or third-party tracking.",
    "updated": "Last updated: December 19, 2026",
    "policy": [
      [
        "Camera & Scan Data",
        [
          "Camera and LiDAR permissions are used strictly to capture object surfaces and measure real-world dimensions.",
          "All photos, depth data, and 3D reconstruction are processed completely offline on your device using Apple system frameworks (RealityKit and RoomPlan). Nothing is ever uploaded to any server.",
          "After a model is created and saved, the original capture photos and intermediate reconstruction files are automatically deleted. Only the final 3D model and basic scan record remain on your device."
        ]
      ],
      [
        "Model Storage & Backups",
        [
          "All scanned models and records are stored locally in the app sandbox on your device. They are not synced to iCloud or any third-party cloud, and are excluded from system cloud backups.",
          "You can rename, export, or delete any model in your library at any time. Deleting a model or uninstalling the app permanently removes those files from your device and cannot be undone."
        ]
      ],
      [
        "Exports & Sharing",
        [
          "Format conversion, mesh decimation, and texture processing happen entirely on your device. Exported files only leave ND Shapeshot when you explicitly save or send them through the system Share Sheet.",
          "Temporary files created during export are automatically cleaned up once the Share Sheet closes."
        ]
      ],
      [
        "Diagnostic Logs",
        [
          "To help troubleshoot issues, the app stores up to 7 days of local runtime logs and system crash/hang reports (MetricKit), capped at 10 MB total and excluded from cloud backups.",
          "Diagnostic logs contain only technical information such as device model, OS version, memory, and runtime state—never model names, photos, location, or personal content.",
          "Logs are never sent automatically. You can view, manually export, or clear all logs anytime in Settings."
        ]
      ],
      [
        "App Store & External Actions",
        [
          "Any optional in-app transactions or restores are handled directly by Apple App Store (StoreKit). NextDawn Technologies never accesses or stores your payment details or Apple Account information.",
          "When you tap Send Feedback or Rate Us, the app opens your system Mail app or the App Store; subsequent emails or reviews are handled by your mail provider or Apple."
        ]
      ],
      [
        "Contact Us",
        [
          "If you have any questions about data and privacy in ND Shapeshot, please contact NextDawn Technologies at nextdawntechnologies@gmail.com."
        ]
      ]
    ],
    "footerCopy": "© 2026 NextDawn Technologies · ND Shapeshot",
    "footerLinks": {
      "home": "Overview",
      "support": "Support",
      "privacy": "Privacy Policy"
    },
    "ctaTitle": "Start scanning in 3D on iPhone Pro & iPad Pro"
  },
  "zh-Hans": {
    "native": "简体中文",
    "name": "ND Shapeshot",
    "meta": "用带 LiDAR 的 iPhone Pro / iPad Pro 扫描真实物体，在设备本地离线生成带贴图的 3D 模型，并导出 USDZ、GLB、glTF、OBJ、STL、PLY 格式。",
    "language": "语言",
    "navOverview": "概览",
    "navLab": "3D 工作台",
    "navFeatures": "功能",
    "navPrivacy": "隐私",
    "support": "技术支持",
    "privacy": "数据与隐私",
    "eyebrow": "LiDAR 3D 扫描建模 · iPhone Pro & iPad Pro",
    "headline": "把真实物体扫进手机，本机生成 3D 模型。",
    "intro": "用 LiDAR 扫描桌面小物体或大型家具，通过 RealityKit 在设备本地离线重建带贴图的 3D 网格，支持 6 种主流格式导出——不联网、免登录。",
    "download": "在 App Store 下载",
    "soon": "即将上架 App Store",
    "tryLab": "体验 3D 工作台",
    "heroBadges": [
      "100% 本地离线",
      "6 种专业格式",
      "LiDAR 真实尺寸",
      "AR 快速查看"
    ],
    "heroHint": "拖动旋转 3D 模型 · 点击切换视图",
    "heroSubjectSmall": "小物体",
    "heroSubjectLarge": "大物体",
    "heroModes": {
      "split": "LiDAR 融合",
      "wire": "网格线框",
      "points": "点云视图",
      "solid": "实景贴图"
    },
    "heroTelemetry": {
      "sensor": "LiDAR + 摄影测量",
      "status": "本机离线三维重建",
      "smallDims": "宽 9.4 × 深 12.1 × 高 8.8 cm",
      "largeDims": "宽 0.78 × 深 0.82 × 高 0.86 m"
    },
    "labTitle": "交互式减面与导出工作台",
    "labBody": "实时预览 ND Shapeshot 的本地网格减面与格式转换能力，保护外部尺寸与贴图方向，直接适配 AR、网页、3D 引擎与 3D 打印。",
    "labDetailLabel": "精细度",
    "labDetails": {
      "low": {
        "label": "低",
        "ratio": "12% 面数",
        "desc": "轻量网格，适合快速预览与移动端展示。"
      },
      "medium": {
        "label": "中",
        "ratio": "40% 面数",
        "desc": "兼顾细节与体积，适合实时 3D 与游戏引擎。"
      },
      "high": {
        "label": "高",
        "ratio": "100% 面数",
        "desc": "保留全部三角形；USDZ 直接导出原始扫描。"
      }
    },
    "labFormatLabel": "导出格式",
    "labFormats": {
      "usdz": {
        "name": "USDZ",
        "summary": "iPhone、iPad、Mac 上的 AR 和“快速查看”。使用米和 Y 轴向上，选高精细度可导出原始扫描文件。",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "glb": {
        "name": "GLB",
        "summary": "单个二进制文件，适用于网页、Blender 和多数 3D 引擎。标准米制、Y 轴向上。",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "gltf": {
        "name": "glTF",
        "summary": "模型与无损 PNG 贴图分开存放并打包，便于在 3D 软件中进一步编辑。",
        "unitAxis": false,
        "texture": true,
        "mode": "split"
      },
      "obj": {
        "name": "OBJ",
        "summary": "最通用的 3D 交换格式，附带 MTL 材质文件与无损 PNG 贴图。",
        "unitAxis": true,
        "texture": true,
        "mode": "wire"
      },
      "stl": {
        "name": "STL",
        "summary": "专为 3D 打印切片软件准备的纯几何三角网格，不含颜色贴图。",
        "unitAxis": true,
        "texture": false,
        "mode": "clay"
      },
      "ply": {
        "name": "PLY",
        "summary": "适用于点云分析与网格后处理软件的多边形/顶点格式。",
        "unitAxis": true,
        "texture": true,
        "mode": "points"
      }
    },
    "labOptionsTitle": "导出参数",
    "labUnit": "单位",
    "labUnits": {
      "m": "米 (m)",
      "cm": "厘米 (cm)",
      "mm": "毫米 (mm)"
    },
    "labUpAxis": "向上的轴",
    "labAxes": {
      "y": "Y 轴",
      "z": "Z 轴"
    },
    "labTexture": "包含贴图",
    "labTextureYes": "无损 PNG",
    "labTextureNo": "仅几何网格",
    "labFixedSpec": "由格式规范固定（米 · Y 轴向上）",
    "labTriangles": "三角面数",
    "labEstSize": "预估体积",
    "labDimsToggle": "显示 LiDAR 尺寸标注",
    "featuresTitle": "为精准扫描而生，遵循原生 iOS 体验",
    "featuresBody": "从多圈拍摄、LiDAR 尺寸校准到本地减面导出，每一步都在设备端高效完成。",
    "features": [
      {
        "tag": "小物体扫描",
        "title": "支持翻转的多圈拍摄",
        "body": "适用于杯子、鞋、手办等可拿起翻转的桌面物体。拍摄多圈并翻转物体，完整捕捉底部与凹槽细节。"
      },
      {
        "tag": "大物体扫描",
        "title": "LiDAR 真实尺寸测量",
        "body": "绕冰箱、沙发、柜子走一圈完成建模，借助 RoomPlan 测得真实宽、深、高，并支持按实测尺寸导出简化模型。"
      },
      {
        "tag": "拍摄控制",
        "title": "自动拍摄 + 局部补拍",
        "body": "自动拍摄期间可稳住设备，点导航栏相机图标随时补拍局部细节，并实时提示光线与表面纹理状态。"
      },
      {
        "tag": "本机重建",
        "title": "高灵敏度离线摄影测量",
        "body": "基于系统 RealityKit PhotogrammetrySession 在设备本地重建。模型保存后自动清理原始照片与重建检查点。"
      },
      {
        "tag": "预览与 AR",
        "title": "3D 模型库与 AR 查看",
        "body": "在模型库中随时旋转检视、查看体积与实测尺寸，并通过系统 AR 快速查看将模型放进真实空间。"
      },
      {
        "tag": "灵活导出",
        "title": "本地减面与多格式转换",
        "body": "本地减面同时保护外部尺寸与贴图方向，支持自定义单位、向上坐标轴与是否包含贴图，一键分享导出。"
      }
    ],
    "privacyTitle": "你的数据始终留在你的设备上",
    "privacyBody": "ND Shapeshot 是一款完全离线运行的 3D 扫描工具。无需注册账号，不上传任何照片或模型，不纳入云备份，也不含任何广告或第三方追踪。",
    "pipelinePerimeter": "iPhone / iPad 本地沙盒 · 零网络依赖",
    "pipelineOutside": "无服务器 · 无云端同步 · 无追踪",
    "pipelineSteps": [
      [
        "相机与 LiDAR",
        "仅本机采集"
      ],
      [
        "摄影测量重建",
        "离线 RealityKit"
      ],
      [
        "自动清理缓存",
        "删除原始照片"
      ],
      [
        "本地模型库",
        "仅留 model.usdz"
      ],
      [
        "本地离线导出",
        "由你主动分享"
      ]
    ],
    "privacyCards": [
      [
        "自动清理原始照片",
        "模型生成并保存 model.usdz 后，拍摄产生的原始照片与重建中间文件会自动删除，避免占用多余存储空间。"
      ],
      [
        "不上传、不纳入云备份",
        "所有扫描模型和记录均保存在本机应用沙盒中，不同步至 iCloud 或云端。删除模型或卸载 App 即永久移除。"
      ],
      [
        "本地可控的诊断日志",
        "本机最多保留 7 天、10 MB 运行与闪退日志，不含模型名称、照片或位置，绝不自动发送，可随时查看或清除。"
      ]
    ],
    "deviceNote": "需要 iOS 18 及以上系统，以及配备 LiDAR 扫描仪的 iPhone Pro 或 iPad Pro。",
    "facts": [
      "100% 本地离线",
      "无需账号",
      "6 种导出格式",
      "支持带 LiDAR 的 iPhone Pro / iPad Pro"
    ],
    "supportTitle": "技术支持",
    "supportLead": "关于 ND Shapeshot 拍摄技巧、LiDAR 测量、导出格式、存储与日志的常见问题解答。",
    "faq": [
      [
        "支持哪些设备？",
        "需要运行 iOS 18 及以上系统的带 LiDAR 扫描仪的 iPhone Pro 或 iPad Pro。未配备 LiDAR 的设备无法进行 3D 扫描。"
      ],
      [
        "小物体扫描和大物体扫描有什么区别？",
        "小物体适合放在桌上能拿起、翻转的物体（如杯子、鞋、玩具），可翻转拍摄多圈以获得最完整的 3D 模型；大物体适合冰箱、沙发、柜子等搬不动的物体，绕行拍摄并可用 LiDAR（RoomPlan）测量真实宽、深、高。"
      ],
      [
        "怎样拍出更清晰的模型与贴图？",
        "在柔和、均匀的光线下绕物体慢慢移动。先拍一整圈，再改变高度拍顶部或凹槽，保持前后画面有共同纹理，避开强反光、透明或纯色无纹理表面。自动拍摄期间可稳住设备，点导航栏相机图标补拍局部细节。"
      ],
      [
        "断网或飞行模式下也能正常使用吗？",
        "可以。扫描、LiDAR 尺寸测量、RealityKit 本地重建、3D 预览、减面和格式导出全部在设备本地离线完成。"
      ],
      [
        "支持导出哪些格式和选项？",
        "支持 USDZ、GLB、glTF、OBJ（+MTL+贴图）、STL（用于 3D 打印，不含颜色）和 PLY。可选精细度（高、中、低）、扫描模型或简化模型、单位（米/厘米/毫米）、向上的轴（Y/Z 轴）以及是否包含贴图。"
      ],
      [
        "为什么导出的 GLB、glTF、OBJ、PLY 文件有时比 USDZ 大？",
        "为保证画质，GLB、glTF、OBJ 和 PLY 会使用无损 PNG 保存解码后的基础颜色贴图，因此文件可能变大。如需保留原始材质与紧凑体积，请选择 USDZ 高精细度。"
      ],
      [
        "扫描文件会占用很多手机空间吗？",
        "每次扫描仅保存系统重建的 model.usdz 和基本记录。保存成功后，App 会自动清理原始照片和重建检查点，避免多余占用。"
      ],
      [
        "如何切换应用界面语言？",
        "在 App 的“设置 → 语言”中随时切换并即时生效，支持跟随系统以及 English、简体中文、繁體中文、Español、日本語、한국어、Русский。"
      ],
      [
        "如何反馈问题或申请退款？",
        "如遇闪退或异常，可在“设置 → 导出诊断日志”导出本地日志并作为附件发邮件给我们。App Store 扣款与退款由 Apple 在 reportaproblem.apple.com 统一处理。"
      ]
    ],
    "contact": "发送反馈与联系我们",
    "contactBody": "如遇问题、崩溃或功能建议，欢迎发邮件告诉我们，建议附上设备型号与系统版本，也可以先在设置中导出诊断日志作为附件发送。",
    "openMail": "发送到邮箱",
    "copyEmail": "复制邮箱",
    "copiedEmail": "已复制邮箱",
    "privacyHeroTitle": "你的数据始终留在你的设备上",
    "privacyHeroLead": "ND Shapeshot 是一款完全离线运行的 3D 扫描工具。无需注册账号，不收集个人身份信息，也不含任何广告或第三方追踪。",
    "updated": "最后更新：2026 年 12 月 19 日",
    "policy": [
      [
        "相机与扫描数据",
        [
          "相机与 LiDAR 权限仅用于拍摄物体表面和测量真实尺寸。",
          "所有照片、深度信息与三维重建均通过系统框架（RealityKit 与 RoomPlan）在这台设备上离线完成，不会上传到任何服务器。",
          "模型生成并保存后，拍摄产生的原始照片与重建中间文件会自动删除，本机仅保留最终的 3D 模型和基本记录。"
        ]
      ],
      [
        "模型存储与备份",
        [
          "所有扫描模型和记录均保存在本机应用沙盒目录中，不会同步至 iCloud 或其他云端，也不纳入系统云备份。",
          "你可以随时在模型库中重命名、导出或删除任意模型。删除模型或卸载 App 后，相关文件会从设备永久移除且无法恢复。"
        ]
      ],
      [
        "导出与分享",
        [
          "模型格式转换、减面与贴图处理均在设备本地执行。只有当你主动通过系统分享面板保存或发送时，导出文件才会离开本 App。",
          "分享面板关闭后，导出过程中产生的临时文件会自动清理。"
        ]
      ],
      [
        "诊断日志",
        [
          "为便于排查异常，App 会在本机保存最近 7 天的运行记录及系统提供的闪退和卡顿报告（MetricKit），总容量上限为 10 MB，不纳入云备份。",
          "诊断日志仅包含设备型号、系统版本、内存和运行状态等技术信息，不记录模型名称、照片、位置或其他个人内容。",
          "日志绝不会自动发送。你可以随时在“设置”中查看、手动导出，或一键全部清除。"
        ]
      ],
      [
        "App Store 与外部跳转",
        [
          "涉及 App Store 的相关操作均由 Apple（StoreKit）直接处理，开发者无法获取或存储你的付款信息与 Apple 账号信息。",
          "当你主动点击“发送反馈”或“给我们评分”时，App 会调用系统的邮件 App 或 App Store，后续邮件发送或商店评价分别由你的邮件服务商或 Apple 处理。"
        ]
      ],
      [
        "联系我们",
        [
          "如果你对数据与隐私有任何疑问，欢迎随时联系 NextDawn Technologies：nextdawntechnologies@gmail.com。"
        ]
      ]
    ],
    "footerCopy": "© 2026 NextDawn Technologies · ND Shapeshot",
    "footerLinks": {
      "home": "概览",
      "support": "技术支持",
      "privacy": "数据与隐私"
    },
    "ctaTitle": "在 iPhone Pro 与 iPad Pro 上开启 3D 扫描"
  },
  "zh-Hant": {
    "native": "繁體中文",
    "name": "ND Shapeshot",
    "meta": "使用配備 LiDAR 的 iPhone Pro / iPad Pro 掃描真實物體，在裝置本機離線產生附材質貼圖的 3D 模型，並輸出為 USDZ、GLB、glTF、OBJ、STL、PLY 格式。",
    "language": "語言",
    "navOverview": "概覽",
    "navLab": "3D 工作台",
    "navFeatures": "功能",
    "navPrivacy": "隱私權",
    "support": "支援服務",
    "privacy": "資料與隱私權",
    "eyebrow": "LiDAR 3D 掃描建模 · iPhone Pro & iPad Pro",
    "headline": "將真實物體掃進裝置，本機產生 3D 模型。",
    "intro": "以 LiDAR 掃描桌面小型物體或大型家具，透過 RealityKit 在裝置上完全離線重建 3D 網格與材質貼圖，並輸出 6 種專業格式——免聯網、免帳號。",
    "download": "於 App Store 下載",
    "soon": "即將在 App Store 上架",
    "tryLab": "體驗 3D 工作台",
    "heroBadges": [
      "100% 本機離線",
      "6 種專業格式",
      "LiDAR 真實尺寸",
      "以 AR 檢視"
    ],
    "heroHint": "拖曳旋轉 3D 模型 · 點選切換視圖",
    "heroSubjectSmall": "小型物體",
    "heroSubjectLarge": "大型物體",
    "heroModes": {
      "split": "LiDAR 融合",
      "wire": "網格線框",
      "points": "點雲檢視",
      "solid": "實景貼圖"
    },
    "heroTelemetry": {
      "sensor": "LiDAR + 攝影測量",
      "status": "本機離線三維重建",
      "smallDims": "寬 9.4 × 深 12.1 × 高 8.8 cm",
      "largeDims": "寬 0.78 × 深 0.82 × 高 0.86 m"
    },
    "labTitle": "互動式減面與輸出工作台",
    "labBody": "即時預覽 ND Shapeshot 的本機網格減面與格式轉換能力，兼顧外部尺寸與材質貼圖方向，直接銜接 AR、網頁、3D 引擎與 3D 列印。",
    "labDetailLabel": "精細度",
    "labDetails": {
      "low": {
        "label": "低",
        "ratio": "12% 面數",
        "desc": "輕量網格，適合快速預覽與行動網頁。"
      },
      "medium": {
        "label": "中",
        "ratio": "40% 面數",
        "desc": "兼顧細節與檔案大小，適合即時 3D 應用。"
      },
      "high": {
        "label": "高",
        "ratio": "100% 面數",
        "desc": "保留全部三角形；USDZ 直接輸出原始掃描檔。"
      }
    },
    "labFormatLabel": "輸出格式",
    "labFormats": {
      "usdz": {
        "name": "USDZ",
        "summary": "iPhone、iPad、Mac 上的 AR 與「快速查看」。使用公尺與 Y 軸朝上，選擇高精細度可輸出原始掃描檔。",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "glb": {
        "name": "GLB",
        "summary": "單一二進位檔案，適用於網頁、Blender 與多數 3D 引擎。標準公尺、Y 軸朝上。",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "gltf": {
        "name": "glTF",
        "summary": "模型與無損 PNG 材質貼圖分開存放並打包，便於後續編輯。",
        "unitAxis": false,
        "texture": true,
        "mode": "split"
      },
      "obj": {
        "name": "OBJ",
        "summary": "最通用的 3D 交換格式，隨附 MTL 材質與 PNG 材質貼圖。",
        "unitAxis": true,
        "texture": true,
        "mode": "wire"
      },
      "stl": {
        "name": "STL",
        "summary": "專為 3D 列印切片軟體打造的純幾何網格，不含顏色。",
        "unitAxis": true,
        "texture": false,
        "mode": "clay"
      },
      "ply": {
        "name": "PLY",
        "summary": "適用於點雲與網格後處理軟體的多邊形／頂點格式。",
        "unitAxis": true,
        "texture": true,
        "mode": "points"
      }
    },
    "labOptionsTitle": "輸出選項",
    "labUnit": "單位",
    "labUnits": {
      "m": "公尺 (m)",
      "cm": "公分 (cm)",
      "mm": "公釐 (mm)"
    },
    "labUpAxis": "朝上的軸",
    "labAxes": {
      "y": "Y 軸",
      "z": "Z 軸"
    },
    "labTexture": "包含材質貼圖",
    "labTextureYes": "無損 PNG",
    "labTextureNo": "僅幾何網格",
    "labFixedSpec": "由格式規範固定（公尺 · Y 軸朝上）",
    "labTriangles": "三角面數",
    "labEstSize": "預估大小",
    "labDimsToggle": "顯示 LiDAR 尺寸標註",
    "featuresTitle": "為精準掃描而生，原生 iOS 質感",
    "featuresBody": "從多圈拍攝、LiDAR 尺寸校準到本機減面輸出，每個步驟都在裝置端流暢完成。",
    "features": [
      {
        "tag": "小型物體",
        "title": "支援翻轉的多圈掃描",
        "body": "適合杯子、鞋、玩具等可在桌上拿起翻轉的物體。翻轉並拍攝多圈，完整捕捉底部與凹槽。"
      },
      {
        "tag": "大型物體",
        "title": "LiDAR 真實尺寸測量",
        "body": "繞行冰箱、沙發、櫃子等固定物體完成建模，透過 RoomPlan 測量真實寬、深、高，並可輸出簡化模型。"
      },
      {
        "tag": "拍攝控制",
        "title": "自動拍攝＋局部補拍細節",
        "body": "自動拍攝期間穩住裝置即可點按相機圖示補拍細節，同時提供光線與表面紋理的即時提示。"
      },
      {
        "tag": "本機引擎",
        "title": "高靈敏度離線重建",
        "body": "透過系統 RealityKit PhotogrammetrySession 在裝置本機重建，儲存後自動清理原始照片與暫存檢查點。"
      },
      {
        "tag": "預覽與 AR",
        "title": "3D 模型庫與以 AR 檢視",
        "body": "在模型庫中隨時旋轉檢視、檢視佔用空間與測量結果，並透過「快速查看」將模型放進真實空間。"
      },
      {
        "tag": "輸出流程",
        "title": "本機智慧減面與格式轉換",
        "body": "本機減面時保護外部尺寸與貼圖方向，支援自訂單位、朝上的軸與材質貼圖開關，一鍵分享輸出。"
      }
    ],
    "privacyTitle": "你的資料始終留在你的裝置上",
    "privacyBody": "ND Shapeshot 是一款完全離線運作的 3D 掃描工具。無需註冊帳號，不收集個人身分資訊，也不含任何廣告或第三方追蹤。",
    "pipelinePerimeter": "iPhone / iPad 本機沙盒 · 零網路需求",
    "pipelineOutside": "無伺服器 · 無雲端同步 · 無追蹤",
    "pipelineSteps": [
      [
        "相機與 LiDAR",
        "僅本機擷取"
      ],
      [
        "攝影測量重建",
        "離線 RealityKit"
      ],
      [
        "自動清理快取",
        "移除原始照片"
      ],
      [
        "本機模型庫",
        "僅留 model.usdz"
      ],
      [
        "本機離線輸出",
        "由你主動分享"
      ]
    ],
    "privacyCards": [
      [
        "自動清理原始照片",
        "模型產生並儲存 model.usdz 後，拍攝產生的原始照片與重建中介檔案會自動刪除，節省儲存空間。"
      ],
      [
        "不納入雲端備份",
        "所有掃描模型與記錄皆儲存在本機 App 沙盒目錄中，不會同步至 iCloud 或納入雲端備份。刪除即永久移除。"
      ],
      [
        "本機可控的診斷記錄",
        "本機保留最近 7 天、上限 10 MB 的技術記錄與閃退報告，不含模型名稱、照片或位置，絕不自動傳送。"
      ]
    ],
    "deviceNote": "需要 iOS 18 或以上版本，以及配備 LiDAR 光學雷達掃描儀的 iPhone Pro 或 iPad Pro。",
    "facts": [
      "100% 本機離線",
      "無需帳號",
      "6 種輸出格式",
      "支援 LiDAR iPhone Pro / iPad Pro"
    ],
    "supportTitle": "支援服務",
    "supportLead": "關於 ND Shapeshot 掃描技巧、LiDAR 測量、輸出格式、儲存空間與記錄的常見問題。",
    "faq": [
      [
        "支援哪些裝置？",
        "需要執行 iOS 18 或以上版本、且配備 LiDAR 掃描儀的 iPhone Pro 或 iPad Pro。未配備 LiDAR 的裝置無法執行 3D 掃描。"
      ],
      [
        "小型物體與大型物體掃描有何差別？",
        "小型物體適用於桌上可拿起翻轉的物品（如杯子、鞋、玩具），可翻轉拍攝多圈獲得最完整的模型；大型物體適用於冰箱、沙發、櫃子等搬不動的物品，可繞行拍攝並以 LiDAR（RoomPlan）測量真實寬、深、高。"
      ],
      [
        "如何拍出更精細的模型與貼圖？",
        "請在柔和均勻的光線下緩慢繞行物體，先拍完一整圈再改變高度拍攝頂部或凹槽，保持前後畫面有共同紋理，避開反光、透明或純色無紋理表面。自動拍攝期間可穩住裝置並點選相機圖示補拍細節。"
      ],
      [
        "離線或飛航模式也能使用嗎？",
        "可以。掃描、LiDAR 測量、RealityKit 本機重建、3D 預覽、減面與格式輸出皆 100% 在裝置本機完成。"
      ],
      [
        "支援哪些輸出格式與選項？",
        "支援 USDZ、GLB、glTF、OBJ（含 MTL 與貼圖）、STL（3D 列印用，不含顏色）與 PLY。可選擇精細度（高、中、低）、掃描模型或簡化模型、單位（公尺／公分／公釐）、朝上的軸（Y／Z 軸）與是否包含材質貼圖。"
      ],
      [
        "為何輸出的 GLB、glTF、OBJ、PLY 檔案有時比 USDZ 大？",
        "GLB、glTF、OBJ 與 PLY 會以無損 PNG 儲存解碼後的基礎顏色貼圖，因此檔案可能較大。若需保留原始材質，請選擇 USDZ 高精細度。"
      ],
      [
        "掃描檔案會佔用很多儲存空間嗎？",
        "每次掃描僅保留系統重建的 model.usdz 與基本記錄。儲存成功後，App 會自動清除原始照片與重建中介檔案。"
      ],
      [
        "如何變更 App 語言？",
        "前往「設定 → 語言」即可即時切換，支援跟隨系統與 English、简体中文、繁體中文、Español、日本語、한국어、Русский。"
      ],
      [
        "如何傳送診斷記錄或申請退款？",
        "若遇到問題，可於「設定 → 輸出診斷記錄」將本機記錄作為附件寄給我們。App Store 帳單與退款由 Apple 於 reportaproblem.apple.com 處理。"
      ]
    ],
    "contact": "傳送意見回饋與聯絡我們",
    "contactBody": "若遇到問題、閃退或有功能建議，歡迎來信並附上裝置型號與系統版本，也可先於設定中輸出診斷記錄作為附件。",
    "openMail": "傳送電子郵件",
    "copyEmail": "拷貝電子郵件",
    "copiedEmail": "已拷貝電子郵件",
    "privacyHeroTitle": "你的資料始終留在你的裝置上",
    "privacyHeroLead": "ND Shapeshot 是一款完全離線運作的 3D 掃描工具。無需註冊帳號，不收集個人身分資訊，也不含任何廣告或第三方追蹤。",
    "updated": "最後更新：2026 年 12 月 19 日",
    "policy": [
      [
        "相機與掃描資料",
        [
          "相機與 LiDAR 權限僅用於拍攝物體表面與測量真實尺寸。",
          "所有照片、深度資訊與三維重建皆透過系統框架（RealityKit 與 RoomPlan）在此裝置上離線完成，不會上傳至任何伺服器。",
          "模型產生並儲存後，拍攝產生的原始照片與重建中介檔案會自動刪除，本機僅保留最終的 3D 模型與基本記錄。"
        ]
      ],
      [
        "模型儲存與備份",
        [
          "所有掃描模型與記錄皆儲存在本機 App 沙盒目錄中，不會同步至 iCloud 或其他雲端，也不納入系統雲端備份。",
          "你可以隨時在模型庫中重新命名、輸出或刪除任意模型。刪除模型或解除安裝 App 後，相關檔案將自裝置永久移除且無法復原。"
        ]
      ],
      [
        "輸出與分享",
        [
          "模型格式轉換、減面與貼圖處理均在裝置本機執行。只有當你主動透過系統分享面板儲存或傳送時，輸出檔案才會離開本 App。",
          "分享面板關閉後，輸出過程中產生的暫存檔案會自動清理。"
        ]
      ],
      [
        "診斷記錄",
        [
          "為便於排查異常，App 會在本機保留最近 7 天的執行記錄及系統提供的閃退與卡頓報告（MetricKit），總容量上限為 10 MB，不納入雲端備份。",
          "診斷記錄僅包含裝置型號、系統版本、記憶體與執行狀態等技術資訊，不記錄模型名稱、照片、位置或其他個人內容。",
          "記錄絕不會自動傳送。你可以隨時在「設定」中檢視、手動輸出或一鍵全部清除。"
        ]
      ],
      [
        "App Store 與外部跳轉",
        [
          "涉及 App Store 的相關操作均由 Apple（StoreKit）直接處理，開發者無法取得或儲存你的付款資訊與 Apple 帳號資訊。",
          "當你主動點選「傳送意見回饋」或「為我們評分」時，App 會呼叫系統的郵件 App 或 App Store，後續郵件傳送或商店評價分別由你的郵件服務商或 Apple 處理。"
        ]
      ],
      [
        "聯絡我們",
        [
          "如果你對資料與隱私權有任何疑問，歡迎隨時聯絡 NextDawn Technologies：nextdawntechnologies@gmail.com。"
        ]
      ]
    ],
    "footerCopy": "© 2026 NextDawn Technologies · ND Shapeshot",
    "footerLinks": {
      "home": "概覽",
      "support": "支援服務",
      "privacy": "資料與隱私權"
    },
    "ctaTitle": "在 iPhone Pro 與 iPad Pro 上開始 3D 掃描"
  },
  "es": {
    "native": "Español",
    "name": "ND Shapeshot",
    "meta": "Escanea objetos reales en modelos 3D con textura usando iPhone Pro y iPad Pro con LiDAR. Reconstrucción 100 % sin conexión, medidas reales y exportación a USDZ, GLB, glTF, OBJ, STL y PLY.",
    "language": "Idioma",
    "navOverview": "Resumen",
    "navLab": "Laboratorio 3D",
    "navFeatures": "Funciones",
    "navPrivacy": "Privacidad",
    "support": "Soporte",
    "privacy": "Datos y privacidad",
    "eyebrow": "Escáner 3D LiDAR · iPhone Pro y iPad Pro",
    "headline": "Convierte objetos reales en modelos 3D en tu dispositivo.",
    "intro": "Escanea objetos de mesa o muebles grandes con LiDAR, reconstruye mallas 3D con textura completamente sin conexión con RealityKit y exporta en seis formatos profesionales, sin nube ni cuentas.",
    "download": "Descargar en el App Store",
    "soon": "Próximamente en el App Store",
    "tryLab": "Explorar laboratorio 3D",
    "heroBadges": [
      "100 % en el dispositivo",
      "6 formatos pro",
      "Escala real LiDAR",
      "Vista rápida en RA"
    ],
    "heroHint": "Arrastra para rotar · Toca un modo",
    "heroSubjectSmall": "Objeto pequeño",
    "heroSubjectLarge": "Objeto grande",
    "heroModes": {
      "split": "Fusión LiDAR",
      "wire": "Malla",
      "points": "Nube de puntos",
      "solid": "Con textura"
    },
    "heroTelemetry": {
      "sensor": "LiDAR + Fotogrametría",
      "status": "Reconstrucción local sin conexión",
      "smallDims": "An 9,4 × Fo 12,1 × Al 8,8 cm",
      "largeDims": "An 0,78 × Fo 0,82 × Al 0,86 m"
    },
    "labTitle": "Banco interactivo de malla y exportación",
    "labBody": "Comprueba cómo ND Shapeshot reduce polígonos localmente y adapta tu escaneo para RA, web, motores 3D o impresión 3D, conservando dimensiones externas y orientación de texturas.",
    "labDetailLabel": "Nivel de detalle",
    "labDetails": {
      "low": {
        "label": "Baja",
        "ratio": "12 % triáng.",
        "desc": "Malla ligera para vistas previas rápidas y web móvil."
      },
      "medium": {
        "label": "Media",
        "ratio": "40 % triáng.",
        "desc": "Geometría equilibrada para apps 3D en tiempo real."
      },
      "high": {
        "label": "Alta",
        "ratio": "100 % triáng.",
        "desc": "Conserva todos los triángulos. Exporta el escaneo original en USDZ."
      }
    },
    "labFormatLabel": "Formato de exportación",
    "labFormats": {
      "usdz": {
        "name": "USDZ",
        "summary": "RA y Vista rápida en iPhone, iPad y Mac. Usa metros y eje Y hacia arriba; Alta exporta el escaneo original.",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "glb": {
        "name": "GLB",
        "summary": "Un solo archivo binario para web, Blender y la mayoría de los motores 3D. Metros, eje Y arriba.",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "gltf": {
        "name": "glTF",
        "summary": "Modelo y texturas PNG sin pérdida separados para facilitar su edición posterior.",
        "unitAxis": false,
        "texture": true,
        "mode": "split"
      },
      "obj": {
        "name": "OBJ",
        "summary": "Formato universal acompañado de material MTL y textura PNG.",
        "unitAxis": true,
        "texture": true,
        "mode": "wire"
      },
      "stl": {
        "name": "STL",
        "summary": "Malla triangular lista para impresión 3D. Solo geometría, sin color.",
        "unitAxis": true,
        "texture": false,
        "mode": "clay"
      },
      "ply": {
        "name": "PLY",
        "summary": "Formato de polígonos y vértices para nubes de puntos y herramientas de malla.",
        "unitAxis": true,
        "texture": true,
        "mode": "points"
      }
    },
    "labOptionsTitle": "Opciones de exportación",
    "labUnit": "Unidad",
    "labUnits": {
      "m": "Metros (m)",
      "cm": "Centímetros (cm)",
      "mm": "Milímetros (mm)"
    },
    "labUpAxis": "Eje vertical",
    "labAxes": {
      "y": "Eje Y",
      "z": "Eje Z"
    },
    "labTexture": "Incluir texturas",
    "labTextureYes": "PNG sin pérdida",
    "labTextureNo": "Solo geometría",
    "labFixedSpec": "Fijo por especificación (m · eje Y)",
    "labTriangles": "Triángulos",
    "labEstSize": "Tamaño est.",
    "labDimsToggle": "Mostrar cotas LiDAR",
    "featuresTitle": "Precisión técnica con diseño nativo de iOS",
    "featuresBody": "Cada etapa —desde la captura en varias vueltas hasta la reducción local de malla— se ejecuta de forma nativa en tu dispositivo.",
    "features": [
      {
        "tag": "Objeto pequeño",
        "title": "Escaneo con giro en varias vueltas",
        "body": "Escanea tazas, zapatillas o figuras sobre una mesa. Gira el objeto entre vueltas para capturar bases y huecos con total precisión."
      },
      {
        "tag": "Objeto grande",
        "title": "Medición real con LiDAR",
        "body": "Rodea frigoríficos, sofás o armarios. RoomPlan mide el ancho, fondo y alto reales y permite exportar un Modelo simplificado exacto."
      },
      {
        "tag": "Control de captura",
        "title": "Captura automática + detalles manuales",
        "body": "Estabiliza el dispositivo y pulsa el icono de cámara para capturar detalles adicionales con guías de luz y textura."
      },
      {
        "tag": "Motor local",
        "title": "Reconstrucción sin conexión",
        "body": "Basado en RealityKit PhotogrammetrySession en el dispositivo. Las fotos originales y puntos de control se eliminan automáticamente al guardar."
      },
      {
        "tag": "Vista previa y RA",
        "title": "Visor 3D y Ver en RA",
        "body": "Explora tu biblioteca 3D, consulta el almacenamiento y las medidas, y coloca tus modelos en tu habitación con Vista rápida en RA."
      },
      {
        "tag": "Exportación",
        "title": "Reducción local de malla",
        "body": "Reduce triángulos localmente protegiendo las medidas externas y la orientación UV en USDZ, GLB, glTF, OBJ, STL y PLY."
      }
    ],
    "privacyTitle": "Tus datos siempre permanecen en tu dispositivo",
    "privacyBody": "ND Shapeshot funciona completamente sin conexión. Sin cuentas, sin subidas a la nube, sin copias en iCloud ni anuncios o rastreadores.",
    "pipelinePerimeter": "Entorno local de iPhone / iPad · Sin red",
    "pipelineOutside": "Sin servidores · Sin nube · Sin rastreo",
    "pipelineSteps": [
      [
        "Cámara y LiDAR",
        "Solo captura local"
      ],
      [
        "Fotogrametría",
        "RealityKit sin red"
      ],
      [
        "Limpieza auto.",
        "Borra fotos crudas"
      ],
      [
        "Biblioteca local",
        "Solo model.usdz"
      ],
      [
        "Exportación local",
        "Tú decides compartir"
      ]
    ],
    "privacyCards": [
      [
        "Limpieza automática de fotos",
        "Al guardar model.usdz, las fotos originales y archivos intermedios de reconstrucción se eliminan automáticamente."
      ],
      [
        "Sin sincronización en la nube",
        "Los modelos se guardan solo en el espacio local de la app y se excluyen de las copias en la nube. Al borrarlos se eliminan definitivamente."
      ],
      [
        "Registros de diagnóstico locales",
        "Solo guarda datos técnicos (7 días, máx. 10 MB) sin nombres de modelos, fotos ni ubicación, y nunca se envían solos."
      ]
    ],
    "deviceNote": "Requiere iOS 18 o posterior y un iPhone Pro o iPad Pro con escáner LiDAR.",
    "facts": [
      "100 % sin conexión",
      "Sin cuenta",
      "6 formatos de exportación",
      "iPhone Pro y iPad Pro con LiDAR"
    ],
    "supportTitle": "Soporte",
    "supportLead": "Respuestas a las preguntas frecuentes sobre escaneo, medición LiDAR, exportación y almacenamiento en ND Shapeshot.",
    "faq": [
      [
        "¿Qué dispositivos son compatibles?",
        "ND Shapeshot requiere iOS 18 o posterior y un iPhone Pro o iPad Pro con escáner LiDAR."
      ],
      [
        "¿Qué diferencia hay entre Objeto pequeño y Objeto grande?",
        "Objeto pequeño es para artículos sobre una mesa que puedes levantar y girar en varias vueltas. Objeto grande es para muebles fijos que rodeas caminando y puedes medir con LiDAR (RoomPlan)."
      ],
      [
        "¿Cómo consigo un escaneo más nítido?",
        "Muévete despacio con luz suave y uniforme. Haz primero una vuelta completa y luego cambia de altura. Mantén texturas comunes entre tomas y evita superficies reflectantes, transparentes o lisas."
      ],
      [
        "¿Funciona totalmente sin conexión?",
        "Sí. El escaneo, las medidas LiDAR, la reconstrucción con RealityKit, la vista previa 3D y la exportación se realizan al 100 % en el dispositivo."
      ],
      [
        "¿Qué formatos y opciones de exportación admite?",
        "USDZ, GLB, glTF, OBJ (+MTL+textura), STL (impresión 3D sin color) y PLY. Puedes elegir detalle (Alta, Media, Baja), modelo escaneado o simplificado, unidad (m, cm, mm), eje vertical (Y o Z) e incluir texturas."
      ],
      [
        "¿Por qué GLB, glTF, OBJ o PLY pueden ocupar más que USDZ?",
        "ND Shapeshot guarda la textura de color base en PNG sin pérdida para preservar la calidad. Para conservar los materiales originales, elige USDZ con detalle Alta."
      ],
      [
        "¿Cuánto espacio ocupan los escaneos?",
        "Tras guardar model.usdz, la app elimina automáticamente las fotos originales y los archivos intermedios, conservando únicamente el modelo final y su registro."
      ],
      [
        "¿Cómo cambio el idioma de la app?",
        "En Ajustes › Idioma puedes seguir el idioma del sistema o elegir al instante entre English, 简体中文, 繁體中文, Español, 日本語, 한국어 y Русский."
      ],
      [
        "¿Cómo envío registros de diagnóstico o solicito un reembolso?",
        "Exporta los registros desde Ajustes › Exportar registros de diagnóstico y adjúntalos por correo. Apple gestiona la facturación y reembolsos en reportaproblem.apple.com."
      ]
    ],
    "contact": "Enviar comentarios y contacto",
    "contactBody": "¿Tienes dudas, un error o una sugerencia? Escríbenos indicando tu dispositivo y versión de iOS; también puedes adjuntar los registros de diagnóstico exportados desde Ajustes.",
    "openMail": "Enviar correo",
    "copyEmail": "Copiar correo",
    "copiedEmail": "Correo copiado",
    "privacyHeroTitle": "Tus datos siempre permanecen en tu dispositivo",
    "privacyHeroLead": "ND Shapeshot es una herramienta de escaneo 3D completamente sin conexión. Sin cuentas, sin recopilación de datos personales y sin anuncios ni rastreo.",
    "updated": "Última actualización: 19 de diciembre de 2026",
    "policy": [
      [
        "Cámara y datos de escaneo",
        [
          "Los permisos de cámara y LiDAR se usan únicamente para capturar superficies y medir dimensiones reales.",
          "Todas las fotos, datos de profundidad y reconstrucciones 3D se procesan sin conexión en tu dispositivo mediante RealityKit y RoomPlan, sin subir nada a ningún servidor.",
          "Al guardar el modelo, las fotos originales y archivos intermedios se borran automáticamente; solo se conserva el modelo 3D final y su registro básico."
        ]
      ],
      [
        "Almacenamiento y copias de seguridad",
        [
          "Todos los modelos y registros se guardan localmente en la app, no se sincronizan con iCloud ni con la nube y se excluyen de las copias de seguridad en la nube.",
          "Puedes renombrar, exportar o eliminar cualquier modelo en cualquier momento. Al eliminar un modelo o desinstalar la app, los archivos se borran de forma permanente."
        ]
      ],
      [
        "Exportación y uso compartido",
        [
          "La conversión de formato, reducción de malla y procesamiento de texturas se realizan en tu dispositivo. Los archivos solo salen de la app cuando eliges compartirlos desde la hoja del sistema.",
          "Los archivos temporales de exportación se eliminan automáticamente al cerrar la hoja de compartir."
        ]
      ],
      [
        "Registros de diagnóstico",
        [
          "Para ayudar a diagnosticar problemas, la app guarda hasta 7 días de registros técnicos e informes de fallos del sistema (MetricKit), con un límite de 10 MB y excluidos de copias en la nube.",
          "Solo incluyen datos técnicos como modelo de dispositivo, versión de iOS, memoria y estado; nunca nombres de modelos, fotos ni ubicación.",
          "Nunca se envían automáticamente. Puedes verlos, exportarlos manualmente o borrarlos en Ajustes."
        ]
      ],
      [
        "App Store y acciones externas",
        [
          "Cualquier operación relacionada con el App Store se gestiona directamente mediante Apple (StoreKit). El desarrollador nunca accede a tus datos de pago ni a tu Cuenta de Apple.",
          "Al pulsar Enviar comentarios o Valóranos, la app abre Correo o el App Store; el envío o la reseña los gestionan tu proveedor de correo o Apple."
        ]
      ],
      [
        "Contacto",
        [
          "Si tienes preguntas sobre datos y privacidad en ND Shapeshot, escribe a NextDawn Technologies en nextdawntechnologies@gmail.com."
        ]
      ]
    ],
    "footerCopy": "© 2026 NextDawn Technologies · ND Shapeshot",
    "footerLinks": {
      "home": "Resumen",
      "support": "Soporte",
      "privacy": "Datos y privacidad"
    },
    "ctaTitle": "Empieza a escanear en 3D con iPhone Pro y iPad Pro"
  },
  "ja": {
    "native": "日本語",
    "name": "ND Shapeshot",
    "meta": "LiDAR 搭載の iPhone Pro / iPad Pro で現実の物体をスキャンし、デバイス上でオフライン 3D モデルを生成。USDZ、GLB、glTF、OBJ、STL、PLY 書き出しに対応。",
    "language": "言語",
    "navOverview": "概要",
    "navLab": "3D ワークベンチ",
    "navFeatures": "機能",
    "navPrivacy": "プライバシー",
    "support": "サポート",
    "privacy": "データとプライバシー",
    "eyebrow": "LiDAR 3D スキャナー · iPhone Pro & iPad Pro",
    "headline": "身の回りのモノを、その場で 3D モデルに。",
    "intro": "LiDAR で小物から大型家具までスキャンし、RealityKit によりデバイス上で完全にオフライン再構成。6 種類のプロ向け形式に書き出せます。アカウント不要・クラウド不要。",
    "download": "App Store でダウンロード",
    "soon": "App Store で近日公開",
    "tryLab": "3D ワークベンチを試す",
    "heroBadges": [
      "100% オンデバイス",
      "6 種類の書き出し形式",
      "LiDAR 実寸測定",
      "AR クイックルック"
    ],
    "heroHint": "ドラッグで回転 · モード切替",
    "heroSubjectSmall": "小さな物体",
    "heroSubjectLarge": "大きな物体",
    "heroModes": {
      "split": "LiDAR 融合",
      "wire": "ワイヤーフレーム",
      "points": "点群表示",
      "solid": "テクスチャ表示"
    },
    "heroTelemetry": {
      "sensor": "LiDAR + フォトグラメトリ",
      "status": "オンデバイス・オフライン再構成",
      "smallDims": "幅 9.4 × 奥行 12.1 × 高さ 8.8 cm",
      "largeDims": "幅 0.78 × 奥行 0.82 × 高さ 0.86 m"
    },
    "labTitle": "インタラクティブ減面・書き出しワークベンチ",
    "labBody": "ND Shapeshot のローカル減面とフォーマット変換をリアルタイムで体験。外形寸法とテクスチャ向きを保ったまま、AR・Web・3D エンジン・3D プリントに最適化します。",
    "labDetailLabel": "詳細度",
    "labDetails": {
      "low": {
        "label": "低",
        "ratio": "12% ポリゴン",
        "desc": "軽量メッシュ。素早いプレビューやモバイル Web に最適。"
      },
      "medium": {
        "label": "中",
        "ratio": "40% ポリゴン",
        "desc": "精細さと容量のバランスが良く、リアルタイム 3D 向け。"
      },
      "high": {
        "label": "高",
        "ratio": "100% ポリゴン",
        "desc": "全三角形を保持。USDZ では元のスキャンをそのまま書き出し。"
      }
    },
    "labFormatLabel": "書き出し形式",
    "labFormats": {
      "usdz": {
        "name": "USDZ",
        "summary": "iPhone、iPad、Mac の AR とクイックルック向け。メートル単位・Y 軸上向き。「高」で元のスキャンを書き出せます。",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "glb": {
        "name": "GLB",
        "summary": "Web、Blender、主要 3D エンジン向けの単一バイナリ形式。メートル単位・Y 軸上向き。",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "gltf": {
        "name": "glTF",
        "summary": "モデルとロスレス PNG テクスチャを分けて出力し、再編集しやすくします。",
        "unitAxis": false,
        "texture": true,
        "mode": "split"
      },
      "obj": {
        "name": "OBJ",
        "summary": "最も汎用的な 3D 形式。MTL マテリアルと PNG テクスチャを同梱。",
        "unitAxis": true,
        "texture": true,
        "mode": "wire"
      },
      "stl": {
        "name": "STL",
        "summary": "3D プリント用スライサー向けの純粋な三角形メッシュ（色情報なし）。",
        "unitAxis": true,
        "texture": false,
        "mode": "clay"
      },
      "ply": {
        "name": "PLY",
        "summary": "点群やメッシュ処理ソフトウェア向けのポリゴン・頂点形式。",
        "unitAxis": true,
        "texture": true,
        "mode": "points"
      }
    },
    "labOptionsTitle": "書き出しオプション",
    "labUnit": "単位",
    "labUnits": {
      "m": "メートル (m)",
      "cm": "センチメートル (cm)",
      "mm": "ミリメートル (mm)"
    },
    "labUpAxis": "上方向の軸",
    "labAxes": {
      "y": "Y 軸",
      "z": "Z 軸"
    },
    "labTexture": "テクスチャを含める",
    "labTextureYes": "ロスレス PNG",
    "labTextureNo": "ジオメトリのみ",
    "labFixedSpec": "形式仕様により固定（m · Y 軸上向き）",
    "labTriangles": "三角形数",
    "labEstSize": "推定サイズ",
    "labDimsToggle": "LiDAR 寸法を表示",
    "featuresTitle": "精密な 3D ワークフローを、ネイティブ iOS で",
    "featuresBody": "複数周回の撮影から LiDAR 実寸測定、ローカル減面書き出しまで、すべての工程がデバイス上で完結します。",
    "features": [
      {
        "tag": "小さな物体",
        "title": "裏返し対応の複数周回スキャン",
        "body": "カップや靴、フィギュアなど卓上の小物を裏返しながら複数周撮影し、底面や溝まで抜けなくモデル化します。"
      },
      {
        "tag": "大きな物体",
        "title": "LiDAR 実寸測定と簡易モデル",
        "body": "冷蔵庫やソファの周囲を歩いてスキャン。RoomPlan で正確な幅・奥行き・高さを測定し、実寸の簡易モデルも書き出せます。"
      },
      {
        "tag": "撮影コントロール",
        "title": "自動撮影＋細部の手動追加撮影",
        "body": "自動撮影中でもデバイスを安定させてカメラボタンから細部を追加撮影。照明や模様の状態もリアルタイム案内します。"
      },
      {
        "tag": "オンデバイス処理",
        "title": "高感度オフライン再構成",
        "body": "Apple RealityKit PhotogrammetrySession をデバイス上で実行。保存後、元写真や中間ファイルは自動的に削除されます。"
      },
      {
        "tag": "プレビューと AR",
        "title": "3D ライブラリ＆AR で表示",
        "body": "モデルライブラリで 360° 確認し、容量や測定結果をチェック。クイックルックで実空間に配置して確認できます。"
      },
      {
        "tag": "書き出し",
        "title": "外形と UV を守るローカル減面",
        "body": "外部サイズとテクスチャの向きを保ちながらデバイス上で減面し、6 形式・単位・軸を自由に選んで書き出せます。"
      }
    ],
    "privacyTitle": "データは常にあなたのデバイス内に留まります",
    "privacyBody": "ND Shapeshot は完全にオフラインで動作する 3D スキャンツールです。アカウント登録不要、個人情報収集なし、広告やサードパーティ追跡も一切ありません。",
    "pipelinePerimeter": "iPhone / iPad ローカルサンドボックス · 通信なし",
    "pipelineOutside": "サーバーなし · クラウド同期なし · 追跡なし",
    "pipelineSteps": [
      [
        "カメラ & LiDAR",
        "デバイス内撮影のみ"
      ],
      [
        "フォトグラメトリ",
        "オフライン RealityKit"
      ],
      [
        "自動クリーンアップ",
        "元写真を自動削除"
      ],
      [
        "ローカル保存",
        "model.usdz のみ保持"
      ],
      [
        "オフライン書き出し",
        "共有時のみ出力"
      ]
    ],
    "privacyCards": [
      [
        "元写真の自動削除",
        "model.usdz の生成・保存が完了すると、撮影時の元写真と中間チェックポイントは自動削除され、容量を圧迫しません。"
      ],
      [
        "クラウド同期・バックアップ対象外",
        "スキャンしたモデルはアプリ内のローカル領域にのみ保存され、iCloud やクラウドバックアップには含まれません。"
      ],
      [
        "ローカル限定の診断ログ",
        "技術ログは最大 7 日間・10 MB まで端末内のみ保存（モデル名・写真・位置情報は非記録）。自動送信は一切行いません。"
      ]
    ],
    "deviceNote": "iOS 18 以降および LiDAR スキャナ搭載の iPhone Pro / iPad Pro が必要です。",
    "facts": [
      "100% オフライン",
      "アカウント不要",
      "6 種類の書き出し形式",
      "LiDAR 搭載 iPhone Pro / iPad Pro 対応"
    ],
    "supportTitle": "サポート",
    "supportLead": "ND Shapeshot の撮影方法、LiDAR 測定、書き出し形式、ストレージに関するよくある質問。",
    "faq": [
      [
        "対応デバイスを教えてください。",
        "iOS 18 以降を搭載した LiDAR スキャナ内蔵の iPhone Pro および iPad Pro に対応しています。"
      ],
      [
        "「小さな物体」と「大きな物体」の違いは何ですか？",
        "「小さな物体」は卓上で持ち上げて裏返せる物（カップ、靴、おもちゃなど）を複数周スキャンして完全なモデルを作ります。「大きな物体」は冷蔵庫やソファなどの周囲を歩いて撮影し、LiDAR（RoomPlan）で実寸を測定できます。"
      ],
      [
        "より綺麗にスキャンするコツは？",
        "柔らかく均一な照明の下でゆっくり周囲を回ってください。まず一周撮影してから高さを変えて上面や凹みを撮り、前後で模様が重なるようにします。反射・透明・無地の面は苦手です。"
      ],
      [
        "オフラインや機内モードでも使えますか？",
        "はい。撮影、LiDAR 測定、RealityKit での再構成、3D プレビュー、減面、書き出しまで 100% オフラインで動作します。"
      ],
      [
        "書き出せる形式とオプションは？",
        "USDZ、GLB、glTF、OBJ（MTL＋テクスチャ）、STL（3D プリント用・色なし）、PLY に対応。詳細度（高・中・低）、スキャン／簡易モデル、単位（m/cm/mm）、上方向の軸（Y/Z）、テクスチャ有無を選べます。"
      ],
      [
        "GLB や OBJ などのファイルが USDZ より大きくなるのはなぜですか？",
        "画質劣化を避けるため、GLB・glTF・OBJ・PLY ではベースカラーテクスチャをロスレス PNG で保存するためです。元のマテリアルを保ちたい場合は USDZ の「高」を選んでください。"
      ],
      [
        "ストレージ容量は多く消費しますか？",
        "モデル（model.usdz）が保存されると、撮影時の元写真と中間チェックポイントは自動削除されるため、必要最小限の容量しか使いません。"
      ],
      [
        "アプリの言語を切り替えるには？",
        "「設定 → 言語」からシステムに合わせる設定のほか、English、简体中文、繁體中文、Español、日本語、한국어、Русский へ即座に切り替えられます。"
      ],
      [
        "診断ログの送信や返金手続きについて",
        "不具合時は「設定 → 診断ログを書き出す」でログを添付してメールでお送りください。請求および返金は Apple の reportaproblem.apple.com で処理されます。"
      ]
    ],
    "contact": "フィードバック・お問い合わせ",
    "contactBody": "不具合やご要望がありましたら、ご利用の機種と iOS バージョンを添えてメールでお知らせください。設定から書き出した診断ログの添付も可能です。",
    "openMail": "メールで送信",
    "copyEmail": "メールアドレスをコピー",
    "copiedEmail": "メールアドレスをコピーしました",
    "privacyHeroTitle": "データは常にあなたのデバイス内に留まります",
    "privacyHeroLead": "ND Shapeshot は完全にオフラインで動作する 3D スキャンツールです。アカウント不要、個人情報の収集なし、広告や追跡もありません。",
    "updated": "最終更新日：2026 年 12 月 19 日",
    "policy": [
      [
        "カメラとスキャンデータ",
        [
          "カメラおよび LiDAR 権限は、物体の表面撮影と実寸測定のみに使用されます。",
          "すべての写真、深度データ、3D 再構成は Apple のシステムフレームワーク（RealityKit および RoomPlan）によりデバイス上でオフライン処理され、外部サーバーへ送信されることはありません。",
          "モデルの生成・保存後、元の撮影写真と再構成の中間ファイルは自動的に削除され、デバイスには最終的な 3D モデルと基本記録のみが残ります。"
        ]
      ],
      [
        "モデルの保存とバックアップ",
        [
          "スキャンしたモデルと記録はすべてデバイス内のアプリサンドボックスに保存され、iCloud や他社クラウドへの同期やクラウドバックアップの対象外です。",
          "ライブラリからいつでも名称変更・書き出し・削除が可能です。モデルを削除またはアプリをアンインストールすると、関連ファイルは完全に消去され復元できません。"
        ]
      ],
      [
        "書き出しと共有",
        [
          "形式変換、減面、テクスチャ処理はすべてデバイス内で実行されます。書き出しファイルが本アプリ外へ出るのは、ユーザーがシステム共有シートで明示的に保存・送信したときのみです。",
          "共有シートを閉じると、書き出し時に作成された一時ファイルは自動的に削除されます。"
        ]
      ],
      [
        "診断ログ",
        [
          "不具合調査のため、直近 7 日間の動作ログおよびシステム提供のクラッシュ・ハングレポート（MetricKit）を最大 10 MB まで端末内に保存します（クラウドバックアップ対象外）。",
          "ログに含まれるのは機種、OS バージョン、メモリ、動作状態などの技術情報のみで、モデル名・写真・位置情報などの個人データは含まれません。",
          "ログが自動送信されることはありません。「設定」からいつでも閲覧、手動書き出し、一括削除ができます。"
        ]
      ],
      [
        "App Store と外部連携",
        [
          "App Store に関する処理は Apple（StoreKit）が直接行います。デベロッパが支払い情報や Apple Account 情報を取得・保存することはありません。",
          "「フィードバックを送信」または「アプリを評価」をタップするとシステムのメール App または App Store が開きます。その後の送信や評価は各メールサービスまたは Apple によって処理されます。"
        ]
      ],
      [
        "お問い合わせ",
        [
          "ND Shapeshot のデータとプライバシーに関するご質問は、NextDawn Technologies（nextdawntechnologies@gmail.com）までご連絡ください。"
        ]
      ]
    ],
    "footerCopy": "© 2026 NextDawn Technologies · ND Shapeshot",
    "footerLinks": {
      "home": "概要",
      "support": "サポート",
      "privacy": "データとプライバシー"
    },
    "ctaTitle": "iPhone Pro / iPad Pro で 3D スキャンをはじめよう"
  },
  "ko": {
    "native": "한국어",
    "name": "ND Shapeshot",
    "meta": "LiDAR가 탑재된 iPhone Pro 및 iPad Pro로 실제 물체를 스캔해 기기에서 오프라인으로 텍스처 3D 모델을 생성하고 USDZ, GLB, glTF, OBJ, STL, PLY로 내보내세요.",
    "language": "언어",
    "navOverview": "개요",
    "navLab": "3D 워크벤치",
    "navFeatures": "기능",
    "navPrivacy": "개인정보 보호",
    "support": "지원",
    "privacy": "데이터 및 개인정보 보호",
    "eyebrow": "LiDAR 3D 스캐너 · iPhone Pro & iPad Pro",
    "headline": "현실의 물체를 기기에서 바로 3D 모델로.",
    "intro": "LiDAR로 탁상용 소품부터 대형 가구까지 스캔하고, RealityKit으로 기기 내에서 완전히 오프라인으로 텍스처 3D 메시를 재구성해 6가지 전문 포맷으로 내보내세요. 계정이나 클라우드가 필요 없습니다.",
    "download": "App Store에서 다운로드",
    "soon": "App Store 출시 예정",
    "tryLab": "3D 워크벤치 체험",
    "heroBadges": [
      "100% 온디바이스",
      "6가지 전문 포맷",
      "LiDAR 실제 치수",
      "AR 훑어보기"
    ],
    "heroHint": "드래그하여 회전 · 보기 모드 전환",
    "heroSubjectSmall": "작은 물체",
    "heroSubjectLarge": "큰 물체",
    "heroModes": {
      "split": "LiDAR 융합",
      "wire": "와이어프레임",
      "points": "포인트 클라우드",
      "solid": "텍스처 솔리드"
    },
    "heroTelemetry": {
      "sensor": "LiDAR + 포토그래메트리",
      "status": "온디바이스 오프라인 재구성",
      "smallDims": "너비 9.4 × 깊이 12.1 × 높이 8.8 cm",
      "largeDims": "너비 0.78 × 깊이 0.82 × 높이 0.86 m"
    },
    "labTitle": "인터랙티브 메시 감면 및 내보내기 워크벤치",
    "labBody": "ND Shapeshot이 외형 치수와 텍스처 방향을 유지하면서 기기 내에서 폴리곤을 줄이고 AR, 웹, 3D 엔진, 3D 프린팅용으로 변환하는 과정을 미리 확인해 보세요.",
    "labDetailLabel": "세부 수준",
    "labDetails": {
      "low": {
        "label": "낮음",
        "ratio": "12% 삼각형",
        "desc": "빠른 미리보기와 모바일 웹에 적합한 경량 메시."
      },
      "medium": {
        "label": "중간",
        "ratio": "40% 삼각형",
        "desc": "실시간 3D 앱과 게임에 균형 잡힌 디테일."
      },
      "high": {
        "label": "높음",
        "ratio": "100% 삼각형",
        "desc": "모든 삼각형 유지. USDZ는 원본 스캔 파일 그대로 내보내기."
      }
    },
    "labFormatLabel": "내보내기 포맷",
    "labFormats": {
      "usdz": {
        "name": "USDZ",
        "summary": "iPhone, iPad, Mac의 AR 및 훑어보기용. 미터 단위·Y축 위쪽. ‘높음’ 선택 시 원본 스캔을 내보냅니다.",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "glb": {
        "name": "GLB",
        "summary": "웹, Blender 및 주요 3D 엔진에 적합한 단일 바이너리 파일. 미터 단위·Y축 위쪽.",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "gltf": {
        "name": "glTF",
        "summary": "추가 편집이 쉽도록 모델과 무손실 PNG 텍스처를 분리해 패키징합니다.",
        "unitAxis": false,
        "texture": true,
        "mode": "split"
      },
      "obj": {
        "name": "OBJ",
        "summary": "가장 범용적인 3D 포맷으로 MTL 재질과 PNG 텍스처가 함께 포함됩니다.",
        "unitAxis": true,
        "texture": true,
        "mode": "wire"
      },
      "stl": {
        "name": "STL",
        "summary": "3D 프린팅 슬라이서용 순수 지오메트리 삼각형 메시(색상 없음).",
        "unitAxis": true,
        "texture": false,
        "mode": "clay"
      },
      "ply": {
        "name": "PLY",
        "summary": "포인트 클라우드 및 메시 처리 소프트웨어용 폴리곤·정점 포맷.",
        "unitAxis": true,
        "texture": true,
        "mode": "points"
      }
    },
    "labOptionsTitle": "내보내기 옵션",
    "labUnit": "단위",
    "labUnits": {
      "m": "미터 (m)",
      "cm": "센티미터 (cm)",
      "mm": "밀리미터 (mm)"
    },
    "labUpAxis": "위쪽 축",
    "labAxes": {
      "y": "Y축",
      "z": "Z축"
    },
    "labTexture": "텍스처 포함",
    "labTextureYes": "무손실 PNG",
    "labTextureNo": "지오메트리만",
    "labFixedSpec": "포맷 규격 고정 (m · Y축 위쪽)",
    "labTriangles": "삼각형 수",
    "labEstSize": "예상 크기",
    "labDimsToggle": "LiDAR 치수 표시",
    "featuresTitle": "정밀한 스캔과 네이티브 iOS 완성도",
    "featuresBody": "다중 회전 촬영부터 LiDAR 치수 측정, 로컬 메시 감면 내보내기까지 모든 과정이 기기에서 매끄럽게 동작합니다.",
    "features": [
      {
        "tag": "작은 물체",
        "title": "뒤집기 다중 회전 스캔",
        "body": "컵, 신발, 장난감 등 탁자 위에서 뒤집을 수 있는 물체를 여러 바퀴 촬영해 바닥과 홈까지 빈틈없이 모델링합니다."
      },
      {
        "tag": "큰 물체",
        "title": "LiDAR 실제 치수 측정",
        "body": "냉장고, 소파, 수납장 주변을 걸으며 스캔하세요. RoomPlan으로 실제 너비·깊이·높이를 측정하고 단순화된 모델도 내보낼 수 있습니다."
      },
      {
        "tag": "촬영 제어",
        "title": "자동 촬영 + 수동 세부 촬영",
        "body": "자동 촬영 중에도 기기를 고정하고 카메라 버튼으로 세부 영역을 추가 촬영할 수 있으며 조명과 무늬 안내를 제공합니다."
      },
      {
        "tag": "온디바이스 엔진",
        "title": "고감도 오프라인 재구성",
        "body": "Apple RealityKit PhotogrammetrySession을 기기에서 직접 실행합니다. 저장 후 원본 사진과 중간 파일은 자동 정리됩니다."
      },
      {
        "tag": "미리보기 & AR",
        "title": "3D 라이브러리 및 AR로 보기",
        "body": "모델 라이브러리에서 3D 모델을 회전해 살펴보고 용량과 측정값을 확인하며 AR 훑어보기로 실제 공간에 배치해 보세요."
      },
      {
        "tag": "내보내기 파이프라인",
        "title": "로컬 메시 감면 및 포맷 변환",
        "body": "외부 치수와 UV 텍스처 방향을 보호하면서 로컬에서 폴리곤을 줄이고 6가지 포맷과 단위·축을 자유롭게 선택해 내보냅니다."
      }
    ],
    "privacyTitle": "데이터는 항상 내 기기에만 보관됩니다",
    "privacyBody": "ND Shapeshot은 완전히 오프라인으로 동작하는 3D 스캔 도구입니다. 계정 가입, 개인정보 수집, 광고 및 제3자 추적이 전혀 없습니다.",
    "pipelinePerimeter": "iPhone / iPad 로컬 샌드박스 · 네트워크 없음",
    "pipelineOutside": "서버 없음 · 클라우드 동기화 없음 · 추적 없음",
    "pipelineSteps": [
      [
        "카메라 & LiDAR",
        "로컬 촬영 전용"
      ],
      [
        "포토그래메트리",
        "오프라인 RealityKit"
      ],
      [
        "자동 정리",
        "원본 사진 삭제"
      ],
      [
        "로컬 보관함",
        "model.usdz만 저장"
      ],
      [
        "오프라인 내보내기",
        "직접 공유 시에만"
      ]
    ],
    "privacyCards": [
      [
        "원본 사진 자동 삭제",
        "모델이 생성되어 model.usdz로 저장되면 촬영에 쓰인 원본 사진과 중간 체크포인트는 자동으로 삭제됩니다."
      ],
      [
        "클라우드 동기화·백업 제외",
        "모든 모델과 기록은 기기 내 앱 샌드박스에만 저장되며 iCloud 및 클라우드 백업에 포함되지 않습니다."
      ],
      [
        "로컬 전용 진단 로그",
        "최근 7일, 최대 10 MB의 기술 로그만 기기에 저장하며 모델 이름·사진·위치는 기록하지 않고 자동 전송하지 않습니다."
      ]
    ],
    "deviceNote": "iOS 18 이상 및 LiDAR 스캐너가 탑재된 iPhone Pro 또는 iPad Pro가 필요합니다.",
    "facts": [
      "100% 오프라인",
      "계정 불필요",
      "6가지 내보내기 포맷",
      "LiDAR iPhone Pro / iPad Pro 지원"
    ],
    "supportTitle": "지원",
    "supportLead": "ND Shapeshot의 스캔 방법, LiDAR 측정, 내보내기 포맷, 저장 공간에 관한 자주 묻는 질문입니다.",
    "faq": [
      [
        "어떤 기기를 지원하나요?",
        "iOS 18 이상을 실행하고 LiDAR 스캐너가 탑재된 iPhone Pro 및 iPad Pro에서 사용할 수 있습니다."
      ],
      [
        "작은 물체와 큰 물체 스캔의 차이는 무엇인가요?",
        "작은 물체는 탁자 위에서 들어 올려 뒤집을 수 있는 물건(컵, 신발, 장난감 등)을 여러 바퀴 촬영해 완성도 높은 모델을 만듭니다. 큰 물체는 냉장고나 소파처럼 옮기기 어려운 물체 주변을 돌며 스캔하고 LiDAR(RoomPlan)로 실제 치수를 측정할 수 있습니다."
      ],
      [
        "더 선명한 모델과 텍스처를 얻으려면 어떻게 촬영해야 하나요?",
        "부드럽고 균일한 조명 아래에서 천천히 이동하세요. 먼저 한 바퀴 전체를 찍은 뒤 높이를 바꿔 상단이나 홈을 촬영하고, 프레임 간에 공통 무늬가 이어지도록 합니다. 반사되거나 투명하거나 단색인 표면은 인식이 어렵습니다."
      ],
      [
        "오프라인이나 에어플레인 모드에서도 작동하나요?",
        "네. 스캔, LiDAR 측정, RealityKit 재구성, 3D 미리보기, 감면 및 내보내기 모두 100% 기기 내에서 오프라인으로 처리됩니다."
      ],
      [
        "어떤 포맷과 옵션을 내보낼 수 있나요?",
        "USDZ, GLB, glTF, OBJ(MTL 및 텍스처 포함), STL(3D 프린팅용, 색상 없음), PLY를 지원하며 세부 수준(높음/중간/낮음), 스캔/단순화 모델, 단위(m/cm/mm), 위쪽 축(Y/Z), 텍스처 포함 여부를 설정할 수 있습니다."
      ],
      [
        "GLB, glTF, OBJ, PLY 파일이 USDZ보다 커지는 이유는 무엇인가요?",
        "화질 손실을 막기 위해 디코딩된 기본 색상 텍스처를 무손실 PNG로 저장하기 때문입니다. 원본 재질이 필요하면 USDZ의 ‘높음’을 선택하세요."
      ],
      [
        "저장 공간 관리는 어떻게 이루어지나요?",
        "model.usdz가 저장되면 원본 촬영 사진과 중간 체크포인트가 자동으로 삭제되어 기기 저장 공간을 효율적으로 유지합니다."
      ],
      [
        "앱 언어는 어떻게 변경하나요?",
        "설정 › 언어에서 시스템 설정을 따르거나 English, 简体中文, 繁體中文, Español, 日本語, 한국어, Русский 중 즉시 전환할 수 있습니다."
      ],
      [
        "진단 로그 전송 및 환불은 어떻게 하나요?",
        "문제 발생 시 설정 › 진단 로그 내보내기에서 로그를 첨부해 이메일로 보내주세요. 결제 및 환불은 Apple(reportaproblem.apple.com)에서 처리합니다."
      ]
    ],
    "contact": "피드백 보내기 및 문의하기",
    "contactBody": "오류 제보나 기능 제안이 있다면 기기 모델과 iOS 버전과 함께 이메일을 보내주세요. 설정에서 내보낸 진단 로그를 첨부하셔도 좋습니다.",
    "openMail": "이메일 보내기",
    "copyEmail": "이메일 복사",
    "copiedEmail": "이메일 복사됨",
    "privacyHeroTitle": "데이터는 항상 내 기기에만 보관됩니다",
    "privacyHeroLead": "ND Shapeshot은 완전히 오프라인으로 동작하는 3D 스캔 도구입니다. 계정 가입, 개인정보 수집, 광고 및 제3자 추적이 없습니다.",
    "updated": "최종 업데이트: 2026년 12월 19일",
    "policy": [
      [
        "카메라 및 스캔 데이터",
        [
          "카메라 및 LiDAR 권한은 물체 표면을 촬영하고 실제 치수를 측정하는 데에만 사용됩니다.",
          "모든 사진, 깊이 정보 및 3D 재구성은 시스템 프레임워크(RealityKit 및 RoomPlan)를 통해 이 기기에서 오프라인으로 완료되며 어떤 서버로도 업로드되지 않습니다.",
          "모델이 생성되어 저장되면 원본 촬영 사진과 재구성 중간 파일은 자동으로 삭제되며, 최종 3D 모델과 기본 기록만 기기에 남습니다."
        ]
      ],
      [
        "모델 저장 및 백업",
        [
          "모든 스캔 모델과 기록은 기기 내 앱 샌드박스 디렉터리에만 저장되며 iCloud나 기타 클라우드에 동기화되지 않고 시스템 클라우드 백업에서도 제외됩니다.",
          "모델 라이브러리에서 언제든지 이름 변경, 내보내기 또는 삭제를 할 수 있습니다. 모델을 삭제하거나 앱을 제거하면 관련 파일은 영구적으로 삭제되며 복구할 수 없습니다."
        ]
      ],
      [
        "내보내기 및 공유",
        [
          "포맷 변환, 메시 감면 및 텍스처 처리는 모두 기기 로컬에서 수행됩니다. 내보낸 파일은 사용자가 시스템 공유 시트를 통해 직접 저장하거나 보낼 때만 앱을 벗어납니다.",
          "공유 시트가 닫히면 내보내기 과정에서 생성된 임시 파일은 자동으로 정리됩니다."
        ]
      ],
      [
        "진단 로그",
        [
          "문제 해결을 위해 최근 7일간의 실행 기록과 시스템 충돌/지연 보고서(MetricKit)를 총 10 MB 한도로 기기에 저장하며 클라우드 백업에는 포함되지 않습니다.",
          "진단 로그에는 기기 모델, OS 버전, 메모리, 실행 상태 등 기술 정보만 포함되며 모델 이름, 사진, 위치 등 개인 콘텐츠는 기록하지 않습니다.",
          "로그는 절대 자동으로 전송되지 않습니다. 설정에서 언제든 조회, 수동 내보내기 또는 일괄 삭제할 수 있습니다."
        ]
      ],
      [
        "App Store 및 외부 이동",
        [
          "App Store와 관련된 처리는 Apple(StoreKit)에서 직접 수행하며 개발자는 결제 정보나 Apple 계정 정보를 수집하거나 저장하지 않습니다.",
          "‘피드백 보내기’ 또는 ‘앱 평가하기’를 탭하면 시스템 메일 앱 또는 App Store가 열리며, 이후 전송이나 리뷰는 메일 제공업체 또는 Apple이 처리합니다."
        ]
      ],
      [
        "문의하기",
        [
          "ND Shapeshot의 데이터 및 개인정보 보호에 대해 궁금한 점이 있으면 NextDawn Technologies(nextdawntechnologies@gmail.com)로 문의해 주세요."
        ]
      ]
    ],
    "footerCopy": "© 2026 NextDawn Technologies · ND Shapeshot",
    "footerLinks": {
      "home": "개요",
      "support": "지원",
      "privacy": "데이터 및 개인정보 보호"
    },
    "ctaTitle": "iPhone Pro 및 iPad Pro에서 3D 스캔 시작하기"
  },
  "ru": {
    "native": "Русский",
    "name": "ND Shapeshot",
    "meta": "Сканируйте реальные предметы в 3D-модели с текстурами на iPhone Pro и iPad Pro с LiDAR. 100% офлайн-реконструкция, точные размеры и экспорт в USDZ, GLB, glTF, OBJ, STL и PLY.",
    "language": "Язык",
    "navOverview": "Обзор",
    "navLab": "3D-стенд",
    "navFeatures": "Функции",
    "navPrivacy": "Приватность",
    "support": "Поддержка",
    "privacy": "Данные и конфиденциальность",
    "eyebrow": "3D-сканер LiDAR · iPhone Pro и iPad Pro",
    "headline": "Превращайте реальные предметы в 3D-модели прямо на устройстве.",
    "intro": "Сканируйте настольные предметы и крупную мебель с LiDAR, создавайте текстурированные 3D-сетки полностью офлайн через RealityKit и экспортируйте в 6 форматов — без облака и аккаунтов.",
    "download": "Загрузить в App Store",
    "soon": "Скоро в App Store",
    "tryLab": "Открыть 3D-стенд",
    "heroBadges": [
      "100% на устройстве",
      "6 про-форматов",
      "Точные размеры LiDAR",
      "Быстрый просмотр в AR"
    ],
    "heroHint": "Тяните для вращения · Смена режима",
    "heroSubjectSmall": "Небольшой предмет",
    "heroSubjectLarge": "Крупный предмет",
    "heroModes": {
      "split": "LiDAR-морф",
      "wire": "Сетка",
      "points": "Облако точек",
      "solid": "Текстура"
    },
    "heroTelemetry": {
      "sensor": "LiDAR + фотограмметрия",
      "status": "Локальная офлайн-реконструкция",
      "smallDims": "Ш 9,4 × Г 12,1 × В 8,8 см",
      "largeDims": "Ш 0,78 × Г 0,82 × В 0,86 м"
    },
    "labTitle": "Интерактивный стенд сетки и экспорта",
    "labBody": "Посмотрите, как ND Shapeshot локально упрощает полигоны и подготавливает модель для AR, веба, 3D-движков и 3D-печати, сохраняя габариты и ориентацию текстур.",
    "labDetailLabel": "Детализация",
    "labDetails": {
      "low": {
        "label": "Низкая",
        "ratio": "12% полиг.",
        "desc": "Легкая сетка для быстрого просмотра и мобильного веба."
      },
      "medium": {
        "label": "Средняя",
        "ratio": "40% полиг.",
        "desc": "Баланс геометрии для 3D-приложений в реальном времени."
      },
      "high": {
        "label": "Высокая",
        "ratio": "100% полиг.",
        "desc": "Все треугольники сохранены. Для USDZ — экспорт исходного скана."
      }
    },
    "labFormatLabel": "Формат экспорта",
    "labFormats": {
      "usdz": {
        "name": "USDZ",
        "summary": "AR и Быстрый просмотр на iPhone, iPad и Mac. Метры, ось Y вверх; «Высокая» экспортирует исходный скан.",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "glb": {
        "name": "GLB",
        "summary": "Единый бинарный файл для веба, Blender и большинства 3D-движков. Метры, ось Y вверх.",
        "unitAxis": false,
        "texture": true,
        "mode": "solid"
      },
      "gltf": {
        "name": "glTF",
        "summary": "Раздельные файлы геометрии и текстур PNG без потерь для дальнейшего редактирования.",
        "unitAxis": false,
        "texture": true,
        "mode": "split"
      },
      "obj": {
        "name": "OBJ",
        "summary": "Универсальный формат обмена с файлом материалов MTL и текстурой PNG.",
        "unitAxis": true,
        "texture": true,
        "mode": "wire"
      },
      "stl": {
        "name": "STL",
        "summary": "Треугольная сетка для слайсеров 3D-печати. Только геометрия, без цвета.",
        "unitAxis": true,
        "texture": false,
        "mode": "clay"
      },
      "ply": {
        "name": "PLY",
        "summary": "Формат полигонов и вершин для облаков точек и обработки сеток.",
        "unitAxis": true,
        "texture": true,
        "mode": "points"
      }
    },
    "labOptionsTitle": "Параметры экспорта",
    "labUnit": "Единицы",
    "labUnits": {
      "m": "Метры (м)",
      "cm": "Сантиметры (см)",
      "mm": "Миллиметры (мм)"
    },
    "labUpAxis": "Вертикальная ось",
    "labAxes": {
      "y": "Ось Y",
      "z": "Ось Z"
    },
    "labTexture": "Включить текстуры",
    "labTextureYes": "PNG без потерь",
    "labTextureNo": "Только геометрия",
    "labFixedSpec": "Фиксировано форматом (м · ось Y)",
    "labTriangles": "Треугольники",
    "labEstSize": "Оценка размера",
    "labDimsToggle": "Показать размеры LiDAR",
    "featuresTitle": "Инженерная точность и нативный дизайн iOS",
    "featuresBody": "Каждый этап — от съемки с переворотом до локального упрощения сетки — работает прямо на вашем устройстве.",
    "features": [
      {
        "tag": "Небольшой предмет",
        "title": "Многокруговая съемка с переворотом",
        "body": "Сканируйте чашки, обувь или фигурки на столе. Переворачивайте предмет между кругами, чтобы захватить дно и углубления."
      },
      {
        "tag": "Крупный предмет",
        "title": "Измерение габаритов через LiDAR",
        "body": "Обойдите холодильник, диван или шкаф. RoomPlan измерит точные ширину, глубину и высоту и позволит экспортировать упрощенную модель."
      },
      {
        "tag": "Контроль съемки",
        "title": "Автосъемка + ручные кадры деталей",
        "body": "Зафиксируйте камеру и нажмите кнопку съемки, чтобы доснять сложные участки, с подсказками по свету и текстуре."
      },
      {
        "tag": "Локальный движок",
        "title": "Офлайн-реконструкция на устройстве",
        "body": "Работает на базе RealityKit PhotogrammetrySession локально. Исходные фото и временные файлы удаляются автоматически после сохранения."
      },
      {
        "tag": "Просмотр и AR",
        "title": "3D-библиотека и Быстрый просмотр в AR",
        "body": "Вращайте модели в библиотеке, проверяйте объем и габариты, и примеряйте их в комнате через AR."
      },
      {
        "tag": "Экспорт",
        "title": "Локальное упрощение сетки",
        "body": "Снижает число полигонов с сохранением внешних размеров и UV-ориентации для USDZ, GLB, glTF, OBJ, STL и PLY."
      }
    ],
    "privacyTitle": "Ваши данные всегда остаются на устройстве",
    "privacyBody": "ND Shapeshot работает полностью офлайн. Никаких аккаунтов, облачных загрузок, резервных копий в iCloud, рекламы и трекеров.",
    "pipelinePerimeter": "Локальная песочница iPhone / iPad · Без сети",
    "pipelineOutside": "Без серверов · Без облака · Без слежки",
    "pipelineSteps": [
      [
        "Камера и LiDAR",
        "Только локальный захват"
      ],
      [
        "Фотограмметрия",
        "Офлайн RealityKit"
      ],
      [
        "Автоочистка",
        "Удаление исходных фото"
      ],
      [
        "Библиотека",
        "Только model.usdz"
      ],
      [
        "Офлайн-экспорт",
        "Вы решаете, чем делиться"
      ]
    ],
    "privacyCards": [
      [
        "Автоудаление исходных фото",
        "После сохранения model.usdz исходные снимки и промежуточные контрольные точки удаляются автоматически."
      ],
      [
        "Без синхронизации с облаком",
        "Модели хранятся только локально в приложении и исключены из облачных резервных копий. Удаление безвозвратно."
      ],
      [
        "Локальные журналы диагностики",
        "Хранятся до 7 дней (макс. 10 МБ) без имен моделей, фото и геопозиции. Никогда не отправляются автоматически."
      ]
    ],
    "deviceNote": "Требуется iOS 18 или новее и iPhone Pro или iPad Pro со сканером LiDAR.",
    "facts": [
      "100% офлайн",
      "Без аккаунта",
      "6 форматов экспорта",
      "iPhone Pro и iPad Pro с LiDAR"
    ],
    "supportTitle": "Поддержка",
    "supportLead": "Ответы на частые вопросы о сканировании, измерениях LiDAR, экспорте и хранении данных в ND Shapeshot.",
    "faq": [
      [
        "Какие устройства поддерживаются?",
        "Требуется iOS 18 или новее и iPhone Pro или iPad Pro со сканером LiDAR."
      ],
      [
        "Чем отличается сканирование небольшого и крупного предмета?",
        "Режим «Небольшой предмет» подходит для настольных вещей, которые можно переворачивать между кругами съемки. «Крупный предмет» предназначен для мебели, которую нужно обойти вокруг, с измерением реальных размеров через LiDAR (RoomPlan)."
      ],
      [
        "Как добиться лучшего качества скана?",
        "Двигайтесь медленно при мягком ровном освещении. Сделайте полный круг, затем измените высоту съемки. Сохраняйте общую текстуру между кадрами и избегайте зеркальных, прозрачных или однотонных поверхностей."
      ],
      [
        "Работает ли приложение полностью офлайн?",
        "Да. Сканирование, измерения LiDAR, реконструкция RealityKit, просмотр и экспорт выполняются на 100% локально."
      ],
      [
        "Какие форматы и настройки экспорта доступны?",
        "USDZ, GLB, glTF, OBJ (+MTL+текстура), STL (3D-печать без цвета) и PLY. Можно выбрать детализацию (Высокая, Средняя, Низкая), исходную или упрощенную модель, единицы (м, см, мм), вертикальную ось (Y/Z) и текстуры."
      ],
      [
        "Почему файлы GLB, glTF, OBJ или PLY могут быть больше USDZ?",
        "Для сохранения качества текстура базового цвета записывается в PNG без потерь. Чтобы сохранить исходные материалы, выберите USDZ с высокой детализацией."
      ],
      [
        "Сколько места занимают модели?",
        "После сохранения model.usdz приложение автоматически удаляет исходные фотографии и промежуточные файлы, оставляя только итоговую 3D-модель и запись."
      ],
      [
        "Как сменить язык интерфейса?",
        "В разделе «Настройки › Язык» можно выбрать «Как в системе» или мгновенно переключиться на English, 简体中文, 繁體中文, Español, 日本語, 한국어 или Русский."
      ],
      [
        "Как отправить журналы диагностики или запросить возврат?",
        "Экспортируйте журналы в «Настройки › Экспорт журналов диагностики» и прикрепите к письму. Оплатой и возвратами управляет Apple на reportaproblem.apple.com."
      ]
    ],
    "contact": "Отправить отзыв и контакты",
    "contactBody": "Нашли ошибку или есть идея? Напишите нам с указанием модели устройства и версии iOS — вы также можете прикрепить журналы диагностики из Настроек.",
    "openMail": "Отправить письмо",
    "copyEmail": "Скопировать адрес",
    "copiedEmail": "Адрес скопирован",
    "privacyHeroTitle": "Ваши данные всегда остаются на устройстве",
    "privacyHeroLead": "ND Shapeshot — полностью автономный инструмент 3D-сканирования. Без аккаунтов, сбора личных данных, рекламы и слежки.",
    "updated": "Последнее обновление: 19 декабря 2026 г.",
    "policy": [
      [
        "Камера и данные сканирования",
        [
          "Доступ к камере и LiDAR используется исключительно для съемки поверхности объектов и измерения реальных габаритов.",
          "Все фото, данные глубины и 3D-реконструкция обрабатываются офлайн на устройстве через системные фреймворки Apple (RealityKit и RoomPlan) и не передаются на серверы.",
          "После сохранения модели исходные фото и промежуточные файлы реконструкции удаляются автоматически; на устройстве остаются только 3D-модель и краткая запись."
        ]
      ],
      [
        "Хранение моделей и резервные копии",
        [
          "Все модели и записи хранятся локально в песочнице приложения, не синхронизируются с iCloud и исключены из облачных резервных копий.",
          "Вы можете переименовать, экспортировать или удалить любую модель в любой момент. Удаление модели или приложения безвозвратно стирает файлы."
        ]
      ],
      [
        "Экспорт и отправка",
        [
          "Конвертация форматов, упрощение сетки и обработка текстур выполняются на устройстве. Файлы покидают приложение только тогда, когда вы сами сохраняете или отправляете их через системное меню «Поделиться».",
          "Временные файлы экспорта автоматически удаляются после закрытия меню отправки."
        ]
      ],
      [
        "Журналы диагностики",
        [
          "Для диагностики сбоев приложение локально хранит технические логи за последние 7 дней и системные отчеты о сбоях (MetricKit) объемом до 10 МБ, без включения в облачные копии.",
          "Журналы содержат только технические данные (модель устройства, версия ОС, память, состояние) — без названий моделей, фото и геопозиции.",
          "Журналы никогда не отправляются автоматически. Их можно просмотреть, экспортировать вручную или очистить в Настройках."
        ]
      ],
      [
        "App Store и внешние переходы",
        [
          "Все операции, связанные с App Store, обрабатываются напрямую Apple (StoreKit). Разработчик не получает доступа к платежным данным или Аккаунту Apple.",
          "При нажатии «Отправить отзыв» или «Оценить приложение» открывается системная Почта или App Store; дальнейшую обработку выполняют ваш почтовый провайдер или Apple."
        ]
      ],
      [
        "Связаться с нами",
        [
          "Если у вас есть вопросы о данных и конфиденциальности в ND Shapeshot, напишите в NextDawn Technologies: nextdawntechnologies@gmail.com."
        ]
      ]
    ],
    "footerCopy": "© 2026 NextDawn Technologies · ND Shapeshot",
    "footerLinks": {
      "home": "Обзор",
      "support": "Поддержка",
      "privacy": "Данные и конфиденциальность"
    },
    "ctaTitle": "Начните 3D-сканирование на iPhone Pro и iPad Pro"
  }
};
