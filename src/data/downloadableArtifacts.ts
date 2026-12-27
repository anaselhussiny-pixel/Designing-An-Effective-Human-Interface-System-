export interface ArtifactFile {
  id: string;
  filename: string;
  pathInZip: string;
  language: string;
  category: 'code' | 'database' | 'documentation';
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  mimeType: string;
  content: string;
}

export const STANDALONE_HTML = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>مدار | نظام واجهة إنسانية للتجارة الإلكترونية</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="site-header">
    <a href="#catalog" class="brand">مدار</a>
    <nav class="main-nav" aria-label="التنقل الرئيسي">
      <a href="#catalog">المتجر</a>
      <a href="#methodology">المنهجية</a>
      <a href="#usability-lab">اختبار الاستخدام</a>
    </nav>
    <button id="cart-toggle" class="btn-primary" type="button" aria-expanded="false" aria-controls="cart-drawer">
      السلة (<span id="cart-count">0</span>)
    </button>
  </header>

  <main>
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">إشراف: Prof. Dr. Farouk Ibrahim · 27/4/2026</p>
        <h1>تصميم وتطوير واجهة إنسانية متمحورة حول المستخدم للتجارة الإلكترونية</h1>
        <p class="lead">نموذج أولي تفاعلي مبني بـ HTML وCSS وJavaScript وJava وPostgreSQL وفق منهجية UCD المكونة من خمس مراحل.</p>
        <div class="hero-actions">
          <a href="#catalog" class="btn-primary">تصفح المنتجات</a>
          <a href="#usability-lab" class="btn-secondary">بدء اختبار الاستخدام</a>
        </div>
      </div>
    </section>

    <section id="catalog" class="section">
      <div class="section-header">
        <h2>المنتجات المختارة</h2>
        <div class="filters" role="group" aria-label="تصفية التصنيفات">
          <button class="filter-btn active" data-category="all" type="button">الكل</button>
          <button class="filter-btn" data-category="lighting" type="button">إضاءة</button>
          <button class="filter-btn" data-category="audio" type="button">صوتيات</button>
          <button class="filter-btn" data-category="workspace" type="button">مكتب</button>
          <button class="filter-btn" data-category="objects" type="button">تحف</button>
        </div>
      </div>
      <div id="product-grid" class="product-grid" aria-live="polite"></div>
    </section>

    <section id="methodology" class="section section-muted">
      <h2>منهجية التصميم المتمحور حول المستخدم (UCD)</h2>
      <ol class="ucd-list">
        <li><strong>1. تحليل المتطلبات:</strong> تحديد المستخدمين المستهدفين واحتياجات النظام.</li>
        <li><strong>2. مرحلة التصميم:</strong> المخططات الهيكلية وعناصر الواجهة (أزرار، قوائم، نماذج).</li>
        <li><strong>3. بناء النموذج الأولي:</strong> تطبيق فعلي باستخدام HTML وCSS وJavaScript وJava.</li>
        <li><strong>4. التقييم:</strong> اختبار الاستخدام وقياس زمن المهمة ومعدل الأخطاء واستبيان SUS.</li>
        <li><strong>5. التحسين:</strong> تطوير الواجهة بناءً على نتائج التقييم وملاحظات المستخدمين.</li>
      </ol>
    </section>

    <section id="usability-lab" class="section">
      <h2>مختبر اختبار قابلية الاستخدام</h2>
      <div class="lab-grid">
        <div class="panel">
          <h3>مؤقت إتمام المهمة</h3>
          <label for="task-select">اختر المهمة</label>
          <select id="task-select">
            <option value="15">T1: تصفية والعثور على منتج صوتي (الهدف: 15 ثانية)</option>
            <option value="20">T2: اختيار اللون والإضافة للسلة (الهدف: 20 ثانية)</option>
            <option value="45">T4: إتمام نموذج الطلب (الهدف: 45 ثانية)</option>
          </select>
          <div class="timer-display" id="timer-display">00:00</div>
          <div class="timer-controls">
            <button id="timer-start" class="btn-primary" type="button">بدء</button>
            <button id="timer-stop" class="btn-secondary" type="button">إيقاف</button>
            <button id="timer-reset" class="btn-secondary" type="button">إعادة</button>
            <button id="error-inc" class="btn-secondary" type="button">خطأ (<span id="error-count">0</span>)</button>
          </div>
          <p id="task-feedback" class="helper-text"></p>
        </div>

        <form id="sus-form" class="panel">
          <h3>استبيان رضا المستخدم (SUS)</h3>
          <label>قابلية التعلم (1–5) <input type="range" name="learnability" min="1" max="5" value="4" /></label>
          <label>الكفاءة وسرعة الأداء (1–5) <input type="range" name="efficiency" min="1" max="5" value="4" /></label>
          <label>قابلية التذكر (1–5) <input type="range" name="memorability" min="1" max="5" value="4" /></label>
          <label>منع الأخطاء (1–5) <input type="range" name="errorPrevention" min="1" max="5" value="4" /></label>
          <label>الرضا العام (1–5) <input type="range" name="satisfaction" min="1" max="5" value="4" /></label>
          <button type="submit" class="btn-primary">احسب نتيجة SUS</button>
          <p id="sus-result" class="sus-score" aria-live="polite"></p>
        </form>
      </div>
    </section>
  </main>

  <aside id="cart-drawer" class="cart-drawer" aria-hidden="true" aria-label="سلة التسوق">
    <div class="drawer-header">
      <h2>سلة التسوق</h2>
      <button id="cart-close" class="btn-secondary" type="button" aria-label="إغلاق السلة">إغلاق</button>
    </div>
    <div id="cart-items" class="cart-items"></div>
    <div class="cart-summary">
      <div class="summary-row"><span>الإجمالي الفرعي</span><strong id="cart-subtotal">$0</strong></div>
      <div class="summary-row"><span>الشحن</span><strong id="cart-shipping">$0</strong></div>
      <div class="summary-row total"><span>الإجمالي</span><strong id="cart-total">$0</strong></div>
    </div>
    <form id="checkout-form" class="checkout-form" novalidate>
      <h3>الدفع عند الاستلام</h3>
      <label for="c-name">الاسم الكامل</label>
      <input id="c-name" type="text" required placeholder="مثال: أحمد علي" />
      <label for="c-phone">رقم الهاتف</label>
      <input id="c-phone" type="tel" required placeholder="+20 100 000 0000" />
      <label for="c-address">عنوان التوصيل</label>
      <input id="c-address" type="text" required placeholder="الشارع، المبنى، المدينة" />
      <label for="c-postal">الرمز البريدي</label>
      <input id="c-postal" type="text" required placeholder="11511" />
      <p id="checkout-message" class="helper-text" role="alert"></p>
      <button type="submit" class="btn-primary full-width">تأكيد الطلب</button>
    </form>
  </aside>

  <footer class="site-footer">
    <p>مدار — مقترح تصميم نظام واجهة إنسانية للتجارة الإلكترونية · إشراف Prof. Dr. Farouk Ibrahim · 27/4/2026</p>
  </footer>
  <script src="app.js"></script>
