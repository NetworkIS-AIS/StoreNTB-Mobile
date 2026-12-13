// =====================================================================
// SUPABASE CONFIGURATION & CLIENT INITIALIZATION
// =====================================================================
const SUPABASE_URL = 'https://fsxyvpcamnskexkrflpi.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZzeHl2cGNhbW5za2V4a3JmbHBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMjA2MTAsImV4cCI6MjExMTc5NjYxMH0.gLqkBY4C1WmhszzhZTUvOU6hXK5tx4b4vhml2Pw0XaM';
const INVENTORY_TABLE = 'inventory_items';
const EMPLOYEES_TABLE = 'employees';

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

    const specs = {};
    if (desc && desc !== displayName) specs["รายละเอียดอะไหล่"] = desc;
    if (brand) specs["ยี่ห้อ (Brand)"] = brand;
    if (model) specs["รุ่น (Model)"] = model;
    if (typeVal) specs["ประเภท (Type)"] = typeVal;
    specs["กลุ่มอะไหล่ (Group)"] = groupName;
    specs["ตำแหน่งจัดเก็บ"] = `${shelfId}${shelfRow ? ` • แถว/ชั้น ${shelfRow}` : ""}`;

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
    isLoading: false,
    dataSource: "fallback",
    currentEmployee: null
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
            .select("article_id, group_name, article_no, article_desc, brand, model, short_name, unit, type, image, shelf_id, shelf_row, onhand, min_stock")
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
// SEARCH, FILTERING & PAGINATION CONTROLS
// =====================================================================
function getStockStatus(item) {
    if (item.stock === 0) return "out_of_stock";
    if (item.stock <= item.minStock) return "low_stock";
    return "in_stock";
}

function handleSearch() {
    const input = document.getElementById("search-input");
    state.searchQuery = input.value.trim().toLowerCase();
    state.currentPage = 1;

    const clearBtn = document.getElementById("clear-search-btn");
    clearBtn.classList.toggle("hidden", state.searchQuery.length === 0);

    renderPartsList();
}

function clearSearch() {
    const input = document.getElementById("search-input");
    input.value = "";
    state.searchQuery = "";
    state.currentPage = 1;
    document.getElementById("clear-search-btn").classList.add("hidden");
    input.focus();
    renderPartsList();
}

