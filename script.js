/* ─── Custom Cursor ─────────────────────────────────────────────────── */
const cursorDot  = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
const cursorGlow = document.getElementById('cursorGlow');

let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;
let glowX  = 0, glowY  = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

/* Ring and glow lag behind for smoothness */
function animateCursor() {
  ringX += (mouseX - ringX) * 0.14;
  ringY += (mouseY - ringY) * 0.14;
  glowX += (mouseX - glowX) * 0.07;
  glowY += (mouseY - glowY) * 0.07;

  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  cursorGlow.style.left = glowX + 'px';
  cursorGlow.style.top  = glowY + 'px';

  requestAnimationFrame(animateCursor);
}
animateCursor();

/* Hover state on interactive elements */
const hoverTargets = 'a, button, .card, .cycle-tab, .acc-header, .cycle-card, input, .panel-close, .wf-chip, .footer-links a';
document.addEventListener('mouseover', e => {
  if (e.target.closest(hoverTargets)) document.body.classList.add('cursor-hover');
});
document.addEventListener('mouseout', e => {
  if (e.target.closest(hoverTargets)) document.body.classList.remove('cursor-hover');
});

/* Click burst */
document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
document.addEventListener('mouseup',   () => document.body.classList.remove('cursor-click'));

/* Hide when leaving window */
document.addEventListener('mouseleave', () => { cursorDot.style.opacity='0'; cursorRing.style.opacity='0'; cursorGlow.style.opacity='0'; });
document.addEventListener('mouseenter', () => { cursorDot.style.opacity='1'; cursorRing.style.opacity='1'; cursorGlow.style.opacity='1'; });

/* ─── Particle system ───────────────────────────────────────────────── */
const canvas = document.getElementById('particles');
const ctx    = canvas.getContext('2d');
let W = canvas.width  = window.innerWidth;
let H = canvas.height = window.innerHeight;
window.addEventListener('resize', () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; });

const particles = Array.from({ length: 90 }, makeParticle);
function makeParticle() {
  return { x: Math.random()*W, y: Math.random()*H, r: Math.random()*2+.5,
           vx: (Math.random()-.5)*.4, vy: (Math.random()-.5)*.4,
           alpha: Math.random()*.5+.15, color: ['180,77,255','217,102,255','255,68,204','139,43,226'][Math.floor(Math.random()*4)] };
}
function drawParticles() {
  ctx.clearRect(0,0,W,H);
  particles.forEach(p => { ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fillStyle=`rgba(${p.color},${p.alpha})`; ctx.fill(); });
  for (let i=0;i<particles.length;i++) for (let j=i+1;j<particles.length;j++) {
    const dx=particles[i].x-particles[j].x, dy=particles[i].y-particles[j].y, d=Math.sqrt(dx*dx+dy*dy);
    if(d<130){ ctx.beginPath(); ctx.moveTo(particles[i].x,particles[i].y); ctx.lineTo(particles[j].x,particles[j].y); ctx.strokeStyle=`rgba(180,77,255,${.12*(1-d/130)})`; ctx.lineWidth=.6; ctx.stroke(); }
  }
  particles.forEach(p => { p.x+=p.vx; p.y+=p.vy; if(p.x<0||p.x>W)p.vx*=-1; if(p.y<0||p.y>H)p.vy*=-1; });
  requestAnimationFrame(drawParticles);
}
drawParticles();

/* ─── Mouse parallax ────────────────────────────────────────────────── */
const orbs = document.querySelectorAll('.orb');
document.addEventListener('mousemove', e => {
  const cx=e.clientX/W-.5, cy=e.clientY/H-.5;
  orbs.forEach((o,i) => { const d=(i+1)*14; o.style.transform=`translate(${cx*d}px,${cy*d}px)`; });
});

/* ─── Scroll fade-in ────────────────────────────────────────────────── */
document.querySelectorAll('.card,.stat,.discover-left,.discover-right,.cta-inner,.edge-card,.vendor-item')
  .forEach(el => el.classList.add('fade-in'));
const observer = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);} }), { threshold:.15 });
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

/* ─── Navbar shrink ─────────────────────────────────────────────────── */
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  navbar.style.padding = window.scrollY>60 ? '.7rem 3rem' : '1.1rem 3rem';
  navbar.style.background = window.scrollY>60 ? 'rgba(13,0,20,.95)' : 'rgba(13,0,20,.7)';
});

