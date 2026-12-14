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

// =====================================================================
// TECHNICAL SVG ILLUSTRATIONS (FALLBACK WHEN NO IMAGE URL IS PROVIDED)
// =====================================================================
const PART_ILLUSTRATIONS = {
    bearing: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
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
            <circle cx="60" cy="60" r="33" stroke="#2563eb" stroke-width="2" stroke-dasharray="4 4"/>
        </svg>`,
    valve: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="24" y="54" width="72" height="28" rx="6" fill="#3b82f6"/>
            <rect x="36" y="34" width="32" height="20" rx="4" fill="#1e293b"/>
            <rect x="74" y="40" width="16" height="14" rx="2" fill="#f59e0b"/>
            <circle cx="38" cy="68" r="5" fill="#dbeafe"/>
            <circle cx="60" cy="68" r="5" fill="#dbeafe"/>
            <circle cx="82" cy="68" r="5" fill="#dbeafe"/>
            <path d="M16 68H24M96 68H104" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
        </svg>`,
    belt: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <ellipse cx="60" cy="62" rx="40" ry="26" stroke="#1e293b" stroke-width="12"/>
            <ellipse cx="60" cy="62" rx="40" ry="26" stroke="#475569" stroke-width="4" stroke-dasharray="6 4"/>
            <path d="M32 52L46 46M74 78L88 72" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
        </svg>`,
    sensor: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="48" y="24" width="24" height="54" rx="4" fill="#94a3b8"/>
            <rect x="48" y="20" width="24" height="10" rx="3" fill="#2563eb"/>
            <path d="M46 38H74M46 46H74M46 54H74M46 62H74" stroke="#475569" stroke-width="2.5"/>
            <circle cx="60" cy="70" r="3" fill="#f59e0b"/>
            <path d="M60 78V94C60 98 66 100 72 98" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
        </svg>`,
    contactor: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="30" y="22" width="60" height="76" rx="8" fill="#334155"/>
            <rect x="38" y="42" width="44" height="36" rx="4" fill="#e2e8f0"/>
            <rect x="48" y="52" width="24" height="16" rx="2" fill="#2563eb"/>
            <circle cx="42" cy="31" r="4" fill="#94a3b8"/>
            <circle cx="60" cy="31" r="4" fill="#94a3b8"/>
            <circle cx="78" cy="31" r="4" fill="#94a3b8"/>
            <circle cx="42" cy="89" r="4" fill="#94a3b8"/>
            <circle cx="60" cy="89" r="4" fill="#94a3b8"/>
            <circle cx="78" cy="89" r="4" fill="#94a3b8"/>
        </svg>`,
    seal: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <circle cx="60" cy="60" r="36" stroke="#1e293b" stroke-width="14"/>
            <circle cx="60" cy="60" r="29" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 3"/>
            <circle cx="60" cy="60" r="36" stroke="#475569" stroke-width="2"/>
        </svg>`,
    wrench: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <path d="M34 86L76 44" stroke="#64748b" stroke-width="10" stroke-linecap="round"/>
            <path d="M26 94L46 74" stroke="#2563eb" stroke-width="14" stroke-linecap="round"/>
            <circle cx="84" cy="36" r="14" stroke="#64748b" stroke-width="7"/>
            <path d="M88 24L96 32" stroke="#f8fafc" stroke-width="8" stroke-linecap="round"/>
            <rect x="48" y="60" width="18" height="10" rx="2" transform="rotate(-45 48 60)" fill="#0f172a"/>
        </svg>`,
    multimeter: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="34" y="18" width="52" height="84" rx="10" fill="#f59e0b"/>
            <rect x="42" y="26" width="36" height="22" rx="4" fill="#cbd5e1"/>
            <circle cx="60" cy="66" r="13" fill="#334155"/>
            <path d="M60 56V76" stroke="#f8fafc" stroke-width="3" stroke-linecap="round"/>
            <circle cx="46" cy="90" r="3.5" fill="#1e293b"/>
            <circle cx="60" cy="90" r="3.5" fill="#ef4444"/>
            <circle cx="74" cy="90" r="3.5" fill="#ef4444"/>
        </svg>`,
    motor: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="28" y="38" width="56" height="44" rx="8" fill="#2563eb"/>
            <path d="M36 46H76M36 54H76M36 62H76M36 70H76" stroke="#1d4ed8" stroke-width="3"/>
            <rect x="84" y="54" width="18" height="12" rx="2" fill="#94a3b8"/>
            <rect x="42" y="26" width="24" height="12" rx="3" fill="#1e293b"/>
            <path d="M32 82L26 92H86L80 82" fill="#475569"/>
        </svg>`,
    fitting: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <path d="M26 60H94M60 60V30" stroke="#94a3b8" stroke-width="16" stroke-linecap="round"/>
            <rect x="20" y="48" width="12" height="24" rx="3" fill="#2563eb"/>
            <rect x="88" y="48" width="12" height="24" rx="3" fill="#2563eb"/>
            <rect x="48" y="22" width="24" height="12" rx="3" fill="#2563eb"/>
        </svg>`,
    breaker: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="34" y="20" width="52" height="80" rx="6" fill="#e2e8f0" stroke="#64748b" stroke-width="3"/>
            <rect x="44" y="48" width="32" height="22" rx="3" fill="#1e293b"/>
            <rect x="48" y="54" width="24" height="8" rx="2" fill="#2563eb"/>
            <circle cx="46" cy="30" r="3.5" fill="#475569"/>
            <circle cx="60" cy="30" r="3.5" fill="#475569"/>
            <circle cx="74" cy="30" r="3.5" fill="#475569"/>
            <circle cx="46" cy="90" r="3.5" fill="#475569"/>
            <circle cx="60" cy="90" r="3.5" fill="#475569"/>
            <circle cx="74" cy="90" r="3.5" fill="#475569"/>
        </svg>`,
    cylinder: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="20" y="44" width="54" height="32" rx="4" fill="#94a3b8"/>
            <rect x="16" y="40" width="10" height="40" rx="2" fill="#334155"/>
            <rect x="68" y="40" width="10" height="40" rx="2" fill="#334155"/>
            <rect x="78" y="55" width="26" height="10" rx="2" fill="#cbd5e1"/>
            <rect x="98" y="51" width="8" height="18" rx="2" fill="#2563eb"/>
        </svg>`,
    gauge: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <circle cx="60" cy="54" r="32" fill="#ffffff" stroke="#475569" stroke-width="6"/>
            <path d="M40 64A22 22 0 1 1 80 64" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
            <path d="M60 54L74 40" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/>
            <circle cx="60" cy="54" r="4" fill="#1e293b"/>
            <rect x="54" y="86" width="12" height="14" rx="2" fill="#f59e0b"/>
        </svg>`,
    relay: `
        <svg viewBox="0 0 120 120" class="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="120" height="120" rx="16" class="fill-slate-100 dark:fill-slate-800"/>
            <rect x="38" y="24" width="44" height="54" rx="6" fill="#3b82f6" fill-opacity="0.2" stroke="#2563eb" stroke-width="3"/>
            <rect x="46" y="34" width="28" height="24" rx="3" fill="#f59e0b"/>
            <rect x="34" y="78" width="52" height="18" rx="4" fill="#1e293b"/>
            <circle cx="60" cy="66" r="3" fill="#10b981"/>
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
        if (/^https?:\/\//i.test(raw) || /^data:image\//i.test(raw)) {
            return raw;
        }
        if (raw.startsWith("/storage/v1/object/")) {
            return `${SUPABASE_URL}${raw}`;
        }
        if (raw.startsWith("storage/v1/object/")) {
            return `${SUPABASE_URL}/${raw}`;
        }

        // Treat as relative path inside Supabase Storage bucket
        if (supabaseClient) {
            const clean = raw.replace(/^\/+/, "");
            const bucketPrefix = `${PART_IMAGE_BUCKET}/`;
            const objectPath = clean.startsWith(bucketPrefix) ? clean.slice(bucketPrefix.length) : clean;
            const { data } = supabaseClient.storage.from(PART_IMAGE_BUCKET).getPublicUrl(objectPath);
            if (data?.publicUrl) return data.publicUrl;
        }
    }

    // Optional fallback: match file in PART_IMAGE_BUCKET by article_id or sku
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

    if (resolvedUrl && (/^https?:\/\//i.test(resolvedUrl) || /^data:image\//i.test(resolvedUrl))) {
        const safeUrl = escapeHtml(resolvedUrl);
        const safeClasses = escapeHtml(extraClasses);
        return `
            <img
                src="${safeUrl}"
                alt="${safeSku}"
                loading="lazy"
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
    article_id: "รหัสอะไหล่ (article_id)",
    article_no: "เลขที่อะไหล่ (article_no)",
    short_name: "ชื่อย่อ (short_name)",
    article_desc: "รายละเอียด (article_desc)",
    group_name: "กลุ่มอะไหล่ (group_name)",
    brand: "ยี่ห้อ (brand)",
    model: "รุ่น (model)",
    type: "ประเภท (type)",
    unit: "หน่วยนับ (unit)",
    shelf_id: "โซน/ตู้จัดเก็บ (shelf_id)",
    shelf_row: "ชั้น/แถว (shelf_row)",
    onhand: "คงเหลือในคลัง (onhand)",
    serial_no: "Serial Number",
    remark: "หมายเหตุ (remark)",
    updated_at: "อัปเดตล่าสุด (updated_at)"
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
        imageUrl: "",
        zone: "Zone A",
        shelf_id: "Zone A",
        shelf_row: "ชั้น 1 / ช่อง 2",
        shelf: "Zone A / ชั้น 1 / ช่อง 2",
        stock: 14,
        minStock: 4,
        unit: "ตลับ",
        illustration: "bearing",
        searchIndex: "1 skf-6205-2rs ลูกปืนเม็ดกลมตลับ skf 6205-2rs 25x52x15 mm เครื่องกล/ลูกปืน zone a / ชั้น 1 / ช่อง 2",
        specs: {
            "รายละเอียดอะไหล่": "ลูกปืนเม็ดกลมตลับ 25x52x15 mm ฝายางกันฝุ่น 2 ข้าง",
            "ยี่ห้อ (Brand)": "SKF",
            "รุ่น (Model)": "6205-2RS1/C3",
            "ตำแหน่งจัดเก็บ": "Zone A • ชั้น 1 / ช่อง 2"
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
    itemsPerPage: 4,
    selectedPartId: null,
    modalPage: 1,
    withdrawQty: 1,
    showJobConfirm: false,
    jobIdInput: "",
    isSparePart: false,
    isSubmittingWithdraw: false,
    isLoading: false,
    dataSource: "fallback",
    currentEmployee: null,
    lastVoucherData: null,
    historyItems: [],
    signaturesLoaded: false,
    storeHeadSignature: {
        url: "",
        name: "นายทัพพ์วริศ พฤกษ์ทรานนท์",
        empId: "560827"
    },
    approverSignature: {
        url: "",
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

    if (refreshIcon) {
        refreshIcon.classList.toggle("animate-spin", isLoading);
    }
    if (loadingEl && listEl) {
        const showSkeleton = isLoading && state.dataSource !== "supabase";
        loadingEl.classList.toggle("hidden", !showSkeleton);
        listEl.classList.toggle("hidden", showSkeleton);
    }
}

async function fetchInventoryFromSupabase(showFeedback = false) {
    if (state.isLoading) return;
    if (!supabaseClient) {
        state.dataSource = "fallback";
        updateFallbackBanner();
        if (showFeedback) showToast("ไม่พบไลบรารี Supabase ใช้ข้อมูลสำรองชั่วคราว", "warning");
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
            renderCategoryFilters();
            updateWelcomeStats();
            renderPartsList();
            indexPartImagesBucketOnce();
            if (showFeedback) {
                showToast(`อัปเดตสต็อกล่าสุดแล้ว (${INVENTORY_DATA.length} รายการ)`);
            }
        } else {
            INVENTORY_DATA = [...FALLBACK_INVENTORY_DATA];
            state.dataSource = "fallback";
            renderCategoryFilters();
            updateWelcomeStats();
            renderPartsList();
            if (showFeedback) {
                showToast("ไม่พบข้อมูลในตาราง inventory_items", "warning");
            }
        }
    } catch (err) {
        console.error("Failed to fetch from Supabase:", err);
        state.dataSource = "fallback";
        if (showFeedback) {
            showToast(`เชื่อมต่อ Supabase ไม่สำเร็จ: ${err.message || "ตรวจสอบสิทธิ์ RLS"}`, "error");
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
        if (el) el.classList.add("border-rose-500", "ring-2", "ring-rose-500/30");
    });
}

function clearEmpLoginError() {
    const errorBox = document.getElementById("emp-login-error");
    const emailEl = document.getElementById("emp-email-input");
    const idEl = document.getElementById("emp-id-input");

    if (errorBox) errorBox.classList.add("hidden");
    [emailEl, idEl].forEach(el => {
        if (el) el.classList.remove("border-rose-500", "ring-2", "ring-rose-500/30");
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
        showEmpLoginError("รหัสผ่าน (รหัสพนักงาน) ต้องเป็นตัวเลขเท่านั้น");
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

    const empBadge = document.getElementById("logged-in-employee-badge");
    const empNameEl = document.getElementById("logged-in-employee-name");
    const empIdEl = document.getElementById("logged-in-employee-id");

    if (empNameEl) empNameEl.textContent = state.currentEmployee.fullname_th;
    if (empIdEl) empIdEl.textContent = `รหัส ${state.currentEmployee.emp_id}`;
    if (empBadge) empBadge.classList.remove("hidden");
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
        showEmpLoginError("กรุณากรอกรหัสผ่าน (รหัสพนักงาน)");
        inputEl.focus();
        return;
    }

    if (!/^\d+$/.test(rawEmpId)) {
        showEmpLoginError("รหัสพนักงานต้องเป็นตัวเลขเท่านั้น");
        inputEl.focus();
        return;
    }

    if (!supabaseClient) {
        showEmpLoginError("ไม่สามารถเชื่อมต่อฐานข้อมูล Supabase ได้");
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
            showEmpLoginError("ยังไม่ได้ติดตั้งฟังก์ชัน login_employee_by_email ใน Supabase (กรุณารันไฟล์ supabase_setup.sql)");
        } else {
            showEmpLoginError(`เข้าสู่ระบบไม่สำเร็จ: ${err.message || "เกิดข้อผิดพลาด"}`);
        }
    } finally {
        if (loginBtn) loginBtn.disabled = false;
        if (loginBtnText) loginBtnText.textContent = "เข้าสู่ระบบค้นหาอะไหล่";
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
    });
}

function goHome() {
    closeDetailModal();
    closeImageZoom();
    closeScannerModal();
    closeHistoryModal();
    closePdfVoucherModal();

    try {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (_) {}

    state.currentEmployee = null;
    state.selectedPartId = null;
    state.lastVoucherData = null;
    state.historyItems = [];
    state.searchQuery = "";
    state.statusFilter = "all";
    state.categoryFilter = "all";
    state.currentPage = 1;

    const searchInput = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search-btn");
    if (searchInput) searchInput.value = "";
    if (clearBtn) clearBtn.classList.add("hidden");

    const empBadge = document.getElementById("logged-in-employee-badge");
    if (empBadge) empBadge.classList.add("hidden");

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
        btn.classList.toggle("bg-blue-600", isLarge);
        btn.classList.toggle("text-white", isLarge);
        btn.classList.toggle("border-blue-600", isLarge);
    });
    document.querySelectorAll(".large-text-label").forEach(el => {
        el.textContent = isLarge ? "ขนาดปกติ" : "ตัวใหญ่";
    });
}

function initLargeTextMode() {
    const saved = localStorage.getItem(LARGE_TEXT_KEY);
    // Default to large-text ON for senior friendliness unless explicitly turned off
    const isLarge = saved === null ? true : saved === "true";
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
// FILTERING, PAGINATION & SENIOR-FRIENDLY PARTS LIST RENDERING
// =====================================================================
const CAT_PILL_ACTIVE = "cat-pill h-10 px-4 rounded-xl text-sm font-bold whitespace-nowrap transition bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm";
const CAT_PILL_INACTIVE = "cat-pill h-10 px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition surface-card text-slate-800 dark:text-slate-100";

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

    const statusColors = {
        all: "text-slate-800 dark:text-slate-100",
        in_stock: "text-emerald-700 dark:text-emerald-300",
        low_stock: "text-amber-700 dark:text-amber-300",
        out_of_stock: "text-rose-700 dark:text-rose-300"
    };

    document.querySelectorAll(".status-pill").forEach(btn => {
        const key = btn.getAttribute("data-status");
        const isSelected = key === status;
        btn.className = isSelected
            ? "status-pill h-12 px-2 rounded-xl text-xs sm:text-sm font-bold transition flex flex-col items-center justify-center bg-blue-600 text-white shadow-sm"
            : `status-pill h-12 px-2 rounded-xl text-xs sm:text-sm font-bold transition flex flex-col items-center justify-center surface-card ${statusColors[key] || ""}`;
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
        const listEl = document.getElementById("parts-list");
        if (listEl && listEl.parentElement) {
            listEl.parentElement.scrollTop = 0;
        }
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
        dotsHtml += `<span class="h-2 rounded-full transition-all ${active ? "w-6 bg-blue-600" : "w-2 bg-slate-300 dark:bg-slate-700"}"></span>`;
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
        if (emptyState && !state.isLoading) {
            emptyState.classList.remove("hidden");
            emptyState.classList.add("flex");
        }
    } else {
        if (emptyState) {
            emptyState.classList.add("hidden");
            emptyState.classList.remove("flex");
        }

        const startIdx = (state.currentPage - 1) * state.itemsPerPage;
        const pageItems = filtered.slice(startIdx, startIdx + state.itemsPerPage);

        listContainer.innerHTML = pageItems.map(item => {
            const safeId = escapeHtml(item.article_id ?? item.id);
            const brandModel = escapeHtml([item.brand, item.model].filter(Boolean).join(" / ") || item.sku);

            let stockColor = "text-emerald-700 dark:text-emerald-400";
            let statusText = "พร้อมเบิก";
            let statusPillClass = "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/30";
            if (item.stock === 0) {
                stockColor = "text-rose-700 dark:text-rose-400";
                statusText = "หมดสต็อก";
                statusPillClass = "bg-rose-500/15 text-rose-800 dark:text-rose-200 border border-rose-500/30";
            } else if (item.stock <= item.minStock) {
                stockColor = "text-amber-700 dark:text-amber-300";
                statusText = "ใกล้หมด";
                statusPillClass = "bg-amber-500/15 text-amber-800 dark:text-amber-200 border border-amber-500/30";
            }

            return `
                <article data-part-id="${safeId}" onclick="openDetailModal(this.dataset.partId)" class="surface-card rounded-3xl p-4 cursor-pointer shadow-sm hover:border-blue-500 active:scale-[0.99] transition space-y-3">
                    <div class="flex items-start gap-3.5">
                        <div class="w-24 h-24 rounded-2xl overflow-hidden bg-white dark:bg-slate-900 p-1 shrink-0 border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center">
                            ${renderPartMedia(item)}
                        </div>

                        <div class="min-w-0 flex-1 space-y-1">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                                    รหัส ${safeId}
                                </span>
                                <span class="text-xs font-bold px-2.5 py-0.5 rounded-lg ${statusPillClass}">
                                    ${statusText}
                                </span>
                            </div>

                            <h3 class="font-bold text-base sm:text-lg leading-snug text-slate-900 dark:text-white line-clamp-2">
                                ${escapeHtml(item.name)}
                            </h3>

                            <p class="font-mono text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 truncate">
                                ${brandModel}
                            </p>
                        </div>
                    </div>

                    <div class="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                        <div class="min-w-0">
                            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">ตำแหน่งชั้นวาง</div>
                            <div class="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                                ${escapeHtml(item.shelf)}
                            </div>
                        </div>

                        <div class="flex items-center gap-3 shrink-0">
                            <div class="text-right">
                                <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">คงเหลือ</div>
                                <div class="font-mono text-2xl font-bold leading-none ${stockColor}">
                                    ${item.stock} <span class="font-sans text-sm font-bold">${escapeHtml(item.unit)}</span>
                                </div>
                            </div>

                            <span class="h-10 px-3 rounded-xl bg-blue-600 text-white text-sm font-bold flex items-center justify-center">
                                เบิก →
                            </span>
                        </div>
                    </div>
                </article>
            `;
        }).join("");
    }

    if (pageIndicator) {
        pageIndicator.textContent = `หน้า ${state.currentPage} จาก ${totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = state.currentPage <= 1;
    if (nextBtn) nextBtn.disabled = state.currentPage >= totalPages;
    renderPaginationDots(pageDots, state.currentPage, totalPages);
}

// =====================================================================
// 2-PAGE DETAIL BOTTOM SHEET MODAL & GUIDED WITHDRAWAL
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
    state.withdrawQty = part.stock > 0 ? 1 : 0;
    state.showJobConfirm = false;
    state.jobIdInput = "";
    state.isSparePart = false;
    state.isSubmittingWithdraw = false;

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

    state.showJobConfirm = false;
    backdrop.classList.remove("opacity-100");
    backdrop.classList.add("opacity-0");
    sheet.classList.remove("open");
    sheet.classList.add("closed");

    if (detailCloseTimer) clearTimeout(detailCloseTimer);
    detailCloseTimer = setTimeout(() => {
        modal.classList.add("hidden");
        detailCloseTimer = null;
    }, 240);
}

function setModalPage(pageNum) {
    state.modalPage = pageNum;
    state.showJobConfirm = false;
    renderModalPage();
}

function adjustWithdrawQty(delta) {
    const part = findSelectedPart();
    if (!part || part.stock <= 0) return;

    const nextQty = Math.min(part.stock, Math.max(1, state.withdrawQty + delta));
    if (nextQty === state.withdrawQty) return;
    state.withdrawQty = nextQty;

    // Incremental DOM update so part image never flickers
    const qtyValEl = document.getElementById("modal-qty-value");
    const decBtn = document.getElementById("modal-qty-dec");
    const incBtn = document.getElementById("modal-qty-inc");
    const confirmLabel = document.getElementById("modal-confirm-btn-label");

    if (qtyValEl && decBtn && incBtn && confirmLabel) {
        qtyValEl.textContent = `${state.withdrawQty}`;
        decBtn.disabled = state.withdrawQty <= 1;
        incBtn.disabled = state.withdrawQty >= part.stock;
        confirmLabel.textContent = `เบิกจำนวน ${state.withdrawQty} ${part.unit}`;
    } else {
        renderModalPage();
    }
}

function openJobConfirmPrompt() {
    const part = findSelectedPart();
    if (!part || part.stock <= 0 || state.withdrawQty <= 0) return;

    if (state.dataSource !== "supabase") {
        showToast("ไม่สามารถเบิกได้ขณะออฟไลน์ กรุณากดลองเชื่อมต่อฐานข้อมูลใหม่", "error");
        return;
    }

    state.showJobConfirm = true;
    renderModalPage();

    requestAnimationFrame(() => {
        const jobInput = document.getElementById("withdraw-job-id-input");
        if (jobInput && !state.isSparePart) {
            jobInput.focus();
        }
    });
}

function closeJobConfirmPrompt() {
    state.showJobConfirm = false;
    renderModalPage();
}

function handleJobIdChange(val) {
    state.jobIdInput = val;
    const errEl = document.getElementById("withdraw-job-error");
    if (errEl) errEl.classList.add("hidden");
}

function setWithdrawMode(isSpare) {
    state.isSparePart = Boolean(isSpare);
    if (state.isSparePart) {
        state.jobIdInput = "";
    }
    renderModalPage();
    if (!state.isSparePart) {
        requestAnimationFrame(() => {
            const jobInput = document.getElementById("withdraw-job-id-input");
            if (jobInput) jobInput.focus();
        });
    }
}

function renderModalPage() {
    const part = findSelectedPart();
    if (!part) return;

    if (part.stock > 0 && (state.withdrawQty < 1 || state.withdrawQty > part.stock)) {
        state.withdrawQty = Math.min(part.stock, Math.max(1, state.withdrawQty || 1));
    } else if (part.stock <= 0) {
        state.withdrawQty = 0;
    }

    const stepBadge = document.getElementById("modal-step-badge");
    const stepTitle = document.getElementById("modal-step-title");
    const tab1 = document.getElementById("modal-tab-1");
    const tab2 = document.getElementById("modal-tab-2");
    const contentEl = document.getElementById("modal-content");
    const actionsEl = document.getElementById("modal-actions");

    if (stepBadge) stepBadge.textContent = `${state.modalPage} / 2`;
    if (stepTitle) {
        stepTitle.textContent = state.modalPage === 1 ? "ภาพรวมและเบิกอะไหล่" : "สเปกอะไหล่ทั้งหมด";
    }

    if (tab1 && tab2) {
        if (state.modalPage === 1) {
            tab1.className = "h-11 rounded-xl text-sm sm:text-base font-bold transition flex items-center justify-center bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm";
            tab2.className = "h-11 rounded-xl text-sm sm:text-base font-bold transition flex items-center justify-center text-slate-600 dark:text-slate-300";
        } else {
            tab1.className = "h-11 rounded-xl text-sm sm:text-base font-bold transition flex items-center justify-center text-slate-600 dark:text-slate-300";
            tab2.className = "h-11 rounded-xl text-sm sm:text-base font-bold transition flex items-center justify-center bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-sm";
        }
    }

    let stockBadge = `<span class="px-3 py-1 rounded-full text-sm font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-500/30">พร้อมเบิกใช้งาน</span>`;
    let stockNumColor = "text-emerald-700 dark:text-emerald-400";
    if (part.stock === 0) {
        stockBadge = `<span class="px-3 py-1 rounded-full text-sm font-bold bg-rose-500/15 text-rose-800 dark:text-rose-200 border border-rose-500/30">หมดสต็อก</span>`;
        stockNumColor = "text-rose-700 dark:text-rose-400";
    } else if (part.stock <= part.minStock) {
        stockBadge = `<span class="px-3 py-1 rounded-full text-sm font-bold bg-amber-500/15 text-amber-800 dark:text-amber-200 border border-amber-500/30">ใกล้หมด</span>`;
        stockNumColor = "text-amber-700 dark:text-amber-300";
    }

    const safeId = escapeHtml(part.article_id ?? part.id);
    const safeUnit = escapeHtml(part.unit);

    if (state.modalPage === 1) {
        const jobConfirmHtml = state.showJobConfirm ? `
            <div class="p-4 rounded-3xl bg-blue-50 dark:bg-slate-800 border-2 border-blue-500 space-y-3.5">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-base font-bold text-blue-900 dark:text-blue-200">
                        ขั้นตอนสุดท้าย: เบิก ${state.withdrawQty} ${safeUnit}
                    </span>
                    <button type="button" onclick="closeJobConfirmPrompt()" class="px-3 py-1 rounded-xl bg-white dark:bg-slate-700 text-sm font-bold text-slate-700 dark:text-slate-100">
                        แก้ไขจำนวน
                    </button>
                </div>

                <!-- Two Clear Tactile Mode Buttons -->
                <div class="grid grid-cols-2 gap-2">
                    <button type="button" onclick="setWithdrawMode(false)" class="h-12 px-3 rounded-2xl text-sm font-bold border-2 transition ${!state.isSparePart ? "bg-blue-600 text-white border-blue-600 shadow-sm" : "surface-card text-slate-700 dark:text-slate-200"}">
                        ระบุเลข Job ID
                    </button>
                    <button type="button" onclick="setWithdrawMode(true)" class="h-12 px-3 rounded-2xl text-sm font-bold border-2 transition ${state.isSparePart ? "bg-amber-600 text-white border-amber-600 shadow-sm" : "surface-card text-slate-700 dark:text-slate-200"}">
                        Spare part (ไม่มีเลข)
                    </button>
                </div>

                ${!state.isSparePart ? `
                    <div>
                        <label for="withdraw-job-id-input" class="block text-sm font-bold text-slate-800 dark:text-slate-100 mb-1.5">
                            กรอกเลขที่งาน (Job ID)
                        </label>
                        <input
                            id="withdraw-job-id-input"
                            type="text"
                            value="${escapeHtml(state.jobIdInput)}"
                            oninput="handleJobIdChange(this.value)"
                            onkeydown="if(event.key==='Enter'){ event.preventDefault(); confirmWithdrawWithJob('${safeId}'); }"
                            placeholder="เช่น JOB-2026-001"
                            class="w-full h-14 px-4 rounded-2xl surface-card border-2 font-mono text-lg font-bold focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30"
                        >
                    </div>
                ` : `
                    <div class="p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-sm font-bold text-amber-900 dark:text-amber-200">
                        เลือกเบิกแบบ Spare part แล้ว — กดปุ่มสีเขียวด้านล่างเพื่อยืนยันได้ทันที
                    </div>
                `}

                <p id="withdraw-job-error" class="hidden text-sm font-bold text-rose-700 dark:text-rose-300">
                    กรุณากรอกเลข Job ID หรือเลือกปุ่ม Spare part
                </p>
            </div>
        ` : "";

        contentEl.innerHTML = `
            <div class="space-y-4">
                <div class="flex flex-col items-center text-center">
                    <button type="button" onclick="openImageZoom()" class="group flex flex-col items-center focus:outline-none">
                        <div class="w-44 h-44 sm:w-52 sm:h-52 rounded-3xl overflow-hidden bg-white dark:bg-slate-900 p-1.5 border-2 border-slate-200 dark:border-slate-700 shadow-sm group-active:scale-95 transition flex items-center justify-center">
                            ${renderPartMedia(part)}
                        </div>
                        <span class="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold text-blue-700 dark:text-blue-300">
                            แตะที่รูปเพื่อขยายดูภาพใหญ่
                        </span>
                    </button>

                    <div class="flex flex-wrap items-center justify-center gap-2 mt-3">
                        <span class="font-mono text-sm font-bold px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
                            รหัส ${safeId}
                        </span>
                        ${stockBadge}
                    </div>

                    <h3 class="font-bold text-xl leading-snug mt-2 px-1 text-slate-900 dark:text-white">${escapeHtml(part.name)}</h3>
                    <p class="font-mono text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">
                        SKU: ${escapeHtml(part.sku)}
                    </p>
                </div>

                ${jobConfirmHtml}

                <div class="grid grid-cols-2 gap-3">
                    <div class="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700">
                        <div class="text-sm font-bold text-slate-600 dark:text-slate-300">ยอดคงเหลือ</div>
                        <div class="font-mono text-3xl font-bold mt-1 ${stockNumColor}">
                            ${part.stock} <span class="text-base font-sans font-bold">${safeUnit}</span>
                        </div>
                    </div>
                    <div class="p-4 rounded-2xl bg-blue-500/10 border-2 border-blue-500/30">
                        <div class="text-sm font-bold text-blue-800 dark:text-blue-300">ตำแหน่งชั้นวาง</div>
                        <div class="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1.5 leading-snug">
                            ${escapeHtml(part.shelf)}
                        </div>
                    </div>
                </div>

                <div class="p-4 rounded-2xl surface-card">
                    <div class="text-sm font-bold text-slate-600 dark:text-slate-300 mb-1">รายละเอียดอะไหล่</div>
                    <p class="text-base text-slate-900 dark:text-slate-100 leading-relaxed">${escapeHtml(part.description)}</p>
                </div>
            </div>
        `;

        if (state.showJobConfirm) {
            actionsEl.innerHTML = `
                <button type="button" onclick="closeJobConfirmPrompt()" ${state.isSubmittingWithdraw ? "disabled" : ""} class="h-14 px-5 rounded-2xl surface-card font-bold text-base shrink-0 active:scale-95 transition">
                    ย้อนกลับ
                </button>
                <button type="button" data-part-id="${safeId}" onclick="confirmWithdrawWithJob(this.dataset.partId)" ${state.isSubmittingWithdraw ? "disabled" : ""} class="flex-1 h-14 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 transition shadow-md">
                    <span>${state.isSubmittingWithdraw ? "กำลังบันทึกการเบิก..." : `ยืนยันเบิก ${state.withdrawQty} ${safeUnit}`}</span>
                </button>
            `;
        } else {
            actionsEl.innerHTML = `
                <div class="flex items-center gap-1.5 surface-card rounded-2xl p-1 shrink-0">
                    <button id="modal-qty-dec" type="button" onclick="adjustWithdrawQty(-1)" ${part.stock <= 0 || state.withdrawQty <= 1 ? "disabled" : ""} aria-label="ลดจำนวน" class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-2xl font-bold flex items-center justify-center disabled:opacity-35 active:scale-95 transition">
                        −
                    </button>
                    <span id="modal-qty-value" class="font-mono text-2xl font-bold w-11 text-center select-none">
                        ${part.stock > 0 ? state.withdrawQty : 0}
                    </span>
                    <button id="modal-qty-inc" type="button" onclick="adjustWithdrawQty(1)" ${part.stock <= 0 || state.withdrawQty >= part.stock ? "disabled" : ""} aria-label="เพิ่มจำนวน" class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-2xl font-bold flex items-center justify-center disabled:opacity-35 active:scale-95 transition">
                        +
                    </button>
                </div>

                <button type="button" onclick="openJobConfirmPrompt()" ${part.stock <= 0 || state.dataSource !== "supabase" ? "disabled" : ""} class="flex-1 h-14 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition shadow-md">
                    <span id="modal-confirm-btn-label">${part.stock > 0 ? `เบิกจำนวน ${state.withdrawQty} ${safeUnit}` : "สินค้าหมดสต็อก"}</span>
                </button>
            `;
        }
    } else {
        const specEntries = Object.entries(getPartSpecs(part));
        const specRows = specEntries.length > 0
            ? specEntries.map(([k, v]) => `
                <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-3 py-3 border-b border-slate-200 dark:border-slate-800 last:border-b-0">
                    <span class="text-sm font-semibold text-slate-600 dark:text-slate-300 shrink-0">${escapeHtml(k)}</span>
                    <span class="text-base font-bold sm:text-right text-slate-900 dark:text-white break-words">${escapeHtml(v)}</span>
                </div>
            `).join("")
            : `<p class="text-base text-slate-500 text-center py-6">ไม่มีข้อมูลสเปกเพิ่มเติม</p>`;

        contentEl.innerHTML = `
            <div class="p-4 rounded-2xl surface-card">
                ${specRows}
            </div>
        `;

        actionsEl.innerHTML = `
            <button type="button" onclick="setModalPage(1)" class="flex-1 h-14 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base active:scale-95 transition">
                ← กลับไปหน้าเบิกอะไหล่
            </button>
        `;
    }
}

async function confirmWithdrawWithJob(partId) {
    const part = findSelectedPart(partId);
    if (!part || part.stock <= 0 || state.isSubmittingWithdraw) return;

    if (!supabaseClient || state.dataSource !== "supabase") {
        showToast("ไม่สามารถเชื่อมต่อ Supabase ได้ กรุณารีเฟรชก่อนเบิก", "error");
        return;
    }

    const jobTrimmed = state.jobIdInput.trim();
    if (!state.isSparePart && !jobTrimmed) {
        const errEl = document.getElementById("withdraw-job-error");
        if (errEl) errEl.classList.remove("hidden");
        const jobInput = document.getElementById("withdraw-job-id-input");
        if (jobInput) jobInput.focus();
        return;
    }

    const qty = Math.min(part.stock, Math.max(1, state.withdrawQty));
    state.isSubmittingWithdraw = true;
    renderModalPage();

    try {
        const { data, error } = await supabaseClient.rpc("withdraw_inventory_item", {
            p_article_id: String(part.article_id),
            p_qty: qty,
            p_job_id: state.isSparePart ? null : jobTrimmed,
            p_is_spare_part: Boolean(state.isSparePart),
            p_emp_id: state.currentEmployee ? String(state.currentEmployee.emp_id) : "",
            p_emp_name: state.currentEmployee ? state.currentEmployee.fullname_th : null
        });

        if (error) throw error;

        if (!data || !data.success) {
            if (data && data.code === "INSUFFICIENT_STOCK" && typeof data.available === "number") {
                part.stock = Math.max(0, data.available);
                if (part.rawRow && typeof part.rawRow === "object") {
                    part.rawRow.onhand = part.stock;
                    part._specs = null;
                }
                state.withdrawQty = part.stock > 0 ? Math.min(state.withdrawQty, part.stock) : 0;
                updateWelcomeStats();
                renderPartsList();
            }
            state.isSubmittingWithdraw = false;
            renderModalPage();
            showToast(data?.message || "ตัดเบิกไม่สำเร็จ", "error");
            return;
        }

        const newStock = Number(data.balance_after ?? Math.max(0, part.stock - qty));
        part.stock = Math.max(0, newStock);
        if (part.rawRow && typeof part.rawRow === "object") {
            part.rawRow.onhand = part.stock;
            part._specs = null;
        }

        state.withdrawQty = part.stock > 0 ? 1 : 0;
        state.showJobConfirm = false;
        state.jobIdInput = "";
        state.isSparePart = false;
        state.isSubmittingWithdraw = false;
        state.lastVoucherData = data;

        updateWelcomeStats();
        renderPartsList();
        renderModalPage();
        showToast(`เบิกสำเร็จ เลขเอกสาร ${data.doc_no} (เหลือ ${part.stock} ${part.unit})`);
        openPdfVoucherModal(data);
    } catch (err) {
        console.error("Withdrawal error:", err);
        state.isSubmittingWithdraw = false;
        renderModalPage();
        if (isRpcMissingError(err)) {
            showToast("ยังไม่ได้ติดตั้งฟังก์ชัน withdraw_inventory_item ใน Supabase (รัน supabase_setup.sql)", "error");
        } else {
            showToast(`ตัดเบิกไม่สำเร็จ: ${err.message || "เกิดข้อผิดพลาด"}`, "error");
        }
    }
}

// =====================================================================
// IMAGE ZOOM, LIVE CAMERA BARCODE/QR SCANNER & TOAST
// =====================================================================
function openImageZoom() {
    const part = findSelectedPart();
    if (!part) return;

    const modal = document.getElementById("image-zoom-modal");
    const container = document.getElementById("zoomed-image-container");
    const caption = document.getElementById("zoomed-caption");

    if (container) container.innerHTML = `<div class="w-full h-[65dvh] max-h-[480px] flex items-center justify-center">${renderPartMedia(part, "rounded-2xl")}</div>`;
    if (caption) caption.textContent = `รหัส ${part.article_id} • ${part.name}`;
    if (modal) modal.classList.remove("hidden");
}

function closeImageZoom() {
    const modal = document.getElementById("image-zoom-modal");
    if (modal) modal.classList.add("hidden");
}

let activeQrScanner = null;
let isScannerStopping = false;

function populateQuickScanCodes() {
    const container = document.getElementById("scanner-quick-codes");
    if (!container) return;

    const candidates = INVENTORY_DATA.slice(0, 4);
    if (candidates.length === 0) return;

    container.innerHTML = candidates.map(item => {
        const code = escapeHtml(item.sku || item.article_id);
        return `
            <button type="button" data-code="${code}" onclick="simulateScanSuccess(this.dataset.code)" class="h-12 px-3 rounded-xl surface-card font-mono text-sm font-bold text-blue-700 dark:text-blue-300 truncate">
                ${code}
            </button>
        `;
    }).join("");
}

function openScannerModal() {
    const modal = document.getElementById("scanner-modal");
    if (!modal) return;

    populateQuickScanCodes();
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
        if (statusEl) statusEl.textContent = "โหมดค้นหารหัสด่วน";
        if (errorDetail) errorDetail.textContent = "ไม่พบไลบรารีสแกนกล้อง (ออฟไลน์) กรุณาใช้รหัสด่วนหรือพิมพ์ค้นหา";
        return;
    }

    await stopLiveScanner();

    try {
        activeQrScanner = new window.Html5Qrcode("qr-reader");
        await activeQrScanner.start(
            { facingMode: "environment" },
            { fps: 10, qrbox: { width: 220, height: 140 }, aspectRatio: 1.4 },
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
            errorDetail.textContent = "เบราว์เซอร์ไม่ได้รับสิทธิ์กล้อง หรือไม่ได้เปิดผ่าน HTTPS (เลือกใช้ปุ่มรหัสด่วนด้านล่างได้)";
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
            iconEl.className = "shrink-0 text-rose-400 dark:text-rose-600";
            iconEl.innerHTML = `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M12 3a9 9 0 110 18 9 9 0 010-18z"></path></svg>`;
        } else if (tone === "warning") {
            iconEl.className = "shrink-0 text-amber-400 dark:text-amber-600";
            iconEl.innerHTML = `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>`;
        } else {
            iconEl.className = "shrink-0 text-emerald-400 dark:text-emerald-600";
            iconEl.innerHTML = `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>`;
        }
    }

    msgEl.textContent = message;
    toast.classList.remove("opacity-0", "translate-y-4");
    toast.classList.add("opacity-100", "translate-y-0");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("opacity-100", "translate-y-0");
        toast.classList.add("opacity-0", "translate-y-4");
    }, 3400);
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
            p_limit: 30
        });

        if (error) throw error;

        state.historyItems = Array.isArray(data) ? data : [];

        if (state.historyItems.length === 0) {
            if (emptyEl) emptyEl.classList.remove("hidden");
        } else {
            listEl.innerHTML = state.historyItems.map((row, idx) => {
                const jobTag = row.is_spare_part
                    ? `<span class="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-200 text-xs font-bold">SPARE PART</span>`
                    : `<span class="font-mono text-sm font-bold text-slate-800 dark:text-slate-100">${escapeHtml(row.job_id || "-")}</span>`;

                return `
                    <div class="surface-card rounded-2xl p-4 space-y-2.5">
                        <div class="flex items-start justify-between gap-2">
                            <div>
                                <div class="font-mono text-sm font-bold text-blue-700 dark:text-blue-300">${escapeHtml(row.doc_no)}</div>
                                <div class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">${escapeHtml(formatThaiDateTime(row.created_at))}</div>
                            </div>
                            <div class="text-right shrink-0">
                                <span class="font-mono text-xl font-bold text-slate-900 dark:text-white">-${escapeHtml(row.qty)}</span>
                                <span class="text-sm font-semibold text-slate-600 dark:text-slate-300">${escapeHtml(row.unit)}</span>
                            </div>
                        </div>
                        <div class="text-base font-bold text-slate-900 dark:text-white leading-snug">${escapeHtml(row.short_name)}</div>
                        <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                            <div class="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                                <span>งาน:</span>
                                ${jobTag}
                            </div>
                            <button type="button" data-idx="${idx}" onclick="openVoucherFromHistory(Number(this.dataset.idx))" class="h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold active:scale-95 transition">
                                เปิดใบเบิก PDF
                            </button>
                        </div>
                    </div>
                `;
            }).join("");
        }

        if (showFeedback) {
            showToast(`โหลดประวัติแล้ว (${state.historyItems.length} รายการ)`);
        }
    } catch (err) {
        console.error("Failed to fetch history:", err);
        if (emptyEl) emptyEl.classList.remove("hidden");
        if (isRpcMissingError(err)) {
            showToast("ยังไม่ได้ติดตั้งฟังก์ชัน get_employee_withdrawals (รัน supabase_setup.sql)", "error");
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
// MODERN PDF REQUISITION VOUCHER & SUPABASE STORAGE SIGNATURES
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

async function loadDefaultSignaturesFromStorage(force = false) {
    if (state.signaturesLoaded && !force) return;

    state.storeHeadSignature = {
        url: getStoragePublicUrl(STORE_HEAD_SIGNATURE_PATH),
        name: "นายทัพพ์วริศ พฤกษ์ทรานนท์",
        empId: "560827"
    };
    state.approverSignature = {
        url: getStoragePublicUrl(APPROVER_SIGNATURE_PATH),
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
        state.signaturesLoaded = true;
    } catch (err) {
        console.warn("Using configured default signature paths:", err);
    }
}

async function openPdfVoucherModal(voucherData) {
    if (voucherData) {
        state.lastVoucherData = voucherData;
    }
    if (!state.lastVoucherData) return;

    const modal = document.getElementById("pdf-voucher-modal");
    if (modal) modal.classList.remove("hidden");

    await loadDefaultSignaturesFromStorage(false);
    renderPdfVoucher();
}

function closePdfVoucherModal() {
    const modal = document.getElementById("pdf-voucher-modal");
    if (modal) modal.classList.add("hidden");
}

function printRequisitionPdf() {
    const originalTitle = document.title;
    const docNo = state.lastVoucherData?.doc_no;

    if (docNo) {
        document.title = `SpareHub_${docNo}`;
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

function buildSignatureSlotHtml(sigObj, fallbackLabel, fallbackLineWidth = "w-44") {
    const safeName = escapeHtml(sigObj?.name || fallbackLabel);
    const safeWidth = escapeHtml(fallbackLineWidth);

    if (sigObj && sigObj.url) {
        return `
            <div class="h-20 flex items-center justify-center my-1">
                <img
                    src="${escapeHtml(sigObj.url)}"
                    alt="${safeName}"
                    data-line-width="${safeWidth}"
                    class="max-h-[72px] max-w-[180px] object-contain mix-blend-multiply"
                    onerror="handleSignatureImageError(this, this.dataset.lineWidth)"
                />
            </div>
            <div class="font-bold text-xs text-slate-900">(${safeName})</div>
        `;
    }

    return `
        <div class="h-20 flex items-end justify-center pb-2">
            <div class="${safeWidth} border-b border-dashed border-slate-400"></div>
        </div>
        <div class="font-bold text-xs text-slate-900">(${safeName})</div>
    `;
}

function renderPdfVoucher() {
    const container = document.getElementById("pdf-a4-sheet");
    const v = state.lastVoucherData;
    if (!container || !v) return;

    const formattedDate = formatThaiDateTime(v.created_at);
    const shortDate = new Date(v.created_at || Date.now()).toLocaleDateString("th-TH");
    const jobBadge = v.is_spare_part
        ? `<span class="inline-block px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-xs">SPARE PART</span>`
        : `<span class="font-mono font-bold text-slate-900">${escapeHtml(v.job_id || "-")}</span>`;

    const storeHeadSignatureBlock = buildSignatureSlotHtml(
        state.storeHeadSignature,
        "นายทัพพ์วริศ พฤกษ์ทรานนท์",
        "w-44"
    );

    const approverSignatureBlock = buildSignatureSlotHtml(
        state.approverSignature,
        "นายโยธิน วงศ์ศรีเสลา",
        "w-48"
    );

    const sparePartRemarkHtml = v.is_spare_part ? `
        <div class="p-3.5 rounded-xl bg-amber-50/90 border border-amber-300/80 text-xs sm:text-sm text-amber-950 flex items-start gap-2">
            <span class="font-bold shrink-0">หมายเหตุ (Remark):</span>
            <span>เบิกเป็น Spare Part (เตรียมความพร้อมหน้างาน ไม่มีเลขที่ Job ID)</span>
        </div>
    ` : "";

    container.innerHTML = `
        <div class="space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-slate-900">
                <div>
                    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold tracking-wide uppercase mb-2">
                        MATERIAL REQUISITION FORM
                    </div>
                    <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                        ใบเบิกอะไหล่ / อุปกรณ์ช่าง
                    </h1>
                    <p class="text-sm text-slate-500 mt-0.5">
                        คลังอะไหล่ช่าง (SparePart Hub • Field Operations)
                    </p>
                </div>

                <div class="sm:text-right bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 shrink-0">
                    <div class="text-xs font-semibold text-slate-500">เลขที่เอกสาร (Document No.)</div>
                    <div class="font-mono text-xl font-bold text-blue-700 mt-0.5">${escapeHtml(v.doc_no)}</div>
                    <div class="text-xs text-slate-600 mt-1">${escapeHtml(formattedDate)}</div>
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                    <div class="flex justify-between gap-2">
                        <span class="text-slate-500 font-medium">ผู้ขอเบิก:</span>
                        <span class="font-bold text-slate-900">${escapeHtml(v.emp_name)}</span>
                    </div>
                    <div class="flex justify-between gap-2">
                        <span class="text-slate-500 font-medium">รหัสพนักงาน:</span>
                        <span class="font-mono font-bold text-slate-800">${escapeHtml(v.emp_id)}</span>
                    </div>
                </div>

                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                    <div class="flex justify-between items-center gap-2">
                        <span class="text-slate-500 font-medium">อ้างอิงงาน (Job ID):</span>
                        <span>${jobBadge}</span>
                    </div>
                    <div class="flex justify-between gap-2">
                        <span class="text-slate-500 font-medium">จุดจัดเก็บ (Location):</span>
                        <span class="font-bold text-slate-800">${escapeHtml(v.shelf)}</span>
                    </div>
                </div>
            </div>

            <div class="overflow-hidden rounded-xl border border-slate-300">
                <table class="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr class="bg-slate-900 text-white">
                            <th class="py-3 px-4 font-bold">รหัส / รายการอะไหล่</th>
                            <th class="py-3 px-4 font-bold hidden sm:table-cell print:table-cell">ยี่ห้อ / รุ่น</th>
                            <th class="py-3 px-4 font-bold text-right w-28">จำนวนเบิก</th>
                            <th class="py-3 px-4 font-bold text-center w-24">หน่วย</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200">
                        <tr class="bg-white">
                            <td class="py-4 px-4 align-top">
                                <div class="font-mono text-xs font-bold text-blue-700">
                                    ID: ${escapeHtml(v.article_id)} • SKU: ${escapeHtml(v.article_no)}
                                </div>
                                <div class="font-bold text-base text-slate-900 mt-0.5">${escapeHtml(v.short_name)}</div>
                                <div class="text-xs text-slate-600 mt-1 leading-relaxed">${escapeHtml(v.article_desc)}</div>
                            </td>
                            <td class="py-4 px-4 font-mono text-xs font-semibold text-slate-700 align-top hidden sm:table-cell print:table-cell">
                                ${escapeHtml(v.brand || "-")} / ${escapeHtml(v.model || "-")}
                            </td>
                            <td class="py-4 px-4 text-right font-mono text-xl font-bold text-slate-900 align-top">
                                ${escapeHtml(v.qty)}
                            </td>
                            <td class="py-4 px-4 text-center font-bold text-slate-700 align-top">
                                ${escapeHtml(v.unit)}
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div class="bg-slate-50 border-t border-slate-300 py-2.5 px-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                    <span>ยอดคงเหลือก่อนเบิก: <strong class="font-mono text-slate-900">${escapeHtml(v.balance_before)}</strong> ${escapeHtml(v.unit)}</span>
                    <span>ยอดคงเหลือสุทธิหลังเบิก: <strong class="font-mono text-emerald-700">${escapeHtml(v.balance_after)}</strong> ${escapeHtml(v.unit)}</span>
                </div>
            </div>

            ${sparePartRemarkHtml}
        </div>

        <div class="pt-8 mt-8 border-t border-slate-200">
            <div class="grid grid-cols-1 sm:grid-cols-3 print:grid-cols-3 gap-4 text-center">
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                    <div class="text-xs font-bold text-slate-500 uppercase tracking-wider">ผู้ขอเบิก (Requester)</div>
                    <div>
                        <div class="h-20 flex items-end justify-center pb-2">
                            <div class="w-44 border-b border-dashed border-slate-400"></div>
                        </div>
                        <div class="font-bold text-xs text-slate-900">(${escapeHtml(v.emp_name)})</div>
                    </div>
                    <div>
                        <div class="text-xs text-slate-600">รหัสพนักงาน: <span class="font-mono font-bold">${escapeHtml(v.emp_id)}</span></div>
                        <div class="text-[11px] text-slate-400 mt-0.5">วันที่: ${escapeHtml(shortDate)}</div>
                    </div>
                </div>

                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                    <div class="text-xs font-bold text-slate-500 uppercase tracking-wider">หัวหน้าสโตร์ / ผู้จ่ายอะไหล่</div>
                    <div>
                        ${storeHeadSignatureBlock}
                    </div>
                    <div>
                        <div class="text-xs text-slate-600">รหัสพนักงาน: <span class="font-mono font-bold">${escapeHtml(state.storeHeadSignature.empId)}</span></div>
                        <div class="text-[11px] text-slate-400 mt-0.5">วันที่: ${escapeHtml(shortDate)}</div>
                    </div>
                </div>

                <div class="p-4 rounded-xl border-2 border-blue-600/30 bg-blue-50/20 flex flex-col justify-between">
                    <div class="text-xs font-bold text-blue-800 uppercase tracking-wider">ผู้อนุมัติ (Approver)</div>
                    <div>
                        ${approverSignatureBlock}
                    </div>
                    <div>
                        <div class="text-xs text-slate-600">รหัสพนักงาน: <span class="font-mono font-bold">${escapeHtml(state.approverSignature.empId)}</span></div>
                        <div class="text-[11px] text-slate-400 mt-0.5">วันที่: ${escapeHtml(shortDate)}</div>
                    </div>
                </div>
            </div>

            <div class="mt-4 text-center text-[11px] text-slate-400 font-mono">
                Generated by SparePart Hub • Document Ref: ${escapeHtml(v.doc_no)}
            </div>
        </div>
    `;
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
    restoreEmployeeSession();
    fetchInventoryFromSupabase(false);
    loadDefaultSignaturesFromStorage(false);
});

window.addEventListener("resize", syncViewportMetrics);
if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewportMetrics);
}