function setStatusFilter(status) {
    state.statusFilter = status;
    state.currentPage = 1;

    document.querySelectorAll(".status-pill").forEach(btn => {
        if (btn.dataset.status === status) {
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

    document.querySelectorAll(".cat-pill").forEach(btn => {
        if (btn.dataset.cat === category) {
            btn.className = "cat-pill h-10 px-4 rounded-xl text-sm font-bold whitespace-nowrap transition bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900";
        } else {
            btn.className = "cat-pill h-10 px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition surface-card text-slate-700 dark:text-slate-200";
        }
    });

    renderPartsList();
}

function resetAllFilters() {
    document.getElementById("search-input").value = "";
    document.getElementById("clear-search-btn").classList.add("hidden");
    state.searchQuery = "";
    state.currentPage = 1;
    setStatusFilter("all");
    setCategoryFilter("all");
}

function changePage(delta) {
    state.currentPage += delta;
    renderPartsList();
}

function goToPage(pageNum) {
    state.currentPage = pageNum;
    renderPartsList();
}

// =====================================================================
// RENDER SCROLLABLE SPARE PARTS LIST (5 ITEMS PER PAGE)
// =====================================================================
function renderPartsList() {
    const listEl = document.getElementById("parts-list");
    const emptyEl = document.getElementById("empty-state");
    const paginationBar = document.getElementById("pagination-bar");

    if (!listEl || !emptyEl || !paginationBar) return;

    const filtered = INVENTORY_DATA.filter(item => {
        const status = getStockStatus(item);
        const matchesStatus = state.statusFilter === "all" || status === state.statusFilter;
        const matchesCat = state.categoryFilter === "all" || item.category === state.categoryFilter;

        const q = state.searchQuery;
        const matchesSearch = !q ||
            String(item.article_id).toLowerCase().includes(q) ||
            item.name.toLowerCase().includes(q) ||
            (item.description && item.description.toLowerCase().includes(q)) ||
            (item.brand && item.brand.toLowerCase().includes(q)) ||
            (item.model && item.model.toLowerCase().includes(q)) ||
            item.sku.toLowerCase().includes(q) ||
            item.shelf.toLowerCase().includes(q) ||
            item.zone.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q);

        return matchesStatus && matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
        listEl.innerHTML = "";
        emptyEl.classList.remove("hidden");
        emptyEl.classList.add("flex");
        paginationBar.classList.add("opacity-40", "pointer-events-none");
        const indicatorEl = document.getElementById("page-indicator");
        const dotsEl = document.getElementById("page-dots");
        if (indicatorEl) indicatorEl.textContent = "หน้า 0 / 0";
        if (dotsEl) dotsEl.innerHTML = "";
        return;
    }

    emptyEl.classList.add("hidden");
    emptyEl.classList.remove("flex");
    paginationBar.classList.remove("opacity-40", "pointer-events-none");

    const totalPages = Math.max(1, Math.ceil(filtered.length / state.itemsPerPage));
    if (state.currentPage > totalPages) state.currentPage = totalPages;
    if (state.currentPage < 1) state.currentPage = 1;

    const startIdx = (state.currentPage - 1) * state.itemsPerPage;
    const pageItems = filtered.slice(startIdx, startIdx + state.itemsPerPage);

    const pageIndicatorEl = document.getElementById("page-indicator");
    const prevBtnEl = document.getElementById("prev-page-btn");
    const nextBtnEl = document.getElementById("next-page-btn");
    if (pageIndicatorEl) pageIndicatorEl.textContent = `หน้า ${state.currentPage} / ${totalPages}`;
    if (prevBtnEl) prevBtnEl.disabled = state.currentPage <= 1;
    if (nextBtnEl) nextBtnEl.disabled = state.currentPage >= totalPages;

    const dotsContainer = document.getElementById("page-dots");
    if (dotsContainer) {
        if (totalPages <= 7) {
            dotsContainer.innerHTML = Array.from({ length: totalPages }, (_, i) => {
                const page = i + 1;
                const isActive = page === state.currentPage;
                return `<button onclick="goToPage(${page})" aria-label="ไปหน้าที่ ${page}" class="h-2.5 rounded-full transition-all ${
                    isActive ? "w-6 bg-blue-600 dark:bg-blue-400" : "w-2.5 bg-slate-300 dark:bg-slate-700"
                }"></button>`;
            }).join("");
        } else {
            dotsContainer.innerHTML = `<span class="text-xs font-semibold text-slate-500 dark:text-slate-400">รายการที่ ${startIdx + 1}-${Math.min(startIdx + state.itemsPerPage, filtered.length)}</span>`;
        }
    }

    listEl.innerHTML = pageItems.map(item => {
        const status = getStockStatus(item);
        let qtyColorClass = "";

        if (status === "in_stock") {
            qtyColorClass = "text-emerald-600 dark:text-emerald-400";
        } else if (status === "low_stock") {
            qtyColorClass = "text-amber-600 dark:text-amber-400";
        } else {
            qtyColorClass = "text-rose-600 dark:text-rose-400";
        }

        const brandModelText = [item.brand, item.model].filter(Boolean).join(" / ") || "-";
        const articleDescText = item.description || item.name || "-";
        const safeId = String(item.id).replace(/'/g, "\\'");

        return `
        <article onclick="openDetailModal('${safeId}')" class="surface-card rounded-2xl p-3 flex flex-col gap-2 cursor-pointer select-none">
            <div class="flex items-center gap-2.5">
                <div class="w-16 h-16 shrink-0 rounded-xl overflow-hidden border border-slate-200/70 dark:border-slate-700/70 bg-slate-100 dark:bg-slate-800">
                    ${renderPartMedia(item)}
                </div>

                <div class="flex-1 min-w-0 pr-1">
                    <!-- Row 1: article_id on top (without status badge) -->
                    <div class="flex items-center gap-2 mb-0.5">
                        <span class="font-mono text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-md truncate">
                            ${item.article_id}
                        </span>
                    </div>

                    <!-- Row 2: short_name widened -->
                    <h2 class="font-bold text-base sm:text-lg leading-snug line-clamp-2 mb-0.5">
                        ${item.name}
                    </h2>

                    <!-- Row 3: brand / model -->
                    <div class="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 truncate">
                        ${brandModelText}
                    </div>
                </div>

                <!-- Right Column: Enlarged stock quantity without unit label -->
                <div class="shrink-0 flex flex-col items-end justify-center self-stretch pl-2 border-l border-slate-100 dark:border-slate-800 min-w-[60px]">
                    <div class="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">คงเหลือ</div>
                    <div class="font-mono text-3xl sm:text-4xl font-bold leading-none mt-1 ${qtyColorClass}">
                        ${item.stock}
                    </div>
                </div>
            </div>

            <!-- Bottom Row: article_desc full width under image and details -->
            <div class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-1 pt-1.5 border-t border-slate-100 dark:border-slate-800/80">
                ${articleDescText}
            </div>
        </article>
        `;
    }).join("");
}

// =====================================================================
// 2-PAGE SPARE PART DETAIL BOTTOM SHEET MODAL
// =====================================================================
function openDetailModal(partId) {
    const item = INVENTORY_DATA.find(p => String(p.id) === String(partId));
    if (!item) return;
    state.selectedPartId = item.id;
    state.modalPage = 1;

    renderModalPage();

    const modal = document.getElementById("detail-modal");
    const backdrop = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("bottom-sheet");

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
        backdrop.classList.remove("opacity-0");
        backdrop.classList.add("opacity-100");
        sheet.classList.remove("closed");
        sheet.classList.add("open");
    });
}

function setModalPage(pageNum) {
    state.modalPage = Math.max(1, Math.min(2, pageNum));
    renderModalPage();
}

function renderModalPage() {
    const item = INVENTORY_DATA.find(p => String(p.id) === String(state.selectedPartId));
    if (!item) return;

    const page = state.modalPage;
    const status = getStockStatus(item);
    const safeId = String(item.id).replace(/'/g, "\\'");

    const stepTitles = {
        1: "ภาพรวม สต็อก และชั้นวาง",
        2: "สเปกอะไหล่"
    };
    document.getElementById("modal-step-badge").textContent = `หน้า ${page} / 2`;
    document.getElementById("modal-step-title").textContent = stepTitles[page];

    [1, 2].forEach(num => {
        const tab = document.getElementById(`modal-tab-${num}`);
        if (num === page) {
            tab.className = "h-11 rounded-xl text-sm font-bold transition flex items-center justify-center bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs";
        } else {
            tab.className = "h-11 rounded-xl text-sm font-semibold transition flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white";
        }
    });

    const contentEl = document.getElementById("modal-content");
    const actionsEl = document.getElementById("modal-actions");

    if (page === 1) {
        let statusCard = "";
        if (status === "in_stock") {
            statusCard = `
                <div class="rounded-2xl p-3.5 bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="w-3.5 h-3.5 rounded-full bg-emerald-500 shrink-0"></span>
                        <div class="min-w-0">
                            <div class="text-base font-bold text-emerald-700 dark:text-emerald-400 truncate">พร้อมเบิกใช้งาน</div>
                            <div class="text-xs sm:text-sm text-emerald-700/80 dark:text-emerald-300/80">ขั้นต่ำ: ${item.minStock} ${item.unit}</div>
                        </div>
                    </div>
                    <div class="text-right shrink-0">
                        <span class="font-mono text-3xl font-bold text-emerald-600 dark:text-emerald-400">${item.stock}</span>
                        <span class="text-sm font-bold text-emerald-700 dark:text-emerald-300 ml-1">${item.unit}</span>
                    </div>
                </div>`;
        } else if (status === "low_stock") {
            statusCard = `
                <div class="rounded-2xl p-3.5 bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="w-3.5 h-3.5 rounded-full bg-amber-500 animate-pulse shrink-0"></span>
                        <div class="min-w-0">
                            <div class="text-base font-bold text-amber-700 dark:text-amber-400 truncate">สต็อกใกล้หมด</div>
                            <div class="text-xs sm:text-sm text-amber-700/80 dark:text-amber-300/80">ขั้นต่ำ: ${item.minStock} ${item.unit}</div>
                        </div>
                    </div>
                    <div class="text-right shrink-0">
                        <span class="font-mono text-3xl font-bold text-amber-600 dark:text-amber-400">${item.stock}</span>
                        <span class="text-sm font-bold text-amber-700 dark:text-amber-300 ml-1">${item.unit}</span>
                    </div>
                </div>`;
        } else {
            statusCard = `
                <div class="rounded-2xl p-3.5 bg-rose-500/10 border border-rose-500/25 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="w-3.5 h-3.5 rounded-full bg-rose-500 shrink-0"></span>
                        <div class="min-w-0">
                            <div class="text-base font-bold text-rose-700 dark:text-rose-400 truncate">สินค้าหมดสต็อก</div>
                            <div class="text-xs sm:text-sm text-rose-700/80 dark:text-rose-300/80">รอจัดซื้อทดแทน</div>
                        </div>
                    </div>
                    <div class="text-right shrink-0">
                        <span class="font-mono text-3xl font-bold text-rose-600 dark:text-rose-400">0</span>
                        <span class="text-sm font-bold text-rose-700 dark:text-rose-300 ml-1">${item.unit}</span>
                    </div>
                </div>`;
        }

        const shelfCard = `
            <div class="rounded-2xl p-3.5 bg-blue-600/10 dark:bg-blue-500/15 border border-blue-600/25 flex items-center justify-between gap-2.5">
                <div class="flex items-center gap-3 min-w-0">
                    <div class="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        </svg>
                    </div>
                    <div class="min-w-0">
                        <div class="text-xs font-bold text-blue-700 dark:text-blue-300 truncate">ชั้นวาง (${item.zone})</div>
                        <div class="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">${item.shelf}</div>
                    </div>
                </div>
                <button onclick="copySkuCode('${item.sku}')" class="shrink-0 h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 active:scale-95 transition">
                    <svg class="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                        <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"></path>
                    </svg>
                    <span>คัดลอก</span>
                </button>
            </div>`;

        contentEl.innerHTML = `
            <div class="flex flex-col items-center text-center my-auto">
                <div onclick="openImageZoom('${safeId}')" class="relative w-32 h-32 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm cursor-zoom-in mb-3 bg-slate-100 dark:bg-slate-800">
                    ${renderPartMedia(item)}
                    <span class="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-slate-900/80 text-white text-xs font-semibold flex items-center gap-1">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"></path>
                        </svg>
                        ขยาย
                    </span>
                </div>

                <div class="flex items-center justify-center gap-2 mb-1.5 flex-wrap">
                    <span class="font-mono text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-lg">
                        ${item.sku}
                    </span>
                    <span class="text-xs sm:text-sm font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                        ${item.category}
                    </span>
                </div>

                <h3 class="text-lg sm:text-xl font-bold leading-snug max-w-md">
                    ${item.name}
                </h3>
            </div>

            <div class="space-y-2.5 mt-2">
                ${statusCard}
                ${shelfCard}
            </div>
        `;
    }

    if (page === 2) {
        const specsRows = Object.entries(item.specs).map(([key, val]) => `
            <div class="p-3.5 rounded-2xl surface-card flex flex-col justify-center">
                <span class="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 mb-0.5">${key}</span>
                <span class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">${val}</span>
            </div>
        `).join("");

        contentEl.innerHTML = `
            <div class="flex flex-col h-full justify-between">
                <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                    <div class="min-w-0">
                        <span class="font-mono text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400">${item.sku}</span>
                        <h4 class="text-lg font-bold truncate">${item.name}</h4>
                    </div>
                    <span class="shrink-0 text-xs sm:text-sm font-bold px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        ${item.shelf}
                    </span>
                </div>

                <div class="grid grid-cols-1 gap-2.5 my-auto py-2">
                    ${specsRows}
                </div>
            </div>
        `;
    }

    const isOutOfStock = item.stock === 0;
    const switchPageBtnHTML = page === 1
        ? `<button onclick="setModalPage(2)" class="h-14 px-4 rounded-2xl surface-card font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition">
                <span>สเปก (2/2)</span>
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"></path>
                </svg>
           </button>`
        : `<button onclick="setModalPage(1)" class="h-14 px-4 rounded-2xl surface-card font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"></path>
                </svg>
                <span>ภาพรวม (1/2)</span>
           </button>`;

    const actionBtnHTML = `
        <button onclick="requestSparePart('${safeId}')" class="flex-1 h-14 px-4 rounded-2xl font-bold text-base sm:text-lg flex items-center justify-center gap-2 transition active:scale-[0.98] ${
            isOutOfStock
            ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-600/20'
            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/25'
        }">
            <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path>
            </svg>
            <span class="truncate">${isOutOfStock ? 'แจ้งสั่งซื้อด่วน' : 'ยืนยันแจ้งเบิก / จองอะไหล่'}</span>
        </button>`;

    if (actionsEl) actionsEl.innerHTML = switchPageBtnHTML + actionBtnHTML;
}

function closeDetailModal() {
    const modal = document.getElementById("detail-modal");
    const backdrop = document.getElementById("modal-backdrop");
    const sheet = document.getElementById("bottom-sheet");

    if (!modal || !backdrop || !sheet) return;

    backdrop.classList.remove("opacity-100");
    backdrop.classList.add("opacity-0");
    sheet.classList.remove("open");
    sheet.classList.add("closed");
    document.body.style.overflow = "";

    setTimeout(() => {
        modal.classList.add("hidden");
    }, 250);
}

// =====================================================================
// STOCK REQUEST / RESERVATION & SUPABASE ONHAND UPDATE
// =====================================================================
async function requestSparePart(partId) {
    const item = INVENTORY_DATA.find(p => String(p.id) === String(partId));
    if (!item) return;

    if (item.stock > 0) {
        const nextOnhand = Math.max(0, item.stock - 1);
        item.stock = nextOnhand;
        updateWelcomeStats();
        renderPartsList();
        closeDetailModal();

        if (supabaseClient && state.dataSource === "supabase") {
            try {
                const { error } = await supabaseClient
                    .from(INVENTORY_TABLE)
                    .update({ onhand: nextOnhand })
                    .eq("article_id", item.article_id);

                if (error) {
                    console.error("Supabase onhand update error:", error);
                    showToast(`เบิก "${item.sku}" ในหน้าจอแล้ว (อัปเดตฐานข้อมูลไม่สำเร็จ: ${error.message})`);
                    return;
                }
            } catch (err) {
                console.error("Supabase update exception:", err);
            }
        }

        showToast(`ส่งคำขอเบิก "${item.sku}" (1 ${item.unit}) คงเหลือ ${nextOnhand} ${item.unit}`);
    } else {
        closeDetailModal();
        showToast(`ส่งคำขอแจ้งเตือนจัดซื้อด่วน "${item.sku}" เรียบร้อย`);
    }
}

// =====================================================================
// ZOOM, SCANNER, CLIPBOARD & TOAST HELPERS
// =====================================================================
function openImageZoom(partId) {
    const item = INVENTORY_DATA.find(p => String(p.id) === String(partId));
    if (!item) return;

    document.getElementById("zoomed-image-container").innerHTML = renderPartMedia(item, "max-h-[65vh] mx-auto object-contain");
    document.getElementById("zoomed-caption").textContent = `${item.sku} — ${item.name}`;
    document.getElementById("image-zoom-modal").classList.remove("hidden");
}

function closeImageZoom() {
    document.getElementById("image-zoom-modal").classList.add("hidden");
}

function openScannerModal() {
    document.getElementById("scanner-modal").classList.remove("hidden");
}

function closeScannerModal() {
    document.getElementById("scanner-modal").classList.add("hidden");
}

function simulateScanSuccess(sku) {
    closeScannerModal();
    const input = document.getElementById("search-input");
    if (input) {
        input.value = sku;
        handleSearch();
    }
    showToast(`สแกนพบรหัส ${sku}`);
}

function copySkuCode(sku) {
    if (!sku) return;
    try {
        const tempInput = document.createElement("input");
        tempInput.value = sku;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showToast(`คัดลอกรหัส ${sku} แล้ว`);
    } catch (err) {
        console.error("Copy error:", err);
        showToast(`รหัสอะไหล่: ${sku}`);
    }
}

let toastTimeout;
function showToast(message) {
    const toast = document.getElementById("toast");
    document.getElementById("toast-message").textContent = message;

    toast.classList.remove("opacity-0", "translate-y-4");
    toast.classList.add("opacity-100", "translate-y-0");

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove("opacity-100", "translate-y-0");
        toast.classList.add("opacity-0", "translate-y-4");
    }, 3000);
}

// =====================================================================
// VIEWPORT METRICS & CATEGORY FILTER INITIALIZATION
// =====================================================================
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
// APPLICATION BOOTSTRAP
// =====================================================================
window.addEventListener("DOMContentLoaded", () => {
    initTheme();
    syncViewportMetrics();
    renderCategoryFilters();
    updateWelcomeStats();
    renderPartsList();
    fetchInventoryFromSupabase(false);
});

window.addEventListener("resize", syncViewportMetrics);
if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewportMetrics);
}