/* ─── Marquee speed on hover ────────────────────────────────────────── */
const marqueeTrack = document.querySelector('.marquee-track');
marqueeTrack.addEventListener('mouseenter', () => marqueeTrack.style.animationDuration='20s');
marqueeTrack.addEventListener('mouseleave', () => marqueeTrack.style.animationDuration='10s');

/* ─── 3D Card Tilt + Holographic shine ──────────────────────────────── */
document.querySelectorAll('.card').forEach(card => {

  /* inject shine div */
  const shine = document.createElement('div');
  shine.className = 'shine';
  card.appendChild(shine);

  const MAX_TILT  = 12;   // degrees
  const MAX_LIFT  = 20;   // px translateZ

  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const cx   = rect.left + rect.width  / 2;
    const cy   = rect.top  + rect.height / 2;
    const dx   = (e.clientX - cx) / (rect.width  / 2);   // -1 to 1
    const dy   = (e.clientY - cy) / (rect.height / 2);

    const rotY =  dx * MAX_TILT;
    const rotX = -dy * MAX_TILT;

    card.style.transform =
      `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(${MAX_LIFT}px)`;

    /* holographic shine position (% inside card) */
    const mx = ((e.clientX - rect.left) / rect.width)  * 100;
    const my = ((e.clientY - rect.top)  / rect.height) * 100;
    card.style.setProperty('--mx', mx + '%');
    card.style.setProperty('--my', my + '%');
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform =
      'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    card.style.transition = 'transform .6s cubic-bezier(.23,1,.32,1), border-color .3s, box-shadow .3s';
    setTimeout(() => { card.style.transition = ''; }, 650);
  });
});


/* ══════════════════════════════════════════════════════════════════════
   CYCLE EXPLORER — DATA + LOGIC
   ══════════════════════════════════════════════════════════════════════ */

