// =====================================================================
// SUPABASE CONFIGURATION & CLIENT INITIALIZATION
// =====================================================================
const SUPABASE_URL = 'https://fsxyvpcamnskexkrflpi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzeHl2cGNhbW5za2V4a3JmbHBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMjA2MTAsImV4cCI6MjExMTc5NjYxMH0.gLqkBY4C1WmhszzhZTUvOU6hXK5tx4b4vhml2Pw0XaM';
const INVENTORY_TABLE = 'inventory_items';
const TRANSACTIONS_TABLE = 'inventory_transections';
const EMPLOYEES_TABLE = 'employees';
const SIGNATURE_BUCKET = 'signatures';      // ชื่อ Bucket ใน Supabase Storage
const SIGNATURE_FOLDER = 'approvers';       // ชื่อโฟลเดอร์เก็บไฟล์รูปลายเซ็น
const STORE_HEAD_SIGNATURE_PATH = 'approvers/audy.png'; // ไฟล์ลายเซ็นหัวหน้าสโตร์ใน Bucket signatures
const APPROVER_SIGNATURE_PATH = 'approvers/yothin.png';     // ไฟล์ลายเซ็นผู้อนุมัติใน Bucket signatures

let supabaseClient = null;
try {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
} catch (err) {
    console.error("Supabase initialization error:", err);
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

// Render external image URL with fallback to technical SVG illustration on load error
function renderPartMedia(item, extraClasses = "") {
    const safeSku = String(item.sku || "").replace(/'/g, "");
    const fallbackSvg = PART_ILLUSTRATIONS[item.illustration] || PART_ILLUSTRATIONS.bearing;
    const fallbackEncoded = encodeURIComponent(`<div class="w-full h-full">${fallbackSvg}</div>`);

    if (item.imageUrl && /^https?:\/\//i.test(item.imageUrl.trim())) {
        return `
            <img
                src="${item.imageUrl.trim()}"
                alt="${safeSku}"
                class="w-full h-full object-cover ${extraClasses}"
                onerror="this.outerHTML = decodeURIComponent('${fallbackEncoded}');"
            />
        `;
    }
    return fallbackSvg;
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
    "image"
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
    const imageVal = String(row.image || "").trim();

    let illustrationKey = "bearing";
    const probe = `${groupName} ${displayName} ${desc} ${typeVal}`.toLowerCase();
    if (probe.includes("วาล์ว") || probe.includes("valve")) illustrationKey = "valve";
    else if (probe.includes("สายพาน") || probe.includes("belt")) illustrationKey = "belt";
    else if (probe.includes("เซนเซอร์") || probe.includes("sensor") || probe.includes("พร็อกซิมิตี้")) illustrationKey = "sensor";
    else if (probe.includes("คอนแทคเตอร์") || probe.includes("contactor")) illustrationKey = "contactor";
    else if (probe.includes("ซีล") || probe.includes("seal")) illustrationKey = "seal";
    else if (probe.includes("ประแจ") || probe.includes("wrench")) illustrationKey = "wrench";
    else if (probe.includes("มิเตอร์") || probe.includes("meter") || probe.includes("fluke")) illustrationKey = "multimeter";
    else if (probe.includes("มอเตอร์") || probe.includes("motor")) illustrationKey = "motor";
    else if (probe.includes("ข้อต่อ") || probe.includes("fitting")) illustrationKey = "fitting";
    else if (probe.includes("เบรกเกอร์") || probe.includes("breaker")) illustrationKey = "breaker";
    else if (probe.includes("กระบอกลม") || probe.includes("cylinder")) illustrationKey = "cylinder";
    else if (probe.includes("เกจ") || probe.includes("gauge")) illustrationKey = "gauge";
    else if (probe.includes("รีเลย์") || probe.includes("relay")) illustrationKey = "relay";

    const specs = buildAllColumnSpecs(row);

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
        illustration: illustrationKey,
        rawRow: row,
        specs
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
        specs: {
            "รายละเอียดอะไหล่": "ลูกปืนเม็ดกลมตลับ 25x52x15 mm ฝายางกันฝุ่น 2 ข้าง",
            "ยี่ห้อ (Brand)": "SKF",
            "รุ่น (Model)": "6205-2RS1/C3",
            "ตำแหน่งจัดเก็บ": "Zone A • ชั้น 1 / ช่อง 2"
        }
    },
    {
        id: 2,
        article_id: 2,
        sku: "SMC-SY5120-5LZD",
        name: "โซลินอยด์วาล์ว 5/2 ทาง SMC SY5120",
        description: "โซลินอยด์วาล์วควบคุมลม 5/2 ทาง แรงดัน 24V DC",
        category: "นิวเมติกส์/ไฮดรอลิก",
        brand: "SMC",
        model: "SY5120-5LZD-01",
        type: "5-Port Solenoid Valve",
        imageUrl: "",
        zone: "Zone B",
        shelf_id: "Zone B",
        shelf_row: "ชั้น 2 / กล่อง 4",
        shelf: "Zone B / ชั้น 2 / กล่อง 4",
        stock: 3,
        minStock: 4,
        unit: "ตัว",
        illustration: "valve",
        specs: {
            "รายละเอียดอะไหล่": "โซลินอยด์วาล์วควบคุมลม 5/2 ทาง แรงดัน 24V DC",
            "ยี่ห้อ (Brand)": "SMC",
            "รุ่น (Model)": "SY5120-5LZD-01",
            "ตำแหน่งจัดเก็บ": "Zone B • ชั้น 2 / กล่อง 4"
        }
    },
    {
        id: 3,
        article_id: 3,
        sku: "GAT-3VX-500-BELT",
        name: "สายพานร่องวี Gates 3VX500",
        description: "สายพานร่องวีขนาด 3VX ความยาวรอบวง 50 นิ้ว",
        category: "เครื่องกล/ลูกปืน",
        brand: "Gates",
        model: "3VX500",
        type: "Narrow V-Belt",
        imageUrl: "",
        zone: "Zone C",
        shelf_id: "Zone C",
        shelf_row: "ราวแขวน 2",
        shelf: "Zone C / ชั้น ราวแขวน 2",
        stock: 9,
        minStock: 3,
        unit: "เส้น",
        illustration: "belt",
        specs: {
            "รายละเอียดอะไหล่": "สายพานร่องวีขนาด 3VX ความยาวรอบวง 50 นิ้ว",
            "ยี่ห้อ (Brand)": "Gates",
            "รุ่น (Model)": "3VX500",
            "ตำแหน่งจัดเก็บ": "Zone C • ราวแขวน 2"
        }
    },
    {
        id: 4,
        article_id: 4,
        sku: "OMR-E2E-X5ME1",
        name: "พร็อกซิมิตี้เซนเซอร์ Omron E2E",
        description: "เซนเซอร์ตรวจจับโลหะ M12 NPN NO ระยะ 5mm",
        category: "เซนเซอร์",
        brand: "Omron",
        model: "E2E-X5ME1-Z",
        type: "Inductive Proximity Sensor",
        imageUrl: "",
        zone: "Zone B",
        shelf_id: "Zone B",
        shelf_row: "ชั้น 1 / กล่อง 7",
        shelf: "Zone B / ชั้น 1 / กล่อง 7",
        stock: 0,
        minStock: 3,
        unit: "ตัว",
        illustration: "sensor",
        specs: {
            "รายละเอียดอะไหล่": "เซนเซอร์ตรวจจับโลหะ M12 NPN NO ระยะ 5mm",
            "ยี่ห้อ (Brand)": "Omron",
            "รุ่น (Model)": "E2E-X5ME1-Z",
            "ตำแหน่งจัดเก็บ": "Zone B • ชั้น 1 / กล่อง 7"
        }
    },
    {
        id: 5,
        article_id: 5,
        sku: "SCH-LC1D25-M7",
        name: "แมกเนติกคอนแทคเตอร์ Schneider 25A",
        description: "คอนแทคเตอร์ 3 เฟส 25A คอยล์ 220V AC",
        category: "ไฟฟ้า/คอนโทรล",
        brand: "Schneider",
        model: "LC1D25M7",
        type: "IEC Contactor 3P",
        imageUrl: "",
        zone: "Zone B",
        shelf_id: "Zone B",
        shelf_row: "ชั้น 3 / กล่อง 1",
        shelf: "Zone B / ชั้น 3 / กล่อง 1",
        stock: 6,
        minStock: 2,
        unit: "ตัว",
        illustration: "contactor",
        specs: {
            "รายละเอียดอะไหล่": "คอนแทคเตอร์ 3 เฟส 25A คอยล์ 220V AC",
            "ยี่ห้อ (Brand)": "Schneider",
            "รุ่น (Model)": "LC1D25M7",
            "ตำแหน่งจัดเก็บ": "Zone B • ชั้น 3 / กล่อง 1"
        }
    },
    {
        id: 6,
        article_id: 6,
        sku: "NOK-TC-35-52-8",
        name: "ซีลกันน้ำมัน NOK TC 35x52x8",
        description: "ซีลกันน้ำมันเพลา 35x52x8 mm วัสดุ NBR",
        category: "เครื่องกล/ลูกปืน",
        brand: "NOK",
        model: "TC 35x52x8",
        type: "Oil Seal NBR",
        imageUrl: "",
        zone: "Zone A",
        shelf_id: "Zone A",
        shelf_row: "Shelf A-04 / ลิ้นชัก 5",
        shelf: "Zone A / ชั้น Shelf A-04 / ลิ้นชัก 5",
        stock: 2,
        minStock: 5,
        unit: "ชิ้น",
        illustration: "seal",
        specs: {
            "รายละเอียดอะไหล่": "ซีลกันน้ำมันเพลา 35x52x8 mm วัสดุ NBR",
            "ยี่ห้อ (Brand)": "NOK",
            "รุ่น (Model)": "TC 35x52x8",
            "ตำแหน่งจัดเก็บ": "Zone A • Shelf A-04 / ลิ้นชัก 5"
        }
    }
];

let INVENTORY_DATA = [...FALLBACK_INVENTORY_DATA];

// Application state
let state = {
    searchQuery: "",
    statusFilter: "all",
    categoryFilter: "all",
    currentPage: 1,
    itemsPerPage: 5,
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
    storeHeadSignature: {
        url: "",
        name: "หัวหน้าสโตร์"
    },
    approverSignature: {
        url: "",
        name: "ผู้อนุมัติ"
    }
};

// =====================================================================
// SUPABASE QUERY & SYNC OPERATIONS
// =====================================================================
async function fetchInventoryFromSupabase(showFeedback = false) {
    if (!supabaseClient) {
        if (showFeedback) showToast("ไม่พบไลบรารี Supabase ใช้ข้อมูลสำรองชั่วคราว");
        return;
    }

    state.isLoading = true;
    try {
        const { data, error } = await supabaseClient
            .from(INVENTORY_TABLE)
            .select("*")
            .order("article_id", { ascending: true });

        if (error) {
            throw error;
        }

        if (Array.isArray(data) && data.length > 0) {
            INVENTORY_DATA = data.map((row, idx) => normalizeInventoryRow(row, idx));
            state.dataSource = "supabase";
            renderCategoryFilters();
            updateWelcomeStats();
            calculateItemsPerPage();
            renderPartsList();
            if (showFeedback) {
                showToast(`อัปเดตข้อมูลจาก Supabase (${INVENTORY_DATA.length} รายการ)`);
            }
        } else {
            INVENTORY_DATA = [...FALLBACK_INVENTORY_DATA];
            state.dataSource = "fallback";
            renderCategoryFilters();
            updateWelcomeStats();
            calculateItemsPerPage();
            renderPartsList();
            if (showFeedback) {
                showToast("ไม่พบข้อมูลในตาราง inventory_items แสดงข้อมูลตัวอย่าง");
            }
        }
    } catch (err) {
        console.error("Failed to fetch from Supabase:", err);
        if (showFeedback) {
            showToast(`เชื่อมต่อ Supabase ไม่สำเร็จ: ${err.message || "ตรวจสอบสิทธิ์ RLS"}`);
        }
    } finally {
        state.isLoading = false;
    }
}

// =====================================================================
// EMPLOYEE LOGIN & NAVIGATION
// =====================================================================
function showEmpLoginError(message) {
    const errorBox = document.getElementById("emp-login-error");
    const errorText = document.getElementById("emp-login-error-text");
    const inputEl = document.getElementById("emp-id-input");

    if (errorText) errorText.textContent = message;
    if (errorBox) errorBox.classList.remove("hidden");
    if (inputEl) {
        inputEl.classList.add("border-rose-500", "ring-2", "ring-rose-500/40");
    }
}

function clearEmpLoginError() {
    const errorBox = document.getElementById("emp-login-error");
    const inputEl = document.getElementById("emp-id-input");

    if (errorBox) errorBox.classList.add("hidden");
    if (inputEl) {
        inputEl.classList.remove("border-rose-500", "ring-2", "ring-rose-500/40");
    }
}

function handleEmpIdInput(inputEl) {
    const rawVal = inputEl.value;
    if (!rawVal) {
        clearEmpLoginError();
        return;
    }
    if (!/^\d+$/.test(rawVal)) {
        showEmpLoginError("ไม่อนุญาตให้กรอกตัวอักษรหรือสัญลักษณ์ กรุณาใส่รหัสพนักงานเป็นตัวเลขเท่านั้น");
    } else {
        clearEmpLoginError();
    }
}

async function verifyEmployeeAndEnter() {
    const inputEl = document.getElementById("emp-id-input");
    const loginBtn = document.getElementById("emp-login-btn");
    const loginBtnText = document.getElementById("emp-login-btn-text");

    if (!inputEl) return;
    const rawEmpId = inputEl.value.trim();

    if (!rawEmpId) {
        showEmpLoginError("กรุณากรอกรหัสพนักงานก่อนเข้าสู่ระบบ");
        inputEl.focus();
        return;
    }

    if (!/^\d+$/.test(rawEmpId)) {
        showEmpLoginError("รหัสพนักงานต้องเป็นตัวเลขเท่านั้น (ห้ามใส่ตัวอักษร)");
        inputEl.focus();
        return;
    }

    if (!supabaseClient) {
        showEmpLoginError("ไม่สามารถเชื่อมต่อฐานข้อมูล Supabase ได้");
        return;
    }

    if (loginBtn) loginBtn.disabled = true;
    if (loginBtnText) loginBtnText.textContent = "กำลังตรวจสอบรหัสพนักงาน...";

    try {
        const numericEmpId = Number(rawEmpId);
        const { data, error } = await supabaseClient
            .from(EMPLOYEES_TABLE)
            .select("emp_id, fullname_th")
            .eq("emp_id", numericEmpId)
            .maybeSingle();

        if (error) {
            throw error;
        }

        if (!data) {
            showEmpLoginError(`ไม่พบรหัสพนักงาน "${rawEmpId}" ในระบบ กรุณาตรวจสอบอีกครั้ง`);
            inputEl.focus();
            return;
        }

        clearEmpLoginError();
        state.currentEmployee = {
            emp_id: data.emp_id,
            fullname_th: data.fullname_th || `พนักงาน ${data.emp_id}`
        };

        const empBadge = document.getElementById("logged-in-employee-badge");
        const empNameEl = document.getElementById("logged-in-employee-name");
        if (empNameEl) empNameEl.textContent = state.currentEmployee.fullname_th;
        if (empBadge) empBadge.classList.remove("hidden");

        enterApp();
        fetchInventoryFromSupabase(false);
        showToast(`ยินดีต้อนรับ ${state.currentEmployee.fullname_th}`);
    } catch (err) {
        console.error("Employee verification error:", err);
        showEmpLoginError(`ตรวจสอบรหัสพนักงานไม่สำเร็จ: ${err.message || "กรุณาตรวจสอบสิทธิ์ตาราง employees"}`);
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

    requestAnimationFrame(() => {
        calculateItemsPerPage();
        renderPartsList();
    });
}

function goHome() {
    const invScreen = document.getElementById("inventory-screen");
    invScreen.classList.add("hidden");
    invScreen.classList.remove("flex");
    document.getElementById("landing-screen").classList.remove("hidden");

    state.currentEmployee = null;
    const empBadge = document.getElementById("logged-in-employee-badge");
    if (empBadge) empBadge.classList.add("hidden");

    const inputEl = document.getElementById("emp-id-input");
    if (inputEl) {
        inputEl.value = "";
        clearEmpLoginError();
    }
}

function updateWelcomeStats() {
    const total = INVENTORY_DATA.length;
    const inStock = INVENTORY_DATA.filter(item => item.stock > item.minStock).length;
    const lowStock = INVENTORY_DATA.filter(item => item.stock > 0 && item.stock <= item.minStock).length;

    const totalEl = document.getElementById("stat-total");
    const inStockEl = document.getElementById("stat-instock");
    const lowStockEl = document.getElementById("stat-low");

    if (totalEl) totalEl.textContent = total;
    if (inStockEl) inStockEl.textContent = inStock;
    if (lowStockEl) lowStockEl.textContent = lowStock;
}

// =====================================================================
// THEME (LIGHT / DARK MODE) & VIEWPORT HELPERS
// =====================================================================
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

function calculateItemsPerPage() {
    state.itemsPerPage = 5;
}

function syncViewportMetrics() {
    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--app-vh", `${vh}px`);
}

function renderCategoryFilters() {
    const bar = document.getElementById("category-filter-bar");
    if (!bar) return;

    const categories = Array.from(
        new Set(INVENTORY_DATA.map(item => item.category).filter(Boolean))
    );

    const allBtnClass = state.categoryFilter === "all"
        ? "cat-pill h-10 px-4 rounded-xl text-sm font-bold whitespace-nowrap transition bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900"
        : "cat-pill h-10 px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition surface-card text-slate-700 dark:text-slate-200";

    const buttonsHTML = [
        `<button onclick="setCategoryFilter('all')" data-cat="all" class="${allBtnClass}">ทุกหมวดหมู่</button>`,
        ...categories.map(cat => {
            const safeCat = cat.replace(/'/g, "\\'");
            const isSelected = state.categoryFilter === cat;
            const cls = isSelected
                ? "cat-pill h-10 px-4 rounded-xl text-sm font-bold whitespace-nowrap transition bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900"
                : "cat-pill h-10 px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition surface-card text-slate-700 dark:text-slate-200";
            return `<button onclick="setCategoryFilter('${safeCat}')" data-cat="${cat}" class="${cls}">${cat}</button>`;
        })
    ];

    bar.innerHTML = buttonsHTML.join("");
}

// =====================================================================
// FILTERING, PAGINATION & PARTS LIST RENDERING
// =====================================================================
function getFilteredParts() {
    const q = state.searchQuery.trim().toLowerCase();

    return INVENTORY_DATA.filter(item => {
        if (state.statusFilter === "in_stock" && !(item.stock > item.minStock)) return false;
        if (state.statusFilter === "low_stock" && !(item.stock > 0 && item.stock <= item.minStock)) return false;
        if (state.statusFilter === "out_of_stock" && !(item.stock === 0)) return false;

        if (state.categoryFilter !== "all" && item.category !== state.categoryFilter) return false;

        if (!q) return true;
        const haystack = [
            item.article_id,
            item.sku,
            item.name,
            item.description,
            item.brand,
            item.model,
            item.category,
            item.shelf
        ].join(" ").toLowerCase();

        return haystack.includes(q);
    });
}

function handleSearch() {
    const input = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search-btn");
    state.searchQuery = input ? input.value : "";
    state.currentPage = 1;

    if (clearBtn) {
        clearBtn.classList.toggle("hidden", !state.searchQuery);
    }
    renderPartsList();
}

function clearSearch() {
    const input = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search-btn");
    if (input) input.value = "";
    if (clearBtn) clearBtn.classList.add("hidden");
    state.searchQuery = "";
    state.currentPage = 1;
    renderPartsList();
}

function setStatusFilter(status) {
    state.statusFilter = status;
    state.currentPage = 1;

    document.querySelectorAll(".status-pill").forEach(btn => {
        const isSelected = btn.getAttribute("data-status") === status;
        if (isSelected) {
            btn.className = "status-pill h-11 px-4 rounded-xl text-sm sm:text-base font-bold whitespace-nowrap transition flex items-center gap-2 bg-blue-600 text-white shadow-sm";
        } else {
            btn.className = "status-pill h-11 px-4 rounded-xl text-sm sm:text-base font-semibold whitespace-nowrap transition flex items-center gap-2 surface-card text-slate-700 dark:text-slate-200";
        }
    });

    renderPartsList();
}

function setCategoryFilter(category) {
    state.categoryFilter = category;
    state.currentPage = 1;
    renderCategoryFilters();
    renderPartsList();
}

function resetAllFilters() {
    state.searchQuery = "";
    state.statusFilter = "all";
    state.categoryFilter = "all";
    state.currentPage = 1;

    const input = document.getElementById("search-input");
    const clearBtn = document.getElementById("clear-search-btn");
    if (input) input.value = "";
    if (clearBtn) clearBtn.classList.add("hidden");

    setStatusFilter("all");
    renderCategoryFilters();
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
        if (emptyState) {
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
            const safeId = String(item.article_id ?? item.id).replace(/'/g, "\\'");
            const brandModel = [item.brand, item.model].filter(Boolean).join(" / ") || "-";

            let stockColor = "text-emerald-600 dark:text-emerald-400";
            if (item.stock === 0) {
                stockColor = "text-rose-600 dark:text-rose-400";
            } else if (item.stock <= item.minStock) {
                stockColor = "text-amber-500 dark:text-amber-400";
            }

            return `
                <article onclick="openDetailModal('${safeId}')" class="surface-card rounded-2xl p-3.5 cursor-pointer shadow-xs hover:border-blue-400 dark:hover:border-blue-500 transition">
                    <div class="flex items-center gap-3">
                        <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200/70 dark:border-slate-700/70">
                            ${renderPartMedia(item)}
                        </div>

                        <div class="min-w-0 flex-1">
                            <div class="inline-block font-mono text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 mb-1">
                                ${item.article_id}
                            </div>
                            <h3 class="font-bold text-base sm:text-lg leading-snug text-slate-900 dark:text-white line-clamp-2">
                                ${item.name}
                            </h3>
                            <p class="font-mono text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                ${brandModel}
                            </p>
                        </div>

                        <div class="text-right shrink-0 pl-1">
                            <div class="text-xs font-semibold text-slate-500 dark:text-slate-400">คงเหลือ</div>
                            <div class="font-mono text-3xl sm:text-4xl font-bold leading-none mt-0.5 ${stockColor}">
                                ${item.stock}
                            </div>
                        </div>
                    </div>

                    <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 line-clamp-2">
                        ${item.description}
                    </p>
                </article>
            `;
        }).join("");
    }

    if (pageIndicator) {
        pageIndicator.textContent = `หน้า ${state.currentPage} / ${totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = state.currentPage <= 1;
    if (nextBtn) nextBtn.disabled = state.currentPage >= totalPages;

    if (pageDots) {
        const maxDots = Math.min(totalPages, 7);
        let dotsHtml = "";
        for (let i = 1; i <= maxDots; i++) {
            const active = i === state.currentPage;
            dotsHtml += `<span class="h-1.5 rounded-full transition-all ${active ? "w-5 bg-blue-600" : "w-1.5 bg-slate-300 dark:bg-slate-700"}"></span>`;
        }
        pageDots.innerHTML = dotsHtml;
    }
}

// =====================================================================
// 2-PAGE DETAIL BOTTOM SHEET MODAL & STOCK WITHDRAWAL
// =====================================================================
function openDetailModal(partId) {
    const part = INVENTORY_DATA.find(p => String(p.article_id ?? p.id) === String(partId));
    if (!part) return;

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

    state.showJobConfirm = false;
    backdrop.classList.remove("opacity-100");
    backdrop.classList.add("opacity-0");
    sheet.classList.remove("open");
    sheet.classList.add("closed");

    setTimeout(() => {
        modal.classList.add("hidden");
    }, 240);
}

function setModalPage(pageNum) {
    state.modalPage = pageNum;
    state.showJobConfirm = false;
    renderModalPage();
}

function adjustWithdrawQty(delta) {
    const part = INVENTORY_DATA.find(p => String(p.article_id ?? p.id) === String(state.selectedPartId));
    if (!part || part.stock <= 0) return;

    const nextQty = Math.min(part.stock, Math.max(1, state.withdrawQty + delta));
    if (nextQty !== state.withdrawQty) {
        state.withdrawQty = nextQty;
        renderModalPage();
    }
}

function openJobConfirmPrompt() {
    const part = INVENTORY_DATA.find(p => String(p.article_id ?? p.id) === String(state.selectedPartId));
    if (!part || part.stock <= 0 || state.withdrawQty <= 0) return;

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

function toggleSparePartCheckbox(checked) {
    state.isSparePart = Boolean(checked);
    if (state.isSparePart) {
        state.jobIdInput = "";
    }
    renderModalPage();
}

function renderModalPage() {
    const part = INVENTORY_DATA.find(p => String(p.article_id ?? p.id) === String(state.selectedPartId));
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

    if (stepBadge) stepBadge.textContent = `หน้า ${state.modalPage} / 2`;
    if (stepTitle) {
        stepTitle.textContent = state.modalPage === 1 ? "ภาพรวม สต็อก และชั้นวาง" : "สเปกอะไหล่ทั้งหมด";
    }

    if (tab1 && tab2) {
        if (state.modalPage === 1) {
            tab1.className = "h-11 rounded-xl text-sm font-bold transition flex items-center justify-center bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs";
            tab2.className = "h-11 rounded-xl text-sm font-semibold transition flex items-center justify-center text-slate-600 dark:text-slate-300";
        } else {
            tab1.className = "h-11 rounded-xl text-sm font-semibold transition flex items-center justify-center text-slate-600 dark:text-slate-300";
            tab2.className = "h-11 rounded-xl text-sm font-bold transition flex items-center justify-center bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs";
        }
    }

    let stockBadge = `<span class="px-3 py-1 rounded-full text-xs sm:text-sm font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">พร้อมเบิกใช้งาน</span>`;
    let stockNumColor = "text-emerald-600 dark:text-emerald-400";
    if (part.stock === 0) {
        stockBadge = `<span class="px-3 py-1 rounded-full text-xs sm:text-sm font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300">หมดสต็อก</span>`;
        stockNumColor = "text-rose-600 dark:text-rose-400";
    } else if (part.stock <= part.minStock) {
        stockBadge = `<span class="px-3 py-1 rounded-full text-xs sm:text-sm font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300">ใกล้หมด (ควรเติม)</span>`;
        stockNumColor = "text-amber-500 dark:text-amber-400";
    }

    const safeId = String(part.article_id ?? part.id).replace(/'/g, "\\'");

    if (state.modalPage === 1) {
        const jobConfirmHtml = state.showJobConfirm ? `
            <div class="p-4 rounded-2xl bg-blue-50/90 dark:bg-slate-800/95 border-2 border-blue-500/40 space-y-3">
                <div class="flex items-center justify-between">
                    <span class="text-sm sm:text-base font-bold text-blue-800 dark:text-blue-300">
                        ระบุข้อมูลการเบิก (${state.withdrawQty} ${part.unit})
                    </span>
                    <button type="button" onclick="closeJobConfirmPrompt()" class="text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400">
                        ยกเลิก
                    </button>
                </div>

                <div>
                    <label for="withdraw-job-id-input" class="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1">
                        เลขที่งาน (Job ID)
                    </label>
                    <input
                        id="withdraw-job-id-input"
                        type="text"
                        value="${state.jobIdInput.replace(/"/g, "&quot;")}"
                        oninput="handleJobIdChange(this.value)"
                        ${state.isSparePart ? "disabled" : ""}
                        placeholder="${state.isSparePart ? "เลือกเป็น Spare part แล้ว" : "กรอกเลข Job ID เช่น JOB-2026-001"}"
                        class="w-full h-12 px-3.5 rounded-xl surface-card font-mono text-base font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                </div>

                <label class="flex items-center gap-2.5 cursor-pointer select-none pt-0.5">
                    <input
                        type="checkbox"
                        ${state.isSparePart ? "checked" : ""}
                        onchange="toggleSparePartCheckbox(this.checked)"
                        class="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    >
                    <span class="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100">
                        Spare part (ไม่มี Job ID)
                    </span>
                </label>

                <p id="withdraw-job-error" class="hidden text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400">
                    กรุณากรอกเลข Job ID หรือติ๊กเลือก Spare part
                </p>
            </div>
        ` : "";

        contentEl.innerHTML = `
            <div class="space-y-3.5">
                <!-- Centered & Enlarged Part Image -->
                <div class="flex flex-col items-center text-center">
                    <div onclick="openImageZoom()" class="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-zoom-in shadow-xs">
                        ${renderPartMedia(part)}
                    </div>

                    <div class="flex flex-wrap items-center justify-center gap-1.5 mt-3">
                        <span class="font-mono text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                            ID: ${part.article_id}
                        </span>
                        ${stockBadge}
                    </div>

                    <h3 class="font-bold text-lg sm:text-xl leading-snug mt-1.5 px-2">${part.name}</h3>
                    <p class="font-mono text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        Article No: ${part.sku}
                    </p>
                </div>

                ${jobConfirmHtml}

                <div class="grid grid-cols-2 gap-3">
                    <div class="p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80">
                        <div class="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">ยอดคงเหลือ</div>
                        <div class="font-mono text-3xl sm:text-4xl font-bold mt-1 ${stockNumColor}">
                            ${part.stock} <span class="text-base font-sans font-bold text-slate-600 dark:text-slate-300">${part.unit}</span>
                        </div>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                        <div class="text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300">ตำแหน่งชั้นวาง</div>
                        <div class="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1.5 leading-snug">
                            ${part.shelf}
                        </div>
                    </div>
                </div>

                <div class="p-3.5 rounded-2xl surface-card">
                    <div class="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">รายละเอียด</div>
                    <p class="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed">${part.description}</p>
                </div>
            </div>
        `;

        if (state.showJobConfirm) {
            actionsEl.innerHTML = `
                <button type="button" onclick="closeJobConfirmPrompt()" ${state.isSubmittingWithdraw ? "disabled" : ""} class="h-14 px-5 rounded-2xl surface-card font-bold text-base shrink-0 active:scale-95 transition">
                    ย้อนกลับ
                </button>
                <button type="button" onclick="confirmWithdrawWithJob('${safeId}')" ${state.isSubmittingWithdraw ? "disabled" : ""} class="flex-1 h-14 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 transition shadow-sm">
                    <span>${state.isSubmittingWithdraw ? "กำลังบันทึก..." : `บันทึกเบิก ${state.withdrawQty} ${part.unit}`}</span>
                </button>
            `;
        } else {
            actionsEl.innerHTML = `
                <!-- Quantity Stepper (- / qty / +) -->
                <div class="flex items-center gap-1.5 surface-card rounded-2xl p-1 shrink-0">
                    <button type="button" onclick="adjustWithdrawQty(-1)" ${part.stock <= 0 || state.withdrawQty <= 1 ? "disabled" : ""} aria-label="ลดจำนวน" class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-2xl font-bold flex items-center justify-center disabled:opacity-35 active:scale-95 transition">
                        −
                    </button>
                    <span class="font-mono text-xl font-bold w-11 text-center select-none">
                        ${part.stock > 0 ? state.withdrawQty : 0}
                    </span>
                    <button type="button" onclick="adjustWithdrawQty(1)" ${part.stock <= 0 || state.withdrawQty >= part.stock ? "disabled" : ""} aria-label="เพิ่มจำนวน" class="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-mono text-2xl font-bold flex items-center justify-center disabled:opacity-35 active:scale-95 transition">
                        +
                    </button>
                </div>

                <button type="button" onclick="openJobConfirmPrompt()" ${part.stock <= 0 ? "disabled" : ""} class="flex-1 h-14 px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition shadow-sm">
                    <span>${part.stock > 0 ? `ยืนยันเบิก ${state.withdrawQty} ${part.unit}` : "สินค้าหมดสต็อก"}</span>
                </button>
            `;
        }
    } else {
        const specEntries = Object.entries(part.specs || {});
        const specRows = specEntries.length > 0
            ? specEntries.map(([k, v]) => `
                <div class="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0">
                    <span class="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 shrink-0">${k}</span>
                    <span class="text-sm sm:text-base font-bold text-right text-slate-900 dark:text-white break-words">${v}</span>
                </div>
            `).join("")
            : `<p class="text-sm text-slate-500 text-center py-4">ไม่มีข้อมูลสเปกเพิ่มเติม</p>`;

        contentEl.innerHTML = `
            <div class="space-y-3">
                <div class="p-4 rounded-2xl surface-card">
                    ${specRows}
                </div>
            </div>
        `;

        actionsEl.innerHTML = `
            <button onclick="setModalPage(1)" class="flex-1 h-14 px-5 rounded-2xl surface-card font-bold text-base active:scale-95 transition">
                ← กลับหน้าภาพรวม / เบิกอะไหล่
            </button>
        `;
    }
}

// Generate document number: RM{YY}-{MMDD}{NNNN}, resetting sequence to 0001 each new year
async function generateNextTransactionDocNo() {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const yearPrefix = `RM${yy}-`;
    const datePrefix = `RM${yy}-${mm}${dd}`;

    let nextSeq = 1;

    if (supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from(TRANSACTIONS_TABLE)
                .select("doc_no")
                .like("doc_no", `${yearPrefix}%`)
                .order("doc_no", { ascending: false })
                .limit(20);

            if (!error && Array.isArray(data) && data.length > 0) {
                let maxSeq = 0;
                for (const row of data) {
                    const doc = String(row.doc_no || "");
                    const match = doc.match(/^RM\d{2}-\d{4}(\d{4,})$/);
                    if (match) {
                        const seqVal = parseInt(match[1], 10);
                        if (Number.isFinite(seqVal) && seqVal > maxSeq) {
                            maxSeq = seqVal;
                        }
                    }
                }
                nextSeq = maxSeq + 1;
            }
        } catch (err) {
            console.warn("Unable to query previous doc_no, defaulting to 0001:", err);
        }
    }

    const seqPadded = String(nextSeq).padStart(4, "0");
    return `${datePrefix}${seqPadded}`;
}

async function confirmWithdrawWithJob(partId) {
    const part = INVENTORY_DATA.find(p => String(p.article_id ?? p.id) === String(partId));
    if (!part || part.stock <= 0 || state.isSubmittingWithdraw) return;

    const jobTrimmed = state.jobIdInput.trim();
    if (!state.isSparePart && !jobTrimmed) {
        const errEl = document.getElementById("withdraw-job-error");
        if (errEl) errEl.classList.remove("hidden");
        const jobInput = document.getElementById("withdraw-job-id-input");
        if (jobInput) jobInput.focus();
        return;
    }

    const qty = Math.min(part.stock, Math.max(1, state.withdrawQty));
    const prevStock = part.stock;
    const newStock = Math.max(0, prevStock - qty);

    state.isSubmittingWithdraw = true;
    renderModalPage();

    try {
        const docNo = await generateNextTransactionDocNo();

        if (supabaseClient && state.dataSource === "supabase") {
            let updateQuery = supabaseClient
                .from(INVENTORY_TABLE)
                .update({ onhand: newStock });

            if (part.rawRow && Object.prototype.hasOwnProperty.call(part.rawRow, "article_id") && part.rawRow.article_id !== null) {
                updateQuery = updateQuery.eq("article_id", part.rawRow.article_id);
            } else {
                updateQuery = updateQuery.eq("id", part.id);
            }

            const { data: updatedRows, error: updateError } = await updateQuery.select();

            if (updateError) throw updateError;
            if (!updatedRows || updatedRows.length === 0) {
                throw new Error("ไม่พบรายการในตาราง inventory_items หรือยังไม่ได้เปิดสิทธิ์ UPDATE (RLS)");
            }

            const txPayload = {
                doc_no: docNo,
                transaction_type: "OUT",
                article_id: String(part.article_id),
                article_no: part.sku,
                article_desc: part.description,
                qty: qty,
                unit: part.unit,
                balance_before: prevStock,
                balance_after: newStock,
                job_id: state.isSparePart ? null : jobTrimmed,
                is_spare_part: state.isSparePart,
                emp_id: state.currentEmployee ? String(state.currentEmployee.emp_id) : null,
                emp_name: state.currentEmployee ? state.currentEmployee.fullname_th : null
            };

            const { error: insertError } = await supabaseClient
                .from(TRANSACTIONS_TABLE)
                .insert([txPayload]);

            if (insertError) {
                console.error("Failed to insert into inventory_transections:", insertError);
                part.stock = newStock;
                state.showJobConfirm = false;
                state.isSubmittingWithdraw = false;
                renderPartsList();
                renderModalPage();
                showToast(`ตัดสต็อกแล้ว แต่บันทึกใบเบิก ${docNo} ไม่สำเร็จ: ${insertError.message}`);
                return;
            }
        }

        part.stock = newStock;
        if (part.rawRow && typeof part.rawRow === "object") {
            part.rawRow.onhand = newStock;
            part.specs = buildAllColumnSpecs(part.rawRow);
        }

        state.withdrawQty = newStock > 0 ? 1 : 0;
        state.showJobConfirm = false;
        state.jobIdInput = "";
        state.isSparePart = false;
        state.isSubmittingWithdraw = false;

        state.lastVoucherData = {
            doc_no: docNo,
            created_at: new Date(),
            article_id: String(part.article_id),
            article_no: part.sku,
            short_name: part.name,
            article_desc: part.description,
            brand: part.brand || "-",
            model: part.model || "-",
            shelf: part.shelf,
            qty: qty,
            unit: part.unit,
            balance_before: prevStock,
            balance_after: newStock,
            job_id: state.isSparePart ? null : jobTrimmed,
            is_spare_part: state.isSparePart,
            emp_id: state.currentEmployee ? String(state.currentEmployee.emp_id) : "-",
            emp_name: state.currentEmployee ? state.currentEmployee.fullname_th : "ช่างผู้ปฏิบัติงาน"
        };

        renderPartsList();
        renderModalPage();
        showToast(`เบิกสำเร็จ เลขเอกสาร ${docNo} (คงเหลือ ${newStock} ${part.unit})`);
        openPdfVoucherModal(state.lastVoucherData);
    } catch (err) {
        console.error("Withdrawal error:", err);
        state.isSubmittingWithdraw = false;
        renderModalPage();
        showToast(`ตัดเบิกไม่สำเร็จ: ${err.message || "เกิดข้อผิดพลาด"}`);
    }
}

async function requestSparePart(partId) {
    const part = INVENTORY_DATA.find(p => String(p.article_id ?? p.id) === String(partId));
    if (!part || part.stock <= 0) return;

    const newStock = Math.max(0, part.stock - 1);
    part.stock = newStock;
    renderPartsList();
    renderModalPage();

    if (supabaseClient && state.dataSource === "supabase") {
        try {
            const { error } = await supabaseClient
                .from(INVENTORY_TABLE)
                .update({ onhand: newStock })
                .eq("article_id", part.article_id);

            if (error) throw error;
            showToast(`ตัดเบิก ${part.name} สำเร็จ (คงเหลือ ${newStock} ${part.unit})`);
        } catch (err) {
            console.error("Failed to update stock in Supabase:", err);
            showToast(`ตัดเบิกบนหน้าจอแล้ว แต่บันทึกฐานข้อมูลไม่สำเร็จ: ${err.message}`);
        }
    } else {
        showToast(`เบิก ${part.name} 1 ${part.unit} เรียบร้อย`);
    }
}

// =====================================================================
// IMAGE ZOOM, SCANNER SIMULATION & TOAST
// =====================================================================
function openImageZoom() {
    const part = INVENTORY_DATA.find(p => String(p.article_id ?? p.id) === String(state.selectedPartId));
    if (!part) return;

    const modal = document.getElementById("image-zoom-modal");
    const container = document.getElementById("zoomed-image-container");
    const caption = document.getElementById("zoomed-caption");

    if (container) container.innerHTML = `<div class="aspect-square w-full">${renderPartMedia(part, "rounded-2xl")}</div>`;
    if (caption) caption.textContent = `${part.article_id} • ${part.name}`;
    if (modal) modal.classList.remove("hidden");
}

function closeImageZoom() {
    const modal = document.getElementById("image-zoom-modal");
    if (modal) modal.classList.add("hidden");
}

function openScannerModal() {
    const modal = document.getElementById("scanner-modal");
    if (modal) modal.classList.remove("hidden");
}

function closeScannerModal() {
    const modal = document.getElementById("scanner-modal");
    if (modal) modal.classList.add("hidden");
}

function simulateScanSuccess(code) {
    closeScannerModal();
    const input = document.getElementById("search-input");
    if (input) {
        input.value = code;
        handleSearch();
    }
    showToast(`สแกนรหัส ${code}`);
}

let toastTimer = null;
function showToast(message) {
    const toast = document.getElementById("toast");
    const msgEl = document.getElementById("toast-message");
    if (!toast || !msgEl) return;

    msgEl.textContent = message;
    toast.classList.remove("opacity-0", "translate-y-4");
    toast.classList.add("opacity-100", "translate-y-0");

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("opacity-100", "translate-y-0");
        toast.classList.add("opacity-0", "translate-y-4");
    }, 2800);
}

// =====================================================================
// MODERN PDF REQUISITION VOUCHER & SUPABASE STORAGE APPROVER SIGNATURE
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

function formatSignatureDisplayName(filename) {
    return String(filename || "")
        .replace(/\.[^/.]+$/, "")
        .replace(/^\d+[_-]/, "")
        .replace(/[_-]+/g, " ")
        .trim();
}

function getStoragePublicUrl(objectPath) {
    if (!supabaseClient || !objectPath) return "";
    const { data } = supabaseClient.storage
        .from(SIGNATURE_BUCKET)
        .getPublicUrl(objectPath);
    return data?.publicUrl || "";
}

async function loadDefaultSignaturesFromStorage() {
    state.storeHeadSignature = {
        url: getStoragePublicUrl(STORE_HEAD_SIGNATURE_PATH),
        name: "หัวหน้าสโตร์"
    };
    state.approverSignature = {
        url: getStoragePublicUrl(APPROVER_SIGNATURE_PATH),
        name: "ผู้อนุมัติ"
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
            /store[_-]?head|สโตร์|storekeeper/i.test(f.name)
        );
        const matchedApprover = imageFiles.find(f =>
            /^approver|ผู้อนุมัติ|manager|supervisor/i.test(f.name)
        );

        if (matchedStoreHead) {
            const path = folderPath ? `${folderPath}/${matchedStoreHead.name}` : matchedStoreHead.name;
            state.storeHeadSignature = {
                url: getStoragePublicUrl(path),
                name: formatSignatureDisplayName(matchedStoreHead.name) || "หัวหน้าสโตร์"
            };
        }

        if (matchedApprover) {
            const path = folderPath ? `${folderPath}/${matchedApprover.name}` : matchedApprover.name;
            state.approverSignature = {
                url: getStoragePublicUrl(path),
                name: formatSignatureDisplayName(matchedApprover.name) || "ผู้อนุมัติ"
            };
        }
    } catch (err) {
        console.warn("Using configured default signature paths:", err);
    }
}

async function openPdfVoucherModal(voucherData) {
    if (voucherData) {
        state.lastVoucherData = voucherData;
    }
    if (!state.lastVoucherData) return;

    await loadDefaultSignaturesFromStorage();

    const modal = document.getElementById("pdf-voucher-modal");
    if (modal) modal.classList.remove("hidden");

    renderPdfVoucher();
}

function closePdfVoucherModal() {
    const modal = document.getElementById("pdf-voucher-modal");
    if (modal) modal.classList.add("hidden");
}

function printRequisitionPdf() {
    window.print();
}

function buildSignatureSlotHtml(sigObj, fallbackLabel, fallbackLineWidth = "w-44") {
    if (sigObj && sigObj.url) {
        return `
            <div class="h-20 flex items-center justify-center my-1">
                <img
                    src="${sigObj.url}"
                    alt="${fallbackLabel}"
                    class="max-h-18 max-w-[180px] object-contain mix-blend-multiply"
                    onerror="this.parentElement.outerHTML='<div class=\\'h-20 flex items-end justify-center pb-2\\'><div class=\\'${fallbackLineWidth} border-b border-dashed border-slate-400\\'></div></div>'"
                />
            </div>
            <div class="font-bold text-xs text-slate-900">(${sigObj.name || fallbackLabel})</div>
        `;
    }

    return `
        <div class="h-20 flex items-end justify-center pb-2">
            <div class="${fallbackLineWidth} border-b border-dashed border-slate-400"></div>
        </div>
        <div class="text-xs text-slate-600">(................................................)</div>
    `;
}

function renderPdfVoucher() {
    const container = document.getElementById("pdf-a4-sheet");
    const v = state.lastVoucherData;
    if (!container || !v) return;

    const formattedDate = formatThaiDateTime(v.created_at);
    const jobBadge = v.is_spare_part
        ? `<span class="inline-block px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-xs">SPARE PART (สำรองคลัง/หน้างาน)</span>`
        : `<span class="font-mono font-bold text-slate-900">${v.job_id || "-"}</span>`;

    const storeHeadSignatureBlock = buildSignatureSlotHtml(
        state.storeHeadSignature,
        "หัวหน้าสโตร์",
        "w-44"
    );

    const approverSignatureBlock = buildSignatureSlotHtml(
        state.approverSignature,
        "ผู้อนุมัติ",
        "w-48"
    );

    container.innerHTML = `
        <div class="space-y-6">
            <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b-2 border-slate-900">
                <div>
                    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold tracking-wide uppercase mb-2">
                        Material Requisition Voucher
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
                    <div class="font-mono text-xl font-bold text-blue-700 mt-0.5">${v.doc_no}</div>
                    <div class="text-xs text-slate-600 mt-1">${formattedDate}</div>
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                    <div class="flex justify-between gap-2">
                        <span class="text-slate-500 font-medium">ผู้ขอเบิก:</span>
                        <span class="font-bold text-slate-900">${v.emp_name}</span>
                    </div>
                    <div class="flex justify-between gap-2">
                        <span class="text-slate-500 font-medium">รหัสพนักงาน:</span>
                        <span class="font-mono font-bold text-slate-800">${v.emp_id}</span>
                    </div>
                </div>

                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                    <div class="flex justify-between items-center gap-2">
                        <span class="text-slate-500 font-medium">อ้างอิงงาน (Job ID):</span>
                        <span>${jobBadge}</span>
                    </div>
                    <div class="flex justify-between gap-2">
                        <span class="text-slate-500 font-medium">จุดจัดเก็บ (Location):</span>
                        <span class="font-bold text-slate-800">${v.shelf}</span>
                    </div>
                </div>
            </div>

            <div class="overflow-hidden rounded-xl border border-slate-300">
                <table class="w-full text-left border-collapse text-sm">
                    <thead>
                        <tr class="bg-slate-900 text-white">
                            <th class="py-3 px-3 font-bold w-12 text-center">#</th>
                            <th class="py-3 px-3 font-bold">รหัส / รายการอะไหล่</th>
                            <th class="py-3 px-3 font-bold hidden sm:table-cell">ยี่ห้อ / รุ่น</th>
                            <th class="py-3 px-3 font-bold text-right w-24">จำนวนเบิก</th>
                            <th class="py-3 px-3 font-bold text-center w-20">หน่วย</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200">
                        <tr class="bg-white">
                            <td class="py-4 px-3 text-center font-mono font-bold text-slate-600 align-top">1</td>
                            <td class="py-4 px-3 align-top">
                                <div class="font-mono text-xs font-bold text-blue-700">
                                    ID: ${v.article_id} • SKU: ${v.article_no}
                                </div>
                                <div class="font-bold text-base text-slate-900 mt-0.5">${v.short_name}</div>
                                <div class="text-xs text-slate-600 mt-1 leading-relaxed">${v.article_desc}</div>
                            </td>
                            <td class="py-4 px-3 font-mono text-xs font-semibold text-slate-700 align-top hidden sm:table-cell">
                                ${v.brand} / ${v.model}
                            </td>
                            <td class="py-4 px-3 text-right font-mono text-xl font-bold text-slate-900 align-top">
                                ${v.qty}
                            </td>
                            <td class="py-4 px-3 text-center font-bold text-slate-700 align-top">
                                ${v.unit}
                            </td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr class="bg-slate-50 border-t border-slate-300 text-xs text-slate-600">
                            <td colspan="5" class="py-2.5 px-4 flex flex-wrap justify-between gap-2">
                                <span>ยอดคงเหลือก่อนเบิก: <strong class="font-mono text-slate-900">${v.balance_before}</strong> ${v.unit}</span>
                                <span>ยอดคงเหลือสุทธิหลังเบิก: <strong class="font-mono text-emerald-700">${v.balance_after}</strong> ${v.unit}</span>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>

        <div class="pt-8 mt-8 border-t border-slate-200">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                    <div class="text-xs font-bold text-slate-500 uppercase tracking-wider">ผู้ขอเบิก (Requester)</div>
                    <div class="h-20 flex items-end justify-center pb-2">
                        <span class="font-semibold text-sm text-slate-800">${v.emp_name}</span>
                    </div>
                    <div>
                        <div class="text-xs text-slate-600">รหัสพนักงาน: <span class="font-mono font-bold">${v.emp_id}</span></div>
                        <div class="text-[11px] text-slate-400 mt-0.5">วันที่: ${new Date(v.created_at).toLocaleDateString("th-TH")}</div>
                    </div>
                </div>

                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between">
                    <div class="text-xs font-bold text-slate-500 uppercase tracking-wider">หัวหน้าสโตร์ / ผู้จ่ายอะไหล่</div>
                    <div>
                        ${storeHeadSignatureBlock}
                    </div>
                    <div>
                        <div class="text-xs text-slate-600">หัวหน้าสโตร์</div>
                        <div class="text-[11px] text-slate-400 mt-0.5">วันที่: ${new Date(v.created_at).toLocaleDateString("th-TH")}</div>
                    </div>
                </div>

                <div class="p-4 rounded-xl border-2 border-blue-600/30 bg-blue-50/20 flex flex-col justify-between">
                    <div class="text-xs font-bold text-blue-800 uppercase tracking-wider">ผู้อนุมัติ (Approver)</div>
                    <div>
                        ${approverSignatureBlock}
                    </div>
                    <div>
                        <div class="text-xs text-slate-600">ผู้อนุมัติการเบิก</div>
                        <div class="text-[11px] text-slate-400 mt-0.5">วันที่: ${new Date(v.created_at).toLocaleDateString("th-TH")}</div>
                    </div>
                </div>
            </div>

            <div class="mt-4 text-center text-[11px] text-slate-400 font-mono">
                Generated by SparePart Hub • Document Ref: ${v.doc_no}
            </div>
        </div>
    `;
}

// =====================================================================
// APPLICATION BOOTSTRAP
// =====================================================================
window.addEventListener("DOMContentLoaded", () => {
    initTheme();
    syncViewportMetrics();
    renderCategoryFilters();
    updateWelcomeStats();
    renderPartsList();
    fetchInventoryFromSupabase(false);
    loadDefaultSignaturesFromStorage();
});

window.addEventListener("resize", syncViewportMetrics);
if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewportMetrics);
}
