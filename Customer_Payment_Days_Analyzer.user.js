// ==UserScript==
// @name         Agees Customer Payment Days Analyzer
// @namespace    https://www.ageesdatacenter.com/gtn/
// @version      1.1.0
// @description  Fetch invoice payments & PDC cheques, analyze customer payment days with animated modal, custom inv mapping, 3 status tables, and A4 PDF print
// @match        https://www.ageesdatacenter.com/gtn/reports/invoice/invoicelistall_payments.php*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const PAYMENTS_URL = 'https://www.ageesdatacenter.com/gtn/reports/invoice/invoicelistall_payments.php?f=2022-01-01&&t=2050-01-01';
    const PDC_URL = 'https://www.ageesdatacenter.com/gtn/reports/financial/custpostdatecheque.php?f=2026-12-30&&t=2050-01-01';

    // =========================================================================
    //  SYSTEM INV #  -->  OLD/REAL INV # MAPPING
    //  උදාහරණ: '123': '5487'  (මෙතනට ඔයාගේ අදාළ Inv. nos tika add කරන්න)
    // =========================================================================
    const INVOICE_NO_MAP = {
        '123': '5487',
        // '124': '5488',
        // '125': '5489',
    };

    const state = {
        rows: [],
        pdcMapByKey: new Map(),
        pdcMapByCheque: new Map(),
        customers: [],
        selectedCustomer: '',
        loaded: false
    };

    // ---------------- Styles & Animations ----------------
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pdaBackdropIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        @keyframes pdaBackdropOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
        @keyframes pdaModalIn {
            from { opacity: 0; transform: translateY(22px) scale(0.96); }
            to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes pdaModalOut {
            from { opacity: 1; transform: translateY(0) scale(1); }
            to { opacity: 0; transform: translateY(16px) scale(0.96); }
        }
        @keyframes pdaPanelIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        #pda-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.62);
            backdrop-filter: blur(3px);
            z-index: 99999;
            display: none;
            align-items: center;
            justify-content: center;
            padding: 18px;
        }
        #pda-backdrop.pda-open {
            display: flex;
            animation: pdaBackdropIn 0.26s ease forwards;
        }
        #pda-backdrop.pda-closing {
            display: flex;
            animation: pdaBackdropOut 0.24s ease forwards;
        }

        #pda-modal {
            width: 100%;
            max-width: 1300px;
            max-height: 92vh;
            background: #ffffff;
            border-radius: 12px;
            box-shadow: 0 24px 60px rgba(0, 0, 0, 0.32);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }
        #pda-backdrop.pda-open #pda-modal {
            animation: pdaModalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        #pda-backdrop.pda-closing #pda-modal {
            animation: pdaModalOut 0.22s ease forwards;
        }

        .pda-header {
            background: linear-gradient(135deg, #0f172a, #1e3a8a);
            color: #fff;
            padding: 13px 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
        }
        .pda-header h5 {
            margin: 0;
            font-size: 16px;
            font-weight: 700;
            letter-spacing: 0.2px;
        }
        .pda-header-actions {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .pda-print-btn {
            background: #10b981;
            color: #fff;
            border: none;
            border-radius: 8px;
            padding: 6px 12px;
            font-size: 12.5px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.18s ease, transform 0.15s ease;
        }
        .pda-print-btn:hover {
            background: #059669;
            transform: translateY(-1px);
        }
        .pda-close-btn {
            background: rgba(255, 255, 255, 0.14);
            color: #fff;
            border: 1px solid rgba(255, 255, 255, 0.25);
            border-radius: 8px;
            width: 34px;
            height: 34px;
            font-size: 18px;
            line-height: 1;
            cursor: pointer;
            transition: transform 0.18s ease, background 0.18s ease;
        }
        .pda-close-btn:hover {
            background: rgba(239, 68, 68, 0.85);
            transform: rotate(90deg);
        }

        .pda-body {
            padding: 18px 20px;
            overflow-y: auto;
            flex: 1;
        }
        .pda-animate-panel {
            animation: pdaPanelIn 0.32s ease both;
        }

        /* Single Searchable Combobox */
        .pda-controls {
            display: flex;
            gap: 12px;
            align-items: flex-end;
            margin-bottom: 16px;
            flex-wrap: wrap;
        }
        .pda-combo-wrap {
            position: relative;
            flex: 1;
            min-width: 280px;
        }
        .pda-combo-wrap label {
            display: block;
            font-size: 12px;
            font-weight: 700;
            color: #334155;
            margin-bottom: 5px;
        }
        .pda-combo-input {
            width: 100%;
            height: 39px;
            border: 1.5px solid #cbd5e1;
            border-radius: 8px;
            padding: 0 34px 0 12px;
            font-size: 13.5px;
            background: #f8fafc;
            outline: none;
            transition: border-color 0.18s ease, box-shadow 0.18s ease;
        }
        .pda-combo-input:focus {
            border-color: #2563eb;
            background: #ffffff;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
        }
        .pda-combo-clear {
            position: absolute;
            right: 8px;
            bottom: 7px;
            border: none;
            background: transparent;
            color: #64748b;
            font-size: 16px;
            cursor: pointer;
            display: none;
            padding: 2px 6px;
        }
        .pda-combo-clear:hover { color: #ef4444; }
        .pda-combo-list {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            margin-top: 4px;
            max-height: 260px;
            overflow-y: auto;
            background: #ffffff;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
            box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);
            z-index: 100001;
            display: none;
        }
        .pda-combo-item {
            padding: 8px 12px;
            font-size: 13px;
            color: #1e293b;
            cursor: pointer;
            border-bottom: 1px solid #f1f5f9;
        }
        .pda-combo-item:last-child { border-bottom: none; }
        .pda-combo-item:hover,
        .pda-combo-item.pda-active {
            background: #eff6ff;
            color: #1d4ed8;
            font-weight: 600;
        }
        .pda-combo-empty {
            padding: 10px 12px;
            font-size: 12.5px;
            color: #64748b;
            text-align: center;
        }

        /* Print Header (visible only when printing) */
        .pda-print-title {
            display: none;
            margin-bottom: 12px;
            border-bottom: 2px solid #0f172a;
            padding-bottom: 8px;
        }
        .pda-print-title h4 { margin: 0 0 4px; font-size: 16px; color: #0f172a; }
        .pda-print-title p { margin: 0; font-size: 12px; color: #475569; }

        /* KPIs */
        .pda-kpis {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
            gap: 10px;
            margin-bottom: 16px;
        }
        .pda-kpi {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-left: 4px solid #2563eb;
            border-radius: 8px;
            padding: 10px 12px;
        }
        .pda-kpi .k-label { font-size: 10.5px; color: #64748b; text-transform: uppercase; font-weight: 700; }
        .pda-kpi .k-val { font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 2px; }

        /* Section Cards for 3 Tables */
        .pda-section {
            margin-bottom: 20px;
            border-radius: 10px;
            overflow: hidden;
            border: 1px solid #e2e8f0;
        }
        .pda-section-head {
            padding: 9px 14px;
            font-size: 13px;
            font-weight: 800;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .pda-sec-paid .pda-section-head {
            background: #bbf7d0;
            color: #14532d;
            border-bottom: 1px solid #86efac;
        }
        .pda-sec-part .pda-section-head {
            background: #fef08a;
            color: #713f12;
            border-bottom: 1px solid #fde047;
        }
        .pda-sec-unpaid .pda-section-head {
            background: #fecaca;
            color: #7f1d1d;
            border-bottom: 1px solid #fca5a5;
        }

        /* Row Colors */
        .pda-inv-paid { background: #dcfce7 !important; font-weight: 700; }
        .pda-sub-paid { background: #f0fdf4 !important; color: #166534; font-size: 12.2px; }

        .pda-inv-part { background: #fef9c3 !important; font-weight: 700; }
        .pda-sub-part { background: #fefce8 !important; color: #854d0e; font-size: 12.2px; }

        .pda-inv-unpaid { background: #fee2e2 !important; font-weight: 700; }

        .pda-sub-row td:first-child {
            padding-left: 24px;
            opacity: 0.85;
        }
        .pda-badge-paid {
            background: #16a34a;
            color: #fff;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 10.5px;
            font-weight: 700;
        }
        .pda-badge-part {
            background: #ca8a04;
            color: #fff;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 10.5px;
            font-weight: 700;
        }
        .pda-badge-unpaid {
            background: #dc2626;
            color: #fff;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 10.5px;
            font-weight: 700;
        }
        .pda-pdc-flag {
            background: #dbeafe;
            color: #1d4ed8;
            font-size: 10px;
            font-weight: 700;
            padding: 1px 5px;
            border-radius: 4px;
            margin-left: 4px;
        }
        .pda-mapped-tag {
            font-size: 10px;
            color: #475569;
            font-weight: 500;
            display: block;
        }
        .pda-loading {
            text-align: center;
            padding: 40px 16px;
            color: #334155;
            font-weight: 600;
        }

        /* A4 PDF Print Styles */
        @page {
            size: A4 portrait;
            margin: 10mm;
        }
        @media print {
            body * {
                visibility: hidden !important;
            }
            #pda-backdrop,
            #pda-backdrop * {
                visibility: visible !important;
            }
            #pda-backdrop {
                position: static !important;
                display: block !important;
                background: #ffffff !important;
                backdrop-filter: none !important;
                padding: 0 !important;
                animation: none !important;
            }
            #pda-modal {
                position: static !important;
                max-width: 100% !important;
                max-height: none !important;
                box-shadow: none !important;
                border-radius: 0 !important;
                overflow: visible !important;
                animation: none !important;
            }
            .pda-header,
            .pda-controls {
                display: none !important;
            }
            .pda-body {
                padding: 0 !important;
                overflow: visible !important;
            }
            .pda-print-title {
                display: block !important;
            }
            .pda-section {
                break-inside: auto;
                page-break-inside: auto;
                margin-bottom: 12px !important;
            }
            tr {
                break-inside: avoid;
                page-break-inside: avoid;
            }
            table th, table td {
                font-size: 9.5px !important;
                padding: 3px 5px !important;
            }
            * {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }
        }
    `;
    document.head.appendChild(style);

    // ---------------- Helpers ----------------
    function parseNum(text) {
        if (!text) return 0;
        const cleaned = String(text).replace(/,/g, '').replace(/[^\d.-]/g, '');
        const n = parseFloat(cleaned);
        return Number.isFinite(n) ? n : 0;
    }

    function formatMoney(num) {
        return Number(num || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function stripRep(rawCustomer) {
        return String(rawCustomer || '')
            .replace(/\[[^\]]*\]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function normalizeKey(str) {
        return String(str || '')
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .trim();
    }

    function mapInvoiceNo(sysInv) {
        const key = String(sysInv || '').trim();
        return Object.prototype.hasOwnProperty.call(INVOICE_NO_MAP, key)
            ? String(INVOICE_NO_MAP[key]).trim()
            : key;
    }

    function diffDays(startStr, endStr) {
        if (!startStr || !endStr) return null;
        const s = new Date(startStr.trim() + 'T00:00:00');
        const e = new Date(endStr.trim() + 'T00:00:00');
        if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return null;
        return Math.round((e - s) / 86400000);
    }

    function mapPaymentType(typeRaw, bankRaw) {
        const t = String(typeRaw || '').trim().toUpperCase();
        const b = String(bankRaw || '').trim().toUpperCase();
        if (t === 'CASH' && b === 'CASH') return 'CASH';
        if (t === 'BANK' && b === 'CASH') return 'ONLINE';
        return t || '-';
    }

    function parseHtmlDoc(htmlText) {
        return new DOMParser().parseFromString(htmlText, 'text/html');
    }

    function escapeHtml(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    // ---------------- Data Fetchers ----------------
    async function fetchAllData() {
        const [payRes, pdcRes] = await Promise.all([
            fetch(PAYMENTS_URL, { credentials: 'include' }),
            fetch(PDC_URL, { credentials: 'include' })
        ]);

        if (!payRes.ok) throw new Error(`Payments fetch failed (${payRes.status})`);
        const payHtml = await payRes.text();
        const payDoc = parseHtmlDoc(payHtml);

        // Parse PDC table if reachable
        state.pdcMapByKey.clear();
        state.pdcMapByCheque.clear();
        if (pdcRes.ok) {
            const pdcHtml = await pdcRes.text();
            const pdcDoc = parseHtmlDoc(pdcHtml);
            const pdcRows = pdcDoc.querySelectorAll('#datatable tbody tr');
            pdcRows.forEach((tr) => {
                const tds = tr.querySelectorAll('td');
                if (tds.length < 7) return;
                const custClean = stripRep(tds[2].textContent);
                const cheque = tds[3].textContent.trim();
                const bank = tds[4].textContent.trim().toUpperCase();
                const depositDate = tds[5].textContent.trim();
                const amount = parseNum(tds[6].textContent);

                if (cheque) {
                    const key = `${normalizeKey(custClean)}|${cheque}|${bank}`;
                    if (!state.pdcMapByKey.has(key)) state.pdcMapByKey.set(key, []);
                    state.pdcMapByKey.get(key).push({ amount, depositDate });

                    if (!state.pdcMapByCheque.has(cheque)) state.pdcMapByCheque.set(cheque, []);
                    state.pdcMapByCheque.get(cheque).push({ custClean, bank, amount, depositDate });
                }
            });
        }

        // Parse Payments table
        const customerSet = new Set();
        const parsedRows = [];
        const trList = payDoc.querySelectorAll('#datatable tbody tr');

        trList.forEach((tr) => {
            const tds = tr.querySelectorAll('td');
            if (tds.length < 9) return;

            const sysInv = tds[0].textContent.trim();
            const displayInv = mapInvoiceNo(sysInv);
            const date = tds[1].textContent.trim();
            const rawCustomer = tds[2].textContent.replace(/\s+/g, ' ').trim();
            const customer = stripRep(rawCustomer);
            const billAmount = parseNum(tds[3].textContent);
            const typeRaw = tds[4].textContent.trim().toUpperCase();
            const cheque = tds[5].textContent.trim();
            const bankRaw = tds[6].textContent.trim().toUpperCase();
            let amount = parseNum(tds[7].textContent);
            let depositDate = tds[8].textContent.trim();
            let fromPdc = false;

            // Cheque amount === 1.00 lookup in PDC report
            if (typeRaw === 'CHEQUE' && Math.abs(amount - 1.0) < 0.001 && cheque) {
                const key = `${normalizeKey(customer)}|${cheque}|${bankRaw}`;
                const matched = state.pdcMapByKey.get(key) || state.pdcMapByCheque.get(cheque);
                if (matched && matched.length > 0) {
                    const hit = matched[0];
                    amount = hit.amount;
                    if (!depositDate && hit.depositDate) depositDate = hit.depositDate;
                    fromPdc = true;
                }
            }

            const paymentType = mapPaymentType(typeRaw, bankRaw);
            const days = diffDays(date, depositDate);

            if (customer) customerSet.add(customer);

            parsedRows.push({
                sysInv,
                inv: displayInv,
                date,
                customer,
                billAmount,
                typeRaw,
                paymentType,
                cheque,
                bankRaw,
                amount,
                depositDate,
                days,
                fromPdc
            });
        });

        state.rows = parsedRows;
        state.customers = Array.from(customerSet).sort((a, b) => a.localeCompare(b));
        state.loaded = true;
    }

    // ---------------- UI Construction ----------------
    function injectModal() {
        if (document.getElementById('pda-backdrop')) return;

        const backdrop = document.createElement('div');
        backdrop.id = 'pda-backdrop';
        backdrop.innerHTML = `
            <div id="pda-modal" role="dialog" aria-modal="true">
                <div class="pda-header">
                    <h5><i class="fas fa-chart-line"></i> Customer Payment Days Analyzer</h5>
                    <div class="pda-header-actions">
                        <button type="button" class="pda-print-btn" id="pda-print-btn" title="Print / Save as A4 PDF">
                            <i class="fas fa-file-pdf"></i> Print A4 / PDF
                        </button>
                        <button type="button" class="pda-close-btn" id="pda-close" title="Close">&times;</button>
                    </div>
                </div>
                <div class="pda-body" id="pda-body">
                    <div class="pda-loading">Click button to load data...</div>
                </div>
            </div>
        `;
        document.body.appendChild(backdrop);

        document.getElementById('pda-close').addEventListener('click', closeModalAnimated);
        document.getElementById('pda-print-btn').addEventListener('click', () => {
            window.print();
        });
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeModalAnimated();
        });
    }

    function openModalAnimated() {
        injectModal();
        const backdrop = document.getElementById('pda-backdrop');
        backdrop.classList.remove('pda-closing');
        void backdrop.offsetWidth;
        backdrop.classList.add('pda-open');
    }

    function closeModalAnimated() {
        const backdrop = document.getElementById('pda-backdrop');
        if (!backdrop || !backdrop.classList.contains('pda-open')) return;
        backdrop.classList.remove('pda-open');
        backdrop.classList.add('pda-closing');
        setTimeout(() => {
            backdrop.classList.remove('pda-closing');
        }, 230);
    }

    function renderSelectorView() {
        const body = document.getElementById('pda-body');
        body.innerHTML = `
            <div class="pda-animate-panel">
                <div class="pda-controls">
                    <div class="pda-combo-wrap">
                        <label for="pda-customer-input">Select Customer (${state.customers.length}) — Type to filter</label>
                        <input type="text" id="pda-customer-input" class="pda-combo-input" placeholder="Type pharmacy / customer name..." autocomplete="off">
                        <button type="button" id="pda-combo-clear" class="pda-combo-clear" title="Clear">&times;</button>
                        <div id="pda-combo-list" class="pda-combo-list"></div>
                    </div>
                    <div>
                        <button type="button" id="pda-reload-btn" class="btn btn-outline-secondary btn-sm" style="height:39px;">
                            <i class="fas fa-sync-alt"></i> Reload
                        </button>
                    </div>
                </div>
                <div id="pda-report-container"></div>
            </div>
        `;

        const inputEl = document.getElementById('pda-customer-input');
        const listEl = document.getElementById('pda-combo-list');
        const clearBtn = document.getElementById('pda-combo-clear');
        const reloadBtn = document.getElementById('pda-reload-btn');

        function renderComboOptions(filterText) {
            const q = String(filterText || '').trim().toLowerCase();
            const matches = q
                ? state.customers.filter(c => c.toLowerCase().includes(q))
                : state.customers;

            if (matches.length === 0) {
                listEl.innerHTML = `<div class="pda-combo-empty">No matching customers</div>`;
            } else {
                listEl.innerHTML = matches
                    .map(c => `<div class="pda-combo-item" data-name="${escapeHtml(c)}">${escapeHtml(c)}</div>`)
                    .join('');
            }
            listEl.style.display = 'block';
        }

        function selectCustomer(name) {
            state.selectedCustomer = name;
            inputEl.value = name;
            clearBtn.style.display = name ? 'block' : 'none';
            listEl.style.display = 'none';
            if (name) {
                renderCustomerReport(name);
            } else {
                document.getElementById('pda-report-container').innerHTML = '';
            }
        }

        inputEl.addEventListener('focus', () => renderComboOptions(inputEl.value));
        inputEl.addEventListener('input', () => {
            clearBtn.style.display = inputEl.value ? 'block' : 'none';
            renderComboOptions(inputEl.value);
        });

        listEl.addEventListener('mousedown', (e) => {
            const item = e.target.closest('.pda-combo-item');
            if (!item) return;
            e.preventDefault();
            selectCustomer(item.getAttribute('data-name'));
        });

        inputEl.addEventListener('blur', () => {
            setTimeout(() => { listEl.style.display = 'none'; }, 140);
        });

        clearBtn.addEventListener('click', () => {
            selectCustomer('');
            inputEl.focus();
            renderComboOptions('');
        });

        reloadBtn.addEventListener('click', async () => {
            body.innerHTML = `<div class="pda-loading"><i class="fas fa-spinner fa-spin"></i> Refreshing records...</div>`;
            state.loaded = false;
            await loadAndRender();
        });
    }

    function buildTableRows(invoices, statusKey) {
        const invCls = statusKey === 'paid' ? 'pda-inv-paid' : statusKey === 'part' ? 'pda-inv-part' : 'pda-inv-unpaid';
        const subCls = statusKey === 'paid' ? 'pda-sub-paid' : statusKey === 'part' ? 'pda-sub-part' : 'pda-sub-row';

        return invoices.map((invObj) => {
            const mappedNote = invObj.sysInv !== invObj.inv
                ? `<span class="pda-mapped-tag">Sys: ${escapeHtml(invObj.sysInv)}</span>`
                : '';

            const badge = statusKey === 'paid'
                ? `<span class="pda-badge-paid">FULLY PAID</span>`
                : statusKey === 'part'
                    ? `<span class="pda-badge-part">BAL ${formatMoney(invObj.balance)}</span>`
                    : `<span class="pda-badge-unpaid">UNPAID</span>`;

            let html = `
                <tr class="${invCls}">
                    <td>${escapeHtml(invObj.inv)}${mappedNote}</td>
                    <td>${escapeHtml(invObj.date)}</td>
                    <td>${escapeHtml(invObj.customer)}</td>
                    <td class="text-right">${formatMoney(invObj.billAmount)}</td>
                    <td>${badge}</td>
                    <td></td>
                    <td></td>
                    <td class="text-right">${formatMoney(invObj.paidSum)}</td>
                    <td>${invObj.lastDepositDate}</td>
                    <td class="text-right">${invObj.finalDaysDisplay}</td>
                </tr>
            `;

            invObj.payments.forEach((p) => {
                const pdcTag = p.fromPdc ? `<span class="pda-pdc-flag" title="Fetched from PDC report">PDC</span>` : '';
                html += `
                    <tr class="pda-sub-row ${subCls}">
                        <td>↳ ${escapeHtml(invObj.inv)}</td>
                        <td>${escapeHtml(p.date)}</td>
                        <td>Payment Sub-row</td>
                        <td class="text-right"></td>
                        <td>${escapeHtml(p.paymentType)}</td>
                        <td>${escapeHtml(p.cheque)}</td>
                        <td>${escapeHtml(p.bankRaw)}</td>
                        <td class="text-right">${formatMoney(p.amount)}${pdcTag}</td>
                        <td>${escapeHtml(p.depositDate)}</td>
                        <td class="text-right">${p.days !== null ? p.days + ' d' : '-'}</td>
                    </tr>
                `;
            });

            return html;
        }).join('');
    }

    function buildSectionHtml(title, statusKey, invoices, secClass) {
        const billSum = invoices.reduce((a, x) => a + x.billAmount, 0);
        const paidSum = invoices.reduce((a, x) => a + x.paidSum, 0);
        const balSum = billSum - paidSum;

        return `
            <div class="pda-section ${secClass}">
                <div class="pda-section-head">
                    <span>${title} (${invoices.length})</span>
                    <span style="font-size:11.5px; font-weight:700;">
                        Bill: ${formatMoney(billSum)} | Paid: ${formatMoney(paidSum)} | Bal: ${formatMoney(balSum)}
                    </span>
                </div>
                <div class="table-responsive">
                    <table class="table table-bordered table-sm mb-0" style="width:100%;">
                        <thead class="thead-light">
                            <tr>
                                <th>INV #</th>
                                <th>DATE</th>
                                <th>CUSTOMER</th>
                                <th class="text-right">BILL AMOUNT</th>
                                <th>TYPE / STATUS</th>
                                <th>CHEQUE</th>
                                <th>BANK</th>
                                <th class="text-right">AMOUNT</th>
                                <th>DEPOSIT DATE</th>
                                <th class="text-right">DAYS</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${invoices.length ? buildTableRows(invoices, statusKey) : '<tr><td colspan="10" class="text-center text-muted">No invoices</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    }

    function renderCustomerReport(customerName) {
        const container = document.getElementById('pda-report-container');
        const custRows = state.rows.filter(r => r.customer === customerName);

        // Group by system INV # (prevents collisions if unmapped)
        const invMap = new Map();
        custRows.forEach((r) => {
            if (!invMap.has(r.sysInv)) {
                invMap.set(r.sysInv, {
                    sysInv: r.sysInv,
                    inv: r.inv,
                    date: r.date,
                    customer: r.customer,
                    billAmount: r.billAmount,
                    payments: []
                });
            }
            const grp = invMap.get(r.sysInv);
            if (r.billAmount > grp.billAmount) grp.billAmount = r.billAmount;
            if (r.amount > 0 || r.paymentType !== '-' || r.cheque || r.depositDate) {
                grp.payments.push(r);
            }
        });

        // Sort A to Z by displayed INV #
        const allInvoices = Array.from(invMap.values()).sort((a, b) =>
            a.inv.localeCompare(b.inv, undefined, { numeric: true, sensitivity: 'base' })
        );

        const fullyPaidList = [];
        const partPaidList = [];
        const unpaidList = [];
        const settlementDaysList = [];

        let totalBill = 0;
        let totalPaid = 0;

        allInvoices.forEach((invObj) => {
            invObj.payments.sort((a, b) => (a.depositDate || a.date).localeCompare(b.depositDate || b.date));
            const paidSum = invObj.payments.reduce((acc, p) => acc + p.amount, 0);
            const balance = invObj.billAmount - paidSum;
            const isFullyPaid = balance < 5.0;

            invObj.paidSum = paidSum;
            invObj.balance = balance;
            invObj.lastDepositDate = invObj.payments.length
                ? (invObj.payments[invObj.payments.length - 1].depositDate || '')
                : '';
            invObj.finalDaysDisplay = '-';

            totalBill += invObj.billAmount;
            totalPaid += paidSum;

            if (isFullyPaid) {
                if (invObj.payments.length > 0) {
                    const lastPay = invObj.payments[invObj.payments.length - 1];
                    const d = diffDays(invObj.date, lastPay.depositDate || lastPay.date);
                    if (d !== null) {
                        invObj.finalDaysDisplay = `${d} d`;
                        settlementDaysList.push(d);
                    }
                }
                fullyPaidList.push(invObj);
            } else if (paidSum > 0) {
                partPaidList.push(invObj);
            } else {
                unpaidList.push(invObj);
            }
        });

        const avgDays = settlementDaysList.length
            ? (settlementDaysList.reduce((a, b) => a + b, 0) / settlementDaysList.length).toFixed(1)
            : '0.0';

        const printedAt = new Date().toLocaleString();

        container.innerHTML = `
            <div class="pda-animate-panel">
                <div class="pda-print-title">
                    <h4>Customer Payment Days Analyzer — ${escapeHtml(customerName)}</h4>
                    <p>Generated on: ${escapeHtml(printedAt)} | Total Invoices: ${allInvoices.length} | Avg. Settlement Days: ${avgDays} days</p>
                </div>

                <div class="pda-kpis">
                    <div class="pda-kpi">
                        <div class="k-label">Total Invoices (A–Z)</div>
                        <div class="k-val">${allInvoices.length}</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#16a34a;">
                        <div class="k-label">Fully Paid (&lt; Rs. 5)</div>
                        <div class="k-val">${fullyPaidList.length}</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#ca8a04;">
                        <div class="k-label">Part Paid</div>
                        <div class="k-val">${partPaidList.length}</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#dc2626;">
                        <div class="k-label">Unpaid</div>
                        <div class="k-val">${unpaidList.length}</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#9333ea;">
                        <div class="k-label">Avg. Settlement Days</div>
                        <div class="k-val">${avgDays} days</div>
                    </div>
                    <div class="pda-kpi" style="border-left-color:#0284c7;">
                        <div class="k-label">Total Billed / Paid</div>
                        <div class="k-val" style="font-size:13px;">${formatMoney(totalBill)} / ${formatMoney(totalPaid)}</div>
                    </div>
                </div>

                ${buildSectionHtml('FULLY PAID INVOICES', 'paid', fullyPaidList, 'pda-sec-paid')}
                ${buildSectionHtml('PART PAID INVOICES', 'part', partPaidList, 'pda-sec-part')}
                ${buildSectionHtml('UNPAID INVOICES', 'unpaid', unpaidList, 'pda-sec-unpaid')}
            </div>
        `;
    }

    async function loadAndRender() {
        const body = document.getElementById('pda-body');
        try {
            if (!state.loaded) {
                body.innerHTML = `<div class="pda-loading"><i class="fas fa-spinner fa-spin"></i> Fetching payments & PDC cheques...</div>`;
                await fetchAllData();
            }
            renderSelectorView();
        } catch (err) {
            body.innerHTML = `<div class="alert alert-danger">Error: ${escapeHtml(err.message)}</div>`;
        }
    }

    function injectTriggerButton() {
        const toolbar = document.querySelector('.card-header .float-right');
        if (!toolbar || document.getElementById('pda-open-btn')) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'pda-open-btn';
        btn.className = 'btn btn-primary btn-sm mr-1';
        btn.innerHTML = '<i class="fas fa-chart-line"></i> Payment Days Analyze';
        btn.addEventListener('click', async () => {
            openModalAnimated();
            await loadAndRender();
        });

        toolbar.prepend(btn);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', injectTriggerButton);
    } else {
        injectTriggerButton();
    }
})();