const CYCLE_DATA = {
  p2p: {
    label: 'Procure to Pay (P2P)',
    icon:  '🧾',
    workflows: [
      {
        name: 'Invoice Processing Automation', stage: 'Invoice',
        tooltip: 'Invoices from any source are captured via AI OCR, validated against PO and vendor master, then automatically routed to the right approver for 3-way match or payment release.',
        companies: ['Peakflo','HighRadius','Stampli','Basware','Aspire','Neoflo','Medius'],
        steps: ['Invoices received via mail / portals / EDI / upload','AI OCR extracts all data','Validates against PO and vendor master','Automatically sends invoice to correct approver','Approves 3-way match or releases payment']
      },
      {
        name: '3-Way Matching & Exception Handling', stage: 'Invoice',
        tooltip: 'PO, GRN, and invoice are compared automatically. Matches within threshold are auto-approved; mismatches trigger agentic AI that contacts the vendor, with complex cases escalated to humans.',
        companies: ['Peakflo','HighRadius','Coupa','SAP Ariba','Neoflo'],
        steps: ['Pull PO, GRN, invoice for same transaction','Compare all three documents','Auto-approve if error is within threshold','Agentic AI checks ERP history, contacts vendor on mismatch','Complex errors escalated to human team']
      },
      {
        name: 'Payment Execution & Scheduling', stage: 'Pay',
        tooltip: 'Approved invoices are batched, the optimal payment rail is selected, payments are scheduled by due date, released after review, and confirmed to the vendor with ERP posting.',
        companies: ['Peakflo','Tipalti','Aspire','Airwallex','Ramp','Nium','Coupa Pay'],
        steps: ['Approved invoices grouped into payment batch','Payment rail / channel selected','Schedule payment deadline','Review and release batch','Confirm to vendor and post to ERP']
      },
      {
        name: 'Purchase Requisition', stage: 'Procure',
        tooltip: 'Employees submit purchase requests that are routed through approval workflows before a PO is raised, ensuring spend is authorized before commitment.',
        companies: ['Neoflo','Ramp','Coupa','SAP Ariba'],
        steps: []
      },
      {
        name: 'PO Creation', stage: 'Procure',
        tooltip: 'Approved requisitions are automatically converted into purchase orders with correct line items, pricing, and vendor details synced to the ERP.',
        companies: ['Peakflo','Ramp','Tipalti','Coupa','Basware'],
        steps: []
      },
      {
        name: 'AI Invoice Capture / OCR', stage: 'Invoice Intake',
        tooltip: 'AI reads and extracts structured data from invoices received via email, WhatsApp, portal upload, or EDI — regardless of format or layout.',
        companies: ['Peakflo','Tipalti','Coupa','Stampli','Volopay'],
        steps: []
      },
      {
        name: 'Agentic Exception Resolution', stage: 'Invoice',
        tooltip: 'AI agents autonomously investigate invoice exceptions by querying ERP history and contacting vendors, resolving most issues without human intervention.',
        companies: ['Peakflo','Aspire','Coupa'],
        steps: []
      },
      {
        name: 'GL Coding (Expense Classification)', stage: 'Invoice',
        tooltip: 'AI automatically assigns correct general ledger codes to each invoice line item based on spend category, vendor, and historical patterns.',
        companies: ['Aspire','Ramp','Stampli','Medius'],
        steps: []
      },
      {
        name: 'Approval Workflow Engine', stage: 'Approve',
        tooltip: 'Configurable multi-level approval rules route invoices and POs to the right stakeholders based on amount, department, vendor, or spend category.',
        companies: ['Ramp','Aspire','Peakflo'],
        steps: []
      },
      {
        name: 'Supplier / Vendor Self-Service Portal', stage: 'Vendor',
        tooltip: 'Vendors submit invoices, check payment status, and update their details through a dedicated portal — reducing inbound queries to AP teams.',
        companies: ['Coupa','Basware','Peakflo'],
        steps: []
      },
      {
        name: 'Vendor / Supplier Onboarding', stage: 'Vendor',
        tooltip: 'New vendors are onboarded with automated data collection, tax form validation, bank detail verification, and ERP master data creation.',
        companies: ['Peakflo','Coupa','SAP Ariba'],
        steps: []
      },
      {
        name: 'Contract Management', stage: 'Sourcing',
        tooltip: 'Supplier contracts are stored, tracked for renewal dates, and linked to POs and invoices to ensure spend stays within agreed commercial terms.',
        companies: ['Coupa','SAP Ariba'],
        steps: []
      },
      {
        name: 'GRN (Goods Receipt Note)', stage: 'Receive',
        tooltip: 'Goods receipt is recorded against the PO when delivery occurs, enabling accurate 3-way matching between PO, GRN, and vendor invoice.',
        companies: ['Basware','Coupa'],
        steps: []
      },
      {
        name: 'Early Payment', stage: 'Pay',
        tooltip: 'Vendors are offered the option to receive payment ahead of due date in exchange for a discount, improving supplier cash flow and capturing savings.',
        companies: ['Basware','Coupa','HighRadius'],
        steps: []
      },
      {
        name: 'AI Inbox / Email Automation', stage: 'Invoice Intake',
        tooltip: 'AI monitors the AP inbox, extracts invoice attachments, classifies emails by type, and triggers the correct downstream workflow without manual sorting.',
        companies: ['Peakflo','Stampli','Medius'],
        steps: []
      }
    ]
  },
  o2c: {
    label: 'Order to Cash (O2C)',
    icon:  '💰',
    workflows: [
      {
        name: 'Cash Application', stage: 'Collect',
        tooltip: 'AI reads incoming payments from bank, email, and EDI, matches each payment to the correct open invoice, and posts to ERP — handling partial, over, and under-payments automatically.',
        companies: ['HighRadius','Billtrust','Esker','Peakflo','YayPay'],
        steps: ['Payment lands in bank account','AI reads emails, EDI, lockbox file','Matches payment amount to invoice','Handles over-payment, under-payment, partial payments','Posts matched payment to ERP and closes invoice']
      },
      {
        name: 'Billing & Invoice Generation', stage: 'Bill',
        tooltip: 'Orders automatically trigger invoice creation, delivered via the customer\'s preferred channel with embedded payment links and automated follow-up reminders.',
        companies: ['Aspire','Peakflo','Chargebee','Stripe','Esker','HighRadius'],
        steps: ['Order triggers automatic invoice creation','System generates correct invoice','Delivers via customer preferred channel','Payment links embedded in invoice','System tracks payment status and sends reminders']
      },
      {
        name: 'Collection Management & Dunning', stage: 'Collect',
        tooltip: 'AI scores overdue invoices by risk and priority, sends multi-channel reminders, logs all interactions to ERP, and pauses dunning when a dispute is raised.',
        companies: ['Peakflo','HighRadius','Gaviti','YayPay'],
        steps: ['AI scores each overdue invoice by risk and priority','Automated reminders sent on schedule','AI generates calls / SMS / email sequences logged to ERP','Customer promise-to-pay tracked and followed up','Disputes raised pause dunning and route to manual review']
      },
      {
        name: 'Credit Risk Management', stage: 'Credit',
        tooltip: 'AI evaluates new customers for credit limits using historical payment data and external scores, with continuous monitoring and auto-holds if limits are breached.',
        companies: ['HighRadius','Sidetrade','Creditsafe','Esker'],
        steps: ['New customer applies for credit','System collects previous payment history','AI calculates credit score','System continuously monitors customer credit health','Auto-hold placed on orders if credit limit exceeded']
      },
      {
        name: 'Deduction & Dispute Management', stage: 'Dispute',
        tooltip: 'When customers short-pay, AI identifies the deduction type from remittance data, routes it to the right team, and tracks resolution through to close.',
        companies: ['Billtrust','Peakflo','Esker','ModelN','HighRadius'],
        steps: ['Customer pays less than invoiced amount','AI identifies deduction type from remittance data and history','Routes issue to correct team','Team investigates and resolves deduction','Issue closed and ERP updated']
      },
      {
        name: 'AI Voice Agent', stage: 'Collect',
        tooltip: 'Humanlike AI voice agents call customers about overdue invoices, retain conversation memory, and update the ERP with outcomes in real time — available 24/7.',
        companies: ['Peakflo'],
        steps: []
      },
      {
        name: 'EIPP (Electronic Invoice Presentment & Payment)', stage: 'Bill',
        tooltip: 'Invoices are presented to customers electronically through a self-service portal where they can view, dispute, and pay invoices online in one place.',
        companies: ['Coupa','Peakflo','Tipalti'],
        steps: []
      },
      {
        name: 'Payment Link & Online Payment Acceptance', stage: 'Pay',
        tooltip: 'Customers receive unique payment links embedded in invoices and reminders, enabling instant online payment without logging into a portal.',
        companies: ['Peakflo'],
        steps: []
      }
    ]
  },
  r2r: {
    label: 'Record to Report (R2R)',
    icon:  '📊',
    workflows: [
      {
        name: 'Bank Account Reconciliation', stage: 'Reconcile',
        tooltip: 'ERP pulls daily bank feeds and AI matches each transaction against accounting records. Unmatched items are flagged for review and a clean reconciliation report is generated.',
        companies: ['HighRadius','Aspire','Blackline','Neoflo','Xero','Netsuite','Ramp','Tipalti'],
        steps: ['ERP automatically receives daily bank transactions','AI compares bank transaction against company accounting records','Unmatched items flagged for review','Finance team investigates and fixes discrepancies','System generates reconciliation report']
      },
      {
        name: 'Financial Close Automation', stage: 'Close',
        tooltip: 'AI collects financial data, posts journal entries, processes prepayments, eliminates intercompany balances, and generates a trial balance — closing books in days, not weeks.',
        companies: ['HighRadius','Blackline','Peakflo','Neoflo','FloQast','Trintech'],
        steps: ['AI automatically collects all financial data','System creates accounting journal entries automatically','Prepayments and accruals processed','Intercompany balances matched and eliminated','Trial balance generated and reviewed by controller','Actual vs budget comparison for CFO commentary']
      },
      {
        name: 'Spend Analytics & Reporting', stage: 'Report',
        tooltip: 'All company expenditure is consolidated, categorised by AI, compared on dashboards, and suspicious spend is flagged — with CFO-ready reports generated automatically.',
        companies: ['HighRadius','Blackline','Peakflo','Neoflo','FloQast','Trintech','Ramp','Coupa','Basware'],
        steps: ['System collects all expenditure in one place','AI organises expenses into categories','Dashboard comparisons built automatically','AI detects suspicious or anomalous expenses','Report generated automatically for CFO review']
      },
      {
        name: 'Financial Close Management', stage: 'Close',
        tooltip: 'Orchestrates the month-end close checklist, assigns tasks to team members, tracks completion status, and provides real-time visibility into close progress.',
        companies: ['HighRadius'],
        steps: []
      },
      {
        name: 'Audit Trail & SOX Compliance', stage: 'Compliance',
        tooltip: 'Every financial transaction, approval, and change is logged with timestamps and user details to support SOX compliance, internal audits, and external reviews.',
        companies: ['Ramp','HighRadius','Basware','Tipalti','Coupa'],
        steps: []
      },
      {
        name: 'ERP Integration & Sync', stage: 'Integration',
        tooltip: 'Bi-directional sync between the finance platform and ERP ensures data consistency across NetSuite, Xero, QuickBooks, SAP, and others without manual re-entry.',
        companies: ['Aspire','Ramp','Coupa','Stampli','Netsuite','Volopay'],
        steps: []
      }
    ]
  }
};

