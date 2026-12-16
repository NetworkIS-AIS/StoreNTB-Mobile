// =====================================================================
// SUPABASE CONFIGURATION & CLIENT INITIALIZATION
// =====================================================================
const SUPABASE_URL = 'https://fsxyvpcamnskexkrflpi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzeHl2cGNhbW5za2V4a3JmbHBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMjA2MTAsImV4cCI6MjExMTc5NjYxMH0.gLqkBY4C1WmhszzhZTUvOU6hXK5tx4b4vhml2Pw0XaM';
const INVENTORY_TABLE = 'inventory_items';
const PART_IMAGE_BUCKET = 'part-images';
const SIGNATURE_BUCKET = 'signatures';
const SIGNATURE_FOLDER = 'approvers';
const STORE_HEAD_SIGNATURE_PATH = 'approvers/audy.png';
const APPROVER_SIGNATURE_PATH = 'approvers/yothin.png';

const SESSION_STORAGE_KEY = 'sparepart_session_v2';
const LAST_EMAIL_KEY = 'sparepart_last_email';
const LARGE_TEXT_KEY = 'sparepart_large_text';

let supabaseClient = null;
try {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
} catch (err) {
    console.error("Supabase initialization error:", err);
}

// =====================================================================
// HTML ESCAPING & RPC HELPERS
// =====================================================================
function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function isRpcMissingError(err) {
    if (!err) return false;
    const msg = String(err.message || "");
    return err.code === "PGRST202" || err.code === "42883" || msg.includes("Could not find the function");
}

function refreshLucideIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
    }
}

// =====================================================================
// TECHNICAL SVG ILLUSTRATIONS (FALLBACK WHEN NO IMAGE URL IS PROVIDED)
// =====================================================================
const PART_ILLUSTRATIONS = {
    bearing: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <circle cx="60" cy="60" r="42" stroke="#64748b" stroke-width="8" class="fill-slate-200 dark:fill-slate-700"/>
            <circle cx="60" cy="60" r="24" stroke="#475569" stroke-width="7" class="fill-slate-100 dark:fill-slate-800"/>
            <circle cx="60" cy="30" r="5.5" fill="#94a3b8"/>
            <circle cx="60" cy="90" r="5.5" fill="#94a3b8"/>
            <circle cx="30" cy="60" r="5.5" fill="#94a3b8"/>
            <circle cx="90" cy="60" r="5.5" fill="#94a3b8"/>
            <circle cx="39" cy="39" r="5.5" fill="#94a3b8"/>
            <circle cx="81" cy="81" r="5.5" fill="#94a3b8"/>
            <circle cx="81" cy="39" r="5.5" fill="#94a3b8"/>
            <circle cx="39" cy="81" r="5.5" fill="#94a3b8"/>
            <circle cx="60" cy="60" r="33" stroke="#d92b2b" stroke-width="2" stroke-dasharray="4 4"/>
        </svg>`,
    valve: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="24" y="54" width="72" height="28" rx="4" fill="#334155"/>
            <rect x="36" y="34" width="32" height="20" rx="2" fill="#111315"/>
            <rect x="74" y="40" width="16" height="14" rx="2" fill="#d92b2b"/>
            <circle cx="38" cy="68" r="5" fill="#e2e8f0"/>
            <circle cx="60" cy="68" r="5" fill="#e2e8f0"/>
            <circle cx="82" cy="68" r="5" fill="#e2e8f0"/>
            <path d="M16 68H24M96 68H104" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
        </svg>`,
    belt: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <ellipse cx="60" cy="62" rx="40" ry="26" stroke="#1e293b" stroke-width="12"/>
            <ellipse cx="60" cy="62" rx="40" ry="26" stroke="#475569" stroke-width="4" stroke-dasharray="6 4"/>
            <path d="M32 52L46 46M74 78L88 72" stroke="#d92b2b" stroke-width="3" stroke-linecap="round"/>
        </svg>`,
    sensor: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="48" y="24" width="24" height="54" rx="3" fill="#94a3b8"/>
            <rect x="48" y="20" width="24" height="10" rx="2" fill="#d92b2b"/>
            <path d="M46 38H74M46 46H74M46 54H74M46 62H74" stroke="#475569" stroke-width="2.5"/>
            <circle cx="60" cy="70" r="3" fill="#f59e0b"/>
            <path d="M60 78V94C60 98 66 100 72 98" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
        </svg>`,
    contactor: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="30" y="22" width="60" height="76" rx="4" fill="#334155"/>
            <rect x="38" y="42" width="44" height="36" rx="2" fill="#e2e8f0"/>
            <rect x="48" y="52" width="24" height="16" rx="2" fill="#d92b2b"/>
            <circle cx="42" cy="31" r="4" fill="#94a3b8"/>
            <circle cx="60" cy="31" r="4" fill="#94a3b8"/>
            <circle cx="78" cy="31" r="4" fill="#94a3b8"/>
            <circle cx="42" cy="89" r="4" fill="#94a3b8"/>
            <circle cx="60" cy="89" r="4" fill="#94a3b8"/>
            <circle cx="78" cy="89" r="4" fill="#94a3b8"/>
        </svg>`,
    seal: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <circle cx="60" cy="60" r="36" stroke="#1e293b" stroke-width="14"/>
            <circle cx="60" cy="60" r="29" stroke="#d92b2b" stroke-width="2" stroke-dasharray="5 3"/>
            <circle cx="60" cy="60" r="36" stroke="#475569" stroke-width="2"/>
        </svg>`,
    wrench: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <path d="M34 86L76 44" stroke="#64748b" stroke-width="10" stroke-linecap="round"/>
            <path d="M26 94L46 74" stroke="#d92b2b" stroke-width="14" stroke-linecap="round"/>
            <circle cx="84" cy="36" r="14" stroke="#64748b" stroke-width="7"/>
            <path d="M88 24L96 32" stroke="#f8fafc" stroke-width="8" stroke-linecap="round"/>
        </svg>`,
    multimeter: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="34" y="18" width="52" height="84" rx="4" fill="#d97706"/>
            <rect x="42" y="26" width="36" height="22" rx="2" fill="#cbd5e1"/>
            <circle cx="60" cy="66" r="13" fill="#334155"/>
            <path d="M60 56V76" stroke="#f8fafc" stroke-width="3" stroke-linecap="round"/>
            <circle cx="46" cy="90" r="3.5" fill="#1e293b"/>
            <circle cx="60" cy="90" r="3.5" fill="#d92b2b"/>
            <circle cx="74" cy="90" r="3.5" fill="#d92b2b"/>
        </svg>`,
    motor: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="28" y="38" width="56" height="44" rx="4" fill="#334155"/>
            <path d="M36 46H76M36 54H76M36 62H76M36 70H76" stroke="#1e293b" stroke-width="3"/>
            <rect x="84" y="54" width="18" height="12" rx="2" fill="#94a3b8"/>
            <rect x="42" y="26" width="24" height="12" rx="2" fill="#d92b2b"/>
            <path d="M32 82L26 92H86L80 82" fill="#475569"/>
        </svg>`,
    fitting: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <path d="M26 60H94M60 60V30" stroke="#94a3b8" stroke-width="16" stroke-linecap="round"/>
            <rect x="20" y="48" width="12" height="24" rx="2" fill="#111315"/>
            <rect x="88" y="48" width="12" height="24" rx="2" fill="#111315"/>
            <rect x="48" y="22" width="24" height="12" rx="2" fill="#d92b2b"/>
        </svg>`,
    breaker: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="34" y="20" width="52" height="80" rx="3" fill="#e2e8f0" stroke="#64748b" stroke-width="3"/>
            <rect x="44" y="48" width="32" height="22" rx="2" fill="#1e293b"/>
            <rect x="48" y="54" width="24" height="8" rx="1" fill="#d92b2b"/>
            <circle cx="46" cy="30" r="3.5" fill="#475569"/>
            <circle cx="60" cy="30" r="3.5" fill="#475569"/>
            <circle cx="74" cy="30" r="3.5" fill="#475569"/>
            <circle cx="46" cy="90" r="3.5" fill="#475569"/>
            <circle cx="60" cy="90" r="3.5" fill="#475569"/>
            <circle cx="74" cy="90" r="3.5" fill="#475569"/>
        </svg>`,
    cylinder: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="20" y="44" width="54" height="32" rx="2" fill="#94a3b8"/>
            <rect x="16" y="40" width="10" height="40" rx="1" fill="#334155"/>
            <rect x="68" y="40" width="10" height="40" rx="1" fill="#334155"/>
            <rect x="78" y="55" width="26" height="10" rx="1" fill="#cbd5e1"/>
            <rect x="98" y="51" width="8" height="18" rx="1" fill="#d92b2b"/>
        </svg>`,
    gauge: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <circle cx="60" cy="54" r="32" fill="#ffffff" stroke="#475569" stroke-width="6"/>
            <path d="M40 64A22 22 0 1 1 80 64" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
            <path d="M60 54L74 40" stroke="#d92b2b" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="60" cy="54" r="4" fill="#1e293b"/>
            <rect x="54" y="86" width="12" height="14" rx="2" fill="#d97706"/>
        </svg>`,
    relay: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="38" y="24" width="44" height="54" rx="3" fill="#334155" fill-opacity="0.15" stroke="#334155" stroke-width="3"/>
            <rect x="46" y="34" width="28" height="24" rx="2" fill="#d97706"/>
            <rect x="34" y="78" width="52" height="18" rx="2" fill="#111315"/>
            <circle cx="60" cy="66" r="3" fill="#d92b2b"/>
        </svg>`
};

// =====================================================================
// SUPABASE PART IMAGE RESOLUTION (URL, STORAGE PATH, OR BUCKET MATCH)
// =====================================================================
const partBucketImageMap = new Map();
let partBucketIndexed = false;

function resolvePartImageUrl(rawImageValue, articleId = "", sku = "") {
    const raw = String(rawImageValue || "").trim();

    if (raw) {
        if (/^https?:\/\//i.test(raw) || /^data:image\//i.test(raw) || raw.startsWith("/src/") || raw.startsWith("./")) {
            return raw;
        }
        if (raw.startsWith("/storage/v1/object/")) {
            return `${SUPABASE_URL}${raw}`;
        }
        if (raw.startsWith("storage/v1/object/")) {
            return `${SUPABASE_URL}/${raw}`;
        }

        if (supabaseClient) {
            const clean = raw.replace(/^\/+/, "");
            const bucketPrefix = `${PART_IMAGE_BUCKET}/`;
            const objectPath = clean.startsWith(bucketPrefix) ? clean.slice(bucketPrefix.length) : clean;
            const { data } = supabaseClient.storage.from(PART_IMAGE_BUCKET).getPublicUrl(objectPath);
            if (data?.publicUrl) return data.publicUrl;
        }
    }

    const idKey = String(articleId || "").trim().toLowerCase();
    const skuKey = String(sku || "").trim().toLowerCase();
    if (idKey && partBucketImageMap.has(idKey)) return partBucketImageMap.get(idKey);
    if (skuKey && partBucketImageMap.has(skuKey)) return partBucketImageMap.get(skuKey);

    return "";
}

async function indexPartImagesBucketOnce() {
    if (partBucketIndexed || !supabaseClient) return;
    partBucketIndexed = true;

    try {
        const foldersToCheck = ["", "parts"];
        let updatedAny = false;

        for (const folder of foldersToCheck) {
            const { data: files, error } = await supabaseClient.storage
                .from(PART_IMAGE_BUCKET)
                .list(folder, { limit: 500, sortBy: { column: "name", order: "asc" } });

            if (error || !Array.isArray(files)) continue;

            for (const f of files) {
                if (!f.name || !/\.(png|jpe?g|webp|gif|svg)$/i.test(f.name)) continue;
                const stem = f.name.replace(/\.[^.]+$/, "").trim().toLowerCase();
                const fullPath = folder ? `${folder}/${f.name}` : f.name;
                const { data } = supabaseClient.storage.from(PART_IMAGE_BUCKET).getPublicUrl(fullPath);
                if (data?.publicUrl && stem && !partBucketImageMap.has(stem)) {
                    partBucketImageMap.set(stem, data.publicUrl);
                    updatedAny = true;
                }
            }
        }

        if (updatedAny && INVENTORY_DATA.length > 0) {
            let changed = false;
            for (const item of INVENTORY_DATA) {
                if (!item.imageUrl) {
                    const matched = resolvePartImageUrl("", item.article_id, item.sku);
                    if (matched) {
                        item.imageUrl = matched;
                        changed = true;
                    }
                }
            }
            if (changed) renderPartsList();
        }
    } catch (_) {
        // Bucket might not exist yet when images are stored as full URLs in DB
    }
}