</body>
</html>
`;

export const STANDALONE_CSS = `:root {
  --canvas: #f8f8f6;
  --surface: #ffffff;
  --subtle: #f1f1ec;
  --line: #e3e3dc;
  --ink: #141413;
  --muted: #5f5f59;
  --accent: #1f4e3d;
  --accent-hover: #163a2d;
  --danger: #b54533;
  --radius: 10px;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: "IBM Plex Sans Arabic", "Segoe UI", system-ui, sans-serif;
  background: var(--canvas);
  color: var(--ink);
  line-height: 1.6;
}

:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 16px 32px;
  background: var(--surface);
  border-bottom: 1px solid var(--line);
  position: sticky;
  top: 0;
  z-index: 20;
}

.brand { font-size: 1.25rem; font-weight: 700; color: var(--ink); text-decoration: none; white-space: nowrap; }
.main-nav { display: flex; gap: 24px; }
.main-nav a { color: var(--muted); text-decoration: none; font-weight: 500; white-space: nowrap; }
.main-nav a:hover { color: var(--ink); text-decoration: underline; }

.hero { padding: 64px 32px; max-width: 1120px; margin: 0 auto; }
.eyebrow { color: var(--muted); font-size: 0.9rem; margin: 0 0 12px; }
.hero h1 { font-size: clamp(1.9rem, 3.6vw, 3rem); line-height: 1.25; margin: 0 0 16px; max-width: 24ch; }
.lead { color: var(--muted); max-width: 60ch; margin: 0 0 24px; }
.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }

.section { max-width: 1120px; margin: 0 auto; padding: 48px 32px; }
.section-muted { background: var(--subtle); max-width: none; }
.section-muted > * { max-width: 1120px; margin-inline: auto; }
.section-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }

.filters { display: flex; gap: 6px; padding: 4px; background: var(--subtle); border-radius: var(--radius); }
.filter-btn { border: 0; background: transparent; padding: 8px 14px; border-radius: 7px; cursor: pointer; font: inherit; color: var(--muted); }
.filter-btn.active { background: var(--surface); color: var(--ink); font-weight: 600; box-shadow: 0 1px 2px rgba(0,0,0,0.06); }

.product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 24px; }
.product-card { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 20px; display: flex; flex-direction: column; gap: 10px; transition: transform 180ms ease; }
.product-card:hover { transform: translateY(-2px); }
.product-category { color: var(--muted); font-size: 0.8rem; }
.product-title { margin: 0; font-size: 1.05rem; }
.product-price { font-weight: 700; font-variant-numeric: tabular-nums; margin: 0; }

.ucd-list { list-style: none; padding: 0; display: grid; gap: 14px; }
.ucd-list li { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 16px 20px; }

.lab-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 24px; }
.panel { background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 24px; display: grid; gap: 12px; }
.timer-display { font-family: ui-monospace, monospace; font-size: 2.25rem; font-weight: 700; font-variant-numeric: tabular-nums; }
.timer-controls { display: flex; gap: 8px; flex-wrap: wrap; }
.sus-score { font-weight: 700; color: var(--accent); margin: 0; }

label { display: grid; gap: 6px; font-size: 0.9rem; font-weight: 500; }
input, select { padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; font: inherit; background: var(--surface); color: var(--ink); }

.btn-primary, .btn-secondary {
  border-radius: 8px;
  padding: 10px 18px;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  white-space: nowrap;
}
.btn-primary { background: var(--accent); color: #fff; border: 1px solid var(--accent); }
.btn-primary:hover { background: var(--accent-hover); }
.btn-secondary { background: var(--surface); color: var(--ink); border: 1px solid var(--line); }
.full-width { width: 100%; }

.cart-drawer {
  position: fixed;
  inset-block: 0;
  inset-inline-start: 0;
  width: min(400px, 100vw);
  background: var(--surface);
  border-inline-end: 1px solid var(--line);
  padding: 24px;
  transform: translateX(100%);
  transition: transform 200ms ease;
  overflow-y: auto;
  z-index: 40;
}
html[dir="ltr"] .cart-drawer { transform: translateX(-100%); }
.cart-drawer.open { transform: translateX(0); }
.drawer-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.cart-items { display: grid; gap: 10px; margin-bottom: 16px; }
.cart-item { display: flex; justify-content: space-between; align-items: center; gap: 8px; border-bottom: 1px solid var(--line); padding-bottom: 8px; }
.cart-summary { display: grid; gap: 6px; padding-block: 12px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); margin-bottom: 16px; }
.summary-row { display: flex; justify-content: space-between; font-variant-numeric: tabular-nums; }
.summary-row.total { font-size: 1.1rem; }
.checkout-form { display: grid; gap: 10px; }
.helper-text { margin: 0; font-size: 0.85rem; color: var(--muted); }
.helper-text.error { color: var(--danger); }
.helper-text.success { color: var(--accent); }

.site-footer { border-top: 1px solid var(--line); padding: 24px 32px; text-align: center; color: var(--muted); font-size: 0.9rem; }
`;

export const STANDALONE_JS = `/**
 * Madar — Standalone Vanilla JavaScript Prototype
 * Design and Development of a User-Centered Human Interface for E-commerce Interactive Systems
 * Supervised by: Prof. Dr. Farouk Ibrahim | Date: 27/4/2026
 */