/* ── Build company → workflows map ───────────────────────────────────── */
function buildCompanyMap(cycleKey) {
  const map = {};
  CYCLE_DATA[cycleKey].workflows.forEach(wf => {
    wf.companies.forEach(co => {
      if (!map[co]) map[co] = [];
      map[co].push(wf.name);
    });
  });
  return map;
}

/* ── Render Companies Tab ─────────────────────────────────────────────── */
function renderCompanies(cycleKey) {
  const map = buildCompanyMap(cycleKey);
  const sorted = Object.entries(map).sort((a,b) => b[1].length - a[1].length);
  const container = document.getElementById('companies-accordion');
  container.innerHTML = '';

  sorted.forEach(([company, workflows]) => {
    const isNeoflo = company === 'Neoflo';
    const row = document.createElement('div');
    row.className = 'acc-row';
    row.innerHTML = `
      <div class="acc-header company-header">
        <span class="acc-name${isNeoflo ? ' neoflo-name' : ''}">${isNeoflo ? '⭐ ' : ''}${company}</span>
        <span class="acc-badge badge-count">${workflows.length} workflow${workflows.length>1?'s':''}</span>
        <span class="acc-chevron">▼</span>
      </div>
      <div class="acc-body">
        <div class="body-section-label">Workflows Covered</div>
        <div class="workflow-chips">
          ${workflows.map(w => `<span class="wf-chip">${w}</span>`).join('')}
        </div>
      </div>`;
    row.querySelector('.acc-header').addEventListener('click', () => toggleRow(row));
    container.appendChild(row);
  });
}

