import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LOGIN = process.env.GITHUB_LOGIN || "Kashifhussain241";
const TOKEN = process.env.GITHUB_TOKEN;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = path.join(ROOT, "assets");
const API = "https://api.github.com/graphql";
const NOW = new Date();

const COLORS = {
  navy: "#142B45",
  muted: "#64748B",
  soft: "#7A8CA3",
  green: "#16C784",
  blue: "#3B82F6",
  purple: "#8B5CF6",
  none: "#EDF2F7",
  first: "#D5F8EA",
  second: "#92EBCB",
  third: "#42D6A0",
  fourth: "#16C784",
};

const LEVELS = {
  NONE: COLORS.none,
  FIRST_QUARTILE: COLORS.first,
  SECOND_QUARTILE: COLORS.second,
  THIRD_QUARTILE: COLORS.third,
  FOURTH_QUARTILE: COLORS.fourth,
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GITHUB_MARK = "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12";

if (!TOKEN) {
  throw new Error("GITHUB_TOKEN is required to generate the activity dashboard.");
}

const PROFILE_QUERY = `query($login: String!) {
  user(login: $login) {
    createdAt
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}`;

const RANGE_QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}`;

async function graphql(query, variables) {
  const response = await fetch(API, {
    method: "POST",
    headers: {
      Authorization: `bearer ${TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": `${LOGIN}-activity-dashboard`,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL request failed: ${response.status} ${response.statusText}`);
  }

  const payload = await response.json();

  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message).join("; "));
  }

  return payload.data;
}

function parseDay(value) {
  return new Date(`${value}T00:00:00Z`);
}

function ymd(date) {
  return date.toISOString().slice(0, 10);
}