const PRODUCTS = [
  { id: 1, category: 'lighting', name: 'مصباح مكتب نحاسي معماري', price: 185, desc: 'إضاءة دافئة خالية من الوهج بذراع مفصلية.' },
  { id: 2, category: 'objects', name: 'مزهرية سيراميك مضلّعة يدوية', price: 78, desc: 'فخار حجري مطفي بخطوط عمودية بارزة.' },
  { id: 3, category: 'workspace', name: 'حافظة دفتر جلد طبيعي فاخرة', price: 112, desc: 'جلد طبيعي مدبوغ نباتياً ومشبك نحاسي.' },
  { id: 4, category: 'audio', name: 'سماعة مكتبية من خشب الجوز', price: 240, desc: 'صوت متوازن وأزرار تحكم ملموسة.' },
  { id: 5, category: 'workspace', name: 'منظم مكتب من خشب البلوط', price: 94, desc: 'صينية بلوط مع حامل أقلام مؤكسد.' },
  { id: 6, category: 'objects', name: 'إبريق ماء زجاجي مدخّن مع كوب', price: 64, desc: 'زجاج بوروسيليكات منفوخ يدوياً.' }
];

const FREE_SHIPPING_THRESHOLD = 200;
const STANDARD_SHIPPING = 12;

let cart = JSON.parse(localStorage.getItem('madar_cart') || '[]');
let timerId = null;
let elapsedSec = 0;
let errorCount = 0;

function formatMoney(value) {
  return '$' + value.toFixed(0);
}

function renderProducts(category = 'all') {
  const grid = document.getElementById('product-grid');
  const filtered = category === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === category);
  grid.innerHTML = '';

  filtered.forEach(p => {
    const card = document.createElement('article');
    card.className = 'product-card';

    const cat = document.createElement('span');
    cat.className = 'product-category';
    cat.textContent = p.category;

    const title = document.createElement('h3');
    title.className = 'product-title';
    title.textContent = p.name;

    const desc = document.createElement('p');
    desc.className = 'helper-text';
    desc.textContent = p.desc;

    const price = document.createElement('p');
    price.className = 'product-price';
    price.textContent = formatMoney(p.price);

    const btn = document.createElement('button');
    btn.className = 'btn-primary';
    btn.type = 'button';
    btn.textContent = 'أضف للسلة';
    btn.addEventListener('click', () => addToCart(p.id));

    card.append(cat, title, desc, price, btn);
    grid.appendChild(card);
  });
}

function addToCart(productId) {
  const existing = cart.find(item => item.id === productId);
  if (existing) existing.qty += 1;
  else cart.push({ id: productId, qty: 1 });
  saveAndRenderCart();
  toggleCart(true);
}

function updateQty(productId, delta) {
  cart = cart
    .map(item => item.id === productId ? { ...item, qty: item.qty + delta } : item)
    .filter(item => item.qty > 0);
  saveAndRenderCart();
}

function saveAndRenderCart() {
  localStorage.setItem('madar_cart', JSON.stringify(cart));
  const itemsEl = document.getElementById('cart-items');
  itemsEl.innerHTML = '';

  let count = 0;
  let subtotal = 0;

  cart.forEach(entry => {
    const product = PRODUCTS.find(p => p.id === entry.id);
    if (!product) return;
    count += entry.qty;
    subtotal += product.price * entry.qty;

    const row = document.createElement('div');
    row.className = 'cart-item';

    const label = document.createElement('span');
    label.textContent = product.name + ' × ' + entry.qty;

    const controls = document.createElement('div');
    const dec = document.createElement('button');
    dec.type = 'button'; dec.textContent = '-';
    dec.className = 'btn-secondary';
    dec.addEventListener('click', () => updateQty(product.id, -1));
    const inc = document.createElement('button');
    inc.type = 'button'; inc.textContent = '+';
    inc.className = 'btn-secondary';
    inc.addEventListener('click', () => updateQty(product.id, 1));
    controls.append(dec, inc);

    row.append(label, controls);
    itemsEl.appendChild(row);
  });

  if (cart.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'helper-text';
    empty.textContent = 'السلة فارغة حالياً.';
    itemsEl.appendChild(empty);
  }

  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  document.getElementById('cart-count').textContent = String(count);
  document.getElementById('cart-subtotal').textContent = formatMoney(subtotal);
  document.getElementById('cart-shipping').textContent = shipping === 0 ? 'مجاني' : formatMoney(shipping);
  document.getElementById('cart-total').textContent = formatMoney(subtotal + shipping);
}

function toggleCart(open) {
  const drawer = document.getElementById('cart-drawer');
  const toggleBtn = document.getElementById('cart-toggle');
  drawer.classList.toggle('open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  toggleBtn.setAttribute('aria-expanded', String(open));
}

function updateTimerDisplay() {
  const m = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const s = String(elapsedSec % 60).padStart(2, '0');
  document.getElementById('timer-display').textContent = m + ':' + s;
}

document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  saveAndRenderCart();

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts(btn.dataset.category);
    });
  });

  document.getElementById('cart-toggle').addEventListener('click', () => toggleCart(true));
  document.getElementById('cart-close').addEventListener('click', () => toggleCart(false));

  document.getElementById('checkout-form').addEventListener('submit', e => {
    e.preventDefault();
    const msg = document.getElementById('checkout-message');
    const name = document.getElementById('c-name').value.trim();
    const phone = document.getElementById('c-phone').value.trim();
    const address = document.getElementById('c-address').value.trim();
    const postal = document.getElementById('c-postal').value.trim();

    if (cart.length === 0) {
      msg.className = 'helper-text error';
      msg.textContent = 'أضف منتجاً واحداً على الأقل قبل إتمام الطلب.';
      return;
    }
    if (name.length < 3 || phone.replace(/\\D/g, '').length < 8 || address.length < 8 || postal.length < 3) {
      msg.className = 'helper-text error';
      msg.textContent = 'يرجى استكمال جميع حقول التوصيل بشكل صحيح.';
      return;
    }

    const orderNo = 'MDR-' + String(Date.now()).slice(-6);
    msg.className = 'helper-text success';
    msg.textContent = 'تم تأكيد الطلب ' + orderNo + ' بنجاح.';
    cart = [];
    saveAndRenderCart();
    e.target.reset();
  });

  document.getElementById('timer-start').addEventListener('click', () => {
    if (timerId) return;
    timerId = setInterval(() => { elapsedSec += 1; updateTimerDisplay(); }, 1000);
  });
  document.getElementById('timer-stop').addEventListener('click', () => {
    clearInterval(timerId); timerId = null;
    const target = Number(document.getElementById('task-select').value);
    const fb = document.getElementById('task-feedback');
    if (elapsedSec <= target && errorCount === 0) {
      fb.textContent = 'أداء مثالي: ضمن الزمن المستهدف وبلا أخطاء.';
    } else {
      fb.textContent = 'الزمن: ' + elapsedSec + 'ث (الهدف ' + target + 'ث) — الأخطاء: ' + errorCount;
    }
  });
  document.getElementById('timer-reset').addEventListener('click', () => {
    clearInterval(timerId); timerId = null; elapsedSec = 0; errorCount = 0;
    document.getElementById('error-count').textContent = '0';
    document.getElementById('task-feedback').textContent = '';
    updateTimerDisplay();
  });
  document.getElementById('error-inc').addEventListener('click', () => {
    errorCount += 1;
    document.getElementById('error-count').textContent = String(errorCount);
  });

  document.getElementById('sus-form').addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(e.target);
    const sum = ['learnability', 'efficiency', 'memorability', 'errorPrevention', 'satisfaction']
      .reduce((acc, k) => acc + (Number(data.get(k)) - 1), 0);
    const score = sum * 5;
    const grade = score >= 85 ? 'ممتاز' : score >= 70 ? 'جيد جداً' : score >= 55 ? 'مقبول' : 'يحتاج تحسين';
    document.getElementById('sus-result').textContent = 'نتيجة SUS: ' + score + ' / 100 (' + grade + ')';
  });
});
`;

export const STANDALONE_JAVA = `import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Madar — Designing an Effective Human Interface System (Java Backend & Evaluation Core)
 * Project: Design and Development of a User-Centered Human Interface for E-commerce Interactive Systems
 * Supervised by: Prof. Dr. Farouk Ibrahim | Date: 27/4/2026
 *
 * Compile: javac HumanInterfaceSystem.java
 * Run:     java HumanInterfaceSystem
 * Optional PostgreSQL JDBC env vars: SQL_HOST, SQL_DB_NAME, SQL_USER, SQL_PASSWORD
 */