/* ── Render Workflows Tab ─────────────────────────────────────────────── */
function renderWorkflows(cycleKey) {
  const workflows = CYCLE_DATA[cycleKey].workflows;
  const container = document.getElementById('workflow-accordion');
  container.innerHTML = '';

  workflows.forEach(wf => {
    const row = document.createElement('div');
    row.className = 'acc-row';

    const stepsHTML = wf.steps.length
      ? `<div class="body-section-label" style="margin-top:1.2rem">Workflow Steps</div>
         <table class="steps-table">
           <thead><tr><th>#</th><th>Step</th></tr></thead>
           <tbody>${wf.steps.map((s,i)=>`<tr><td class="step-num">0${i+1}</td><td>${s}</td></tr>`).join('')}</tbody>
         </table>`
      : '';

    const pillsHTML = wf.companies.map(c =>
      `<span class="company-pill${c==='Neoflo'?' highlight-neoflo':''}">${c==='Neoflo'?'⭐ ':''}${c}</span>`
    ).join('');

    row.innerHTML = `
      <div class="acc-header workflow-header">
        <span class="acc-name">${wf.name}</span>
        <span class="acc-badge badge-stage">${wf.stage}</span>
        <span class="acc-badge badge-count">${wf.companies.length} compan${wf.companies.length>1?'ies':'y'}</span>
        <span class="acc-chevron">▼</span>
      </div>
      <div class="acc-body">
        <div class="body-section-label">Companies Supporting This Workflow</div>
        <div class="company-pills">${pillsHTML}</div>
        ${stepsHTML}
      </div>`;
    row.querySelector('.acc-header').addEventListener('click', () => toggleRow(row));
    container.appendChild(row);
  });
}

/* ── Toggle accordion row ─────────────────────────────────────────────── */
function toggleRow(row) {
  const isOpen = row.classList.contains('open');
  // close siblings
  row.closest('.accordion-table').querySelectorAll('.acc-row.open').forEach(r => r.classList.remove('open'));
  if (!isOpen) row.classList.add('open');
}

/* ── Panel open/close ─────────────────────────────────────────────────── */
let activeCycle = null;