function renderPartMedia(item, extraClasses = "") {
    const safeSku = escapeHtml(item.sku || item.name || "");
    const fallbackKey = PART_ILLUSTRATIONS[item.illustration] ? item.illustration : "bearing";
    const fallbackSvg = PART_ILLUSTRATIONS[fallbackKey];
    const resolvedUrl = item.imageUrl || "";

    if (resolvedUrl && (/^https?:\/\//i.test(resolvedUrl) || /^data:image\//i.test(resolvedUrl) || resolvedUrl.startsWith("/src/") || resolvedUrl.startsWith("./"))) {
        const safeUrl = escapeHtml(resolvedUrl);
        const safeClasses = escapeHtml(extraClasses);
        return `
            <img
                src="${safeUrl}"
                alt="${safeSku}"
                loading="lazy"
                referrerPolicy="no-referrer"
                data-fallback-key="${fallbackKey}"
                class="w-full h-full object-contain ${safeClasses}"
                onerror="handlePartImageError(this)"
            />
        `;
    }
    return fallbackSvg;
}

function handlePartImageError(imgEl) {
    const key = imgEl.dataset.fallbackKey || "bearing";
    const svg = PART_ILLUSTRATIONS[key] || PART_ILLUSTRATIONS.bearing;
    const wrapper = document.createElement("div");
    wrapper.className = "w-full h-full";
    wrapper.innerHTML = svg;
    imgEl.replaceWith(wrapper);
}

// =====================================================================
// DATA NORMALIZATION & FALLBACK INVENTORY DATASET
// =====================================================================
const EXCLUDED_SPEC_COLUMNS = new Set([
    "in-repair",
    "in_repair",
    "borrowed_out",
    "disposed_total",
    "min_stock",
    "created_at",
    "createdat",
    "image",
    "image_url",
    "img_url",
    "photo_url"
]);

const SPEC_COLUMN_LABELS = {
    article_id: "รหัสอะไหล่",
    article_no: "เลขที่อะไหล่",
    short_name: "ชื่อย่อ",
    article_desc: "รายละเอียด",
    group_name: "กลุ่มอะไหล่",
    brand: "ยี่ห้อ",
    model: "รุ่น",
    type: "ประเภท",
    unit: "หน่วยนับ",
    shelf_id: "โซน/ตู้จัดเก็บ",
    shelf_row: "ชั้น/แถว",
    onhand: "คงเหลือในคลัง",
    serial_no: "หมายเลขเครื่อง",
    remark: "หมายเหตุ",
    updated_at: "อัปเดตล่าสุด",
    updated_by: "ผู้แก้ไขล่าสุด",
    location: "สถานที่จัดเก็บ",
    warehouse: "คลังจัดเก็บ",
    category: "หมวดหมู่",
    sku: "รหัสสินค้า",
    status: "สถานะ"
};

function buildAllColumnSpecs(row) {
    const specs = {};
    if (!row || typeof row !== "object") return specs;

    Object.entries(row).forEach(([key, val]) => {
        const lowerKey = key.toLowerCase();
        if (EXCLUDED_SPEC_COLUMNS.has(lowerKey)) return;
        const label = SPEC_COLUMN_LABELS[lowerKey] || key;
        specs[label] = (val === null || val === undefined || String(val).trim() === "") ? "-" : String(val);
    });
    return specs;
}

function getPartSpecs(part) {
    if (!part) return {};
    if (part.rawRow) {
        if (!part._specs) {
            part._specs = buildAllColumnSpecs(part.rawRow);
        }
        return part._specs;
    }
    return part.specs || {};
}

function detectIllustrationKey(probe) {
    const p = probe.toLowerCase();
    if (p.includes("วาล์ว") || p.includes("valve")) return "valve";
    if (p.includes("สายพาน") || p.includes("belt")) return "belt";
    if (p.includes("เซนเซอร์") || p.includes("sensor") || p.includes("พร็อกซิมิตี้")) return "sensor";
    if (p.includes("คอนแทคเตอร์") || p.includes("contactor")) return "contactor";
    if (p.includes("ซีล") || p.includes("seal")) return "seal";
    if (p.includes("ประแจ") || p.includes("wrench")) return "wrench";
    if (p.includes("มิเตอร์") || p.includes("meter") || p.includes("fluke")) return "multimeter";
    if (p.includes("มอเตอร์") || p.includes("motor")) return "motor";
    if (p.includes("ข้อต่อ") || p.includes("fitting")) return "fitting";
    if (p.includes("เบรกเกอร์") || p.includes("breaker")) return "breaker";
    if (p.includes("กระบอกลม") || p.includes("cylinder")) return "cylinder";
    if (p.includes("เกจ") || p.includes("gauge")) return "gauge";
    if (p.includes("รีเลย์") || p.includes("relay")) return "relay";
    return "bearing";
}

function normalizeInventoryRow(row, index = 0) {
    const rawId = row.article_id ?? row.id ?? (index + 1);
    const sku = String(row.article_no || row.sku || `ART-${rawId}`).trim();
    const shortName = String(row.short_name || "").trim();
    const desc = String(row.article_desc || row.name || "").trim();
    const brand = String(row.brand || "").trim();
    const model = String(row.model || "").trim();

    const displayName = shortName || desc || sku;
    const groupName = String(row.group_name || row.category || "ทั่วไป").trim() || "ทั่วไป";
    const shelfId = String(row.shelf_id || row.zone || "คลังหลัก").trim();
    const shelfRow = String(row.shelf_row || "").trim();
    const shelfDisplay = shelfRow ? `${shelfId} / ชั้น ${shelfRow}` : shelfId;

    const onhandNum = Number(row.onhand ?? row.stock ?? 0);
    const minStockNum = Number(row.min_stock ?? row.minStock ?? 0);
    const unit = String(row.unit || "ชิ้น").trim() || "ชิ้น";
    const typeVal = String(row.type || "").trim();
    const rawImage = row.image || row.image_url || row.img_url || row.photo_url || row.picture || "";
    const imageVal = resolvePartImageUrl(rawImage, rawId, sku);

    const searchIndex = [
        rawId,
        sku,
        displayName,
        desc,
        brand,
        model,
        groupName,
        shelfDisplay
    ].join(" ").toLowerCase();

    return {
        id: rawId,
        article_id: rawId,
        sku,
        name: displayName,
        description: desc || displayName,
        category: groupName,
        brand,
        model,
        type: typeVal,
        imageUrl: imageVal,
        zone: shelfId,
        shelf_id: shelfId,
        shelf_row: shelfRow,
        shelf: shelfDisplay,
        stock: Number.isFinite(onhandNum) ? Math.max(0, onhandNum) : 0,
        minStock: Number.isFinite(minStockNum) ? Math.max(0, minStockNum) : 0,
        unit,
        illustration: detectIllustrationKey(`${groupName} ${displayName} ${desc} ${typeVal}`),
        searchIndex,
        rawRow: row,
        _specs: null
    };
}

const FALLBACK_INVENTORY_DATA = [
    {
        id: 1,
        article_id: 1,
        sku: "SKF-6205-2RS",
        name: "ลูกปืนเม็ดกลมตลับ SKF 6205-2RS",
        description: "ลูกปืนเม็ดกลมตลับ 25x52x15 mm ฝายางกันฝุ่น 2 ข้าง",
        category: "เครื่องกล/ลูกปืน",
        brand: "SKF",
        model: "6205-2RS1/C3",
        type: "Deep Groove Ball Bearing",
        imageUrl: "/src/assets/images/part_ball_bearing_1797394490583.jpg",
        zone: "Zone A",
        shelf_id: "Zone A",
        shelf_row: "1 / ช่อง 2",
        shelf: "Zone A / ชั้น 1 / ช่อง 2",
        stock: 14,
        minStock: 4,
        unit: "ตลับ",
        illustration: "bearing",
        searchIndex: "1 skf-6205-2rs ลูกปืนเม็ดกลมตลับ skf 6205-2rs 25x52x15 mm เครื่องกล/ลูกปืน zone a / ชั้น 1 / ช่อง 2",
        specs: {
            "รายละเอียดอะไหล่": "ลูกปืนเม็ดกลมตลับ 25x52x15 mm ฝายางกันฝุ่น 2 ข้าง",
            "ยี่ห้อ": "SKF",
            "รุ่น": "6205-2RS1/C3",
            "ตำแหน่งจัดเก็บ": "Zone A / ชั้น 1 / ช่อง 2"
        }
    },
    {
        id: 2,
        article_id: 2,
        sku: "SMC-SY5120-5DZ",
        name: "โซลินอยด์วาล์ว 5/2 ทาง 24VDC",
        description: "โซลินอยด์วาล์วนิวเมติก 5 พอร์ต คอยล์ 24VDC พร้อมไฟแสดงสถานะ",
        category: "นิวเมติก/วาล์ว",
        brand: "SMC",
        model: "SY5120-5DZ-01",
        type: "Solenoid Valve",
        imageUrl: "/src/assets/images/part_solenoid_valve_1797394491337.jpg",
        zone: "Zone B",
        shelf_id: "Zone B",
        shelf_row: "2 / ช่อง 4",
        shelf: "Zone B / ชั้น 2 / ช่อง 4",
        stock: 6,
        minStock: 2,
        unit: "ตัว",
        illustration: "valve",
        searchIndex: "2 smc-sy5120-5dz โซลินอยด์วาล์ว 5/2 ทาง 24vdc smc นิวเมติก/วาล์ว zone b / ชั้น 2 / ช่อง 4",
        specs: {
            "รายละเอียดอะไหล่": "โซลินอยด์วาล์วนิวเมติก 5 พอร์ต คอยล์ 24VDC",
            "ยี่ห้อ": "SMC",
            "รุ่น": "SY5120-5DZ-01",
            "ตำแหน่งจัดเก็บ": "Zone B / ชั้น 2 / ช่อง 4"
        }
    },
    {
        id: 3,
        article_id: 3,
        sku: "OMR-E2E-X5ME1",
        name: "พร็อกซิมิตี้เซนเซอร์ M12 NPN NO",
        description: "เซนเซอร์ตรวจจับโลหะ ระยะตรวจจับ 5 มม. สายยาว 2 เมตร",
        category: "ไฟฟ้า/เซนเซอร์",
        brand: "OMRON",
        model: "E2E-X5ME1 2M",
        type: "Proximity Sensor",
        imageUrl: "/src/assets/images/part_proximity_sensor_1797394491248.jpg",
        zone: "Zone C",
        shelf_id: "Zone C",
        shelf_row: "1 / ช่อง 1",
        shelf: "Zone C / ชั้น 1 / ช่อง 1",
        stock: 3,
        minStock: 4,
        unit: "ตัว",
        illustration: "sensor",
        searchIndex: "3 omr-e2e-x5me1 พร็อกซิมิตี้เซนเซอร์ m12 npn no omron ไฟฟ้า/เซนเซอร์ zone c / ชั้น 1 / ช่อง 1",
        specs: {
            "รายละเอียดอะไหล่": "เซนเซอร์ตรวจจับโลหะ M12 ระยะ 5 มม. 12-24VDC",
            "ยี่ห้อ": "OMRON",
            "รุ่น": "E2E-X5ME1 2M",
            "ตำแหน่งจัดเก็บ": "Zone C / ชั้น 1 / ช่อง 1"
        }
    },
    {
        id: 4,
        article_id: 4,
        sku: "SCH-LC1D18M7",
        name: "แมกเนติกคอนแทคเตอร์ 18A 220VAC",
        description: "คอนแทคเตอร์ควบคุมมอเตอร์ 3 โพล คอยล์ 220VAC 1NO+1NC",
        category: "ไฟฟ้า/คอนโทรล",
        brand: "Schneider",
        model: "LC1D18M7",
        type: "Magnetic Contactor",
        imageUrl: "/src/assets/images/part_magnetic_contactor_1797394491716.jpg",
        zone: "Zone C",
        shelf_id: "Zone C",
        shelf_row: "3 / ช่อง 2",
        shelf: "Zone C / ชั้น 3 / ช่อง 2",
        stock: 8,
        minStock: 2,
        unit: "ตัว",
        illustration: "contactor",
        searchIndex: "4 sch-lc1d18m7 แมกเนติกคอนแทคเตอร์ 18a 220vac schneider ไฟฟ้า/คอนโทรล zone c / ชั้น 3 / ช่อง 2",
        specs: {
            "รายละเอียดอะไหล่": "คอนแทคเตอร์ 3 โพล 18A คอยล์ 220VAC",
            "ยี่ห้อ": "Schneider",
            "รุ่น": "LC1D18M7",
            "ตำแหน่งจัดเก็บ": "Zone C / ชั้น 3 / ช่อง 2"
        }
    },
    {
        id: 5,
        article_id: 5,
        sku: "BANDO-B48",
        name: "สายพานร่องวี Bando ร่อง B48",
        description: "สายพานส่งกำลังอุตสาหกรรม ทนความร้อนและน้ำมัน",
        category: "เครื่องกล/สายพาน",
        brand: "BANDO",
        model: "B-48",
        type: "V-Belt",
        imageUrl: "/src/assets/images/part_v_belt_1797394491544.jpg",
        zone: "Zone A",
        shelf_id: "Zone A",
        shelf_row: "4 / ช่อง 5",
        shelf: "Zone A / ชั้น 4 / ช่อง 5",
        stock: 0,
        minStock: 3,
        unit: "เส้น",
        illustration: "belt",
        searchIndex: "5 bando-b48 สายพานร่องวี bando ร่อง b48 เครื่องกล/สายพาน zone a / ชั้น 4 / ช่อง 5",
        specs: {
            "รายละเอียดอะไหล่": "สายพานร่องวี เบอร์ B48",
            "ยี่ห้อ": "BANDO",
            "รุ่น": "B-48",
            "ตำแหน่งจัดเก็บ": "Zone A / ชั้น 4 / ช่อง 5"
        }
    },
    {
        id: 6,
        article_id: 6,
        sku: "NOK-TC-30-50-8",
        name: "ซีลกันน้ำมัน NOK TC 30x50x8",
        description: "ออยล์ซีลยาง NBR ป้องกันการรั่วซึมของน้ำมันและฝุ่น",
        category: "เครื่องกล/ซีล",
        brand: "NOK",
        model: "TC 30-50-8",
        type: "Oil Seal",
        imageUrl: "/src/assets/images/part_oil_seal_1797394492349.jpg",
        zone: "Zone A",
        shelf_id: "Zone A",
        shelf_row: "2 / ช่อง 3",
        shelf: "Zone A / ชั้น 2 / ช่อง 3",
        stock: 19,
        minStock: 5,
        unit: "ชิ้น",
        illustration: "seal",
        searchIndex: "6 nok-tc-30-50-8 ซีลกันน้ำมัน nok tc 30x50x8 เครื่องกล/ซีล zone a / ชั้น 2 / ช่อง 3",
        specs: {
            "รายละเอียดอะไหล่": "ซีลกันน้ำมัน 30x50x8 mm NBR",
            "ยี่ห้อ": "NOK",
            "รุ่น": "TC 30-50-8",
            "ตำแหน่งจัดเก็บ": "Zone A / ชั้น 2 / ช่อง 3"
        }
    }
];

let INVENTORY_DATA = [...FALLBACK_INVENTORY_DATA];

// Application state
const state = {
    searchQuery: "",
    statusFilter: "all",
    categoryFilter: "all",
    currentPage: 1,
    itemsPerPage: 10,
    selectedPartId: null,
    modalPage: 1,
    detailQty: 1,
    cart: [], // Array of { article_id, qty }
    jobIdInput: "",
    isSparePart: false,
    isSubmittingWithdraw: false,
    isLoading: false,
    dataSource: "fallback",
    currentEmployee: null,
    lastVoucherData: null,
    lastVoucherPdfUrl: null,
    lastVoucherPdfFilename: "",
    lastVoucherPdfKey: "",
    qrDataUrlCache: {},
    historyItems: [],
    signaturesLoaded: false,
    storeHeadSignature: {
        url: "",
        dataUrl: "",
        name: "นายทัพพ์วริศ พฤกษ์ทรานนท์",
        empId: "560827"
    },
    approverSignature: {
        url: "",
        dataUrl: "",
        name: "นายโยธิน วงศ์ศรีเสลา",
        empId: "560826"
    }
};

// =====================================================================
// SUPABASE QUERY & SYNC OPERATIONS
// =====================================================================
function updateFallbackBanner() {
    const banner = document.getElementById("fallback-warning-banner");
    if (!banner) return;
    banner.classList.toggle("hidden", state.dataSource === "supabase");
}

function setInventoryLoadingUI(isLoading) {
    const loadingEl = document.getElementById("loading-state");
    const listEl = document.getElementById("parts-list");
    const refreshIcon = document.getElementById("refresh-icon");
    const refreshIconDesktop = document.getElementById("refresh-icon-desktop");

    if (refreshIcon) refreshIcon.classList.toggle("animate-spin", isLoading);
    if (refreshIconDesktop) refreshIconDesktop.classList.toggle("animate-spin", isLoading);

    if (loadingEl && listEl) {
        const showSkeleton = isLoading && state.dataSource !== "supabase";
        loadingEl.classList.toggle("hidden", !showSkeleton);
        listEl.classList.toggle("hidden", showSkeleton);
    }
}

function reconcileCartWithInventory() {
    if (!Array.isArray(state.cart)) {
        state.cart = [];
        return;
    }
    const nextCart = [];
    for (const entry of state.cart) {
        const part = findSelectedPart(entry.article_id);
        if (!part || part.stock <= 0) continue;
        nextCart.push({
            article_id: String(part.article_id),
            qty: Math.min(part.stock, Math.max(1, Number(entry.qty) || 1))
        });
    }
    state.cart = nextCart;
}

async function fetchInventoryFromSupabase(showFeedback = false) {
    if (state.isLoading) return;
    if (!supabaseClient) {
        state.dataSource = "fallback";
        updateFallbackBanner();
        renderCartUI();
        if (showFeedback) showToast("ไม่พบไลบรารีฐานข้อมูล กำลังแสดงข้อมูลออฟไลน์", "warning");
        return;
    }

    state.isLoading = true;
    setInventoryLoadingUI(true);

    try {
        const { data, error } = await supabaseClient
            .from(INVENTORY_TABLE)
            .select("*")
            .order("article_id", { ascending: true });

        if (error) throw error;

        if (Array.isArray(data) && data.length > 0) {
            INVENTORY_DATA = data.map((row, idx) => normalizeInventoryRow(row, idx));
            state.dataSource = "supabase";
            reconcileCartWithInventory();
            renderCategoryFilters();
            updateWelcomeStats();
            renderPartsList();
            renderCartUI();
            indexPartImagesBucketOnce();
            if (showFeedback) {
                showToast(`อัปเดตสต็อกล่าสุดแล้ว (${INVENTORY_DATA.length} รายการ)`);
            }
        } else {
            INVENTORY_DATA = [...FALLBACK_INVENTORY_DATA];
            state.dataSource = "fallback";
            reconcileCartWithInventory();
            renderCategoryFilters();
            updateWelcomeStats();
            renderPartsList();
            renderCartUI();
            if (showFeedback) {
                showToast("ไม่พบข้อมูลในตาราง inventory_items", "warning");
            }
        }
    } catch (err) {
        console.error("Failed to fetch from Supabase:", err);
        state.dataSource = "fallback";
        renderCartUI();
        if (showFeedback) {
            showToast(`เชื่อมต่อฐานข้อมูลไม่สำเร็จ: ${err.message || "ตรวจสอบสิทธิ์การเข้าถึง"}`, "error");
        }
    } finally {
        state.isLoading = false;
        setInventoryLoadingUI(false);
        updateFallbackBanner();
    }
}

function refreshInventory() {
    fetchInventoryFromSupabase(true);
}

// =====================================================================
// EMPLOYEE EMAIL + EMP_ID LOGIN & SESSION PERSISTENCE
// =====================================================================
function showEmpLoginError(message) {
    const errorBox = document.getElementById("emp-login-error");
    const errorText = document.getElementById("emp-login-error-text");
    const emailEl = document.getElementById("emp-email-input");
    const idEl = document.getElementById("emp-id-input");

    if (errorText) errorText.textContent = message;
    if (errorBox) errorBox.classList.remove("hidden");
    [emailEl, idEl].forEach(el => {
        if (el) el.classList.add("ring-2", "ring-rose-500/60");
    });
}

function clearEmpLoginError() {
    const errorBox = document.getElementById("emp-login-error");
    const emailEl = document.getElementById("emp-email-input");
    const idEl = document.getElementById("emp-id-input");

    if (errorBox) errorBox.classList.add("hidden");
    [emailEl, idEl].forEach(el => {
        if (el) el.classList.remove("ring-2", "ring-rose-500/60");
    });
}

function handleLoginFieldInput() {
    clearEmpLoginError();
}

function handleEmpIdInput(inputEl) {
    const rawVal = inputEl.value;
    if (!rawVal) {
        clearEmpLoginError();
        return;
    }
    if (!/^\d+$/.test(rawVal)) {
        showEmpLoginError("รหัสพนักงานต้องเป็นตัวเลขเท่านั้น");
    } else {
        clearEmpLoginError();
    }
}

function toggleEmpIdVisibility() {
    const inputEl = document.getElementById("emp-id-input");
    const openIcon = document.getElementById("eye-icon-open");
    const closedIcon = document.getElementById("eye-icon-closed");
    if (!inputEl) return;

    const showPlain = inputEl.type === "password";
    inputEl.type = showPlain ? "text" : "password";
    if (openIcon) openIcon.classList.toggle("hidden", showPlain);
    if (closedIcon) closedIcon.classList.toggle("hidden", !showPlain);
}

function applyLoggedInEmployee(employee) {
    state.currentEmployee = {
        emp_id: String(employee.emp_id),
        fullname_th: employee.fullname_th || `พนักงาน ${employee.emp_id}`,
        email: employee.email || ""
    };

    const mobNameEl = document.getElementById("mobile-employee-name");
    const mobIdEl = document.getElementById("mobile-employee-id");

    if (mobNameEl) mobNameEl.textContent = state.currentEmployee.fullname_th;
    if (mobIdEl) mobIdEl.textContent = `รหัส ${state.currentEmployee.emp_id}`;
}

function saveEmployeeSession(employee) {
    try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(employee));
        if (employee.email) {
            localStorage.setItem(LAST_EMAIL_KEY, employee.email);
        }
    } catch (_) {}
}