public class HumanInterfaceSystem {

    public static final int FREE_SHIPPING_THRESHOLD_CENTS = 20000;
    public static final int STANDARD_SHIPPING_CENTS = 1200;

    public record Product(int id, String slug, String category, String nameEn, String nameAr, int priceCents, int stock) {
        public double priceDollars() {
            return priceCents / 100.0;
        }
    }

    public record OrderItem(int productId, String variant, int quantity, int unitPriceCents) {}

    public record OrderSummary(String orderNumber, int subtotalCents, int shippingCents, int totalCents, String status) {}

    public record UsabilitySession(int taskId, String taskCode, int completionTimeSec, int targetTimeSec, int errorCount, boolean completed) {
        public boolean isWithinTarget() {
            return completionTimeSec <= targetTimeSec;
        }

        public String evaluate() {
            if (isWithinTarget() && errorCount == 0) return "Optimal (fast and error-free)";
            if (isWithinTarget() || errorCount == 0) return "Satisfactory (minor refinement opportunity)";
            return "Needs refinement (review UI affordances)";
        }
    }

    public record UxSurvey(int learnability, int efficiency, int memorability, int errorPrevention, int satisfaction) {
        private static int clamp(int value) {
            return Math.max(1, Math.min(5, value));
        }

        /** Normalized System Usability Scale (0–100) from 5 Nielsen/UCD metrics (1–5). */
        public int calculateSusScore() {
            int adjustedSum = (clamp(learnability) - 1)
                + (clamp(efficiency) - 1)
                + (clamp(memorability) - 1)
                + (clamp(errorPrevention) - 1)
                + (clamp(satisfaction) - 1);
            return adjustedSum * 5;
        }

        public String grade() {
            int score = calculateSusScore();
            if (score >= 85) return "Excellent";
            if (score >= 70) return "Good";
            if (score >= 55) return "Acceptable";
            return "Needs Refinement";
        }
    }

    public static OrderSummary calculateOrder(List<OrderItem> items) {
        int subtotal = 0;
        for (OrderItem item : items) {
            subtotal += Math.max(0, item.unitPriceCents()) * Math.max(0, item.quantity());
        }
        int shipping = (subtotal == 0 || subtotal >= FREE_SHIPPING_THRESHOLD_CENTS) ? 0 : STANDARD_SHIPPING_CENTS;
        String orderNo = "MDR-" + (Instant.now().toEpochMilli() % 1_000_000L);
        return new OrderSummary(orderNo, subtotal, shipping, subtotal + shipping, "confirmed");
    }