function openPanel(cycleKey) {
  activeCycle = cycleKey;
  const data = CYCLE_DATA[cycleKey];

  document.getElementById('panel-icon').textContent  = data.icon;
  document.getElementById('panel-title').textContent = data.label;

  renderCompanies(cycleKey);
  renderWorkflows(cycleKey);

  // reset tabs
  document.querySelectorAll('.cycle-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelector('.cycle-tab[data-tab="companies"]').classList.add('active');
  document.getElementById('tab-companies').classList.add('active');

  const panel = document.getElementById('cycle-panel');
  panel.classList.remove('hidden');
  setTimeout(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
}

function closePanel() {
  document.getElementById('cycle-panel').classList.add('hidden');
  document.querySelectorAll('.cycle-card').forEach(c => c.classList.remove('active-card'));
  activeCycle = null;
}

/* ── Card click handlers ──────────────────────────────────────────────── */
document.querySelectorAll('.cycle-card').forEach(card => {
  card.addEventListener('click', () => {
    const key = card.dataset.cycle;
    if (activeCycle === key) { closePanel(); return; }
    document.querySelectorAll('.cycle-card').forEach(c => c.classList.remove('active-card'));
    card.classList.add('active-card');
    openPanel(key);
  });
});

/* ── Tab switch ───────────────────────────────────────────────────────── */
document.querySelectorAll('.cycle-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.cycle-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
  });
});

/* ── Close button ─────────────────────────────────────────────────────── */
document.getElementById('panel-close').addEventListener('click', closePanel);

/* ── Chart tab switcher ───────────────────────────────────────────────── */
document.querySelectorAll('.chart-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.chart-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.chart-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('panel-' + btn.dataset.chart).classList.add('active');
  });
});


/* ══════════════════════════════════════════════════════════════════════
   WORKFLOW TOOLTIP
   ══════════════════════════════════════════════════════════════════════ */

const tooltip      = document.getElementById('wf-tooltip');
const tooltipTitle = document.getElementById('wf-tooltip-title');
const tooltipBody  = document.getElementById('wf-tooltip-body');
const OFFSET_X = 18, OFFSET_Y = 12;

function showTooltip(e, name, text) {
  tooltipTitle.textContent = name;
  tooltipBody.textContent  = text;
  tooltip.classList.remove('hidden');
  positionTooltip(e);
}

function positionTooltip(e) {
  let x = e.clientX + OFFSET_X;
  let y = e.clientY + OFFSET_Y;
  const tw = tooltip.offsetWidth  || 280;
  const th = tooltip.offsetHeight || 100;
  if (x + tw > window.innerWidth  - 12) x = e.clientX - tw - OFFSET_X;
  if (y + th > window.innerHeight - 12) y = e.clientY - th - OFFSET_Y;
  tooltip.style.left = x + 'px';
  tooltip.style.top  = y + 'px';
}

function hideTooltip() {
  tooltip.classList.add('hidden');
}

/* Attach tooltip to workflow accordion name cells after render */
function attachTooltips(cycleKey) {
  const wfMap = {};
  CYCLE_DATA[cycleKey].workflows.forEach(wf => { wfMap[wf.name] = wf.tooltip; });

  document.querySelectorAll('#workflow-accordion .acc-name').forEach(el => {
    const tip = wfMap[el.textContent.trim()];
    if (!tip) return;
    el.classList.add('has-tooltip');
    el.addEventListener('mouseenter', e => showTooltip(e, el.textContent.trim(), tip));
    el.addEventListener('mousemove',  positionTooltip);
    el.addEventListener('mouseleave', hideTooltip);
  });

  /* Also show tooltip on workflow chips inside the Companies tab */
  document.querySelectorAll('#companies-accordion .wf-chip').forEach(el => {
    const tip = wfMap[el.textContent.trim()];
    if (!tip) return;
    el.classList.add('has-tooltip');
    el.addEventListener('mouseenter', e => showTooltip(e, el.textContent.trim(), tip));
    el.addEventListener('mousemove',  positionTooltip);
    el.addEventListener('mouseleave', hideTooltip);
  });
}

/* Hook into tab switch to re-attach after render */
const _origOpenPanel = openPanel;
// Override renderWorkflows to attach tooltips after build
const _origRenderWorkflows = renderWorkflows;
window.renderWorkflows = function(cycleKey) {
  _origRenderWorkflows(cycleKey);
};