function restoreEmployeeSession() {
    try {
        const lastEmail = localStorage.getItem(LAST_EMAIL_KEY);
        const emailEl = document.getElementById("emp-email-input");
        if (lastEmail && emailEl && !emailEl.value) {
            emailEl.value = lastEmail;
        }

        const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.emp_id) return false;

        applyLoggedInEmployee(parsed);
        enterApp();
        if (state.dataSource !== "supabase" && !state.isLoading) {
            fetchInventoryFromSupabase(false);
        }
        return true;
    } catch (_) {
        return false;
    }
}

async function verifyEmployeeAndEnter() {
    const emailEl = document.getElementById("emp-email-input");
    const inputEl = document.getElementById("emp-id-input");
    const loginBtn = document.getElementById("emp-login-btn");
    const loginBtnText = document.getElementById("emp-login-btn-text");

    if (!emailEl || !inputEl) return;

    const rawEmail = emailEl.value.trim().toLowerCase();
    const rawEmpId = inputEl.value.trim();

    if (!rawEmail) {
        showEmpLoginError("กรุณากรอกอีเมลพนักงานก่อนเข้าสู่ระบบ");
        emailEl.focus();
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
        showEmpLoginError("รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง");
        emailEl.focus();
        return;
    }

    if (!rawEmpId) {
        showEmpLoginError("กรุณากรอกรหัสพนักงาน");
        inputEl.focus();
        return;
    }

    if (!/^\d+$/.test(rawEmpId)) {
        showEmpLoginError("รหัสพนักงานต้องเป็นตัวเลขเท่านั้น");
        inputEl.focus();
        return;
    }

    if (!supabaseClient) {
        showEmpLoginError("ไม่สามารถเชื่อมต่อฐานข้อมูลได้");
        return;
    }

    if (loginBtn) loginBtn.disabled = true;
    if (loginBtnText) loginBtnText.textContent = "กำลังตรวจสอบบัญชี...";

    try {
        const { data, error } = await supabaseClient.rpc("login_employee_by_email", {
            p_email: rawEmail,
            p_emp_id: rawEmpId
        });

        if (error) throw error;

        if (!data || !data.success || !data.employee) {
            showEmpLoginError(data?.message || "อีเมลหรือรหัสพนักงานไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง");
            inputEl.focus();
            return;
        }

        clearEmpLoginError();
        applyLoggedInEmployee(data.employee);
        saveEmployeeSession(state.currentEmployee);

        enterApp();
        if (state.dataSource !== "supabase" && !state.isLoading) {
            fetchInventoryFromSupabase(false);
        }
        showToast(`ยินดีต้อนรับ ${state.currentEmployee.fullname_th}`);
    } catch (err) {
        console.error("Employee verification error:", err);
        if (isRpcMissingError(err)) {
            showEmpLoginError("ยังไม่ได้ติดตั้งฟังก์ชัน login_employee_by_email ในฐานข้อมูล");
        } else {
            showEmpLoginError(`เข้าสู่ระบบไม่สำเร็จ: ${err.message || "เกิดข้อผิดพลาด"}`);
        }
    } finally {
        if (loginBtn) loginBtn.disabled = false;
        if (loginBtnText) loginBtnText.textContent = "เข้าสู่คลังอะไหล่";
    }
}

function enterApp() {
    document.getElementById("landing-screen").classList.add("hidden");
    const invScreen = document.getElementById("inventory-screen");
    invScreen.classList.remove("hidden");
    invScreen.classList.add("flex");

    updateFallbackBanner();
    setInventoryLoadingUI(state.isLoading);

    requestAnimationFrame(() => {
        renderPartsList();
        renderCartUI();
    });
}

