const CLOUDINARY_HOST = "res.cloudinary.com";
const UPLOAD_MARKER = "/image/upload/";
const REQUIRED_TRANSFORMATIONS = [
  "f_auto",
  "q_auto:good",
  "c_limit",
];
const APPEARANCE_TRANSFORMATIONS = [
  "c_fill",
  "c_scale",
  "c_crop",
  "c_thumb",
  "c_pad",
  "c_fit",
  "c_mfit",
  "c_mpad",
  "c_lfill",
  "c_lpad",
];
const CLOUDINARY_FORMATS = [
  "auto",
  "avif",
  "bmp",
  "gif",
  "heic",
  "heif",
  "jpg",
  "jxl",
  "png",
  "tiff",
  "webp",
];
const CLOUDINARY_CROP_MODES = [
  "crop",
  "fill",
  "fit",
  "lfill",
  "limit",
  "lpad",
  "mfit",
  "mpad",
  "pad",
  "scale",
  "thumb",
];
const CLOUDINARY_EFFECTS = [
  "art:",
  "blur:",
  "brightness:",
  "contrast:",
  "grayscale",
  "hue:",
  "improve",
  "negate",
  "oil_paint:",
  "saturation:",
  "sepia:",
  "sharpen",
  "vignette:",
];

const parseCloudinaryUrl = (src) => {
  if (typeof src !== "string" || !src.trim()) return null;

  const original = src.trim();
  const queryIndex = original.indexOf("?");
  const urlWithoutQuery =
    queryIndex === -1 ? original : original.slice(0, queryIndex);
  const query =
    queryIndex === -1 ? "" : original.slice(queryIndex);

  try {
    const parsed = new URL(urlWithoutQuery);
    if (
      parsed.hostname !== CLOUDINARY_HOST ||
      !parsed.pathname.includes(UPLOAD_MARKER)
    ) {
      return null;
    }

    const uploadIndex = parsed.pathname.indexOf(UPLOAD_MARKER);
    const prefix = `${parsed.origin}${parsed.pathname.slice(
      0,
      uploadIndex + UPLOAD_MARKER.length,
    )}`;
    const assetPath = parsed.pathname.slice(
      uploadIndex + UPLOAD_MARKER.length,
    );

    if (!assetPath) return null;
    return { prefix, assetPath, query };
  } catch {
    return null;
  }
};

const isValidTransformationToken = (token) => {
  if (token.startsWith("f_")) {
    return CLOUDINARY_FORMATS.includes(token.slice(2));
  }
  if (token.startsWith("q_")) {
    return (
      token === "q_auto" ||
      /^q_auto:[a-z]+$/.test(token) ||
      /^q_\d+(?:\.\d+)?$/.test(token)
    );
  }
  if (token.startsWith("c_")) {
    return CLOUDINARY_CROP_MODES.includes(token.slice(2));
  }
  if (token.startsWith("w_") || token.startsWith("h_")) {
    return (
      /^(?:w|h)_(?:auto|iw|ih|\d+(?:\.\d+)?)$/.test(token) ||
      /^(?:w|h)_auto:\w+$/.test(token)
    );
  }
  if (token.startsWith("e_")) {
    return CLOUDINARY_EFFECTS.some((effect) =>
      effect.endsWith(":")
        ? token.startsWith(`e_${effect}`)
        : token === `e_${effect}`,
    );
  }
  if (token.startsWith("dpr_")) {
    return /^dpr_(?:auto|\d+(?:\.\d+)?)$/.test(token);
  }
  if (token.startsWith("g_")) {
    return /^g_(?:auto|center|north|south|east|west|north_east|north_west|south_east|south_west|face|faces|adv_face|adv_faces|custom)$/.test(
      token,
    );
  }
  if (token.startsWith("a_")) {
    return /^a_(?:auto|(?:-?\d+(?:\.\d+)?))$/.test(token);
  }
  if (token.startsWith("t_")) {
    return /^t_[A-Za-z0-9_-]+$/.test(token);
  }
  if (token.startsWith("b_")) {
    return /^b_(?:auto|[A-Za-z0-9]+)$/.test(token);
  }
  if (/^[xy]\_/.test(token)) {
    return /^[xy]_[-+]?(?:\d+(?:\.\d+)?|iw|ih)$/.test(token);
  }
  if (token.startsWith("r_")) {
    return /^r_(?:\d+(?:\.\d+)?|max)$/.test(token);
  }
  return false;
};

const isTransformationSegment = (segment) =>
  Boolean(
    segment &&
      segment
        .split(",")
        .every((token) => isValidTransformationToken(token)),
  );

const hasAppearanceTransformation = (segment) =>
  APPEARANCE_TRANSFORMATIONS.some((token) =>
    segment.split(",").some((item) => item.startsWith(token)),
  );

const buildOptimizedAssetPath = (assetPath, width) => {
  const parts = assetPath.split("/");
  let transformEnd = 0;
  const transformSegments = [];

  while (
    transformEnd < parts.length &&
    isTransformationSegment(parts[transformEnd])
  ) {
    transformSegments.push(parts[transformEnd]);
    transformEnd += 1;
  }

  if (
    transformSegments.some((segment) =>
      hasAppearanceTransformation(segment),
    )
  ) {
    return null;
  }

  const existingTokens = transformSegments.flatMap((segment) =>
    segment.split(","),
  );
  const preservedTokens = existingTokens.filter(
    (token) =>
      !token.startsWith("f_") &&
      !token.startsWith("q_") &&
      !token.startsWith("c_") &&
      !token.startsWith("w_"),
  );
  const optimizedTransform = [
    ...preservedTokens,
    ...REQUIRED_TRANSFORMATIONS,
    `w_${width}`,
  ].join(",");

  return [optimizedTransform, ...parts.slice(transformEnd)].join("/");
};

export const getCloudinaryOptimizedUrl = (src, width) => {
  const parsed = parseCloudinaryUrl(src);
  if (!parsed) return src;

  const numericWidth = Number(width);
  if (!Number.isFinite(numericWidth) || numericWidth <= 0) return src;
  const roundedWidth = Math.round(numericWidth);
  if (roundedWidth < 1) return src;

  const optimizedAssetPath = buildOptimizedAssetPath(
    parsed.assetPath,
    roundedWidth,
  );
  if (!optimizedAssetPath) return src;

  return `${parsed.prefix}${optimizedAssetPath}${parsed.query}`;
};

export const getCloudinarySrcSet = (src, widths) => {
  const parsed = parseCloudinaryUrl(src);
  if (!parsed) return undefined;

  const validWidths = Array.isArray(widths)
    ? widths
        .map((width) => Number(width))
        .filter((width) => Number.isFinite(width) && width > 0)
        .map((width) => Math.round(width))
        .filter((width) => width >= 1)
    : [];
  if (!validWidths.length) return undefined;

  const entries = validWidths
    .filter((width, index) => validWidths.indexOf(width) === index)
    .map((width) => {
      const url = getCloudinaryOptimizedUrl(src, width);
      if (url === src) return null;
      return `${url} ${width}w`;
    })
    .filter(Boolean);

  return entries.length ? entries.join(", ") : undefined;
};