/* Patch openPanel to attach tooltips after both tabs are rendered */
document.querySelectorAll('.cycle-card').forEach(card => {
  card.addEventListener('click', () => {
    const key = card.dataset.cycle;
    setTimeout(() => attachTooltips(key), 50);
  });
});

/* ══════════════════════════════════════════════════════════════════════
   COMPETITOR CHARTS
   ══════════════════════════════════════════════════════════════════════ */

Chart.defaults.color = 'rgba(240,230,255,.55)';
Chart.defaults.font.family = "'Segoe UI', system-ui, sans-serif";

const C = {
  neoflo:     'rgba(180,77,255,1)',
  ramp:       'rgba(255,68,204,1)',
  peakflo:    'rgba(99,179,255,1)',
  highradius: 'rgba(255,180,50,1)',
  coupa:      'rgba(80,220,160,1)',
  others:     'rgba(160,120,255,.85)',
};
const fade = (col, a) => col.replace(/[\d.]+\)$/, `${a})`);

/* shared tooltip style */
const tipStyle = {
  backgroundColor: 'rgba(13,0,20,.92)',
  borderColor: 'rgba(180,77,255,.4)',
  borderWidth: 1,
  titleColor: '#d966ff',
  bodyColor: 'rgba(240,230,255,.8)',
  padding: 12,
};

/* ── 1. RADAR CHART ─────────────────────────────────────────────────── */
const radarLabels = ['P2P Automation','O2C Management','R2R Coverage','Exception Handling','Managed Service','AI Depth','Geographic Reach'];
const radarDatasets = [
  { label:'Neoflo',     data:[8,7,8,10,10,8,8], color: C.neoflo     },
  { label:'Ramp',       data:[6,2,3,5,2,10,5],  color: C.ramp       },
  { label:'Peakflo',    data:[9,9,5,6,2,8,9],   color: C.peakflo    },
  { label:'HighRadius', data:[5,10,9,7,3,9,7],  color: C.highradius },
];

const legendRow = document.getElementById('radar-legend');
radarDatasets.forEach(d => {
  legendRow.innerHTML += `<div class="legend-item"><span class="legend-dot" style="background:${d.color};color:${d.color}"></span>${d.label}</div>`;
});