function formatDate(value) {
  const date = typeof value === "string" ? parseDay(value) : value;
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function collectDays(weeks) {
  const unique = new Map();
  for (const week of weeks) {
    for (const day of week.contributionDays) {
      unique.set(day.date, day);
    }
  }
  return [...unique.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function calculateStreaks(days) {
  const today = ymd(NOW);
  const visible = days.filter((day) => day.date <= today);
  let longest = 0;
  let longestStart = null;
  let longestEnd = null;
  let run = 0;
  let runStart = null;
  let previous = null;

  for (const day of visible) {
    const gap = previous ? parseDay(day.date) - parseDay(previous.date) : null;
    if (day.contributionCount > 0) {
      if (run === 0 || gap !== 86400000) {
        run = 0;
        runStart = day.date;
      }
      run += 1;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      run = 0;
      runStart = null;
    }
    previous = day;
  }

  let index = visible.length - 1;
  if (index >= 0 && visible[index].date === today && visible[index].contributionCount === 0) {
    index -= 1;
  }

  let current = 0;
  let currentStart = null;
  let currentEnd = null;

  while (index >= 0) {
    const day = visible[index];
    if (day.contributionCount === 0) {
      break;
    }
    if (!currentEnd) {
      currentEnd = day.date;
    }
    currentStart = day.date;
    current += 1;
    index -= 1;
  }

  return { current, currentStart, currentEnd, longest, longestStart, longestEnd };
}

function icon(name, x, y, color) {
  const paths = {
    branch: `
      <line x1="6" y1="3" x2="6" y2="15"/>
      <circle cx="18" cy="6" r="3"/>
      <circle cx="6" cy="18" r="3"/>
      <path d="M18 9a9 9 0 0 1-9 9"/>`,
    code: `
      <path d="m18 16 4-4-4-4"/>
      <path d="m6 8-4 4 4 4"/>
      <path d="m14.5 4-5 16"/>`,
    trophy: `
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
      <path d="M4 22h16"/>
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>`,
  };

  return `<g transform="translate(${round(x)} ${round(y)})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</g>`;
}

function renderHeatmap({
  weeks,
  x,
  y,
  cell,
  gap,
  weekdayX,
  monthY,
  monthFont,
  weekdayFont,
  legendRight,
  legendY,
  legendFont,
}) {
  const output = [];
  const minMonthGap = cell + gap + monthFont * 1.8;
  const gridRight = x + weeks.length * (cell + gap) - gap;
  let lastMonth = -1;
  let lastLabelX = Number.NEGATIVE_INFINITY;

  weeks.forEach((week, weekIndex) => {
    for (const day of week.contributionDays) {
      const date = parseDay(day.date);
      if (date.getUTCDate() !== 1) {
        continue;
      }
      const month = date.getUTCMonth();
      if (month === lastMonth) {
        continue;
      }
      const rawX = x + weekIndex * (cell + gap);
      const alignEnd = rawX > gridRight - monthFont * 2.4;
      const labelX = alignEnd ? gridRight : rawX;
      if (labelX - lastLabelX >= minMonthGap) {
        output.push(
          `<text x="${round(labelX)}" y="${monthY}" fill="${COLORS.soft}" font-size="${monthFont}" font-weight="600"${alignEnd ? ' text-anchor="end"' : ""}>${MONTHS[month]}</text>`,
        );
        lastLabelX = labelX;
      }
      lastMonth = month;
    }
  });

  const weekdayRows = [
    [1, "Mon"],
    [3, "Wed"],
    [5, "Fri"],
  ];

  for (const [row, label] of weekdayRows) {
    const labelY = y + row * (cell + gap) + cell / 2 + weekdayFont * 0.34;
    output.push(
      `<text x="${weekdayX}" y="${round(labelY)}" fill="${COLORS.soft}" font-size="${weekdayFont}" font-weight="500" text-anchor="end">${label}</text>`,
    );
  }

  weeks.forEach((week, weekIndex) => {
    week.contributionDays.forEach((day, dayIndex) => {
      const cellX = x + weekIndex * (cell + gap);
      const cellY = y + dayIndex * (cell + gap);
      output.push(
        `<rect x="${round(cellX)}" y="${round(cellY)}" width="${cell}" height="${cell}" rx="${round(cell * 0.23)}" fill="${LEVELS[day.contributionLevel] || COLORS.none}"/>`,
      );
    });
  });

  const legendCell = Math.max(8, Math.round(cell * 0.55));
  const legendGap = Math.max(2, Math.round(gap * 0.6));
  const legendWidth = 5 * legendCell + 4 * legendGap;
  const squaresStart = legendRight - 36 - legendWidth;
  const squaresY = legendY - legendCell + 2;

  output.push(
    `<text x="${legendRight}" y="${legendY}" fill="${COLORS.soft}" font-size="${legendFont}" font-weight="500" text-anchor="end">More</text>`,
  );

  for (let index = 0; index < 5; index += 1) {
    const fill = [COLORS.none, COLORS.first, COLORS.second, COLORS.third, COLORS.fourth][index];
    output.push(
      `<rect x="${round(squaresStart + index * (legendCell + legendGap))}" y="${round(squaresY)}" width="${legendCell}" height="${legendCell}" rx="${round(legendCell * 0.22)}" fill="${fill}"/>`,
    );
  }

  output.push(
    `<text x="${round(squaresStart - 10)}" y="${legendY}" fill="${COLORS.soft}" font-size="${legendFont}" font-weight="500" text-anchor="end">Less</text>`,
  );

  return output.join("");
}

function renderCard({
  x,
  y,
  width,
  height,
  gradient,
  border,
  accent,
  accentSoft,
  iconName,
  eyebrow,
  value,
  label,
  padding = 28,
  badge = 48,
  badgeTop = 24,
  eyebrowSize = 12,
  eyebrowTop = 43,
  valueSize = 48,
  valueTop = 113,
  labelSize = 15,
  labelTop = 143,
}) {
  const badgeX = x + width - badge - padding;
  const badgeY = y + badgeTop;
  const iconOffset = Math.round((badge - 24) / 2);

  return `<g filter="url(#cardShadow)">
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="24" fill="url(#${gradient})" stroke="${border}" stroke-width="1.2"/>
    <text x="${x + padding}" y="${y + eyebrowTop}" fill="${accent}" font-size="${eyebrowSize}" font-weight="700" letter-spacing="1.5">${eyebrow}</text>
    <rect x="${badgeX}" y="${badgeY}" width="${badge}" height="${badge}" rx="${Math.round(badge * 0.31)}" fill="${accentSoft}"/>
    ${icon(iconName, badgeX + iconOffset, badgeY + iconOffset, accent)}
    <text x="${x + padding}" y="${y + valueTop}" fill="${COLORS.navy}" font-size="${valueSize}" font-weight="700" font-variant-numeric="tabular-nums">${value}</text>
    <text x="${x + padding}" y="${y + labelTop}" fill="#5E7085" font-size="${labelSize}" font-weight="600">${label}</text>
  </g>`;
}

function defs(prefix, width, height) {
  return `<defs>
    <clipPath id="${prefix}Frame"><rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="28"/></clipPath>
    <linearGradient id="${prefix}Bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="0.55" stop-color="#F8FBFF"/>
      <stop offset="1" stop-color="#F4F9FE"/>
    </linearGradient>
    <radialGradient id="${prefix}GreenGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${COLORS.green}" stop-opacity="0.18"/>
      <stop offset="1" stop-color="${COLORS.green}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${prefix}BlueGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${COLORS.blue}" stop-opacity="0.14"/>
      <stop offset="1" stop-color="${COLORS.blue}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${prefix}PurpleGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${COLORS.purple}" stop-opacity="0.12"/>
      <stop offset="1" stop-color="${COLORS.purple}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${prefix}Dots" width="26" height="26" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="1.5" r="1.5" fill="#8AA4C8" opacity="0.18"/>
    </pattern>
    <linearGradient id="${prefix}CardGreen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="1" stop-color="#F1FDF8"/>
    </linearGradient>
    <linearGradient id="${prefix}CardBlue" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="1" stop-color="#F2F7FF"/>
    </linearGradient>
    <linearGradient id="${prefix}CardPurple" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset="1" stop-color="#FAF6FF"/>
    </linearGradient>
    <filter id="cardShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="18" flood-color="#142B45" flood-opacity="0.08"/>
    </filter>
  </defs>`;
}

function decoration(prefix, width, height) {
  return `<rect width="${width}" height="${height}" fill="url(#${prefix}Bg)"/>
    <rect width="${width}" height="${height}" fill="url(#${prefix}Dots)"/>
    <circle cx="${width - 80}" cy="20" r="270" fill="url(#${prefix}GreenGlow)"/>
    <circle cx="50" cy="${height - 10}" r="280" fill="url(#${prefix}BlueGlow)"/>
    <circle cx="120" cy="40" r="220" fill="url(#${prefix}PurpleGlow)"/>
    <path d="M0 112H112L148 148H248" fill="none" stroke="${COLORS.purple}" stroke-opacity="0.12" stroke-width="1.5"/>
    <circle cx="112" cy="112" r="3" fill="${COLORS.purple}" fill-opacity="0.25"/>
    <path d="M${width} ${height - 118}H${width - 132}L${width - 174} ${height - 160}H${width - 286}" fill="none" stroke="${COLORS.green}" stroke-opacity="0.16" stroke-width="1.5"/>
    <circle cx="${width - 174}" cy="${height - 160}" r="3" fill="${COLORS.green}" fill-opacity="0.3"/>`;
}

function renderHeader({ width, iconX, iconY, iconScale, titleX, titleY, titleSize, updatedX, updatedY, updatedSize }) {
  return `<g>
    <g transform="translate(${iconX} ${iconY}) scale(${iconScale})">
      <path d="${GITHUB_MARK}" fill="${COLORS.navy}"/>
    </g>
    <text x="${titleX}" y="${titleY}" fill="${COLORS.navy}" font-size="${titleSize}" font-weight="700" letter-spacing="-0.7">GitHub Activity</text>
    <circle cx="${updatedX - 158}" cy="${updatedY - 5}" r="4" fill="${COLORS.green}"/>
    <text x="${updatedX}" y="${updatedY}" fill="${COLORS.soft}" font-size="${updatedSize}" font-weight="500" text-anchor="end">Updated ${formatDate(NOW)}</text>
  </g>`;
}

function renderDesktop({ calendar, total, streaks }) {
  const width = 1600;
  const height = 580;
  const panelX = 56;
  const panelY = 92;
  const panelWidth = 1488;
  const panelHeight = 270;
  const heatmap = renderHeatmap({
    weeks: calendar.weeks,
    x: 134,
    y: 172,
    cell: 20,
    gap: 5,
    weekdayX: 108,
    monthY: 160,
    monthFont: 13,
    weekdayFont: 12,
    legendRight: panelX + panelWidth - 28,
    legendY: 352,
    legendFont: 12,
  });

  const cardY = 386;
  const cardWidth = 480;
  const cardHeight = 168;
  const cards = [
    {
      x: 56,
      gradient: "desktopCardGreen",
      border: "#D8F5E8",
      accent: COLORS.green,
      accentSoft: "#E8FBF3",
      iconName: "branch",
      eyebrow: "ALL TIME",
      value: total,
      label: "Total Contributions",
    },
    {
      x: 560,
      gradient: "desktopCardBlue",
      border: "#DCEAFE",
      accent: COLORS.blue,
      accentSoft: "#EAF2FE",
      iconName: "code",
      eyebrow: "CURRENT",
      value: streaks.current,
      label: "Current Streak",
    },
    {
      x: 1064,
      gradient: "desktopCardPurple",
      border: "#E9E1FF",
      accent: COLORS.purple,
      accentSoft: "#F3EEFF",
      iconName: "trophy",
      eyebrow: "LONGEST",
      value: streaks.longest,
      label: "Longest Streak",
    },
  ]
    .map((card) => renderCard({ ...card, y: cardY, width: cardWidth, height: cardHeight }))
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc" font-family="Inter, Segoe UI, Helvetica Neue, Arial, sans-serif" text-rendering="geometricPrecision">
  <title id="title">GitHub Activity for ${escapeXml(LOGIN)}</title>
  <desc id="desc">${escapeXml(calendar.totalContributions)} contributions in the last year, ${escapeXml(total)} total contributions, a ${escapeXml(streaks.current)} day current streak and an ${escapeXml(streaks.longest)} day longest streak.</desc>
  ${defs("desktop", width, height)}
  <g clip-path="url(#desktopFrame)">
    ${decoration("desktop", width, height)}
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="28" fill="none" stroke="#E6EEF8" stroke-width="1.5"/>
    ${renderHeader({ width, iconX: 56, iconY: 31, iconScale: 1.3, titleX: 100, titleY: 61, titleSize: 31, updatedX: 1544, updatedY: 58, updatedSize: 13 })}
    <g filter="url(#cardShadow)">
      <rect x="${panelX}" y="${panelY}" width="${panelWidth}" height="${panelHeight}" rx="24" fill="#FFFFFF" stroke="#E6EEF8" stroke-width="1.2"/>
    </g>
    <text x="84" y="128" fill="${COLORS.navy}" font-size="18" font-weight="700">Contribution activity</text>
    <text x="${panelX + panelWidth - 28}" y="128" fill="${COLORS.muted}" font-size="14" font-weight="500" text-anchor="end">${calendar.totalContributions} contributions in the last year</text>
    ${heatmap}
    ${cards}
  </g>
</svg>
`;
}

function renderMobile({ calendar, total, streaks }) {
  const width = 720;
  const height = 930;
  const panelX = 24;
  const panelY = 90;
  const panelWidth = 672;
  const panelHeight = 240;
  const heatmap = renderHeatmap({
    weeks: calendar.weeks,
    x: 82,
    y: 170,
    cell: 10,
    gap: 1.5,
    weekdayX: 64,
    monthY: 156,
    monthFont: 15,
    weekdayFont: 13,
    legendRight: panelX + panelWidth - 20,
    legendY: 300,
    legendFont: 13,
  });

  const cardX = 24;
  const cardWidth = 672;
  const cardHeight = 170;
  const cards = [
    {
      y: 346,
      gradient: "mobileCardGreen",
      border: "#D8F5E8",
      accent: COLORS.green,
      accentSoft: "#E8FBF3",
      iconName: "branch",
      eyebrow: "ALL TIME",
      value: total,
      label: "Total Contributions",
    },
    {
      y: 534,
      gradient: "mobileCardBlue",
      border: "#DCEAFE",
      accent: COLORS.blue,
      accentSoft: "#EAF2FE",
      iconName: "code",
      eyebrow: "CURRENT",
      value: streaks.current,
      label: "Current Streak",
    },
    {
      y: 722,
      gradient: "mobileCardPurple",
      border: "#E9E1FF",
      accent: COLORS.purple,
      accentSoft: "#F3EEFF",
      iconName: "trophy",
      eyebrow: "LONGEST",
      value: streaks.longest,
      label: "Longest Streak",
    },
  ]
    .map((card) =>
      renderCard({
        ...card,
        x: cardX,
        width: cardWidth,
        height: cardHeight,
        padding: 26,
        badge: 50,
        badgeTop: 20,
        eyebrowSize: 14,
        eyebrowTop: 32,
        valueSize: 54,
        valueTop: 104,
        labelSize: 20,
        labelTop: 146,
      }),
    )
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc" font-family="Inter, Segoe UI, Helvetica Neue, Arial, sans-serif" text-rendering="geometricPrecision">
  <title id="title">GitHub Activity for ${escapeXml(LOGIN)}</title>
  <desc id="desc">${escapeXml(calendar.totalContributions)} contributions in the last year, ${escapeXml(total)} total contributions, a ${escapeXml(streaks.current)} day current streak and an ${escapeXml(streaks.longest)} day longest streak.</desc>
  ${defs("mobile", width, height)}
  <g clip-path="url(#mobileFrame)">
    ${decoration("mobile", width, height)}
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="28" fill="none" stroke="#E6EEF8" stroke-width="1.5"/>
    ${renderHeader({ width, iconX: 30, iconY: 27, iconScale: 1.32, titleX: 70, titleY: 52, titleSize: 30, updatedX: 690, updatedY: 52, updatedSize: 14 })}
    <g filter="url(#cardShadow)">
      <rect x="${panelX}" y="${panelY}" width="${panelWidth}" height="${panelHeight}" rx="22" fill="#FFFFFF" stroke="#E6EEF8" stroke-width="1.2"/>
    </g>
    <text x="44" y="122" fill="${COLORS.navy}" font-size="26" font-weight="700">Contribution activity</text>
    <text x="${panelX + panelWidth - 20}" y="122" fill="${COLORS.muted}" font-size="15" font-weight="500" text-anchor="end">${calendar.totalContributions} in the last year</text>
    ${heatmap}
    ${cards}
  </g>
</svg>
`;
}

async function main() {
  const profile = await graphql(PROFILE_QUERY, { login: LOGIN });
  const user = profile.user;
  const createdAt = new Date(user.createdAt);
  const currentYear = NOW.getUTCFullYear();
  const startYear = createdAt.getUTCFullYear();
  const allDays = [];
  const yearlyTotals = [];

  for (let year = startYear; year <= currentYear; year += 1) {
    const fromDate =
      year === startYear
        ? new Date(Date.UTC(createdAt.getUTCFullYear(), createdAt.getUTCMonth(), createdAt.getUTCDate()))
        : new Date(Date.UTC(year, 0, 1));
    const toDate = year === currentYear ? NOW : new Date(Date.UTC(year + 1, 0, 1) - 1);
    const range = await graphql(RANGE_QUERY, {
      login: LOGIN,
      from: fromDate.toISOString(),
      to: toDate.toISOString(),
    });
    const calendar = range.user.contributionsCollection.contributionCalendar;
    yearlyTotals.push(calendar.totalContributions);
    allDays.push(...collectDays(calendar.weeks));
  }

  const uniqueDays = collectDays(
    allDays.map((day) => ({ contributionDays: [day] })),
  );
  const total = uniqueDays.reduce((sum, day) => sum + day.contributionCount, 0);
  const streaks = calculateStreaks(uniqueDays);
  const calendar = user.contributionsCollection.contributionCalendar;

  await mkdir(ASSETS, { recursive: true });
  await Promise.all([
    writeFile(path.join(ASSETS, "github-activity.svg"), renderDesktop({ calendar, total, streaks }), "utf8"),
    writeFile(path.join(ASSETS, "github-activity-mobile.svg"), renderMobile({ calendar, total, streaks }), "utf8"),
  ]);

  console.log(
    JSON.stringify(
      {
        login: LOGIN,
        heatmapContributions: calendar.totalContributions,
        totalContributions: total,
        yearlyTotals,
        currentStreak: streaks.current,
        longestStreak: streaks.longest,
        updated: formatDate(NOW),
      },
      null,
      2,
    ),
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