function goHome() {
    closeDetailModal();
    closeCartModal();
    closeScannerModal();
    closeHistoryModal();
    closeWithdrawSuccessModal();
    closePdfVoucherModal();

    if (state.lastVoucherPdfUrl) {
        try {
            URL.revokeObjectURL(state.lastVoucherPdfUrl);
        } catch (_) {}
    }

    try {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (_) {}

    state.currentEmployee = null;
    state.selectedPartId = null;
    state.lastVoucherData = null;
    state.lastVoucherPdfUrl = null;
    state.lastVoucherPdfFilename = "";
    state.lastVoucherPdfKey = "";
    state.historyItems = [];
    state.cart = [];
    state.jobIdInput = "";
    state.isSparePart = false;
    state.searchQuery = "";
    state.statusFilter = "all";
    state.categoryFilter = "all";
    state.currentPage = 1;

    const searchInput = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search-btn");
    if (searchInput) searchInput.value = "";
    if (clearBtn) clearBtn.classList.add("hidden");

    const invScreen = document.getElementById("inventory-screen");
    invScreen.classList.add("hidden");
    invScreen.classList.remove("flex");
    document.getElementById("landing-screen").classList.remove("hidden");

    const inputEl = document.getElementById("emp-id-input");
    if (inputEl) {
        inputEl.value = "";
        inputEl.type = "password";
    }
    const openIcon = document.getElementById("eye-icon-open");
    const closedIcon = document.getElementById("eye-icon-closed");
    if (openIcon) openIcon.classList.remove("hidden");
    if (closedIcon) closedIcon.classList.add("hidden");
    clearEmpLoginError();
    renderCartUI();
}

function updateWelcomeStats() {
    const total = INVENTORY_DATA.length;
    const inStock = INVENTORY_DATA.filter(item => item.stock > item.minStock).length;
    const lowStock = INVENTORY_DATA.filter(item => item.stock > 0 && item.stock <= item.minStock).length;
    const outStock = INVENTORY_DATA.filter(item => item.stock === 0).length;

    const totalEl = document.getElementById("stat-total");
    const inStockEl = document.getElementById("stat-instock");
    const lowStockEl = document.getElementById("stat-low");
    const outStockEl = document.getElementById("stat-out");

    if (totalEl) totalEl.textContent = total;
    if (inStockEl) inStockEl.textContent = inStock;
    if (lowStockEl) lowStockEl.textContent = lowStock;
    if (outStockEl) outStockEl.textContent = outStock;
}

// =====================================================================
// ACCESSIBILITY: LARGE TEXT MODE, THEME & VIEWPORT HELPERS
// =====================================================================
function syncLargeTextToggleUI(isLarge) {
    document.querySelectorAll(".large-text-toggle").forEach(btn => {
        btn.classList.toggle("text-[#2563eb]", isLarge);
        btn.classList.toggle("dark:text-[#60a5fa]", isLarge);
        btn.classList.toggle("font-bold", isLarge);
    });
    document.querySelectorAll(".large-text-label").forEach(el => {
        el.textContent = isLarge ? "ขนาดปกติ" : "ตัวใหญ่";
    });
}

function initLargeTextMode() {
    const saved = localStorage.getItem(LARGE_TEXT_KEY);
    const isLarge = saved === null ? false : saved === "true";
    document.documentElement.classList.toggle("large-text", isLarge);
    syncLargeTextToggleUI(isLarge);
}

function toggleLargeTextMode() {
    const htmlEl = document.documentElement;
    const willBeLarge = !htmlEl.classList.contains("large-text");
    htmlEl.classList.toggle("large-text", willBeLarge);
    localStorage.setItem(LARGE_TEXT_KEY, String(willBeLarge));
    syncLargeTextToggleUI(willBeLarge);
    showToast(willBeLarge ? "เปิดโหมดตัวอักษรใหญ่แล้ว" : "เปลี่ยนเป็นขนาดตัวอักษรปกติแล้ว");
}

function initTheme() {
    const savedTheme = localStorage.getItem("sparepart_theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = savedTheme ? savedTheme === "dark" : prefersDark;
    document.documentElement.classList.toggle("dark", isDark);
}

function toggleTheme() {
    const htmlEl = document.documentElement;
    const willBeDark = !htmlEl.classList.contains("dark");
    htmlEl.classList.toggle("dark", willBeDark);
    localStorage.setItem("sparepart_theme", willBeDark ? "dark" : "light");
}

function syncViewportMetrics() {
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--app-vh", `${vh}px`);
}

// =====================================================================
// MULTI-PART REQUISITION BASKET (CART) MANAGEMENT
// =====================================================================
function getCartQuantity(partId) {
    const idStr = String(partId);
    const found = state.cart.find(item => String(item.article_id) === idStr);
    return found ? found.qty : 0;
}

function getCartDetails() {
    return state.cart
        .map(entry => {
            const part = findSelectedPart(entry.article_id);
            if (!part) return null;
            return { part, qty: Math.min(part.stock, Math.max(1, entry.qty)) };
        })
        .filter(Boolean);
}

function addToCart(partId, qtyToAdd = 1) {
    const part = findSelectedPart(partId);
    if (!part || part.stock <= 0) {
        showToast("อะไหล่รายการนี้หมดสต็อก", "warning");
        return;
    }

    const idStr = String(part.article_id);
    const existing = state.cart.find(item => String(item.article_id) === idStr);
    const addAmount = Math.max(1, Number(qtyToAdd) || 1);

    if (existing) {
        const nextQty = Math.min(part.stock, existing.qty + addAmount);
        if (nextQty === existing.qty) {
            showToast(`เลือกครบจำนวนคงเหลือแล้ว (${part.stock} ${part.unit})`, "warning");
            return;
        }
        existing.qty = nextQty;
    } else {
        state.cart.push({
            article_id: idStr,
            qty: Math.min(part.stock, addAmount)
        });
    }

    renderPartsList();
    renderCartUI();
    showToast(`เพิ่ม "${part.name}" ใส่ตะกร้าแล้ว`);
}

function setCartItemQty(partId, exactQty) {
    const part = findSelectedPart(partId);
    const idStr = String(partId);
    const idx = state.cart.findIndex(item => String(item.article_id) === idStr);

    if (!part || part.stock <= 0 || exactQty <= 0) {
        if (idx !== -1) state.cart.splice(idx, 1);
    } else {
        const clamped = Math.min(part.stock, Math.max(1, Number(exactQty) || 1));
        if (idx !== -1) {
            state.cart[idx].qty = clamped;
        } else {
            state.cart.push({ article_id: idStr, qty: clamped });
        }
    }

    renderPartsList();
    renderCartUI();
}

function updateCartQty(partId, delta) {
    const part = findSelectedPart(partId);
    if (!part) return;

    const current = getCartQuantity(partId);
    const next = current + delta;

    if (next <= 0) {
        removeFromCart(partId);
        return;
    }
    if (next > part.stock) {
        showToast(`คงเหลือสูงสุด ${part.stock} ${part.unit}`, "warning");
        return;
    }
    setCartItemQty(partId, next);
}

function removeFromCart(partId) {
    const idStr = String(partId);
    state.cart = state.cart.filter(item => String(item.article_id) !== idStr);
    renderPartsList();
    renderCartUI();
}

function clearCart() {
    if (state.isSubmittingWithdraw) return;
    state.cart = [];
    renderPartsList();
    renderCartUI();
    closeCartModal();
    showToast("ล้างรายการขอเบิกแล้ว");
}

function setWithdrawMode(isSpare) {
    state.isSparePart = Boolean(isSpare);
    if (state.isSparePart) {
        state.jobIdInput = "";
    }
    renderCartFooterInto("desktop-cart-footer", "desktop");
    renderCartFooterInto("mobile-cart-footer", "mobile");

    if (!state.isSparePart) {
        requestAnimationFrame(() => {
            const input = document.getElementById("cart-job-id-input-desktop") || document.getElementById("cart-job-id-input-mobile");
            if (input && window.innerWidth >= 1024) {
                const desk = document.getElementById("cart-job-id-input-desktop");
                if (desk) desk.focus();
            } else {
                const mob = document.getElementById("cart-job-id-input-mobile");
                if (mob) mob.focus();
            }
        });
    }
}

function handleJobIdChange(val, sourcePrefix) {
    state.jobIdInput = val;
    const otherPrefix = sourcePrefix === "desktop" ? "mobile" : "desktop";
    const otherInput = document.getElementById(`cart-job-id-input-${otherPrefix}`);
    if (otherInput && otherInput.value !== val) {
        otherInput.value = val;
    }
    ["desktop", "mobile"].forEach(prefix => {
        const errEl = document.getElementById(`cart-job-error-${prefix}`);
        if (errEl) errEl.classList.add("hidden");
    });
}

function buildCartItemsHtml(details) {
    if (details.length === 0) {
        return `
            <div class="p-8 text-center space-y-2">
                <div class="w-12 h-12 rounded-2xl neu-inset mx-auto flex items-center justify-center text-[var(--neu-text-secondary)]">
                    <i data-lucide="shopping-cart" class="w-5 h-5"></i>
                </div>
                <p class="font-display font-bold text-sm pt-1">ตะกร้าเบิกยังว่างอยู่</p>
                <p class="text-xs text-[var(--neu-text-secondary)] leading-relaxed">
                    แตะที่รายการอะไหล่ด้านซ้ายเพื่อดูรายละเอียดและหยิบใส่ตะกร้า
                </p>
            </div>
        `;
    }

    return details.map(({ part, qty }) => {
        const safeId = escapeHtml(part.article_id);
        const safeUnit = escapeHtml(part.unit);

        return `
            <div class="p-3.5 flex items-start gap-3">
                <div data-part-id="${safeId}" onclick="openDetailModal(this.dataset.partId)" class="w-16 h-16 rounded-2xl neu-inset p-1.5 shrink-0 cursor-pointer flex items-center justify-center overflow-hidden">
                    ${renderPartMedia(part)}
                </div>

                <div class="min-w-0 flex-1 space-y-2">
                    <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                            <div class="text-[11px] text-[var(--neu-text-secondary)] truncate">
                                รหัส ${safeId} · ${escapeHtml(part.shelf)}
                            </div>
                            <div class="font-semibold text-sm leading-snug line-clamp-2">
                                ${escapeHtml(part.name)}
                            </div>
                        </div>

                        <button type="button" data-part-id="${safeId}" onclick="removeFromCart(this.dataset.partId)" aria-label="ลบรายการนี้" class="min-w-[38px] min-h-[38px] rounded-xl neu-btn text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                    </div>

                    <div class="flex items-center justify-between gap-2">
                        <span class="text-xs text-[var(--neu-text-secondary)] tabular-nums">
                            คงเหลือ <strong class="text-[var(--neu-text-primary)]">${part.stock}</strong> ${safeUnit}
                        </span>

                        <div class="inline-flex items-center gap-1 p-1 rounded-xl neu-inset">
                            <button type="button" data-part-id="${safeId}" onclick="updateCartQty(this.dataset.partId, -1)" ${state.isSubmittingWithdraw ? "disabled" : ""} aria-label="ลดจำนวน" class="min-w-[36px] min-h-[36px] rounded-lg neu-btn flex items-center justify-center disabled:opacity-40">
                                <i data-lucide="minus" class="w-4 h-4"></i>
                            </button>
                            <span class="text-sm font-semibold tabular-nums min-w-[44px] text-center px-1 select-none">
                                ${qty} <span class="text-[11px] font-normal">${safeUnit}</span>
                            </span>
                            <button type="button" data-part-id="${safeId}" onclick="updateCartQty(this.dataset.partId, 1)" ${qty >= part.stock || state.isSubmittingWithdraw ? "disabled" : ""} aria-label="เพิ่มจำนวน" class="min-w-[36px] min-h-[36px] rounded-lg neu-btn flex items-center justify-center disabled:opacity-35">
                                <i data-lucide="plus" class="w-4 h-4"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

function renderCartFooterInto(containerId, prefix) {
    const footerEl = document.getElementById(containerId);
    if (!footerEl) return;

    const details = getCartDetails();
    const totalItems = details.length;
    const totalUnits = details.reduce((sum, d) => sum + d.qty, 0);
    const isOffline = state.dataSource !== "supabase";

    if (totalItems === 0) {
        footerEl.innerHTML = `
            <button type="button" disabled class="w-full min-h-[48px] px-4 rounded-2xl neu-inset text-[var(--neu-text-secondary)] font-semibold text-sm cursor-not-allowed">
                เลือกอะไหล่อย่างน้อย 1 รายการเพื่อเบิก
            </button>
        `;
        return;
    }

    footerEl.innerHTML = `
        <div class="space-y-3">
            <!-- Mode Selector: Job ID vs Spare part -->
            <div class="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl neu-inset">
                <button type="button" onclick="setWithdrawMode(false)" ${state.isSubmittingWithdraw ? "disabled" : ""} class="min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${!state.isSparePart ? "neu-surface-sm text-[#2563eb] dark:text-[#60a5fa]" : "text-[var(--neu-text-secondary)]"}">
                    ระบุเลข Job ID
                </button>
                <button type="button" onclick="setWithdrawMode(true)" ${state.isSubmittingWithdraw ? "disabled" : ""} class="min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${state.isSparePart ? "neu-surface-sm text-[#2563eb] dark:text-[#60a5fa]" : "text-[var(--neu-text-secondary)]"}">
                    Spare part
                </button>
            </div>

            ${!state.isSparePart ? `
                <div>
                    <label for="cart-job-id-input-${prefix}" class="block text-xs font-semibold text-[var(--neu-text-secondary)] mb-1.5">
                        เลขที่งาน (Job ID)
                    </label>
                    <input
                        id="cart-job-id-input-${prefix}"
                        type="text"
                        value="${escapeHtml(state.jobIdInput)}"
                        oninput="handleJobIdChange(this.value, '${prefix}')"
                        onkeydown="if(event.key==='Enter'){ event.preventDefault(); submitCartWithdrawal(); }"
                        placeholder="เช่น JOB-2026-001"
                        ${state.isSubmittingWithdraw ? "disabled" : ""}
                        class="w-full h-11 px-3.5 rounded-xl neu-inset text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#2563eb]/35"
                    >
                </div>
            ` : `
                <div class="p-3 rounded-xl neu-inset text-xs font-medium text-[var(--neu-text-secondary)]">
                    เบิกเป็น Spare part สำรองหน้างาน (ไม่ต้องระบุเลข Job ID)
                </div>
            `}

            <p id="cart-job-error-${prefix}" class="hidden text-xs font-semibold text-rose-600 dark:text-rose-400">
                กรุณากรอกเลข Job ID หรือเลือกเบิกแบบ Spare part
            </p>

            ${isOffline ? `
                <div class="p-3 rounded-xl neu-inset text-xs font-semibold text-amber-800 dark:text-amber-300">
                    เชื่อมต่อฐานข้อมูลไม่ได้ — กรุณากดรีเฟรชก่อนบันทึกเบิก
                </div>
            ` : ""}

            <button
                type="button"
                onclick="submitCartWithdrawal()"
                ${state.isSubmittingWithdraw || isOffline ? "disabled" : ""}
                class="w-full min-h-[48px] px-4 rounded-2xl neu-btn-primary font-semibold text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-45 disabled:pointer-events-none"
            >
                <i data-lucide="check-circle-2" class="w-5 h-5 shrink-0"></i>
                <span>${state.isSubmittingWithdraw ? "กำลังบันทึกการเบิก..." : `ยืนยันเบิก (${totalItems} รายการ · ${totalUnits} ชิ้น)`}</span>
            </button>
        </div>
    `;
}

function renderCartUI() {
    const details = getCartDetails();
    const totalItems = details.length;
    const totalUnits = details.reduce((sum, d) => sum + d.qty, 0);

    const summaryText = totalItems > 0
        ? `${totalItems} รายการ · รวม ${totalUnits} ชิ้น`
        : "ยังไม่มีอะไหล่ในตะกร้า";

    const deskSummary = document.getElementById("desktop-cart-summary");
    const deskClear = document.getElementById("desktop-cart-clear-btn");
    const deskItems = document.getElementById("desktop-cart-items");

    const mobDockBtn = document.getElementById("mobile-cart-dock-btn");
    const mobBarSummary = document.getElementById("mobile-cart-bar-summary");
    const mobSheetSummary = document.getElementById("mobile-cart-sheet-summary");
    const mobClear = document.getElementById("mobile-cart-clear-btn");
    const mobItems = document.getElementById("mobile-cart-items");

    if (deskSummary) deskSummary.textContent = summaryText;
    if (deskClear) deskClear.classList.toggle("hidden", totalItems === 0);
    if (deskItems) deskItems.innerHTML = buildCartItemsHtml(details);
    renderCartFooterInto("desktop-cart-footer", "desktop");

    if (mobDockBtn) mobDockBtn.classList.toggle("hidden", totalItems === 0);
    if (mobBarSummary) mobBarSummary.textContent = `ตะกร้า (${totalUnits})`;
    if (mobSheetSummary) mobSheetSummary.textContent = summaryText;
    if (mobClear) mobClear.classList.toggle("hidden", totalItems === 0);
    if (mobItems) mobItems.innerHTML = buildCartItemsHtml(details);
    renderCartFooterInto("mobile-cart-footer", "mobile");

    refreshLucideIcons();
}

let cartCloseTimer = null;

function openCartModal() {
    const modal = document.getElementById("cart-modal");
    const backdrop = document.getElementById("cart-backdrop");
    const sheet = document.getElementById("cart-sheet");
    if (!modal || !backdrop || !sheet) return;

    if (cartCloseTimer) {
        clearTimeout(cartCloseTimer);
        cartCloseTimer = null;
    }

    renderCartUI();
    modal.classList.remove("hidden");
    requestAnimationFrame(() => {
        backdrop.classList.remove("opacity-0");
        backdrop.classList.add("opacity-100");
        sheet.classList.remove("closed");
        sheet.classList.add("open");
    });
}

function closeCartModal() {
    const modal = document.getElementById("cart-modal");
    const backdrop = document.getElementById("cart-backdrop");
    const sheet = document.getElementById("cart-sheet");
    if (!modal || modal.classList.contains("hidden")) return;

    backdrop.classList.remove("opacity-100");
    backdrop.classList.add("opacity-0");
    sheet.classList.remove("open");
    sheet.classList.add("closed");

    if (cartCloseTimer) clearTimeout(cartCloseTimer);
    cartCloseTimer = setTimeout(() => {
        modal.classList.add("hidden");
        cartCloseTimer = null;
    }, 200);
}

async function submitCartWithdrawal() {
    if (state.isSubmittingWithdraw) return;

    const details = getCartDetails();
    if (details.length === 0) return;

    if (!supabaseClient || state.dataSource !== "supabase") {
        showToast("ไม่สามารถเชื่อมต่อฐานข้อมูลได้ กรุณากดอัปเดตสต็อกก่อนเบิก", "error");
        return;
    }

    const jobTrimmed = state.jobIdInput.trim();
    if (!state.isSparePart && !jobTrimmed) {
        ["desktop", "mobile"].forEach(prefix => {
            const errEl = document.getElementById(`cart-job-error-${prefix}`);
            if (errEl) errEl.classList.remove("hidden");
        });
        const activeInput = window.innerWidth >= 1024
            ? document.getElementById("cart-job-id-input-desktop")
            : document.getElementById("cart-job-id-input-mobile");
        if (activeInput) activeInput.focus();
        return;
    }

    state.isSubmittingWithdraw = true;
    renderCartUI();

    let batchVoucher = null;
    let pdfResult = null;
    let failedMessage = "";
    let rpcMissingHit = false;

    try {
        const cartPayload = details.map(({ part, qty }) => ({
            article_id: String(part.article_id),
            qty: Math.min(part.stock, Math.max(1, qty))
        }));

        const { data: cartData, error: cartErr } = await supabaseClient.rpc("withdraw_inventory_cart", {
            p_items: cartPayload,
            p_job_id: state.isSparePart ? null : jobTrimmed,
            p_is_spare_part: Boolean(state.isSparePart),
            p_emp_id: state.currentEmployee ? String(state.currentEmployee.emp_id) : "",
            p_emp_name: state.currentEmployee ? state.currentEmployee.fullname_th : null
        });

        if (cartErr) throw cartErr;

        if (!cartData || !cartData.success) {
            const failId = cartData?.article_id ? String(cartData.article_id) : null;
            if (cartData && cartData.code === "INSUFFICIENT_STOCK" && failId && typeof cartData.available === "number") {
                const targetPart = details.find(d => String(d.part.article_id) === failId)?.part;
                if (targetPart) {
                    targetPart.stock = Math.max(0, cartData.available);
                    if (targetPart.rawRow && typeof targetPart.rawRow === "object") {
                        targetPart.rawRow.onhand = targetPart.stock;
                        targetPart._specs = null;
                    }
                    state.cart = state.cart
                        .map(entry => {
                            if (String(entry.article_id) !== failId) return entry;
                            return targetPart.stock > 0
                                ? { ...entry, qty: Math.min(entry.qty, targetPart.stock) }
                                : null;
                        })
                        .filter(Boolean);
                }
            }
            failedMessage = cartData?.message || "ตัดเบิกทั้งตะกร้าไม่สำเร็จ กรุณาตรวจสอบยอดคงเหลือ";
        } else {
            const returnedItems = Array.isArray(cartData.items) && cartData.items.length > 0
                ? cartData.items
                : [cartData];

            const sharedDocNo = String(cartData.doc_no || returnedItems[0]?.doc_no || "").trim();
            const sharedCreatedAt = cartData.created_at || returnedItems[0]?.created_at || new Date().toISOString();
            const sharedEmpId = cartData.emp_id || (state.currentEmployee ? String(state.currentEmployee.emp_id) : "");
            const sharedEmpName = cartData.emp_name || (state.currentEmployee ? state.currentEmployee.fullname_th : "");
            const sharedJobId = cartData.job_id ?? (state.isSparePart ? null : jobTrimmed);
            const sharedIsSpare = typeof cartData.is_spare_part === "boolean"
                ? cartData.is_spare_part
                : Boolean(state.isSparePart);

            const normalizedItems = returnedItems.map(itemRow => {
                const rowId = String(itemRow.article_id ?? "");
                const matched = details.find(d => String(d.part.article_id) === rowId);
                const part = matched?.part;
                const reqQty = Number(itemRow.qty ?? matched?.qty ?? 1);
                const beforeQty = Number(itemRow.balance_before ?? part?.stock ?? reqQty);
                const afterQty = Number(itemRow.balance_after ?? Math.max(0, beforeQty - reqQty));

                if (part) {
                    part.stock = Math.max(0, afterQty);
                    if (part.rawRow && typeof part.rawRow === "object") {
                        part.rawRow.onhand = part.stock;
                        part._specs = null;
                    }
                }

                return {
                    ...itemRow,
                    doc_no: sharedDocNo,
                    created_at: itemRow.created_at || sharedCreatedAt,
                    emp_id: itemRow.emp_id || sharedEmpId,
                    emp_name: itemRow.emp_name || sharedEmpName,
                    job_id: itemRow.job_id ?? sharedJobId,
                    is_spare_part: typeof itemRow.is_spare_part === "boolean" ? itemRow.is_spare_part : sharedIsSpare,
                    article_id: itemRow.article_id ?? part?.article_id ?? rowId,
                    article_no: itemRow.article_no || part?.sku || "-",
                    short_name: itemRow.short_name || part?.name || "-",
                    article_desc: itemRow.article_desc || part?.description || "-",
                    brand: itemRow.brand || part?.brand || "-",
                    model: itemRow.model || part?.model || "-",
                    shelf: itemRow.shelf || part?.shelf || "-",
                    qty: reqQty,
                    unit: itemRow.unit || part?.unit || "ชิ้น",
                    balance_before: beforeQty,
                    balance_after: afterQty
                };
            });

            state.cart = [];
            state.jobIdInput = "";
            state.isSparePart = false;

            batchVoucher = {
                isBatch: normalizedItems.length > 1,
                doc_no: sharedDocNo,
                primary_doc_no: sharedDocNo,
                created_at: sharedCreatedAt,
                emp_id: sharedEmpId,
                emp_name: sharedEmpName,
                job_id: sharedJobId,
                is_spare_part: sharedIsSpare,
                items: normalizedItems
            };

            state.lastVoucherData = batchVoucher;
            pdfResult = await saveWithdrawalPdfImmediately(batchVoucher);
        }
    } catch (err) {
        console.error("Batch cart RPC error:", err);
        if (isRpcMissingError(err)) {
            rpcMissingHit = true;
        } else {
            failedMessage = err.message || "เกิดข้อผิดพลาดในการบันทึกการเบิก";
        }
    }

    state.isSubmittingWithdraw = false;

    updateWelcomeStats();
    renderPartsList();
    renderCartUI();

    if (batchVoucher) {
        closeCartModal();
        openWithdrawSuccessModal(batchVoucher, pdfResult);
    } else if (rpcMissingHit) {
        showToast("ยังไม่ได้ติดตั้งฟังก์ชัน withdraw_inventory_cart ในฐานข้อมูล Supabase", "error");
    } else if (failedMessage) {
        showToast(failedMessage, "error");
    }
}

// =====================================================================
// FILTERING, PAGINATION & NEUMORPHIC 1-COLUMN CATALOG RENDERING
// =====================================================================
const CAT_PILL_ACTIVE = "cat-pill min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 neu-btn-primary";
const CAT_PILL_INACTIVE = "cat-pill min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 neu-btn text-[var(--neu-text-secondary)] hover:text-[var(--neu-text-primary)]";

function renderCategoryFilters() {
    const bar = document.getElementById("category-filter-bar");
    if (!bar) return;

    const categories = Array.from(
        new Set(INVENTORY_DATA.map(item => item.category).filter(Boolean))
    );

    const buttonsHTML = [
        `<button type="button" data-cat="all" onclick="setCategoryFilter(this.dataset.cat)" class="${state.categoryFilter === "all" ? CAT_PILL_ACTIVE : CAT_PILL_INACTIVE}">ทุกหมวดหมู่</button>`,
        ...categories.map(cat => {
            const safeCat = escapeHtml(cat);
            const cls = state.categoryFilter === cat ? CAT_PILL_ACTIVE : CAT_PILL_INACTIVE;
            return `<button type="button" data-cat="${safeCat}" onclick="setCategoryFilter(this.dataset.cat)" class="${cls}">${safeCat}</button>`;
        })
    ];

    bar.innerHTML = buttonsHTML.join("");
}

function syncCategoryFilterPillStyles() {
    document.querySelectorAll("#category-filter-bar .cat-pill").forEach(btn => {
        const isSelected = btn.dataset.cat === state.categoryFilter;
        btn.className = isSelected ? CAT_PILL_ACTIVE : CAT_PILL_INACTIVE;
    });
}

function getFilteredParts() {
    const q = state.searchQuery.trim().toLowerCase();

    return INVENTORY_DATA.filter(item => {
        if (state.statusFilter === "in_stock" && !(item.stock > item.minStock)) return false;
        if (state.statusFilter === "low_stock" && !(item.stock > 0 && item.stock <= item.minStock)) return false;
        if (state.statusFilter === "out_of_stock" && !(item.stock === 0)) return false;
        if (state.categoryFilter !== "all" && item.category !== state.categoryFilter) return false;

        if (!q) return true;
        return item.searchIndex.includes(q);
    });
}

let searchDebounceTimer = null;
function handleSearch(immediate = false) {
    const input = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search-btn");
    const nextQuery = input ? input.value : "";

    if (clearBtn) {
        clearBtn.classList.toggle("hidden", !nextQuery);
    }

    const applySearch = () => {
        state.searchQuery = nextQuery;
        state.currentPage = 1;
        renderPartsList();
    };

    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    if (immediate) {
        applySearch();
    } else {
        searchDebounceTimer = setTimeout(applySearch, 140);
    }
}

function clearSearch() {
    const input = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search-btn");
    if (input) input.value = "";
    if (clearBtn) clearBtn.classList.add("hidden");
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    state.searchQuery = "";
    state.currentPage = 1;
    renderPartsList();
}

function setStatusFilter(status) {
    state.statusFilter = status;
    state.currentPage = 1;

    document.querySelectorAll(".status-pill").forEach(btn => {
        const key = btn.getAttribute("data-status");
        const isSelected = key === status;
        btn.className = isSelected
            ? "status-pill min-h-[44px] px-1 py-1 rounded-xl text-xs sm:text-sm font-semibold transition-all flex flex-col sm:flex-row items-center justify-center sm:gap-1.5 neu-surface-sm text-[#2563eb] dark:text-[#60a5fa] min-w-0"
            : "status-pill min-h-[44px] px-1 py-1 rounded-xl text-xs sm:text-sm font-semibold transition-all flex flex-col sm:flex-row items-center justify-center sm:gap-1.5 text-[var(--neu-text-secondary)] hover:text-[var(--neu-text-primary)] min-w-0";
    });

    renderPartsList();
}

function setCategoryFilter(category) {
    state.categoryFilter = category;
    state.currentPage = 1;
    syncCategoryFilterPillStyles();
    renderPartsList();
}

function resetAllFilters() {
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    state.searchQuery = "";
    state.statusFilter = "all";
    state.categoryFilter = "all";
    state.currentPage = 1;

    const input = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search-btn");
    if (input) input.value = "";
    if (clearBtn) clearBtn.classList.add("hidden");

    setStatusFilter("all");
    syncCategoryFilterPillStyles();
    renderPartsList();
}

function changePage(delta) {
    const filtered = getFilteredParts();
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.itemsPerPage));
    const nextPage = Math.min(totalPages, Math.max(1, state.currentPage + delta));
    if (nextPage !== state.currentPage) {
        state.currentPage = nextPage;
        renderPartsList();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

function renderPaginationDots(pageDotsEl, currentPage, totalPages) {
    if (!pageDotsEl) return;
    const maxDots = 7;
    let start = 1;
    let end = totalPages;

    if (totalPages > maxDots) {
        const half = Math.floor(maxDots / 2);
        start = Math.max(1, currentPage - half);
        end = start + maxDots - 1;
        if (end > totalPages) {
            end = totalPages;
            start = end - maxDots + 1;
        }
    }

    let dotsHtml = "";
    for (let i = start; i <= end; i++) {
        const active = i === currentPage;
        dotsHtml += `<span class="h-1.5 rounded-full transition-all ${active ? "w-5 bg-[#2563eb] dark:bg-[#60a5fa]" : "w-1.5 bg-slate-400/50 dark:bg-slate-600/60"}"></span>`;
    }
    pageDotsEl.innerHTML = dotsHtml;
}

function renderPartsList() {
    const listContainer = document.getElementById("parts-list");
    const emptyState = document.getElementById("empty-state");
    const pageIndicator = document.getElementById("page-indicator");
    const pageDots = document.getElementById("page-dots");
    const prevBtn = document.getElementById("prev-page-btn");
    const nextBtn = document.getElementById("next-page-btn");

    if (!listContainer) return;

    const filtered = getFilteredParts();
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / state.itemsPerPage));

    if (state.currentPage > totalPages) {
        state.currentPage = totalPages;
    }

    if (totalItems === 0) {
        listContainer.innerHTML = "";
        listContainer.classList.add("hidden");
        if (emptyState && !state.isLoading) {
            emptyState.classList.remove("hidden");
            emptyState.classList.add("flex");
        }
    } else {
        listContainer.classList.remove("hidden");
        if (emptyState) {
            emptyState.classList.add("hidden");
            emptyState.classList.remove("flex");
        }

        const startIdx = (state.currentPage - 1) * state.itemsPerPage;
        const pageItems = filtered.slice(startIdx, startIdx + state.itemsPerPage);

        listContainer.innerHTML = pageItems.map(item => {
            const safeId = escapeHtml(item.article_id ?? item.id);
            const qtyInCart = getCartQuantity(item.article_id ?? item.id);

            let stockFrameClass = "border border-emerald-500/75 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
            let statusIcon = "check-circle-2";
            if (item.stock === 0) {
                stockFrameClass = "border border-rose-500/80 bg-rose-500/10 text-rose-600 dark:text-rose-400";
                statusIcon = "x-circle";
            } else if (item.stock <= item.minStock) {
                stockFrameClass = "border border-amber-500/85 bg-amber-500/10 text-amber-700 dark:text-amber-400";
                statusIcon = "alert-triangle";
            }

            return `
                <article
                    role="button"
                    tabindex="0"
                    data-part-id="${safeId}"
                    onclick="openDetailModal(this.dataset.partId)"
                    onkeydown="if(event.key==='Enter' || event.key===' '){ event.preventDefault(); openDetailModal(this.dataset.partId); }"
                    class="neu-card-interactive w-full max-w-full overflow-hidden rounded-2xl p-3 sm:p-3.5 flex items-center gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]"
                >
                    <!-- Left: Compact Recessed Thumbnail -->
                    <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl neu-inset p-1.5 shrink-0 flex items-center justify-center overflow-hidden">
                        ${renderPartMedia(item)}
                    </div>

                    <!-- Right: Concise Part Information -->
                    <div class="flex-1 min-w-0 space-y-1.5">
                        <div class="flex items-center gap-1.5 text-xs text-[var(--neu-text-secondary)] min-w-0">
                            <span class="font-semibold text-[var(--neu-text-primary)] shrink-0">รหัส ${safeId}</span>
                            <span aria-hidden="true" class="shrink-0">·</span>
                            <span class="truncate min-w-0">${escapeHtml(item.category)}</span>
                            ${qtyInCart > 0 ? `
                                <span aria-hidden="true" class="shrink-0">·</span>
                                <span class="font-semibold text-[#2563eb] dark:text-[#60a5fa] tabular-nums shrink-0">ในตะกร้า ${qtyInCart}</span>
                            ` : ""}
                        </div>

                        <h3 class="font-display font-bold text-base sm:text-lg leading-snug line-clamp-2 break-words">
                            ${escapeHtml(item.name)}
                        </h3>

                        <div class="flex flex-wrap items-center justify-between gap-2 pt-0.5 min-w-0">
                            <span class="inline-flex items-center gap-1 text-xs font-medium text-[var(--neu-text-secondary)] min-w-0 max-w-full">
                                <i data-lucide="map-pin" class="w-3.5 h-3.5 shrink-0"></i>
                                <span class="truncate">${escapeHtml(item.shelf)}</span>
                            </span>

                            <span class="inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-xs font-semibold tabular-nums shrink-0 ${stockFrameClass}">
                                <i data-lucide="${statusIcon}" class="w-3.5 h-3.5 shrink-0"></i>
                                <span>คงเหลือ ${item.stock} ${escapeHtml(item.unit)}</span>
                            </span>
                        </div>
                    </div>

                    <!-- Disclosure Indicator -->
                    <div class="text-[var(--neu-text-secondary)] shrink-0">
                        <i data-lucide="chevron-right" class="w-5 h-5"></i>
                    </div>
                </article>
            `;
        }).join("");
    }

    if (pageIndicator) {
        pageIndicator.textContent = `หน้า ${state.currentPage} / ${totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = state.currentPage <= 1;
    if (nextBtn) nextBtn.disabled = state.currentPage >= totalPages;
    renderPaginationDots(pageDots, state.currentPage, totalPages);
    refreshLucideIcons();
}

// =====================================================================
// FULLSCREEN DETAIL MODAL (TOP HERO IMAGE -> INFO/SPEC BAR -> ADD TO CART)
// =====================================================================
let detailCloseTimer = null;

function findSelectedPart(partId = state.selectedPartId) {
    return INVENTORY_DATA.find(p => String(p.article_id ?? p.id) === String(partId));
}

function openDetailModal(partId) {
    const part = findSelectedPart(partId);
    if (!part) return;

    if (detailCloseTimer) {
        clearTimeout(detailCloseTimer);
        detailCloseTimer = null;
    }

    state.selectedPartId = part.article_id ?? part.id;
    state.modalPage = 1;
    const inCart = getCartQuantity(state.selectedPartId);
    state.detailQty = part.stock > 0 ? (inCart > 0 ? inCart : 1) : 0;

    const modal = document.getElementById("detail-modal");
    const backdrop = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("bottom-sheet");

    renderModalPage();

    modal.classList.remove("hidden");
    requestAnimationFrame(() => {
        backdrop.classList.remove("opacity-0");
        backdrop.classList.add("opacity-100");
        sheet.classList.remove("closed");
        sheet.classList.add("open");
    });
}

function closeDetailModal() {
    const modal = document.getElementById("detail-modal");
    const backdrop = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("bottom-sheet");
    if (!modal || modal.classList.contains("hidden")) return;

    backdrop.classList.remove("opacity-100");
    backdrop.classList.add("opacity-0");
    sheet.classList.remove("open");
    sheet.classList.add("closed");

    if (detailCloseTimer) clearTimeout(detailCloseTimer);
    detailCloseTimer = setTimeout(() => {
        modal.classList.add("hidden");
        detailCloseTimer = null;
    }, 200);
}

function setModalPage(pageNum) {
    state.modalPage = pageNum;
    renderModalPage();
}

function adjustDetailQty(delta) {
    const part = findSelectedPart();
    if (!part || part.stock <= 0) return;

    const nextQty = Math.min(part.stock, Math.max(1, state.detailQty + delta));
    if (nextQty === state.detailQty) return;
    state.detailQty = nextQty;

    const qtyValEl = document.getElementById("modal-qty-value");
    const decBtn = document.getElementById("modal-qty-dec");
    const incBtn = document.getElementById("modal-qty-inc");
    const confirmLabel = document.getElementById("modal-confirm-btn-label");
    const inCart = getCartQuantity(part.article_id);

    if (qtyValEl && decBtn && incBtn && confirmLabel) {
        qtyValEl.textContent = `${state.detailQty}`;
        decBtn.disabled = state.detailQty <= 1;
        incBtn.disabled = state.detailQty >= part.stock;
        confirmLabel.textContent = inCart > 0 ? "อัปเดตตะกร้า" : "หยิบใส่ตะกร้า";
    } else {
        renderModalPage();
    }
}

function confirmAddFromDetail() {
    const part = findSelectedPart();
    if (!part || part.stock <= 0 || state.detailQty <= 0) return;

    const inCart = getCartQuantity(part.article_id);
    setCartItemQty(part.article_id, state.detailQty);
    closeDetailModal();
    showToast(inCart > 0
        ? `อัปเดต "${part.name}" เป็น ${state.detailQty} ${part.unit}`
        : `หยิบ "${part.name}" (${state.detailQty} ${part.unit}) ใส่ตะกร้าแล้ว`);
}

function renderModalPage() {
    const part = findSelectedPart();
    if (!part) return;

    if (part.stock > 0 && (state.detailQty < 1 || state.detailQty > part.stock)) {
        state.detailQty = Math.min(part.stock, Math.max(1, state.detailQty || 1));
    } else if (part.stock <= 0) {
        state.detailQty = 0;
    }

    const kickerEl = document.getElementById("modal-part-kicker");
    const titleEl = document.getElementById("modal-part-title");
    const contentEl = document.getElementById("modal-content");
    const actionsEl = document.getElementById("modal-actions");

    const safeId = escapeHtml(part.article_id ?? part.id);
    const safeUnit = escapeHtml(part.unit);
    const inCart = getCartQuantity(part.article_id ?? part.id);

    if (kickerEl) kickerEl.textContent = `รหัส ${safeId} · ${part.sku}`;
    if (titleEl) titleEl.textContent = part.name;

    let stockNumColor = "text-emerald-700 dark:text-emerald-400";
    if (part.stock === 0) {
        stockNumColor = "text-rose-600 dark:text-rose-400";
    } else if (part.stock <= part.minStock) {
        stockNumColor = "text-amber-700 dark:text-amber-400";
    }

    // 1. TOP: Large Hero Image + 2. MIDDLE BAR: ข้อมูล | สเปก
    const topHeroAndTabsHtml = `
        <div class="w-full flex flex-col items-center">
            <div class="w-full max-w-[340px] aspect-square rounded-3xl neu-inset p-3 flex items-center justify-center overflow-hidden">
                ${renderPartMedia(part)}
            </div>
        </div>

        <div class="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl neu-inset">
            <button type="button" onclick="setModalPage(1)" class="min-h-[44px] px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${state.modalPage === 1 ? "neu-surface-sm text-[#2563eb] dark:text-[#60a5fa]" : "text-[var(--neu-text-secondary)]"}">
                <i data-lucide="info" class="w-4 h-4 shrink-0"></i>
                <span>ข้อมูล</span>
            </button>
            <button type="button" onclick="setModalPage(2)" class="min-h-[44px] px-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 transition-all ${state.modalPage === 2 ? "neu-surface-sm text-[#2563eb] dark:text-[#60a5fa]" : "text-[var(--neu-text-secondary)]"}">
                <i data-lucide="list-checks" class="w-4 h-4 shrink-0"></i>
                <span>สเปก</span>
            </button>
        </div>
    `;

    let tabBodyHtml = "";
    if (state.modalPage === 1) {
        tabBodyHtml = `
            <div class="space-y-3.5">

                <!-- Highlighted Shelf Location + Stock Count -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div class="rounded-2xl neu-surface-sm border-2 border-[#2563eb]/45 dark:border-[#60a5fa]/45 p-3.5">
                        <div class="flex items-center gap-1.5 text-xs font-semibold text-[#2563eb] dark:text-[#60a5fa]">
                            <i data-lucide="map-pin" class="w-4 h-4 shrink-0"></i>
                            <span>ตำแหน่งชั้นวาง</span>
                        </div>
                        <div class="text-base sm:text-lg font-bold text-[#2563eb] dark:text-[#60a5fa] mt-1 leading-snug">
                            ${escapeHtml(part.shelf)}
                        </div>
                    </div>

                    <div class="rounded-2xl neu-inset p-3.5">
                        <div class="text-xs font-medium text-[var(--neu-text-secondary)]">ยอดคงเหลือ</div>
                        <div class="text-2xl font-bold tabular-nums mt-1 ${stockNumColor}">
                            ${part.stock} <span class="text-sm font-semibold">${safeUnit}</span>
                        </div>
                    </div>
                </div>

                <div class="rounded-2xl neu-inset p-4">
                    <div class="text-xs font-semibold text-[var(--neu-text-secondary)] mb-1">รายละเอียด</div>
                    <p class="text-sm sm:text-base leading-relaxed">${escapeHtml(part.description)}</p>
                </div>
            </div>
        `;
    } else {
        const specEntries = Object.entries(getPartSpecs(part));
        const specRows = specEntries.length > 0
            ? specEntries.map(([k, v]) => `
                <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4 py-2.5 border-b neu-divider last:border-b-0">
                    <span class="text-xs sm:text-sm font-medium text-[var(--neu-text-secondary)] shrink-0">${escapeHtml(k)}</span>
                    <span class="text-sm font-semibold sm:text-right break-words">${escapeHtml(v)}</span>
                </div>
            `).join("")
            : `<p class="text-sm text-[var(--neu-text-secondary)] text-center py-6">ไม่มีข้อมูลสเปกเพิ่มเติม</p>`;

        tabBodyHtml = `
            <div class="rounded-2xl neu-inset px-4 py-1.5">
                ${specRows}
            </div>
        `;
    }

    contentEl.innerHTML = `${topHeroAndTabsHtml}${tabBodyHtml}`;

    // 3. BOTTOM: Qty Stepper + หยิบใส่ตะกร้า (No quantity in button text)
    const btnText = part.stock <= 0
        ? "สินค้าหมดสต็อก"
        : inCart > 0
            ? "อัปเดตตะกร้า"
            : "หยิบใส่ตะกร้า";

    actionsEl.innerHTML = `
        <div class="flex items-center gap-1 p-1 rounded-2xl neu-inset shrink-0">
            <button id="modal-qty-dec" type="button" onclick="adjustDetailQty(-1)" ${part.stock <= 0 || state.detailQty <= 1 ? "disabled" : ""} aria-label="ลดจำนวน" class="min-w-[42px] min-h-[42px] rounded-xl neu-btn flex items-center justify-center disabled:opacity-35">
                <i data-lucide="minus" class="w-4 h-4"></i>
            </button>
            <span id="modal-qty-value" class="text-lg font-bold tabular-nums w-10 text-center select-none">
                ${part.stock > 0 ? state.detailQty : 0}
            </span>
            <button id="modal-qty-inc" type="button" onclick="adjustDetailQty(1)" ${part.stock <= 0 || state.detailQty >= part.stock ? "disabled" : ""} aria-label="เพิ่มจำนวน" class="min-w-[42px] min-h-[42px] rounded-xl neu-btn flex items-center justify-center disabled:opacity-35">
                <i data-lucide="plus" class="w-4 h-4"></i>
            </button>
        </div>

        <button type="button" onclick="confirmAddFromDetail()" ${part.stock <= 0 ? "disabled" : ""} class="flex-1 min-h-[50px] px-4 rounded-2xl neu-btn-primary font-semibold text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none">
            <i data-lucide="shopping-cart" class="w-5 h-5 shrink-0"></i>
            <span id="modal-confirm-btn-label">${btnText}</span>
        </button>
    `;

    refreshLucideIcons();
}

// =====================================================================
// LIVE CAMERA BARCODE/QR SCANNER & TOAST
// =====================================================================

let activeQrScanner = null;
let isScannerStopping = false;

function openScannerModal() {
    const modal = document.getElementById("scanner-modal");
    if (!modal) return;

    modal.classList.remove("hidden");
    startLiveScanner();
}

async function stopLiveScanner() {
    if (!activeQrScanner || isScannerStopping) return;
    isScannerStopping = true;
    try {
        if (activeQrScanner.isScanning) {
            await activeQrScanner.stop();
        }
        await activeQrScanner.clear();
    } catch (_) {} finally {
        activeQrScanner = null;
        isScannerStopping = false;
    }
}

async function startLiveScanner() {
    const statusEl = document.getElementById("scanner-status-text");
    const fallbackView = document.getElementById("scanner-fallback-view");
    const errorDetail = document.getElementById("scanner-error-detail");
    const readerEl = document.getElementById("qr-reader");

    if (fallbackView) fallbackView.classList.add("hidden");
    if (readerEl) readerEl.classList.remove("hidden");
    if (statusEl) statusEl.textContent = "กำลังเปิดกล้อง...";

    if (typeof window.Html5Qrcode !== "function") {
        if (readerEl) readerEl.classList.add("hidden");
        if (fallbackView) fallbackView.classList.remove("hidden");
        if (statusEl) statusEl.textContent = "ไม่สามารถใช้กล้องได้";
        if (errorDetail) errorDetail.textContent = "ไม่พบไลบรารีสแกนกล้อง กรุณาพิมพ์ค้นหารหัสอะไหล่โดยตรง";
        return;
    }

    await stopLiveScanner();

    try {
        activeQrScanner = new window.Html5Qrcode("qr-reader");
        await activeQrScanner.start(
            { facingMode: "environment" },
            {
                fps: 10,
                aspectRatio: 1.0,
                qrbox: (viewfinderWidth, viewfinderHeight) => {
                    const width = Math.max(120, Math.min(viewfinderWidth - 16, Math.floor(viewfinderWidth * 0.86)));
                    const height = Math.max(120, Math.min(viewfinderHeight - 16, Math.floor(viewfinderHeight * 0.78)));
                    return { width, height };
                }
            },
            (decodedText) => {
                handleScannedCode(decodedText);
            },
            () => {}
        );
        if (statusEl) statusEl.textContent = "เล็งกล้องไปที่บาร์โค้ด หรือ QR Code อะไหล่";
    } catch (err) {
        console.warn("Camera scanner unavailable:", err);
        await stopLiveScanner();
        if (readerEl) readerEl.classList.add("hidden");
        if (fallbackView) fallbackView.classList.remove("hidden");
        if (statusEl) statusEl.textContent = "ไม่สามารถใช้กล้องได้";
        if (errorDetail) {
            errorDetail.textContent = "เบราว์เซอร์ไม่ได้รับสิทธิ์กล้อง หรือไม่ได้เปิดผ่าน HTTPS";
        }
    }
}

async function handleScannedCode(rawCode) {
    const code = String(rawCode || "").trim();
    if (!code) return;

    await closeScannerModal();
    const input = document.getElementById("search-input");
    if (input) {
        input.value = code;
        handleSearch(true);
    }

    const lower = code.toLowerCase();
    const exactMatch = INVENTORY_DATA.find(item =>
        String(item.sku).toLowerCase() === lower || String(item.article_id).toLowerCase() === lower
    );

    showToast(`สแกนรหัส ${code}`);
    if (exactMatch) {
        openDetailModal(exactMatch.article_id);
    }
}

async function closeScannerModal() {
    await stopLiveScanner();
    const modal = document.getElementById("scanner-modal");
    if (modal) modal.classList.add("hidden");
}

function simulateScanSuccess(code) {
    handleScannedCode(code);
}

let toastTimer = null;
function showToast(message, tone = "success") {
    const toast = document.getElementById("toast");
    const msgEl = document.getElementById("toast-message");
    const iconEl = document.getElementById("toast-icon");
    if (!toast || !msgEl) return;

    if (iconEl) {
        if (tone === "error") {
            iconEl.className = "shrink-0 text-rose-600 dark:text-rose-400";
            iconEl.innerHTML = `<i data-lucide="alert-circle" class="w-5 h-5"></i>`;
        } else if (tone === "warning") {
            iconEl.className = "shrink-0 text-amber-600 dark:text-amber-400";
            iconEl.innerHTML = `<i data-lucide="alert-triangle" class="w-5 h-5"></i>`;
        } else {
            iconEl.className = "shrink-0 text-emerald-600 dark:text-emerald-400";
            iconEl.innerHTML = `<i data-lucide="check-circle-2" class="w-5 h-5"></i>`;
        }
        refreshLucideIcons();
    }

    msgEl.textContent = message;
    toast.classList.remove("opacity-0", "translate-y-4");
    toast.classList.add("opacity-100", "translate-y-0");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("opacity-100", "translate-y-0");
        toast.classList.add("opacity-0", "translate-y-4");
    }, 3200);
}

// =====================================================================
// WITHDRAWAL HISTORY MODAL (VIEW & RE-PRINT PDF VOUCHERS)
// =====================================================================
function openHistoryModal() {
    const modal = document.getElementById("history-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    loadEmployeeHistory(false);
}

function closeHistoryModal() {
    const modal = document.getElementById("history-modal");
    if (modal) modal.classList.add("hidden");
}

function groupWithdrawalsByDocNo(rawRows) {
    if (!Array.isArray(rawRows) || rawRows.length === 0) return [];
    const groups = new Map();

    rawRows.forEach((row, idx) => {
        if (!row) return;
        const docKey = row.doc_no ? String(row.doc_no).trim() : `__row_${row.id ?? idx}`;
        const rowItems = Array.isArray(row.items) && row.items.length > 0 ? row.items : [row];

        if (!groups.has(docKey)) {
            groups.set(docKey, {
                isBatch: rowItems.length > 1,
                doc_no: row.doc_no || docKey,
                primary_doc_no: row.doc_no || docKey,
                created_at: row.created_at,
                emp_id: row.emp_id,
                emp_name: row.emp_name,
                job_id: row.job_id,
                is_spare_part: row.is_spare_part,
                items: [...rowItems]
            });
        } else {
            const existing = groups.get(docKey);
            existing.items.push(...rowItems);
            existing.isBatch = existing.items.length > 1;
        }
    });

    return Array.from(groups.values());
}

async function loadEmployeeHistory(showFeedback = false) {
    const loadingEl = document.getElementById("history-loading");
    const emptyEl = document.getElementById("history-empty");
    const listEl = document.getElementById("history-list");
    if (!listEl) return;

    if (!supabaseClient || !state.currentEmployee) {
        if (emptyEl) emptyEl.classList.remove("hidden");
        listEl.innerHTML = "";
        return;
    }

    if (loadingEl) loadingEl.classList.remove("hidden");
    if (emptyEl) emptyEl.classList.add("hidden");
    listEl.innerHTML = "";

    try {
        const { data, error } = await supabaseClient.rpc("get_employee_withdrawals", {
            p_emp_id: String(state.currentEmployee.emp_id),
            p_limit: 50
        });

        if (error) throw error;

        const rawRows = Array.isArray(data) ? data : [];
        state.historyItems = groupWithdrawalsByDocNo(rawRows);

        if (state.historyItems.length === 0) {
            if (emptyEl) emptyEl.classList.remove("hidden");
        } else {
            listEl.innerHTML = state.historyItems.map((group, idx) => {
                const items = Array.isArray(group.items) && group.items.length > 0 ? group.items : [group];
                const jobTag = group.is_spare_part
                    ? "Spare part"
                    : escapeHtml(group.job_id || "-");

                const itemsRowsHtml = items.map((item, itemIdx) => `
                    <div class="flex items-start justify-between gap-3 py-2">
                        <div class="min-w-0 flex-1">
                            <div class="text-sm font-semibold leading-snug text-[var(--neu-text-primary)]">
                                <span class="text-[var(--neu-text-secondary)] mr-1">${itemIdx + 1}.</span>${escapeHtml(item.short_name || "-")}
                            </div>
                        </div>
                        <div class="shrink-0 text-right tabular-nums whitespace-nowrap">
                            <span class="text-base font-bold text-[var(--neu-text-primary)]">${escapeHtml(item.qty)}</span>
                            <span class="text-xs font-medium text-[var(--neu-text-secondary)] ml-0.5">${escapeHtml(item.unit)}</span>
                        </div>
                    </div>
                `).join("");

                return `
                    <div class="rounded-2xl neu-surface-sm p-4 space-y-3">
                        <div class="flex items-start justify-between gap-2">
                            <div class="min-w-0">
                                <div class="text-base sm:text-lg font-bold text-[#2563eb] dark:text-[#60a5fa] tabular-nums break-words">${escapeHtml(group.doc_no)}</div>
                                <div class="text-xs text-[var(--neu-text-secondary)] mt-0.5">${escapeHtml(formatThaiDateTime(group.created_at))}</div>
                            </div>
                            <span class="text-xs font-semibold text-[var(--neu-text-secondary)] shrink-0 tabular-nums pt-0.5">
                                ${items.length} รายการ
                            </span>
                        </div>

                        <div class="rounded-xl neu-inset px-3.5 py-1 divide-y neu-divider">
                            ${itemsRowsHtml}
                        </div>

                        <div class="flex items-center justify-between gap-2 pt-1">
                            <div class="text-xs text-[var(--neu-text-secondary)] min-w-0 truncate">
                                งาน: <strong class="text-[var(--neu-text-primary)]">${jobTag}</strong>
                            </div>
                            <button type="button" data-idx="${idx}" onclick="openVoucherFromHistory(Number(this.dataset.idx))" class="min-h-[40px] px-3.5 rounded-xl neu-btn-primary text-xs font-semibold flex items-center gap-1.5 shrink-0">
                                <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
                                <span>เปิดใบเบิก PDF</span>
                            </button>
                        </div>
                    </div>
                `;
            }).join("");
            refreshLucideIcons();
        }

        if (showFeedback) {
            showToast(`โหลดประวัติแล้ว (${state.historyItems.length} ใบเบิก)`);
        }
    } catch (err) {
        console.error("Failed to fetch history:", err);
        if (emptyEl) emptyEl.classList.remove("hidden");
        if (isRpcMissingError(err)) {
            showToast("ยังไม่ได้ติดตั้งฟังก์ชัน get_employee_withdrawals ในฐานข้อมูล", "error");
        } else {
            showToast(`โหลดประวัติไม่สำเร็จ: ${err.message || "เกิดข้อผิดพลาด"}`, "error");
        }
    } finally {
        if (loadingEl) loadingEl.classList.add("hidden");
    }
}

function openVoucherFromHistory(index) {
    const row = state.historyItems[index];
    if (!row) return;
    closeHistoryModal();
    openPdfVoucherModal(row);
}

// =====================================================================
// SWISS A4 PDF REQUISITION VOUCHER & SUPABASE STORAGE SIGNATURES
// =====================================================================
function formatThaiDateTime(dateInput) {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput || Date.now());
    const datePart = d.toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
    const timePart = d.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit"
    });
    return `${datePart} เวลา ${timePart} น.`;
}

function getStoragePublicUrl(objectPath) {
    if (!supabaseClient || !objectPath) return "";
    const { data } = supabaseClient.storage
        .from(SIGNATURE_BUCKET)
        .getPublicUrl(objectPath);
    return data?.publicUrl || "";
}

async function fetchImageAsDataUrl(url) {
    if (!url || /^data:image\//i.test(url)) return url || "";
    try {
        const isRelativeOrSameOrigin = !/^https?:\/\//i.test(url) || url.startsWith(window.location.origin);
        const res = await fetch(
            url,
            isRelativeOrSameOrigin
                ? { credentials: "same-origin" }
                : { mode: "cors", credentials: "omit" }
        );
        if (!res.ok) return "";
        const blob = await res.blob();
        return await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : "");
            reader.onerror = () => resolve("");
            reader.readAsDataURL(blob);
        });
    } catch (_) {
        return "";
    }
}

async function loadDefaultSignaturesFromStorage(force = false) {
    if (state.signaturesLoaded && !force) return;

    state.storeHeadSignature = {
        url: getStoragePublicUrl(STORE_HEAD_SIGNATURE_PATH),
        dataUrl: state.storeHeadSignature?.dataUrl || "",
        name: "นายทัพพ์วริศ พฤกษ์ทรานนท์",
        empId: "560827"
    };
    state.approverSignature = {
        url: getStoragePublicUrl(APPROVER_SIGNATURE_PATH),
        dataUrl: state.approverSignature?.dataUrl || "",
        name: "นายโยธิน วงศ์ศรีเสลา",
        empId: "560826"
    };

    if (!supabaseClient) return;

    try {
        let folderPath = SIGNATURE_FOLDER;
        let { data: files, error } = await supabaseClient.storage
            .from(SIGNATURE_BUCKET)
            .list(folderPath, { limit: 50, sortBy: { column: "name", order: "asc" } });

        if (error || !Array.isArray(files) || files.filter(f => f.id).length === 0) {
            folderPath = "";
            const rootRes = await supabaseClient.storage
                .from(SIGNATURE_BUCKET)
                .list("", { limit: 50, sortBy: { column: "name", order: "asc" } });
            files = rootRes.data || [];
        }

        const imageFiles = (files || []).filter(f =>
            f.name && /\.(png|jpg|jpeg|webp|svg)$/i.test(f.name)
        );

        const matchedStoreHead = imageFiles.find(f =>
            /audy|store[_-]?head|สโตร์|storekeeper|560827/i.test(f.name)
        );
        const matchedApprover = imageFiles.find(f =>
            /yothin|^approver|ผู้อนุมัติ|manager|supervisor|560826/i.test(f.name)
        );

        if (matchedStoreHead) {
            const path = folderPath ? `${folderPath}/${matchedStoreHead.name}` : matchedStoreHead.name;
            state.storeHeadSignature.url = getStoragePublicUrl(path);
        }

        if (matchedApprover) {
            const path = folderPath ? `${folderPath}/${matchedApprover.name}` : matchedApprover.name;
            state.approverSignature.url = getStoragePublicUrl(path);
        }

        const [storeDataUrl, approverDataUrl] = await Promise.all([
            fetchImageAsDataUrl(state.storeHeadSignature.url),
            fetchImageAsDataUrl(state.approverSignature.url)
        ]);
        if (storeDataUrl) state.storeHeadSignature.dataUrl = storeDataUrl;
        if (approverDataUrl) state.approverSignature.dataUrl = approverDataUrl;

        state.signaturesLoaded = true;
    } catch (err) {
        console.warn("Using configured default signature paths:", err);
    }
}

function getVoucherDocRef(v) {
    return String(v?.primary_doc_no || v?.doc_no || "voucher").trim();
}

function buildVoucherPdfFilename(v) {
    const safeRef = getVoucherDocRef(v).replace(/[^\w.-]+/g, "_");
    return `SpareHub_${safeRef}.pdf`;
}

function triggerPdfBlobDownload(blob, filename, voucherKey = "") {
    if (!blob) return false;
    try {
        if (state.lastVoucherPdfUrl) {
            URL.revokeObjectURL(state.lastVoucherPdfUrl);
        }
        const blobUrl = URL.createObjectURL(blob);
        state.lastVoucherPdfUrl = blobUrl;
        state.lastVoucherPdfFilename = filename;
        state.lastVoucherPdfKey = voucherKey;

        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = filename;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
            if (link.parentNode) link.parentNode.removeChild(link);
        }, 1200);
        return true;
    } catch (err) {
        console.warn("PDF download trigger failed:", err);
        return false;
    }
}

function generateLocalQrDataUrl(text) {
    const cleanText = String(text || "").trim();
    if (!cleanText || cleanText === "-" || typeof window.qrcode !== "function") return "";
    try {
        const qr = window.qrcode(0, "M");
        qr.addData(cleanText);
        qr.make();
        const count = qr.getModuleCount();
        const margin = 1;
        const targetSize = 200;
        const cellSize = Math.max(2, Math.floor(targetSize / (count + margin * 2)));
        const totalSize = cellSize * (count + margin * 2);
        const canvas = document.createElement("canvas");
        canvas.width = totalSize;
        canvas.height = totalSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) return "";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, totalSize, totalSize);
        ctx.fillStyle = "#111315";
        for (let r = 0; r < count; r++) {
            for (let c = 0; c < count; c++) {
                if (qr.isDark(r, c)) {
                    ctx.fillRect((c + margin) * cellSize, (r + margin) * cellSize, cellSize, cellSize);
                }
            }
        }
        return canvas.toDataURL("image/png");
    } catch (_) {
        return "";
    }
}

async function getDocQrDataUrl(docNo) {
    const cleanDocNo = String(docNo || "").trim();
    if (!cleanDocNo || cleanDocNo === "-") return "";
    if (state.qrDataUrlCache[cleanDocNo]) {
        return state.qrDataUrlCache[cleanDocNo];
    }
    const localDataUrl = generateLocalQrDataUrl(cleanDocNo);
    if (localDataUrl) {
        state.qrDataUrlCache[cleanDocNo] = localDataUrl;
        return localDataUrl;
    }
    const dataUrl = await fetchImageAsDataUrl(`./api/qr?text=${encodeURIComponent(cleanDocNo)}`);
    if (dataUrl) {
        state.qrDataUrlCache[cleanDocNo] = dataUrl;
    }
    return dataUrl || "";
}

async function generateVoucherPdfBlob(v) {
    if (!v || typeof window.html2canvas !== "function" || !window.jspdf?.jsPDF) {
        return null;
    }

    const headerDocNo = v.primary_doc_no || v.doc_no || "-";
    const [, qrDataUrl] = await Promise.all([
        loadDefaultSignaturesFromStorage(false),
        getDocQrDataUrl(headerDocNo)
    ]);

    await Promise.all([
        state.storeHeadSignature.url && !state.storeHeadSignature.dataUrl
            ? fetchImageAsDataUrl(state.storeHeadSignature.url).then(d => { if (d) state.storeHeadSignature.dataUrl = d; })
            : Promise.resolve(),
        state.approverSignature.url && !state.approverSignature.dataUrl
            ? fetchImageAsDataUrl(state.approverSignature.url).then(d => { if (d) state.approverSignature.dataUrl = d; })
            : Promise.resolve()
    ]);

    if (document.fonts && document.fonts.ready) {
        await document.fonts.ready.catch(() => {});
    }

    const pageHtmlList = buildVoucherPageHtmlList(v, {
        forPdfExport: true,
        qrImgSrc: qrDataUrl
    });
    if (pageHtmlList.length === 0) return null;

    const host = document.createElement("div");
    host.style.cssText = [
        "position: fixed",
        "left: -12000px",
        "top: 0",
        "width: 794px",
        "min-height: 1122px",
        "background: #ffffff",
        "color: #111315",
        "padding: 34px 38px",
        "box-sizing: border-box",
        "z-index: -1",
        "pointer-events: none",
        "display: flex",
        "flex-direction: column",
        "justify-content: space-between"
    ].join("; ");
    document.body.appendChild(host);

    try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4"
        });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        for (let i = 0; i < pageHtmlList.length; i++) {
            host.innerHTML = pageHtmlList[i];

            const imgs = Array.from(host.querySelectorAll("img"));
            if (imgs.length > 0) {
                await Promise.all(imgs.map(img => new Promise(resolve => {
                    if (img.complete) return resolve();
                    img.addEventListener("load", resolve, { once: true });
                    img.addEventListener("error", resolve, { once: true });
                    setTimeout(resolve, 2500);
                })));
            }

            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

            const canvas = await window.html2canvas(host, {
                scale: 2,
                useCORS: true,
                allowTaint: false,
                backgroundColor: "#ffffff",
                width: 794,
                windowWidth: 794,
                logging: false
            });

            if (i > 0) {
                pdf.addPage();
            }

            const imgData = canvas.toDataURL("image/jpeg", 0.94);
            const rawImgHeight = (canvas.height * pageWidth) / canvas.width;

            if (rawImgHeight <= pageHeight + 2) {
                pdf.addImage(imgData, "JPEG", 0, 0, pageWidth, Math.min(rawImgHeight, pageHeight), undefined, "FAST");
            } else {
                const scaleFactor = pageHeight / rawImgHeight;
                const drawWidth = pageWidth * scaleFactor;
                const drawX = (pageWidth - drawWidth) / 2;
                pdf.addImage(imgData, "JPEG", drawX, 0, drawWidth, pageHeight, undefined, "FAST");
            }
        }

        return {
            blob: pdf.output("blob"),
            filename: buildVoucherPdfFilename(v),
            key: String(v.doc_no || v.primary_doc_no || "")
        };
    } catch (err) {
        console.error("Failed to generate PDF blob:", err);
        return null;
    } finally {
        if (host.parentNode) host.parentNode.removeChild(host);
    }
}

async function saveWithdrawalPdfImmediately(v) {
    const generated = await generateVoucherPdfBlob(v);
    if (!generated || !generated.blob) {
        return { ok: false, filename: buildVoucherPdfFilename(v) };
    }
    const downloaded = triggerPdfBlobDownload(generated.blob, generated.filename, generated.key);
    return { ok: downloaded, filename: generated.filename };
}

async function downloadCurrentVoucherPdf() {
    const v = state.lastVoucherData;
    if (!v) return;

    const currentKey = String(v.doc_no || v.primary_doc_no || "");
    if (state.lastVoucherPdfUrl && state.lastVoucherPdfKey === currentKey && state.lastVoucherPdfFilename) {
        const link = document.createElement("a");
        link.href = state.lastVoucherPdfUrl;
        link.download = state.lastVoucherPdfFilename;
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
            if (link.parentNode) link.parentNode.removeChild(link);
        }, 1200);
        showToast(`บันทึกไฟล์ ${state.lastVoucherPdfFilename} แล้ว`);
        return;
    }

    showToast("กำลังสร้างไฟล์ PDF...");
    const result = await saveWithdrawalPdfImmediately(v);
    if (result.ok) {
        showToast(`บันทึกไฟล์ ${result.filename} เรียบร้อยแล้ว`);
    } else {
        printRequisitionPdf();
    }
}

function openWithdrawSuccessModal(v, pdfResult) {
    const modal = document.getElementById("withdraw-success-modal");
    const docEl = document.getElementById("withdraw-success-doc-no");
    const statusEl = document.getElementById("withdraw-success-pdf-status");
    if (!modal) return;

    if (docEl) {
        docEl.textContent = v?.doc_no || v?.primary_doc_no || "-";
    }
    if (statusEl) {
        statusEl.textContent = pdfResult?.ok
            ? `บันทึกไฟล์ PDF (${pdfResult.filename}) เรียบร้อยแล้ว`
            : "พร้อมดูและบันทึกไฟล์ใบเบิกอะไหล่";
    }

    modal.classList.remove("hidden");
    refreshLucideIcons();
}

function closeWithdrawSuccessModal() {
    const modal = document.getElementById("withdraw-success-modal");
    if (modal) modal.classList.add("hidden");
}

function viewSavedWithdrawalPdf() {
    closeWithdrawSuccessModal();
    if (state.lastVoucherData) {
        openPdfVoucherModal(state.lastVoucherData);
    }
}

async function openPdfVoucherModal(voucherData) {
    if (voucherData) {
        state.lastVoucherData = voucherData;
    }
    if (!state.lastVoucherData) return;

    const modal = document.getElementById("pdf-voucher-modal");
    if (modal) modal.classList.remove("hidden");

    const docRef = getVoucherDocRef(state.lastVoucherData);
    await Promise.all([
        loadDefaultSignaturesFromStorage(false),
        getDocQrDataUrl(docRef)
    ]);
    renderPdfVoucher();
}

function closePdfVoucherModal() {
    const modal = document.getElementById("pdf-voucher-modal");
    if (modal) modal.classList.add("hidden");
}

function printRequisitionPdf() {
    const originalTitle = document.title;
    const v = state.lastVoucherData;
    const docRef = v?.primary_doc_no || v?.doc_no;

    if (docRef) {
        document.title = `SpareHub_${docRef}`;
    }

    const restoreTitle = () => {
        document.title = originalTitle;
        window.removeEventListener("afterprint", restoreTitle);
    };

    window.addEventListener("afterprint", restoreTitle);
    window.print();
}

function handleSignatureImageError(imgEl, widthClass) {
    const wrapper = imgEl.parentElement;
    if (!wrapper) return;
    wrapper.outerHTML = `<div class="h-20 flex items-end justify-center pb-2"><div class="${escapeHtml(widthClass)} border-b border-dashed border-slate-400"></div></div>`;
}

function buildSignatureSlotHtml(sigObj, fallbackLabel, fallbackLineWidth = "w-44", forPdfExport = false) {
    const safeName = escapeHtml(sigObj?.name || fallbackLabel);
    const safeWidth = escapeHtml(fallbackLineWidth);
    const imgSrc = forPdfExport
        ? (sigObj?.dataUrl || "")
        : (sigObj?.dataUrl || sigObj?.url || "");

    if (imgSrc) {
        return `
            <div class="h-20 flex items-center justify-center my-1">
                <img
                    src="${escapeHtml(imgSrc)}"
                    alt="${safeName}"
                    referrerPolicy="no-referrer"
                    data-line-width="${safeWidth}"
                    class="max-h-[72px] max-w-[180px] object-contain mix-blend-multiply"
                    onerror="handleSignatureImageError(this, this.dataset.lineWidth)"
                />
            </div>
            <div class="font-bold text-xs text-[#111315]">(${safeName})</div>
        `;
    }

    return `
        <div class="h-20 flex items-end justify-center pb-2">
            <div class="${safeWidth} border-b border-dashed border-slate-400"></div>
        </div>
        <div class="font-bold text-xs text-[#111315]">(${safeName})</div>
    `;
}

const ITEMS_PER_VOUCHER_PAGE = 5;

function buildVoucherPageHtmlList(v, options = {}) {
    if (!v) return [];
    const forPdfExport = Boolean(options.forPdfExport);
    const lineItems = Array.isArray(v.items) && v.items.length > 0 ? v.items : [v];
    const headerDocNo = v.primary_doc_no || v.doc_no || "-";
    const qrImgSrc =
        options.qrImgSrc ||
        state.qrDataUrlCache[headerDocNo] ||
        generateLocalQrDataUrl(headerDocNo) ||
        `./api/qr?text=${encodeURIComponent(headerDocNo)}`;
    const formattedDate = formatThaiDateTime(v.created_at);
    const shortDate = new Date(v.created_at || Date.now()).toLocaleDateString("th-TH");
    const jobText = v.is_spare_part
        ? `<span class="font-bold text-[#d92b2b]">Spare part (สำรองงานซ่อม)</span>`
        : `<span class="font-mono font-bold text-[#111315]">${escapeHtml(v.job_id || "-")}</span>`;

    const totalItemsCount = lineItems.length;
    const totalUnits = lineItems.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);

    const storeHeadSignatureBlock = buildSignatureSlotHtml(
        state.storeHeadSignature,
        "นายทัพพ์วริศ พฤกษ์ทรานนท์",
        "w-44",
        forPdfExport
    );

    const approverSignatureBlock = buildSignatureSlotHtml(
        state.approverSignature,
        "นายโยธิน วงศ์ศรีเสลา",
        "w-48",
        forPdfExport
    );

    const sparePartRemarkHtml = v.is_spare_part ? `
        <div class="p-3 rounded-xl border border-[#cbd5e1] bg-[#f8fafc] text-xs sm:text-sm text-[#111315] flex items-start gap-2">
            <span class="font-bold shrink-0">หมายเหตุ:</span>
            <span>เบิกเป็น Spare part (เตรียมความพร้อมหน้างาน ไม่มีเลขที่ Job ID)</span>
        </div>
    ` : "";

    const chunks = [];
    for (let i = 0; i < lineItems.length; i += ITEMS_PER_VOUCHER_PAGE) {
        chunks.push({
            items: lineItems.slice(i, i + ITEMS_PER_VOUCHER_PAGE),
            startIndex: i
        });
    }

    const totalPages = chunks.length;

    return chunks.map((chunk, pageIndex) => {
        const pageNumber = pageIndex + 1;
        const pageUnits = chunk.items.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);

        const rowsHtml = chunk.items.map((item, idx) => {
            const rowNum = String(chunk.startIndex + idx + 1).padStart(2, "0");
            return `
                <tr class="bg-white">
                    <td class="py-2.5 px-2.5 font-mono text-xs font-semibold text-[#525866] align-top text-center border-r border-[#cbd5e1]">
                        ${rowNum}
                    </td>
                    <td class="py-2.5 px-3 align-top border-r border-[#cbd5e1]">
                        <div class="font-mono text-[11px] font-semibold text-[#d92b2b]">
                            ID ${escapeHtml(item.article_id)}
                        </div>
                        <div class="font-bold text-sm text-[#111315] mt-0.5 leading-snug">${escapeHtml(item.short_name)}</div>
                        <div class="text-xs text-[#525866] mt-0.5 leading-relaxed">${escapeHtml(item.article_desc)}</div>
                    </td>
                    <td class="py-2.5 px-3 font-mono text-xs font-semibold text-[#525866] align-top ${forPdfExport ? "table-cell" : "hidden sm:table-cell print:table-cell"} border-r border-[#cbd5e1]">
                        ${escapeHtml(item.brand || "-")} / ${escapeHtml(item.model || "-")}
                    </td>
                    <td class="py-2.5 px-2 text-right font-mono text-base font-bold tabular-nums text-[#111315] align-top border-r border-[#cbd5e1]">
                        ${escapeHtml(item.qty)}
                    </td>
                    <td class="py-2.5 px-2 text-center font-semibold text-xs text-[#111315] align-top">
                        ${escapeHtml(item.unit)}
                    </td>
                </tr>
            `;
        }).join("");

        const qrBlockHtml = qrImgSrc ? `
            <div class="w-[68px] h-[68px] rounded-xl border border-[#cbd5e1] bg-white p-1.5 flex items-center justify-center shrink-0">
                <img
                    src="${escapeHtml(qrImgSrc)}"
                    alt="QR ${escapeHtml(headerDocNo)}"
                    class="w-full h-full object-contain"
                    onerror="this.parentElement.style.display='none'"
                />
            </div>
        ` : "";

        const summaryText = totalPages > 1
            ? `<span>รายการหน้านี้: <strong class="font-mono">${chunk.items.length}</strong> / ทั้งหมด <strong class="font-mono">${totalItemsCount}</strong> รายการ</span>
               <span>จำนวนหน้านี้: <strong class="font-mono">${pageUnits}</strong> / รวม <strong class="font-mono">${totalUnits}</strong> หน่วย</span>`
            : `<span>รวมรายการทั้งหมด: <strong class="font-mono">${totalItemsCount}</strong> รายการ</span>
               <span>รวมจำนวนที่เบิก: <strong class="font-mono">${totalUnits}</strong> หน่วย</span>`;

        return `
            <div class="space-y-4">
                <!-- Header -->
                <div class="flex ${forPdfExport ? "flex-row items-center" : "flex-col sm:flex-row sm:items-center"} justify-between gap-4 pb-4 border-b-2 border-[#1e293b]">
                    <div class="min-w-0">
                        <h1 class="font-display text-2xl sm:text-3xl font-bold text-[#2563eb] tracking-tight leading-tight">
                            ใบเบิกอะไหล่ / อุปกรณ์ช่าง
                        </h1>
                        <div class="inline-block rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 text-[11px] sm:text-xs font-bold tracking-[0.14em] text-[#1e40af] uppercase mt-1.5">
                            EQUIPMENT REQUISITION FORM
                        </div>
                    </div>

                    <div class="flex items-center gap-2.5 shrink-0">
                        ${qrBlockHtml}
                        <div class="text-right rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-4 py-2.5 shrink-0">
                            <div class="text-[11px] font-semibold text-[#525866]">เลขที่เอกสาร</div>
                            <div class="font-mono text-lg sm:text-xl font-bold text-[#111315] mt-0.5 tabular-nums">${escapeHtml(headerDocNo)}</div>
                        </div>
                    </div>
                </div>

                <!-- Rounded Metadata Grid -->
                <div class="grid ${forPdfExport ? "grid-cols-2 divide-y-0 divide-x" : "grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x"} rounded-xl overflow-hidden border border-[#cbd5e1] divide-[#cbd5e1] bg-white text-sm">
                    <div class="p-3 space-y-1.5">
                        <div class="flex justify-between gap-2">
                            <span class="text-[#525866] font-medium">ผู้ขอเบิก:</span>
                            <span class="font-bold text-[#111315]">${escapeHtml(v.emp_name)}</span>
                        </div>
                        <div class="flex justify-between gap-2">
                            <span class="text-[#525866] font-medium">รหัสพนักงาน:</span>
                            <span class="font-mono font-bold text-[#111315]">${escapeHtml(v.emp_id)}</span>
                        </div>
                    </div>

                    <div class="p-3 space-y-1.5">
                        <div class="flex justify-between items-center gap-2">
                            <span class="text-[#525866] font-medium">วันที่:</span>
                            <span class="font-semibold text-[#111315] text-right">${escapeHtml(formattedDate)}</span>
                        </div>
                        <div class="flex justify-between items-center gap-2">
                            <span class="text-[#525866] font-medium">อ้างอิงงาน (Job ID):</span>
                            <span>${jobText}</span>
                        </div>
                    </div>
                </div>

                <!-- Rounded Multi-Item Table (Max 5 Items Per Page) -->
                <div class="rounded-xl overflow-hidden border border-[#1e293b] bg-white">
                    <table class="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr class="bg-[#111315] text-white text-xs">
                                <th class="py-2.5 px-2.5 font-semibold text-center w-12 border-r border-[#2b303a]">ลำดับ</th>
                                <th class="py-2.5 px-3 font-semibold border-r border-[#2b303a]">รหัส / รายการอะไหล่</th>
                                <th class="py-2.5 px-3 font-semibold w-40 ${forPdfExport ? "table-cell" : "hidden sm:table-cell print:table-cell"} border-r border-[#2b303a]">ยี่ห้อ / รุ่น</th>
                                <th class="py-2.5 px-2 font-semibold text-right w-16 border-r border-[#2b303a]">จำนวน</th>
                                <th class="py-2.5 px-2 font-semibold text-center w-14">หน่วย</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-[#cbd5e1]">
                            ${rowsHtml}
                        </tbody>
                    </table>
                    <div class="bg-[#f8fafc] border-t border-[#1e293b] py-2 px-4 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-[#111315]">
                        ${summaryText}
                    </div>
                </div>

                ${sparePartRemarkHtml}
            </div>

            <!-- 3-Column Approval Signatures & Page Footer (On Every Page) -->
            <div class="pt-5 mt-5 border-t border-[#cbd5e1]">
                <div class="grid ${forPdfExport ? "grid-cols-3 divide-y-0 divide-x" : "grid-cols-1 sm:grid-cols-3 print:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x"} rounded-xl overflow-hidden border border-[#cbd5e1] divide-[#cbd5e1] text-center bg-white">
                    <div class="p-3.5 flex flex-col justify-between">
                        <div class="text-xs font-bold text-[#525866]">ผู้ขอเบิก</div>
                        <div>
                            <div class="h-20 flex items-end justify-center pb-2">
                                <div class="w-44 border-b border-dashed border-slate-400"></div>
                            </div>
                            <div class="font-bold text-xs text-[#111315]">(${escapeHtml(v.emp_name)})</div>
                        </div>
                        <div class="mt-1.5">
                            <div class="text-xs text-[#525866]">รหัสพนักงาน: <span class="font-mono font-bold text-[#111315]">${escapeHtml(v.emp_id)}</span></div>
                            <div class="text-[11px] text-[#525866] mt-0.5">วันที่: ${escapeHtml(shortDate)}</div>
                        </div>
                    </div>

                    <div class="p-3.5 flex flex-col justify-between">
                        <div class="text-xs font-bold text-[#525866]">หัวหน้าสโตร์ / ผู้จ่ายอะไหล่</div>
                        <div>
                            ${storeHeadSignatureBlock}
                        </div>
                        <div class="mt-1.5">
                            <div class="text-xs text-[#525866]">รหัสพนักงาน: <span class="font-mono font-bold text-[#111315]">${escapeHtml(state.storeHeadSignature.empId)}</span></div>
                            <div class="text-[11px] text-[#525866] mt-0.5">วันที่: ${escapeHtml(shortDate)}</div>
                        </div>
                    </div>

                    <div class="p-3.5 flex flex-col justify-between bg-[#f8fafc]/70">
                        <div class="text-xs font-bold text-[#d92b2b]">ผู้อนุมัติ</div>
                        <div>
                            ${approverSignatureBlock}
                        </div>
                        <div class="mt-1.5">
                            <div class="text-xs text-[#525866]">รหัสพนักงาน: <span class="font-mono font-bold text-[#111315]">${escapeHtml(state.approverSignature.empId)}</span></div>
                            <div class="text-[11px] text-[#525866] mt-0.5">วันที่: ${escapeHtml(shortDate)}</div>
                        </div>
                    </div>
                </div>

                <div class="mt-3 flex items-center justify-between text-[11px] text-[#525866] font-mono px-1">
                    <span>คลังอะไหล่ช่าง · เอกสารอ้างอิง ${escapeHtml(headerDocNo)}</span>
                    <span class="font-semibold text-[#111315]">หน้า ${pageNumber} / ${totalPages}</span>
                </div>
            </div>
        `;
    });
}

function buildPdfVoucherHtml(v, options = {}) {
    const pages = buildVoucherPageHtmlList(v, options);
    return pages.map(pageHtml => `
        <div class="voucher-page bg-white text-[#111315] shadow-xl rounded-2xl p-6 sm:p-10 min-h-[270mm] flex flex-col justify-between">
            ${pageHtml}
        </div>
    `).join("");
}

function renderPdfVoucher() {
    const container = document.getElementById("pdf-a4-sheet");
    const v = state.lastVoucherData;
    if (!container || !v) return;
    container.innerHTML = buildPdfVoucherHtml(v, { forPdfExport: false });
}

// =====================================================================
// PWA INSTALL PROMPT & AUTOMATIC IN-PLACE SERVICE WORKER UPDATES
// =====================================================================
let deferredInstallPrompt = null;

function isAppStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;
}

function isIosDevice() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent || "");
}

function syncPwaInstallButtons() {
    const buttons = [
        document.getElementById("pwa-install-btn-login"),
        document.getElementById("pwa-install-btn-app")
    ].filter(Boolean);

    const installed = isAppStandalone();
    const shouldShow = !installed && (Boolean(deferredInstallPrompt) || isIosDevice());

    buttons.forEach(btn => {
        btn.classList.toggle("hidden", !shouldShow);
    });
}

async function handlePwaInstallClick() {
    if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        try {
            const { outcome } = await deferredInstallPrompt.userChoice;
            if (outcome === "accepted") {
                deferredInstallPrompt = null;
                syncPwaInstallButtons();
            }
        } catch (_) {}
        return;
    }

    if (isIosDevice()) {
        const modal = document.getElementById("ios-install-modal");
        if (modal) modal.classList.remove("hidden");
    }
}

function closeIosInstallGuide() {
    const modal = document.getElementById("ios-install-modal");
    if (modal) modal.classList.add("hidden");
}

function initPwaInstallAndAutoUpdate() {
    window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        syncPwaInstallButtons();
    });

    window.addEventListener("appinstalled", () => {
        deferredInstallPrompt = null;
        syncPwaInstallButtons();
        showToast("ติดตั้งแอปลงหน้าจอโฮมเรียบร้อยแล้ว");
    });

    syncPwaInstallButtons();

    if ("serviceWorker" in navigator) {
        let refreshing = false;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
            if (refreshing) return;
            refreshing = true;
            if (!state.isSubmittingWithdraw) {
                window.location.reload();
            } else {
                showToast("มีเวอร์ชันใหม่พร้อมใช้งาน กรุณาโหลดหน้าใหม่หลังบันทึกเสร็จ");
            }
        });

        navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
            .then((reg) => {
                // Check for updates immediately and whenever user returns to the app
                reg.update().catch(() => {});

                const triggerUpdateCheck = () => {
                    reg.update().catch(() => {});
                };
                window.addEventListener("focus", triggerUpdateCheck);
                document.addEventListener("visibilitychange", () => {
                    if (document.visibilityState === "visible") {
                        triggerUpdateCheck();
                    }
                });
                setInterval(triggerUpdateCheck, 5 * 60 * 1000);

                reg.addEventListener("updatefound", () => {
                    const nextWorker = reg.installing;
                    if (!nextWorker) return;
                    nextWorker.addEventListener("statechange", () => {
                        if (nextWorker.state === "installed" && navigator.serviceWorker.controller) {
                            nextWorker.postMessage({ type: "SKIP_WAITING" });
                        }
                    });
                });
            })
            .catch(() => {});
    }
}

// =====================================================================
// APPLICATION BOOTSTRAP
// =====================================================================
window.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initLargeTextMode();
    syncViewportMetrics();
    renderCategoryFilters();
    updateWelcomeStats();
    renderPartsList();
    renderCartUI();
    refreshLucideIcons();
    initPwaInstallAndAutoUpdate();
    restoreEmployeeSession();
    fetchInventoryFromSupabase(false);
    loadDefaultSignaturesFromStorage(false);
});

window.addEventListener("resize", syncViewportMetrics);
if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewportMetrics);
}