new Chart(document.getElementById('radarChart'), {
  type: 'radar',
  data: {
    labels: radarLabels,
    datasets: radarDatasets.map(d => ({
      label: d.label,
      data: d.data,
      backgroundColor: fade(d.color, 0.12),
      borderColor: d.color,
      borderWidth: d.label === 'Neoflo' ? 2.5 : 1.5,
      pointBackgroundColor: d.color,
      pointBorderColor: '#0d0014',
      pointRadius: d.label === 'Neoflo' ? 5 : 3.5,
      pointHoverRadius: 7,
    }))
  },
  options: {
    responsive: true,
    animation: { duration: 1200, easing: 'easeOutQuart' },
    scales: {
      r: {
        min: 0, max: 10,
        ticks: { stepSize: 2, backdropColor: 'transparent', color: 'rgba(240,230,255,.35)', font: { size: 10 } },
        grid:        { color: 'rgba(180,77,255,.15)' },
        angleLines:  { color: 'rgba(180,77,255,.15)' },
        pointLabels: { color: 'rgba(240,230,255,.75)', font: { size: 11, weight: '600' } },
      }
    },
    plugins: {
      legend: { display: false },
      tooltip: { ...tipStyle, callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw}/10` } }
    }
  }
});

/* ── 2. STACKED BAR CHART ───────────────────────────────────────────── */
const barCompanies = ['Peakflo','Coupa','HighRadius','Ramp','Aspire','Tipalti','Basware','Neoflo','SAP Ariba','Stampli','Esker','Blackline','Medius'];
const barP2P = [10,11,3,4,5,4,5,3,5,4,0,0,3];
const barO2C = [7,1,5,0,1,1,0,0,0,0,4,0,0];
const barR2R = [2,3,5,4,1,2,2,3,0,1,0,3,0];

new Chart(document.getElementById('barChart'), {
  type: 'bar',
  data: {
    labels: barCompanies,
    datasets: [
      { label:'P2P', data: barP2P, backgroundColor: 'rgba(180,77,255,.85)', borderRadius: 4, borderSkipped: false },
      { label:'O2C', data: barO2C, backgroundColor: 'rgba(255,68,204,.8)',  borderRadius: 4, borderSkipped: false },
      { label:'R2R', data: barR2R, backgroundColor: 'rgba(99,179,255,.8)',  borderRadius: 4, borderSkipped: false },
    ]
  },
  options: {
    responsive: true,
    animation: { duration: 1200, easing: 'easeOutQuart' },
    indexAxis: 'y',
    scales: {
      x: {
        stacked: true,
        grid: { color: 'rgba(180,77,255,.1)' },
        ticks: { color: 'rgba(240,230,255,.5)', font: { size: 11 } },
        title: { display: true, text: 'Total Workflows Covered', color: 'rgba(240,230,255,.4)', font: { size: 11 } }
      },
      y: {
        stacked: true,
        grid: { color: 'rgba(180,77,255,.08)' },
        ticks: {
          color: ctx => ctx.tick.label === 'Neoflo' ? '#d966ff' : 'rgba(240,230,255,.7)',
          font:  ctx => ({ size: 11, weight: ctx.tick.label === 'Neoflo' ? '800' : '400' }),
        }
      }
    },
    plugins: {
      legend: { labels: { color: 'rgba(240,230,255,.7)', usePointStyle: true, pointStyleWidth: 10, padding: 20 } },
      tooltip: tipStyle
    }
  }
});

/* ── 3. BUBBLE CHART — Market Position ──────────────────────────────── */
const bubblePoints = [
  { label:'Neoflo',     x:10, y:6,  r:7,  color: C.neoflo     },
  { label:'Ramp',       x:2,  y:8,  r:18, color: C.ramp       },
  { label:'Peakflo',    x:2,  y:19, r:8,  color: C.peakflo    },
  { label:'HighRadius', x:3,  y:13, r:14, color: C.highradius },
  { label:'Coupa',      x:3,  y:15, r:16, color: C.coupa      },
  { label:'SAP Ariba',  x:2,  y:5,  r:15, color: C.others     },
  { label:'Aspire',     x:4,  y:7,  r:6,  color: C.others     },
  { label:'Tipalti',    x:2,  y:7,  r:9,  color: C.others     },
  { label:'Basware',    x:2,  y:7,  r:8,  color: C.others     },
  { label:'Blackline',  x:2,  y:3,  r:10, color: C.others     },
];

new Chart(document.getElementById('bubbleChart'), {
  type: 'bubble',
  data: {
    datasets: bubblePoints.map(p => ({
      label: p.label,
      data: [{ x: p.x, y: p.y, r: p.r }],
      backgroundColor: fade(p.color, p.label === 'Neoflo' ? 0.35 : 0.2),
      borderColor: p.color,
      borderWidth: p.label === 'Neoflo' ? 2.5 : 1.5,
    }))
  },
  options: {
    responsive: true,
    animation: { duration: 1400, easing: 'easeOutElastic' },
    scales: {
      x: {
        min: 0, max: 12,
        grid: { color: 'rgba(180,77,255,.1)' },
        ticks: { color: 'rgba(240,230,255,.5)', stepSize: 2 },
        title: { display: true, text: '← SaaS Tool       Managed Service →', color: 'rgba(240,230,255,.45)', font: { size: 11 } }
      },
      y: {
        min: 0, max: 24,
        grid: { color: 'rgba(180,77,255,.1)' },
        ticks: { color: 'rgba(240,230,255,.5)', stepSize: 4 },
        title: { display: true, text: 'Workflow Breadth', color: 'rgba(240,230,255,.45)', font: { size: 11 } }
      }
    },
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: 'rgba(240,230,255,.7)', usePointStyle: true, pointStyleWidth: 10, padding: 14, font: { size: 11 },
          generateLabels: chart => chart.data.datasets.map((ds, i) => ({
            text: ds.label, fillStyle: ds.backgroundColor, strokeStyle: ds.borderColor,
            lineWidth: ds.borderWidth, hidden: false, index: i,
          }))
        }
      },
      tooltip: {
        ...tipStyle,
        callbacks: {
          title: ctx => ctx[0].dataset.label,
          label: ctx => [` Managed-service: ${ctx.raw.x}/10`, ` Workflow breadth: ${ctx.raw.y}`, ` Market scale: ${ctx.raw.r}/18`]
        }
      }
    }
  }
});

/* Re-attach on tab switch (Companies tab has wf-chips that also need tooltips) */
document.querySelectorAll('.cycle-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    if (activeCycle) setTimeout(() => attachTooltips(activeCycle), 50);
  });
});