    /**
     * Parameterized PostgreSQL query helper using environment variables (never hardcoded credentials).
     */
    public static List<Product> fetchProductsFromPostgres() throws SQLException {
        String host = System.getenv("SQL_HOST");
        String dbName = System.getenv("SQL_DB_NAME");
        String user = System.getenv("SQL_USER");
        String pass = System.getenv("SQL_PASSWORD");

        if (host == null || dbName == null || user == null || pass == null) {
            throw new IllegalStateException("Set SQL_HOST, SQL_DB_NAME, SQL_USER, and SQL_PASSWORD environment variables.");
        }

        String jdbcUrl = "jdbc:postgresql://" + host + ":5432/" + dbName;
        String sql = "SELECT id, slug, category, name_en, name_ar, price_cents, stock FROM products ORDER BY id";
        List<Product> results = new ArrayList<>();

        try (Connection conn = DriverManager.getConnection(jdbcUrl, user, pass);
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                results.add(new Product(
                    rs.getInt("id"),
                    rs.getString("slug"),
                    rs.getString("category"),
                    rs.getString("name_en"),
                    rs.getString("name_ar"),
                    rs.getInt("price_cents"),
                    rs.getInt("stock")
                ));
            }
        }
        return results;
    }

    public static void main(String[] args) {
        System.out.println("=== Madar Human Interface E-commerce System (Java) ===");
        System.out.println("Supervisor: Prof. Dr. Farouk Ibrahim | Date: 27/4/2026");

        List<OrderItem> cart = List.of(
            new OrderItem(1, "Matte Charcoal / Brass", 1, 18500),
            new OrderItem(6, "Smoked Grey", 1, 6400)
        );
        OrderSummary order = calculateOrder(cart);
        System.out.printf("Order %s | Subtotal: $%.2f | Shipping: $%.2f | Total: $%.2f%n",
            order.orderNumber(),
            order.subtotalCents() / 100.0,
            order.shippingCents() / 100.0,
            order.totalCents() / 100.0
        );

        UsabilitySession session = new UsabilitySession(1, "T1", 12, 15, 0, true);
        System.out.println("Task " + session.taskCode() + " Evaluation: " + session.evaluate());

        UxSurvey survey = new UxSurvey(5, 4, 5, 4, 5);
        System.out.println("SUS Score: " + survey.calculateSusScore() + "/100 (" + survey.grade() + ")");
    }
}
`;

export const STANDALONE_SQL = `-- ============================================================================
-- Madar — Designing an Effective Human Interface System (PostgreSQL Database)
-- Project: Design and Development of a User-Centered Human Interface for E-commerce Interactive Systems
-- Supervised by: Prof. Dr. Farouk Ibrahim | Date: 27/4/2026
-- ============================================================================

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  uid TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  display_name TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  dimensions TEXT NOT NULL,
  material_en TEXT NOT NULL,
  material_ar TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 20,
  variant_options TEXT NOT NULL,
  availability_tag TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'cod',
  subtotal_cents INTEGER NOT NULL,
  shipping_cents INTEGER NOT NULL DEFAULT 0,
  total_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  variant TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price_cents INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS usability_tasks (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  target_time_sec INTEGER NOT NULL,
  ucd_principle TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS usability_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  task_id INTEGER NOT NULL REFERENCES usability_tasks(id),
  completion_time_sec INTEGER NOT NULL,
  error_count INTEGER NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ux_feedback (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  learnability_score INTEGER NOT NULL,
  efficiency_score INTEGER NOT NULL,
  memorability_score INTEGER NOT NULL,
  error_prevention_score INTEGER NOT NULL,
  satisfaction_score INTEGER NOT NULL,
  sus_score INTEGER NOT NULL,
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO products (slug, category, name_en, name_ar, description_en, description_ar, dimensions, material_en, material_ar, price_cents, image_url, stock, variant_options, availability_tag) VALUES
('brass-architect-lamp', 'lighting', 'Lumen Brass Desk Lamp', 'مصباح مكتب نحاسي معماري', 'Adjustable cantilevered task lamp engineered with balanced friction joints for glare-free desk illumination.', 'مصباح مكتب بذراع مفصلية متوازنة وإضاءة دافئة خالية من الوهج.', 'H 46 cm × W 38 cm × Base 16 cm', 'Brushed brass, matte aluminum', 'نحاس مصقول، ألمنيوم مطفي', 18500, '/src/assets/images/product_brass_lamp.jpg', 14, '["Matte Charcoal / Brass","Warm Ivory / Brass"]', 'In Stock'),
('ribbed-stoneware-vessel', 'objects', 'Sora Ribbed Ceramic Vessel', 'مزهرية سيراميك مضلّعة يدوية', 'Wheel-thrown matte ivory stoneware vase with tactile vertical fluting.', 'مزهرية خزفية مصنوعة يدوياً بخطوط عمودية بارزة وملمس مطفي.', 'H 26 cm × Ø 15 cm', 'Unglazed stoneware clay', 'فخار حجري غير مزجج', 7800, '/src/assets/images/product_ceramic_vessel.jpg', 22, '["Chalk Ivory","Warm Sand"]', 'Limited Run'),
('cognac-leather-folio', 'stationery', 'Khat Full-Grain Leather Folio', 'حافظة دفتر جلد طبيعي فاخرة', 'Hand-stitched vegetable-tanned leather journal cover with solid brass clasp.', 'حافظة دفتر مخيطة يدوياً من الجلد الطبيعي مع مشبك نحاسي.', '22 cm × 16 cm × 2.5 cm', 'Vegetable-tanned leather, brass', 'جلد طبيعي، نحاس صلب', 11200, '/src/assets/images/product_leather_folio.jpg', 18, '["Cognac Tan","Deep Espresso"]', 'In Stock'),
('walnut-tabletop-speaker', 'audio', 'Sada Walnut Acoustic Speaker', 'سماعة مكتبية من خشب الجوز', 'Compact wireless tabletop speaker milled from solid American walnut.', 'سماعة لاسلكية مدمجة منحوتة من خشب الجوز الأمريكي.', 'W 21 cm × H 14 cm × D 11 cm', 'American walnut, woven wool', 'خشب جوز أمريكي، صوف منسوج', 24000, '/src/assets/images/product_walnut_speaker.jpg', 9, '["Walnut / Graphite","Oak / Slate"]', 'Low Stock'),
('white-oak-organizer', 'workspace', 'Nizam Solid Oak Desk Tray', 'منظم مكتب من خشب البلوط', 'Finger-jointed white oak valet tray paired with anodized matte slate pen cylinder.', 'صينية تنظيم للمكتب من خشب البلوط الأبيض مع حامل أقلام مؤكسد.', 'L 30 cm × W 17 cm × H 3.5 cm', 'Solid white oak, anodized aluminum', 'بلوط أبيض طبيعي، ألمنيوم مؤكسد', 9400, '/src/assets/images/product_oak_organizer.jpg', 25, '["Natural Oak / Slate","Smoked Oak / Black"]', 'In Stock'),
('smoked-glass-carafe', 'tableware', 'Safi Smoked Glass Carafe', 'إبريق ماء زجاجي مدخّن مع كوب', 'Mouth-blown smoked borosilicate bedside carafe with nested drinking tumbler.', 'إبريق ماء منفوخ يدوياً من زجاج البوروسيليكات المدخّن مع كوب متداخل.', 'H 22 cm × Ø 9 cm (750 ml)', 'Borosilicate glass, natural cork', 'زجاج بوروسيليكات، فلين طبيعي', 6400, '/src/assets/images/product_glass_carafe.jpg', 31, '["Smoked Grey","Clear Amber"]', 'In Stock')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO usability_tasks (code, title_en, title_ar, description_en, description_ar, target_time_sec, ucd_principle) VALUES
('T1', 'Filter & Locate Audio Product', 'تصفية والعثور على منتج صوتي', 'Isolate the Audio collection and open the walnut speaker details.', 'استخدم شريط التصنيف لعزل قسم الصوتيات ثم افتح تفاصيل سماعة الجوز.', 15, 'Learnability'),
('T2', 'Select Variant & Add to Cart', 'اختيار اللون والإضافة للسلة', 'Choose a finish variant and add 2 units to the shopping bag.', 'اختر اللون المفضل وأضف قطعتين إلى السلة.', 20, 'Efficiency'),
('T3', 'Verify Free Shipping Threshold', 'التحقق من حد الشحن المجاني', 'Open the cart drawer and adjust quantity until free shipping unlocks.', 'افتح السلة وعدّل الكمية للوصول إلى الشحن المجاني.', 25, 'Visibility of System Status'),
('T4', 'Complete Validated Checkout Form', 'إتمام نموذج الطلب والتحقق من المدخلات', 'Submit the Cash on Delivery checkout form and observe inline validation.', 'أرسل نموذج الدفع عند الاستلام ولاحظ وضوح رسائل التحقق.', 45, 'Error Prevention'),
('T5', 'Download Project & SQL Schema', 'تنزيل ملف المشروع وقاعدة البيانات', 'Preview the Java or HTML file and download the complete project package.', 'عاين كود Java أو HTML ثم نزّل حزمة المشروع الكاملة.', 30, 'Memorability')
ON CONFLICT (code) DO NOTHING;
`;

export const FULL_DOCUMENTATION_MD = `# الشرح التفصيلي الكامل للمشروع | Full Project Documentation

**Project Proposal:** Designing an Effective Human Interface System  
**1. Project Title:** Design and Development of a User-Centered Human Interface for E-commerce Interactive Systems  
**عنوان المشروع:** تصميم وتطوير واجهة إنسانية متمحورة حول المستخدم للأنظمة التفاعلية في التجارة الإلكترونية  
**إشراف (Supervisor):** Prof. Dr. Farouk Ibrahim  
**التاريخ (Date):** 27/4/2026  
**المدة الزمنية (Timeline):** أسبوع واحد (1 week)

---

## 2. المقدمة | Introduction
يركز مجال **الواجهة الإنسانية (Human Interface - HI)**، والذي يُدرّس ضمن **تفاعل الإنسان والحاسوب (HCI)**، على تصميم أنظمة رقمية سهلة وفعّالة وممتعة للمستخدم. ومع تزايد الاعتماد على المتاجر والتطبيقات الرقمية، أصبح التصميم البديهي شرطاً أساسياً لتحقيق سهولة الاستخدام (Usability)، وإتاحة الوصول (Accessibility)، ورضا المستخدم (User Satisfaction).

## 3. مشكلة المشروع | Problem Statement
تعاني العديد من الأنظمة البرمجية من ضعف تصميم الواجهات، مما يؤدي إلى:
- إحباط المستخدم (User frustration)
- زيادة الأخطاء أثناء التصفح وإدخال البيانات (Increased errors)
- انخفاض الإنتاجية وبطء إتمام المهام (Low productivity)
- انخفاض معدّل قبول واعتماد النظام (Reduced system adoption)

لذا يقدم النظام واجهة تتسم بـ:
- **سهولة الاستخدام (User-friendly)** عبر هيكل واضح وتنقل مباشر من 3 مناطق.
- **إتاحة الوصول (Accessible)** بتباين ألوان يتجاوز معيار WCAG AA، ودعم لوحة المفاتيح والاتجاهين RTL/LTR.
- **الكفاءة والاستجابة (Efficient & Responsive)** على الحاسوب والجوال مع مؤشرات فورية لحالة السلة والطلبات.

## 4. الأهداف | Objectives
1. تصميم واجهة بديهية وسهلة الاستخدام.
2. تطبيق مبادئ سهولة الاستخدام: **قابلية التعلم (Learnability)**، **الكفاءة (Efficiency)**، **قابلية التذكر (Memorability)**.
3. تحسين تجربة المستخدم الشاملة (UX).
4. تقليل أخطاء المستخدم وزمن التفاعل وإتمام المهام.
5. تقييم الواجهة عملياً باستخدام اختبارات قابلية الاستخدام (Usability Testing).

## 5. نطاق المشروع | Scope of the Project
- تصميم نموذج أولي تفاعلي كامل لمنصة تجارة إلكترونية (Web Application).
- إجراء بحث المستخدم وتحليل المتطلبات وتحديد المهام الخمس الأساسية.
- تطبيق مبادئ UI/UX في نظام الألوان (60-30-10) والخطوط والمسافات والتحقق الفوري من النماذج.
- تنفيذ مختبر اختبار استخدام حقيقي مرتبط بقاعدة بيانات PostgreSQL لحفظ الجلسات والاستبيانات.

## 6. المنهجية | Methodology (User-Centered Design — UCD)
تم تنفيذ المشروع وفق منهجية **التصميم المتمحور حول المستخدم (UCD)** خلال أسبوع واحد:

1. **تحليل المتطلبات (Requirement Analysis — اليوم 1):**
   - تحديد المستخدمين المستهدفين: المتسوقون، ومقيّمو تجربة الاستخدام.
   - تعريف المتطلبات الوظيفية وبناء مخطط قاعدة البيانات العلائقية.
2. **مرحلة التصميم (Design Phase — اليوم 2–3):**
   - إعداد المخططات الهيكلية (Wireframes) وفق قواعد Figma وAdobe XD.
   - تصميم الأزرار والقوائم الجانبية والنماذج مع رسائل خطأ واضحة.
3. **بناء النموذج الأولي (Prototyping — اليوم 4–5):**
   - تنفيذ نموذج متجر إلكتروني كامل باستخدام **HTML5 وCSS3 وJavaScript وJava**.
   - ربط النظام بقاعدة بيانات **PostgreSQL** عبر Drizzle ORM.
4. **التقييم (Evaluation — اليوم 6):**
   - قياس **زمن إتمام المهمة (Task Completion Time)** مقارنة بالزمن المستهدف.
   - تسجيل **معدل الأخطاء (Error Rate)** لكل مهمة.
   - حساب درجة **مقياس سهولة الاستخدام (SUS Score: 0–100)** من خمسة أبعاد (1–5).
5. **التحسين (Refinement — اليوم 7):**
   - تحليل الجلسات التي تجاوزت الزمن المستهدف أو سجلت أخطاء وتبسيط مسارات التفاعل.

## 7. الأدوات والتقنيات | Tools and Technologies
- **أدوات التصميم (Design Tools):** Figma, Adobe XD
- **أدوات التطوير (Development Tools):** HTML, CSS, JavaScript, Java, PostgreSQL
- **أساليب الاختبار (Testing Methods):** استبيانات SUS، وجلسات اختبار المستخدمين المباشرة

## 8. بنية قاعدة البيانات (PostgreSQL ERD & Data Dictionary)
يتكون النظام من **7 جداول علائقية مترابطة**:

| الجدول | الغرض | الحقول الرئيسية |
| :--- | :--- | :--- |
| \`users\` | حسابات المستخدمين الموثّقة | \`id\`, \`uid\`, \`email\`, \`display_name\`, \`role\` |
| \`products\` | كتالوج المنتجات ثنائي اللغة | \`id\`, \`slug\`, \`category\`, \`name_ar\`, \`name_en\`, \`price_cents\`, \`stock\`, \`variant_options\` |
| \`orders\` | الطلبات المؤكدة (الدفع عند الاستلام) | \`id\`, \`order_number\`, \`user_id\`, \`customer_name\`, \`total_cents\`, \`status\` |
| \`order_items\` | تفاصيل عناصر كل طلب | \`id\`, \`order_id\`, \`product_id\`, \`variant\`, \`quantity\`, \`unit_price_cents\` |
| \`usability_tasks\` | مهام اختبار قابلية الاستخدام (T1–T5) | \`id\`, \`code\`, \`title_ar\`, \`title_en\`, \`target_time_sec\`, \`ucd_principle\` |
| \`usability_sessions\` | نتائج جلسات الاختبار (الزمن والأخطاء) | \`id\`, \`user_id\`, \`task_id\`, \`completion_time_sec\`, \`error_count\`, \`completed\` |
| \`ux_feedback\` | استبيانات تجربة الاستخدام ومؤشر SUS | \`id\`, \`user_id\`, \`learnability_score\`, \`efficiency_score\`, \`sus_score\` |

## 9. شرح الملفات البرمجية القابلة للتنزيل
1. **\`index.html\`**: الهيكل الدلالي (Semantic HTML5) متضمناً الشريط العلوي، كتالوج المنتجات، المنهجية، مختبر اختبار الاستخدام، وسلة التسوق الجانبية.
2. **\`styles.css\`**: نظام التصميم الكامل باستخدام CSS Custom Properties، وتباين WCAG AA، والتجاوب الكامل مع الجوال وسطح المكتب، ودعم الاتجاهين RTL/LTR.
3. **\`app.js\`**: منطق التفاعل الكامل بلغة Vanilla JavaScript: التصفية، السلة مع \`localStorage\`، التحقق الفوري من النموذج، مؤقت المهام، وحساب SUS.
4. **\`HumanInterfaceSystem.java\`**: تطبيق Java متكامل يضم نماذج البيانات (Records)، حساب الشحن والطلبات، تقييم جلسات الاختبار، حاسبة SUS، ودالة اتصال آمنة بقاعدة بيانات PostgreSQL باستخدام \`PreparedStatement\` ومتغيرات البيئة.
5. **\`database_schema.sql\`**: مخطط SQL الكامل لإنشاء الجداول السبع مع بيانات المنتجات والمهام الخمس.

## 10. المخرجات المتوقعة | Expected Outcomes
- نموذج أولي مصمم ومختبر بالكامل لواجهة مستخدم تفاعلية.
- تحسّن واضح في سهولة الاستخدام ورضا المستخدمين.
- توثيق كامل لعملية التصميم ومخرجات التقييم مع ملف ملخص مختصر.

## 11. معادلة حساب مؤشر سهولة الاستخدام (SUS)
يتم تقييم 5 محاور على مقياس ليكرت (1 إلى 5):
- قابلية التعلم، الكفاءة، قابلية التذكر، منع الأخطاء، الرضا العام.
- **الصيغة:** \`SUS = Σ(score_i - 1) × 5\` (النتيجة بين 0 و100).
- التصنيف: \`≥ 85\` ممتاز | \`70–84\` جيد جداً | \`55–69\` مقبول | \`< 55\` يحتاج تحسين.

## 12. الجدول الزمني (أسبوع واحد — 1 week)
- اليوم 1: تحليل المتطلبات وتصميم قاعدة البيانات.
- اليوم 2–3: تصميم الواجهة ونظام الألوان والخطوط.
- اليوم 4–5: بناء النموذج الأولي (HTML/CSS/JS/Java).
- اليوم 6: تنفيذ اختبارات الاستخدام وجمع استبيانات SUS.
- اليوم 7: التحسين النهائي وإعداد التوثيق الكامل والمختصر.
`;

export const CONCISE_SUMMARY_MD = `# ملخص المشروع المختصر | Concise Project Summary

**المشروع:** تصميم وتطوير واجهة إنسانية متمحورة حول المستخدم للأنظمة التفاعلية في التجارة الإلكترونية  
**Title:** Design and Development of a User-Centered Human Interface for E-commerce Interactive Systems  
**إشراف:** Prof. Dr. Farouk Ibrahim · **التاريخ:** 27/4/2026 · **المدة:** أسبوع واحد (1 week)

---

### الفكرة والأهداف
ينفّذ هذا المشروع مقترح **تصميم نظام واجهة إنسانية فعّال (HCI)** من خلال متجر إلكتروني تفاعلي يعالج مشاكل ضعف الواجهات (إحباط المستخدم، كثرة الأخطاء، بطء الإنجاز) بتطبيق مبادئ **قابلية التعلم، الكفاءة، قابلية التذكر، ومنع الأخطاء**.

### المنهجية (UCD — 5 مراحل)
1. **تحليل المتطلبات:** تحديد المستخدمين وبناء مخطط PostgreSQL.
2. **التصميم:** واجهة بسيطة بتباين عالٍ وتوافق مع Figma / Adobe XD.
3. **النمذجة الأولية:** متجر كامل يعمل بـ HTML وCSS وJavaScript وJava.
4. **التقييم:** مختبر استخدام مدمج بمؤقت زمني وعدّاد أخطاء واستبيان SUS.
5. **التحسين:** توصيات فورية لتقليل الزمن والأخطاء بناءً على النتائج.

### المكونات الأساسية
- **متجر إلكتروني حي:** 6 منتجات، تصفية بالتصنيف، سلة جانبية، شحن مجاني فوق $200، وتحقق فوري من نموذج الطلب.
- **قاعدة بيانات PostgreSQL:** 7 جداول (\`users\`, \`products\`, \`orders\`, \`order_items\`, \`usability_tasks\`, \`usability_sessions\`, \`ux_feedback\`).
- **ملفات التسليم الكاملة:** \`index.html\`, \`styles.css\`, \`app.js\`, \`HumanInterfaceSystem.java\`, \`database_schema.sql\`, التوثيق التفصيلي الكامل، وهذا الملخص المختصر.

### المخرجات المتوقعة
نموذج أولي مصمم ومختبر بالكامل · تحسّن سهولة الاستخدام ورضا المستخدم · توثيق كامل ومختصر لعملية التصميم والتقييم.
`;

export const README_MD = `# Madar — Designing an Effective Human Interface System

Project Proposal: **Design and Development of a User-Centered Human Interface for E-commerce Interactive Systems**  
Supervisor: **Prof. Dr. Farouk Ibrahim** · Date: **27/4/2026** · Timeline: **1 week**

## Files Included
- \`index.html\` — Standalone HTML5 interactive storefront & usability lab
- \`styles.css\` — Standalone CSS3 design system (accessible contrast, responsive, RTL/LTR)
- \`app.js\` — Vanilla JavaScript storefront, cart, checkout validation, stopwatch, and SUS calculator
- \`HumanInterfaceSystem.java\` — Java domain models, SUS calculator, and parameterized PostgreSQL JDBC helper
- \`database_schema.sql\` — Complete PostgreSQL DDL + seed data + analytical queries
- \`Full_Project_Documentation.md\` — Full detailed project report (Arabic & English)
- \`Project_Summary.md\` — Concise 1-page executive summary (Arabic & English)

## How to Run
1. **Web Prototype (HTML / CSS / JS):** Open \`index.html\` directly in any modern browser.
2. **Java Module:**
   \`\`\`bash
   javac HumanInterfaceSystem.java
   java HumanInterfaceSystem
   \`\`\`
3. **PostgreSQL Database:**
   \`\`\`bash
   psql "$YOUR_DB_CONNECTION" -f database_schema.sql
   \`\`\`
`;

export const DOWNLOADABLE_ARTIFACTS: ArtifactFile[] = [
  {
    id: 'html',
    filename: 'index.html',
    pathInZip: 'web/index.html',
    language: 'html',
    category: 'code',
    titleEn: 'Standalone HTML5 Interface',
    titleAr: 'ملف الواجهة HTML5',
    descriptionEn: 'Complete semantic HTML5 storefront, UCD overview, usability timer, and checkout drawer.',
    descriptionAr: 'ملف HTML5 كامل يتضمن المتجر والمنهجية ومختبر الاستخدام وسلة التسوق.',
    mimeType: 'text/html;charset=utf-8',
    content: STANDALONE_HTML,
  },
  {
    id: 'css',
    filename: 'styles.css',
    pathInZip: 'web/styles.css',
    language: 'css',
    category: 'code',
    titleEn: 'CSS3 Design System',
    titleAr: 'ملف التنسيق CSS3',
    descriptionEn: 'Accessible 60-30-10 color tokens, responsive grid, focus rings, and RTL/LTR drawer styles.',
    descriptionAr: 'ملف CSS3 كامل بنظام ألوان متوازن وتجاوب كامل ودعم RTL/LTR.',
    mimeType: 'text/css;charset=utf-8',
    content: STANDALONE_CSS,
  },
  {
    id: 'js',
    filename: 'app.js',
    pathInZip: 'web/app.js',
    language: 'javascript',
    category: 'code',
    titleEn: 'Vanilla JavaScript Logic',
    titleAr: 'ملف البرمجة JavaScript',
    descriptionEn: 'Catalog filtering, cart state with localStorage, checkout validation, stopwatch, and SUS scoring.',
    descriptionAr: 'منطق التصفية والسلة والتحقق من النماذج ومؤقت المهام وحساب SUS.',
    mimeType: 'application/javascript;charset=utf-8',
    content: STANDALONE_JS,
  },
  {
    id: 'java',
    filename: 'HumanInterfaceSystem.java',
    pathInZip: 'java/HumanInterfaceSystem.java',
    language: 'java',
    category: 'code',
    titleEn: 'Java Backend & Evaluation Core',
    titleAr: 'ملف كود Java',
    descriptionEn: 'Java records, order totals, SUS score engine, and parameterized PostgreSQL JDBC query helper.',
    descriptionAr: 'كود Java متكامل لنماذج البيانات وحساب SUS والاتصال الآمن بـ PostgreSQL.',
    mimeType: 'text/x-java-source;charset=utf-8',
    content: STANDALONE_JAVA,
  },
  {
    id: 'sql',
    filename: 'database_schema.sql',
    pathInZip: 'database/database_schema.sql',
    language: 'sql',
    category: 'database',
    titleEn: 'PostgreSQL Schema & Seed Data',
    titleAr: 'قاعدة البيانات SQL',
    descriptionEn: '7 relational tables with foreign keys, product catalog seed rows, and 5 usability testing tasks.',
    descriptionAr: 'مخطط قاعدة بيانات PostgreSQL الكامل من 7 جداول مع البيانات الأولية.',
    mimeType: 'application/sql;charset=utf-8',
    content: STANDALONE_SQL,
  },
  {
    id: 'full-doc',
    filename: 'Full_Project_Documentation.md',
    pathInZip: 'docs/Full_Project_Documentation.md',
    language: 'markdown',
    category: 'documentation',
    titleEn: 'Full Detailed Documentation',
    titleAr: 'ملف الشرح التفصيلي الكامل',
    descriptionEn: 'Comprehensive bilingual documentation covering all 9 proposal sections, ERD, code, and SUS methodology.',
    descriptionAr: 'توثيق تفصيلي شامل لجميع أقسام المقترح الـ 9 وهيكلة قاعدة البيانات والأكواد.',
    mimeType: 'text/markdown;charset=utf-8',
    content: FULL_DOCUMENTATION_MD,
  },
  {
    id: 'summary-doc',
    filename: 'Project_Summary.md',
    pathInZip: 'docs/Project_Summary.md',
    language: 'markdown',
    category: 'documentation',
    titleEn: 'Concise Executive Summary',
    titleAr: 'ملف الشرح المختصر',
    descriptionEn: 'One-page executive summary highlighting goals, UCD methodology, deliverables, and outcomes.',
    descriptionAr: 'ملخص تنفيذي مختصر من صفحة واحدة يوضح الفكرة والمنهجية والمخرجات.',
    mimeType: 'text/markdown;charset=utf-8',
    content: CONCISE_SUMMARY_MD,
  },
];
