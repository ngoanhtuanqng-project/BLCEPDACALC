/**
 * EPDA CALCULATOR CORE LOGIC (BLC TOOLS STANDARD DATA)
 * Accurate Port Disbursement Cost Estimator matching epdaData.js rules
 * Interactive Data Input version
 */



// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('SW registered!', reg))
            .catch(err => console.log('SW registration failed', err));
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // --- STATE ---
    let currentLang = 'en'; // Default to EN (Matches toggle unchecked state)
    let currentFilter = 'all';
    let draggedItemId = null;

    // --- BLC TOOLS STANDARD TARIFF DATABASE ---
    let epdaItems = [
        // Section I: Port Dues & Formalities
        { id: 'item-tonnage', category: 'port', descKey: 'item_tonnage', rate: 0.034, qty: 0, amount: 0, included: true, calcType: 'grt_trips', tripType: 'both', remarks: 'Tariff' },
        { id: 'item-clearance', category: 'port', descKey: 'item_clearance', rate: 50.00, qty: 0, amount: 0, included: true, calcType: 'fixed_trips', tripType: 'both', remarks: 'Tariff' },
        { id: 'item-navaid', category: 'port', descKey: 'item_navaid', rate: 0.058, qty: 0, amount: 0, included: true, calcType: 'grt_trips', tripType: 'both', remarks: 'Tariff' },
        { id: 'item-anchorage', category: 'port', descKey: 'item_anchorage', rate: 0.0005, qty: 0, amount: 0, included: true, calcType: 'grt_anchorage', tripType: 'both' },
        { id: 'item-quarantine', category: 'port', descKey: 'item_quar_med', rate: 110.00, qty: 0, amount: 0, included: true, calcType: 'quarantine', tripType: 'both', remarks: 'Tariff' },

        // Section II: Berth & Port Operations
        { id: 'item-berthage', category: 'berth', descKey: 'item_berthage', rate: 0.0031, qty: 0, amount: 0, included: true, calcType: 'grt_berth_hours', tripType: 'both', remarks: 'Tariff' },
        { id: 'item-mooring', category: 'berth', descKey: 'item_mooring', rate: 68.00, qty: 0, amount: 0, included: true, calcType: 'fixed_trips', tripType: 'both', remarks: 'Tariff' },
        { id: 'item-garbage', category: 'berth', descKey: 'item_garbage', rate: 15.00, qty: 0, amount: 0, included: true, calcType: 'fixed_trips', tripType: 'both', remarks: 'Tariff' },

        // Section III: Pilotage & Towage
        { id: 'item-pilot', category: 'pilot', descKey: 'item_pilotage', rate: 0.0045, qty: 0, amount: 0, included: true, calcType: 'pilotage', tripType: 'both', remarks: 'Tariff' },
        { id: 'item-tugboat', category: 'tugboat', descKey: 'item_tugboat', rate: 500.00, qty: 0, amount: 0, included: true, calcType: 'fixed_trips', tripType: 'both' },

        // Section IV: Gas Free & Surveys
        { id: 'item-gasfree', category: 'gasfree', descKey: 'item_gasfree', rate: 100.00, qty: 0, amount: 0, included: true, calcType: 'holds', tripType: 'both' },
        
        // Section V: Agency & Transport Fees
        { id: 'item-agency', category: 'agency', descKey: 'item_agency', rate: 1500.00, qty: 0, amount: 0, included: true, calcType: 'fixed', tripType: 'both' },
        { id: 'item-transport', category: 'agency', descKey: 'item_transport', rate: 200.00, qty: 0, amount: 0, included: true, calcType: 'fixed', tripType: 'both' },

        // Section VII: Customs clearance fees
        { id: 'item-customs-clearance', category: 'customs', descKey: 'item_customs_clearance', rate: 0.00, qty: 0, amount: 0, included: true, calcType: 'fixed', tripType: 'both' },
        { id: 'item-tax-refund', category: 'customs', descKey: 'item_tax_refund', rate: 0.00, qty: 0, amount: 0, included: true, calcType: 'fixed', tripType: 'both' },

        // Section VIII: Bunker survey
        { id: 'item-bunker-onhire', category: 'bunker', descKey: 'item_bunker_onhire', rate: 700.00, qty: 0, amount: 0, included: true, calcType: 'fixed', customBasis: 'b_lumpsum_customs', tripType: 'both' },
        { id: 'item-bunker-offhire', category: 'bunker', descKey: 'item_bunker_offhire', rate: 700.00, qty: 0, amount: 0, included: true, calcType: 'fixed', customBasis: 'b_lumpsum_customs', tripType: 'both' },

        // Section IX: Fuel Tax
        { id: 'item-fuel-tax', category: 'fuel_tax', descKey: 'item_fuel_tax', rate: 0.00, qty: 0, amount: 0, included: true, calcType: 'fixed', customBasis: 'b_estimated', tripType: 'both' },

        // Section X: Fuel Deposit Tax
        { id: 'item-fuel-deposit', category: 'fuel_deposit', descKey: 'item_fuel_deposit', rate: 0.00, qty: 0, amount: 0, included: true, calcType: 'fixed', customBasis: 'b_estimated', tripType: 'both' }
    ];

    // --- DOM REFERENCES ---
    const epdaTbody = document.getElementById('epda-tbody');
    const animatedTotal = document.getElementById('animated-total');
    const totalItemsInfo = document.getElementById('total-items-info');
    
    // Inputs
    const inputVesselName = document.getElementById('input-vessel-name');
    const inputVesselType = document.getElementById('input-vessel-type');
    const inputGrt = document.getElementById('input-grt');
    const inputBerthHours = document.getElementById('input-berth-hours');
    const inputAnchorHours = document.getElementById('input-anchor-hours');
    const inputPilotMiles = document.getElementById('input-pilot-miles');
    const inputHolds = document.getElementById('input-holds');
    const inputFuelMts = document.getElementById('input-fuel-mts');
    const inputExRate = document.getElementById('input-ex-rate');
    
    const selectPort = document.getElementById('select-port');
    const selectPurpose = document.getElementById('select-purpose');
    const filterSearch = document.getElementById('filter-search');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const toggleSelectAll = document.getElementById('toggle-select-all');
    const toggleLang = document.getElementById('toggle-lang');

    // Modals
    const modalA4Preview = document.getElementById('modal-a4-preview');
    const btnExportPdf = document.getElementById('btn-export-pdf');
    const btnApproveEpda = document.getElementById('btn-approve-epda');
    const btnCloseA4 = document.getElementById('btn-close-a4');
    const btnTriggerPrint = document.getElementById('btn-trigger-print');

    // --- I18N TRANSLATION LOGIC ---
    function t(key) {
        if (!TRANSLATIONS[currentLang]) return key;
        return TRANSLATIONS[currentLang][key] || key;
    }

    function setLanguage(lang) {
        currentLang = lang;
        // Update all data-i18n elements
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.innerHTML = t(key); // innerHTML to support <br> tags
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            el.placeholder = t(key);
        });

        triggerReactivity();
    }

    toggleLang.addEventListener('change', (e) => {
        setLanguage(e.target.checked ? 'vi' : 'en');
    });

    // --- RECALCULATION ENGINE ---
    function recalculateAllGrtDependentItems() {
        const currentGrt = parseInt(inputGrt.value) || 0;
        const currentBerthHours = parseFloat(inputBerthHours.value) || 0;
        const currentAnchorHours = parseFloat(inputAnchorHours.value) || 0;
        const currentPilotMiles = parseFloat(inputPilotMiles.value) || 0;
        const currentHolds = parseInt(inputHolds.value) || 0;
        const currentFuelMts = parseFloat(inputFuelMts.value) || 0;
        const currentExRate = parseInt(inputExRate.value) || 25400;

        epdaItems.forEach(item => {
            let tripDir = item.tripType || 'both'; // 'both', 'in', 'out'
            let trips = tripDir === 'both' ? 2 : 1;
            let tripText = trips === 2 ? t('b_trips') : t('b_trip');
            let tripSuffix = tripDir === 'both' ? t('b_in_out') : (tripDir === 'in' ? t('b_inward') : t('b_outward'));

            // Populate Description dynamically
            if (item.descKey) {
                item.description = t(item.descKey);
            }
            // Append suffix for trip-dependent items
            if (['grt_trips', 'fixed_trips', 'pilotage', 'quarantine'].includes(item.calcType)) {
                item.description += ` ${tripSuffix}`;
            }

            // Calculate Amount & Basis
            if (item.calcType === 'grt_trips') {
                item.qty = currentGrt * trips;
                item.amount = item.rate * currentGrt * trips;
                item.basis = `GRT x $${item.rate} x ${trips} ${tripText}`;
            }
            else if (item.calcType === 'fixed_trips') {
                if (item.id === 'item-tugboat' && tripDir === 'both') {
                    item.qty = 1;
                    item.amount = item.rate;
                    item.basis = "Lump sum (In & Out)";
                } else {
                    item.qty = trips;
                    item.amount = item.rate * trips;
                    item.basis = `$${item.rate} × ${trips} ${tripText}`;
                }
            }
            else if (item.calcType === 'grt_berth_hours') {
                item.qty = currentGrt * currentBerthHours;
                item.amount = item.rate * currentGrt * currentBerthHours;
                item.basis = `GRT x $${item.rate} x ${currentBerthHours} ${t('b_hours')}`;
            }
            else if (item.calcType === 'grt_anchorage') {
                item.qty = currentGrt * currentAnchorHours;
                item.amount = item.rate * currentGrt * currentAnchorHours;
                item.basis = `GRT x $${item.rate} x ${currentAnchorHours} ${t('b_hours')}`;
            }
            else if (item.calcType === 'pilotage') {
                let calculated = item.rate * currentGrt * currentPilotMiles * trips;
                if (calculated < 600) {
                    item.amount = 600.00;
                    item.basis = `GRT x $${item.rate} x ${currentPilotMiles} N.M x ${trips} ${t('b_applied_min')}`;
                } else {
                    item.amount = calculated;
                    item.basis = `GRT x $${item.rate} x ${currentPilotMiles} N.M x ${trips} ${tripText}`;
                }
            }
            else if (item.calcType === 'quarantine') {
                let newRate = currentGrt > 10000 ? 110.00 : 50.00;
                item.rate = newRate;
                item.amount = newRate * trips;
                item.basis = `Vessel GRT ${currentGrt > 10000 ? '> 10,000 GT' : '≤ 10,000 GT'} ($${newRate} × ${trips} ${tripText})`;
            }
            else if (item.calcType === 'holds') {
                item.qty = currentHolds;
                item.amount = item.rate * currentHolds;
                item.basis = `$${item.rate} × ${currentHolds} ${t('b_holds')}`;
            }
            else if (item.calcType === 'fixed') {
                item.amount = item.rate * (item.qty || 1);
                if (item.id === 'item-fuel-tax') {
                    item.basis = `${t('b_estimated')} ${currentFuelMts} mts`;
                } else if (!item.id.startsWith('custom-')) {
                    item.basis = item.customBasis ? t(item.customBasis) : t('b_fixed');
                }
            }

            if (!item.currency) item.currency = 'USD';
            if (item.currency === 'VND') {
                item.vndAmount = item.amount;
                item.amount = item.amount / (currentExRate || 25400);
                item.basis = item.basis.replace(/\$/g, '₫'); // Swap $ symbol in basis for VND
            } else {
                item.vndAmount = null;
            }
        });
    }

    // --- RENDERING FUNCTION ---
    function renderTable() {
        const searchTerm = filterSearch.value.toLowerCase().trim();
        epdaTbody.innerHTML = '';

        const filteredItems = epdaItems.filter(item => {
            const matchesCategory = (currentFilter === 'all' || item.category === currentFilter);
            const matchesSearch = (item.description || '').toLowerCase().includes(searchTerm) || 
                                  (item.basis || '').toLowerCase().includes(searchTerm);
            return matchesCategory && matchesSearch;
        });

        if (filteredItems.length === 0) {
            epdaTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: var(--text-muted);">No items found.</td></tr>`;
            return;
        }

        filteredItems.forEach((item) => {
            const tr = document.createElement('tr');
            tr.className = `item-row ${!item.included ? 'excluded' : ''}`;
            tr.dataset.id = item.id;
            tr.draggable = true;

            const statusHtml = item.included ? 
                `<span class="status-pill status-active">ACTIVE</span>` : 
                `<span class="status-pill status-optional">OPTIONAL</span>`;

            tr.innerHTML = `
                <td class="col-toggle toggle-cell-glow">
                    <div class="toggle-border-wrap">
                        <label class="switch-toggle">
                            <input type="checkbox" class="row-toggle" ${item.included ? 'checked' : ''} data-id="${item.id}">
                            <span class="slider round"></span>
                        </label>
                    </div>
                </td>
                <td class="col-desc">
                    <div class="desc-wrap">
                        <div class="desc-top">
                            <span class="drag-handle" title="Drag to reorder">☰</span>
                            <span class="desc-text">${item.description}</span>
                        </div>
                        ${['grt_trips', 'fixed_trips', 'pilotage', 'quarantine'].includes(item.calcType) ? `
                            <select class="mini-trip-select" data-id="${item.id}" title="Select Inward / Outward">
                                <option value="both" ${item.tripType === 'both' ? 'selected' : ''}>${t('b_in_out')}</option>
                                <option value="in" ${item.tripType === 'in' ? 'selected' : ''}>${t('b_inward')}</option>
                                <option value="out" ${item.tripType === 'out' ? 'selected' : ''}>${t('b_outward')}</option>
                            </select>
                        ` : ''}
                    </div>
                </td>
                <td class="col-basis">${item.basis}</td>
                <td class="col-rate">
                    <div style="display: flex; align-items: center;">
                        <input type="number" step="0.0001" class="inline-input rate-input" data-id="${item.id}" value="${item.currency === 'VND' ? item.rate : item.rate.toFixed(item.rate < 1 ? 4 : 2)}">
                        <select class="currency-select" data-id="${item.id}">
                            <option value="USD" ${item.currency !== 'VND' ? 'selected' : ''}>USD</option>
                            <option value="VND" ${item.currency === 'VND' ? 'selected' : ''}>VNĐ</option>
                        </select>
                    </div>
                </td>
                <td class="col-amount">
                    <span class="amount-usd">$${item.amount.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                </td>
                <td class="col-amount-vnd">
                    <span class="amount-vnd" style="color: #007bff; font-weight: 500;">${item.vndAmount ? item.vndAmount.toLocaleString('vi-VN') + ' ₫' : ''}</span>
                </td>
                <td class="col-status">
                    ${statusHtml}
                </td>
                <td class="col-remarks">
                    <input type="text" class="inline-input remarks-input" data-id="${item.id}" value="${item.remarks || ''}" placeholder="...">
                </td>
            `;

            // Drag and Drop Logic
            tr.addEventListener('dragstart', function(e) {
                draggedItemId = this.dataset.id;
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', this.dataset.id);
                this.classList.add('dragging');
            });
            tr.addEventListener('dragover', function(e) { e.preventDefault(); this.classList.add('over'); return false; });
            tr.addEventListener('dragleave', function(e) { this.classList.remove('over'); });
            tr.addEventListener('dragend', function(e) { this.classList.remove('dragging'); document.querySelectorAll('.item-row').forEach(row => row.classList.remove('over')); });
            tr.addEventListener('drop', function(e) {
                e.stopPropagation();
                this.classList.remove('over');
                const dropId = this.dataset.id;
                if (draggedItemId && draggedItemId !== dropId) {
                    const fromIndex = epdaItems.findIndex(i => i.id === draggedItemId);
                    const toIndex = epdaItems.findIndex(i => i.id === dropId);
                    if(fromIndex > -1 && toIndex > -1) {
                        const itemToMove = epdaItems.splice(fromIndex, 1)[0];
                        epdaItems.splice(toIndex, 0, itemToMove);
                        renderTable();
                        calculateAndAnimateTotal();
                    }
                }
                return false;
            });

            epdaTbody.appendChild(tr);
        });

        // Attach Event Listeners to newly rendered rows
        document.querySelectorAll('.row-toggle').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const id = e.target.dataset.id;
                const item = epdaItems.find(i => i.id === id);
                if (item) {
                    item.included = e.target.checked;
                    renderTable(); 
                    calculateAndAnimateTotal();
                }
            });
        });

        document.querySelectorAll('.rate-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const id = e.target.dataset.id;
                const item = epdaItems.find(i => i.id === id);
                if (item) {
                    item.rate = parseFloat(e.target.value) || 0;
                    triggerReactivity();
                }
            });
        });

        document.querySelectorAll('.currency-select').forEach(select => {
            select.addEventListener('change', (e) => {
                const id = e.target.dataset.id;
                const item = epdaItems.find(i => i.id === id);
                if (item) {
                    item.currency = e.target.value;
                    triggerReactivity();
                }
            });
        });

        document.querySelectorAll('.remarks-input').forEach(input => {
            input.addEventListener('change', (e) => {
                const id = e.target.dataset.id;
                const item = epdaItems.find(i => i.id === id);
                if (item) {
                    item.remarks = e.target.value;
                }
            });
        });

        document.querySelectorAll('.mini-trip-select').forEach(select => {
            select.addEventListener('change', (e) => {
                const id = e.target.dataset.id;
                const item = epdaItems.find(i => i.id === id);
                if (item) {
                    item.tripType = e.target.value;
                    triggerReactivity();
                }
            });
        });
    }

    // --- TOTAL CALCULATION & ANIMATION ---
    let currentDisplayValue = 0;
    function calculateAndAnimateTotal() {
        let totalIncluded = 0;
        let totalExcluded = 0;
        let countIncluded = 0;
        let countExcluded = 0;

        epdaItems.forEach(item => {
            if (item.included) {
                totalIncluded += item.amount;
                countIncluded++;
            } else {
                totalExcluded += item.amount;
                countExcluded++;
            }
        });

        totalItemsInfo.textContent = `${countIncluded} Active Items • ${countExcluded} Excluded ($${totalExcluded.toLocaleString('en-US', {minimumFractionDigits: 2})} ref)`;
        animateNumber(animatedTotal, currentDisplayValue, totalIncluded, 400);
        currentDisplayValue = totalIncluded;
    }

    function animateNumber(element, start, end, duration) {
        let startTime = null;
        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const currentVal = start + (end - start) * easeProgress;
            element.textContent = `$${currentVal.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        }
        window.requestAnimationFrame(step);
    }

    function getCategoryBadge(cat) {
        return t('cat_' + cat) || cat;
    }

    // --- EVENT LISTENERS FOR INPUT FORM (REAL-TIME REACTIVITY) ---
    function triggerReactivity() {
        recalculateAllGrtDependentItems();
        renderTable();
        calculateAndAnimateTotal();
        alertGlow('floating-total-card');
    }

    inputGrt.addEventListener('input', triggerReactivity);
    inputBerthHours.addEventListener('input', triggerReactivity);
    inputAnchorHours.addEventListener('input', triggerReactivity);
    inputPilotMiles.addEventListener('input', triggerReactivity);
    inputFuelMts.addEventListener('input', triggerReactivity);
    inputHolds.addEventListener('input', triggerReactivity);
    inputExRate.addEventListener('input', triggerReactivity);
    
    // Select dropdowns
    selectPort.addEventListener('change', () => alertGlow('floating-total-card'));
    selectPurpose.addEventListener('change', () => alertGlow('floating-total-card'));

    // --- FILTER & CATEGORY TABS ---
    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.filter;
            renderTable();
        });
    });

    filterSearch.addEventListener('input', () => renderTable());

    toggleSelectAll.addEventListener('change', (e) => {
        epdaItems.forEach(item => item.included = e.target.checked);
        renderTable();
        calculateAndAnimateTotal();
    });

    // --- A4 PROFORMA PRINT & PDF GENERATOR ---
    function openA4Preview() {
        const incTbody = document.getElementById('a4-included-tbody');
        const excTbody = document.getElementById('a4-excluded-tbody');
        const excSection = document.getElementById('a4-excluded-section');
        const totalText = document.getElementById('print-total');

        // Populate Particulars from inputs directly
        const portOpt = selectPort.selectedOptions[0];
        
        const purposeEngMap = {
            'discharging': 'Discharging',
            'loading': 'Loading',
            'dry-docking': 'Dry Docking',
            'anchoring': 'Anchoring'
        };

        const inputFlag = document.getElementById('input-flag');
        const inputLoa = document.getElementById('input-loa');
        const inputImo = document.getElementById('input-imo');

        let rawVesselName = inputVesselName.value || 'N/A';
        let cleanVesselName = rawVesselName.replace(/^(MV|M\/V|M\.V\.)\s*/i, '').replace(/^['"]|['"]$/g, '').trim();

        document.getElementById('print-vessel-name').textContent = cleanVesselName;
        document.getElementById('print-flag').textContent = inputFlag.value || '-';
        document.getElementById('print-grt').textContent = `${parseInt(inputGrt.value).toLocaleString()}`;
        document.getElementById('print-type').textContent = inputVesselType.value || '-';
        document.getElementById('print-loa').textContent = inputLoa.value || '-';
        document.getElementById('print-port').textContent = portOpt.text;
        document.getElementById('print-purpose').textContent = purposeEngMap[selectPurpose.value] || '-';
        document.getElementById('print-imo').textContent = inputImo.value || '-';
        document.getElementById('print-ex-rate').textContent = parseInt(inputExRate.value).toLocaleString();

        incTbody.innerHTML = '';
        excTbody.innerHTML = '';
        let runningTotal = 0;

        const hasVndItems = epdaItems.some(i => i.currency === 'VND' && i.amount > 0);
        const thVndList = document.querySelectorAll('#a4-document th[data-i18n="col_amount_vnd"]');
        thVndList.forEach(th => th.style.display = hasVndItems ? 'table-cell' : 'none');
        const currentExRate = parseInt(inputExRate.value) || 25400;

        let categoryOrder = [];
        epdaItems.forEach(item => {
            if (item.amount > 0 && !categoryOrder.includes(item.category)) {
                categoryOrder.push(item.category);
            }
        });

        const romanNumeralsArray = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
        const romanNumerals = {};
        categoryOrder.forEach((cat, index) => {
            romanNumerals[cat] = romanNumeralsArray[index] || (index + 1).toString();
        });

        categoryOrder.forEach(cat => {
            const itemsInCat = epdaItems.filter(i => i.category === cat && i.amount > 0);
            if (itemsInCat.length === 0) return;
            
            const incItems = itemsInCat.filter(i => i.included);
            const excItems = itemsInCat.filter(i => !i.included);
            
            let incCounter = 1;
            if (incItems.length > 0) {
                const trHead = document.createElement('tr');
                let catLabel = t('cat_' + cat);
                if (catLabel === 'cat_' + cat) {
                    catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
                }
                trHead.innerHTML = `<td colspan="${hasVndItems ? 6 : 5}" style="background-color: #f8f9fa; font-weight: bold; text-align: left; padding-left: 10px; border-bottom: 2px solid #ddd;">${romanNumerals[cat]}. ${catLabel}</td>`;
                incTbody.appendChild(trHead);
                
                incItems.forEach(item => {
                    runningTotal += item.amount;
                    const rowVnd = item.currency === 'VND' ? item.vndAmount : (item.amount * currentExRate);
                    const vndHtml = hasVndItems ? `<td style="text-align: right;">${rowVnd.toLocaleString('vi-VN')} ₫</td>` : '';
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td style="text-align: center;">${incCounter++}</td>
                        <td><strong>${item.description}</strong></td>
                        <td>${item.basis}</td>
                        <td style="text-align: right;">$${item.amount.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                        ${vndHtml}
                        <td style="padding-left: 15px;">${item.remarks || ''}</td>
                    `;
                    incTbody.appendChild(tr);
                });
            }

            let excCounter = 1;
            if (excItems.length > 0) {
                const trHead = document.createElement('tr');
                let catLabel = t('cat_' + cat);
                if (catLabel === 'cat_' + cat) {
                    catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
                }
                trHead.innerHTML = `<td colspan="${hasVndItems ? 6 : 5}" style="background-color: #f8f9fa; font-weight: bold; text-align: left; padding-left: 10px; border-bottom: 2px solid #ddd;">${romanNumerals[cat]}. ${catLabel}</td>`;
                excTbody.appendChild(trHead);
                
                excItems.forEach(item => {
                    const rowVnd = item.currency === 'VND' ? item.vndAmount : (item.amount * currentExRate);
                    const vndHtml = hasVndItems ? `<td style="text-align: right;">${rowVnd.toLocaleString('vi-VN')} ₫</td>` : '';
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td style="text-align: center;">${excCounter++}</td>
                        <td>${item.description}</td>
                        <td>${item.basis} (Reference)</td>
                        <td style="text-align: right;">$${item.amount.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                        ${vndHtml}
                        <td style="padding-left: 15px;">${item.remarks || ''}</td>
                    `;
                    excTbody.appendChild(tr);
                });
            }
        });

        if (excTbody.innerHTML === '') {
            excSection.style.display = 'none';
        } else {
            excSection.style.display = 'block';
        }

        totalText.textContent = `$${runningTotal.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})} USD`;
        
        const vndTotalRow = document.getElementById('print-total-vnd-row');
        const remainingCols = document.getElementById('print-total-remaining-cols');
        if (hasVndItems && vndTotalRow) {
            const totalVnd = runningTotal * currentExRate;
            document.getElementById('print-total-vnd').textContent = `${totalVnd.toLocaleString('vi-VN')} VND`;
            vndTotalRow.style.display = 'table-row';
            if (remainingCols) remainingCols.colSpan = 2;
        } else if (vndTotalRow) {
            vndTotalRow.style.display = 'none';
            if (remainingCols) remainingCols.colSpan = 1;
        }

        modalA4Preview.classList.remove('hidden');
    }

    // Toolbar elements
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const zoomLevelText = document.getElementById('zoom-level');
    const selectFontFamily = document.getElementById('select-font-family');
    const btnFontDec = document.getElementById('btn-font-dec');
    const btnFontInc = document.getElementById('btn-font-inc');
    const selectBankAccount = document.getElementById('select-bank-account');
    const a4Sheet = document.getElementById('a4-document');
    
    // Bank details
    const printBankBen = document.getElementById('print-bank-beneficiary');
    const printBankAcc = document.getElementById('print-bank-account');
    const printBankName = document.getElementById('print-bank-name');
    const printBankSwift = document.getElementById('print-bank-swift');
    const printBankBranch = document.getElementById('print-bank-branch');

    const bankAccounts = [
        {
            // 0: VND - Sacombank
            ben: "CTY CP DV HANG HAI BLC",
            acc: "040116262888 (VND)",
            bank: "Ngân hàng TMCP Sài Gòn Thương Tín (Sacombank)",
            swift: "",
            branch: "Quảng Ngãi - PGD Hùng Vương"
        },
        {
            // 1: USD - Sacombank
            ben: "BLC Marine Services Joint Stock Company",
            acc: "040116776555 (USD)",
            bank: "Saigon Thuong Tin Commercial Joint Stock Bank",
            swift: "SGTTVNVX",
            branch: "Quang Ngai"
        },
        {
            // 2: VND - Vietcombank
            ben: "CÔNG TY CP DỊCH VỤ HÀNG HẢI BLC",
            acc: "1056979186 (VND)",
            bank: "Ngân hàng TMCP Ngoại thương Việt Nam",
            swift: "",
            branch: "Quảng Ngãi"
        },
        {
            // 3: USD - Vietcombank
            ben: "CONG TY CP DICH VU HANG HAI BLC",
            acc: "1056979348 (USD)",
            bank: "JOINT STOCK COMMERCIAL BANK FOR FOREIGN TRADE OF VIET NAM (VIETCOMBANK)",
            swift: "BFTVVMNX",
            branch: "Quang Ngai"
        }
    ];

    function updateBankInfo() {
        const bank = bankAccounts[parseInt(selectBankAccount.value)];
        printBankBen.textContent = `Beneficiary Name: ${bank.ben}`;
        printBankAcc.textContent = `Account Number: ${bank.acc}`;
        printBankName.textContent = `Bank Name: ${bank.bank}`;
        
        if (bank.swift) {
            printBankSwift.textContent = `SWIFT Code: ${bank.swift}`;
            printBankSwift.style.display = 'block';
        } else {
            printBankSwift.style.display = 'none';
        }
        
        printBankBranch.textContent = `Branch: ${bank.branch}`;
    }

    selectBankAccount.addEventListener('change', updateBankInfo);
    updateBankInfo(); // Call once to initialize
    
    // Export buttons
    const btnExportPng = document.getElementById('btn-export-png');
    const btnExportPdfModal = document.getElementById('btn-modal-export-pdf');

    let currentZoom = 100;
    let currentFontSize = 13;

    function updateZoom() {
        zoomLevelText.textContent = `${currentZoom}%`;
        a4Sheet.style.transform = `scale(${currentZoom / 100})`;
    }

    btnZoomIn.addEventListener('click', () => {
        if (currentZoom < 200) {
            currentZoom += 10;
            updateZoom();
        }
    });

    btnZoomOut.addEventListener('click', () => {
        if (currentZoom > 50) {
            currentZoom -= 10;
            updateZoom();
        }
    });

    selectFontFamily.addEventListener('change', (e) => {
        a4Sheet.style.setProperty('--a4-font', e.target.value);
    });

    btnFontInc.addEventListener('click', () => {
        if (currentFontSize < 18) {
            currentFontSize++;
            a4Sheet.style.setProperty('--a4-base-size', `${currentFontSize}px`);
        }
    });

    btnFontDec.addEventListener('click', () => {
        if (currentFontSize > 9) {
            currentFontSize--;
            a4Sheet.style.setProperty('--a4-base-size', `${currentFontSize}px`);
        }
    });

    async function exportToCanvas() {
        const originalTransform = a4Sheet.style.transform;
        // Temporarily remove transform for accurate canvas rendering
        a4Sheet.style.transform = 'none';
        
        const canvas = await html2canvas(a4Sheet, {
            scale: 2, // High resolution
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });
        
        a4Sheet.style.transform = originalTransform;
        return canvas;
    }

    btnExportPng.addEventListener('click', async () => {
        const btnOriginalText = btnExportPng.innerHTML;
        btnExportPng.innerHTML = '⏳ Đang xử lý...';
        btnExportPng.disabled = true;
        
        try {
            const canvas = await exportToCanvas();
            const link = document.createElement('a');
            link.download = `EPDA_${document.getElementById('input-vessel-name').value || 'Vessel'}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (error) {
            console.error('Error generating PNG:', error);
            alert('Failed to generate PNG.');
        } finally {
            btnExportPng.innerHTML = btnOriginalText;
            btnExportPng.disabled = false;
        }
    });

    btnExportPdfModal.addEventListener('click', async () => {
        const btnOriginalText = btnExportPdfModal.innerHTML;
        btnExportPdfModal.innerHTML = '⏳ Đang xử lý...';
        btnExportPdfModal.disabled = true;
        
        try {
            const canvas = await exportToCanvas();
            const imgData = canvas.toDataURL('image/png');
            
            // jsPDF setup for A4 (210 x 297 mm)
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`EPDA_${document.getElementById('input-vessel-name').value || 'Vessel'}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF.');
        } finally {
            btnExportPdfModal.innerHTML = btnOriginalText;
            btnExportPdfModal.disabled = false;
        }
    });

    btnExportPdf.addEventListener('click', openA4Preview);
    btnApproveEpda.addEventListener('click', openA4Preview);
    btnCloseA4.addEventListener('click', () => modalA4Preview.classList.add('hidden'));

    function alertGlow(elementId) {
        const el = document.getElementById(elementId);
        el.style.transform = 'scale(1.02)';
        setTimeout(() => el.style.transform = 'scale(1)', 200);
    }
    
    // Initial setup on load
    setLanguage('en'); // This will triggerReactivity internally

    // --- SAVE / LOAD DRAFT ---
    const btnSaveDraft = document.getElementById('btn-save-draft');
    const btnLoadDraft = document.getElementById('btn-load-draft');

    if (btnSaveDraft) {
        btnSaveDraft.addEventListener('click', async () => {
            const draftData = {
                vesselName: inputVesselName.value,
                vesselType: inputVesselType.value,
                flag: document.getElementById('input-flag').value,
                loa: document.getElementById('input-loa').value,
                imo: document.getElementById('input-imo').value,
                grt: inputGrt.value,
                berthHours: inputBerthHours.value,
                anchorHours: inputAnchorHours.value,
                pilotMiles: inputPilotMiles.value,
                holds: inputHolds.value,
                fuelMts: document.getElementById('input-fuel-mts').value,
                exRate: inputExRate.value,
                port: selectPort.value,
                purpose: selectPurpose.value,
                bank: document.getElementById('select-bank-account') ? document.getElementById('select-bank-account').value : '1',
                items: epdaItems
            };
            
            if (!draftData.vesselName) {
                alert(t('vessel_name_required') === 'vessel_name_required' ? 'Vessel Name is required to save a draft.' : t('vessel_name_required'));
                return;
            }

            const originalText = btnSaveDraft.innerHTML;
            btnSaveDraft.innerHTML = 'Saving...';
            btnSaveDraft.disabled = true;

            try {
                const response = await fetch('/api/saveDraft', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(draftData)
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    alert('Draft saved successfully to Cloud!');
                } else {
                    alert('Failed to save draft: ' + (result.error || 'Unknown error'));
                }
            } catch (error) {
                console.error('Save error:', error);
                alert('Network error while saving draft.');
            } finally {
                btnSaveDraft.innerHTML = originalText;
                btnSaveDraft.disabled = false;
            }
        });
    }

    // CLOUD LOAD DRAFT MODAL LOGIC
    const modalCloudDrafts = document.getElementById('modal-cloud-drafts');
    const btnCloseCloudModal = document.getElementById('btn-close-cloud-modal');
    const btnCancelCloudModal = document.getElementById('btn-cancel-cloud-modal');
    const btnRefreshCloudDrafts = document.getElementById('btn-refresh-cloud-drafts');
    const cloudDraftsList = document.getElementById('cloud-drafts-list');
    
    function closeCloudModal() {
        modalCloudDrafts.classList.add('hidden');
    }
    
    if (btnCloseCloudModal) btnCloseCloudModal.addEventListener('click', closeCloudModal);
    if (btnCancelCloudModal) btnCancelCloudModal.addEventListener('click', closeCloudModal);
    
    async function loadCloudDrafts() {
        if (!cloudDraftsList) return;
        cloudDraftsList.innerHTML = '<div style="text-align: center; color: var(--text-muted);">Loading drafts from Vercel Cloud...</div>';
        
        try {
            const response = await fetch('/api/getDrafts');
            if (!response.ok) throw new Error('Failed to fetch drafts');
            
            const drafts = await response.json();
            
            if (drafts.length === 0) {
                cloudDraftsList.innerHTML = '<div style="text-align: center; color: var(--text-muted);">No drafts found on the cloud.</div>';
                return;
            }
            
            cloudDraftsList.innerHTML = '';
            drafts.forEach(draft => {
                const date = new Date(draft.savedAt).toLocaleString('vi-VN');
                const card = document.createElement('div');
                card.style.cssText = 'padding: 15px; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer; transition: all 0.2s; display: flex; justify-content: space-between; align-items: center;';
                card.onmouseover = () => card.style.borderColor = 'var(--cyan-neon)';
                card.onmouseout = () => card.style.borderColor = 'var(--border-color)';
                
                card.innerHTML = `
                    <div>
                        <strong style="display: block; font-size: 16px; margin-bottom: 5px; color: #3b82f6;">${draft.vesselName || 'Unnamed Vessel'}</strong>
                        <span style="font-size: 12px; color: var(--text-muted);">Port: ${draft.port || 'N/A'} | Saved: ${date}</span>
                    </div>
                    <button class="btn btn-primary btn-sm">Load</button>
                `;
                
                card.addEventListener('click', async () => {
                    if (confirm('Load this draft? Current unsaved data will be lost.')) {
                        try {
                            const btn = card.querySelector('button');
                            btn.innerHTML = 'Loading...';
                            
                            // Fetch the actual JSON from Vercel Blob URL
                            const jsonRes = await fetch(draft.url);
                            if (!jsonRes.ok) throw new Error('Network error');
                            const draftData = await jsonRes.json();
                            
                            applyDraftData(draftData);
                            closeCloudModal();
                        } catch(e) {
                            console.error('Failed to load blob json:', e);
                            alert('Failed to load draft data. It might have been deleted.');
                        }
                    }
                });
                
                cloudDraftsList.appendChild(card);
            });
        } catch (error) {
            console.error('Error fetching drafts:', error);
            cloudDraftsList.innerHTML = '<div style="text-align: center; color: #ef4444;">Error connecting to Cloud. Please try again.</div>';
        }
    }
    
    if (btnRefreshCloudDrafts) {
        btnRefreshCloudDrafts.addEventListener('click', loadCloudDrafts);
    }
    
    if (btnLoadDraft) {
        btnLoadDraft.addEventListener('click', () => {
            // Open modal instead of file picker
            modalCloudDrafts.classList.remove('hidden');
            loadCloudDrafts();
        });
    }

    function applyDraftData(data) {
        if(data.vesselName) inputVesselName.value = data.vesselName;
        if(data.vesselType) inputVesselType.value = data.vesselType;
        if(data.flag && document.getElementById('input-flag')) document.getElementById('input-flag').value = data.flag;
        if(data.loa && document.getElementById('input-loa')) document.getElementById('input-loa').value = data.loa;
        if(data.imo && document.getElementById('input-imo')) document.getElementById('input-imo').value = data.imo;
        if(data.grt) inputGrt.value = data.grt;
        if(data.berthHours) inputBerthHours.value = data.berthHours;
        if(data.anchorHours) inputAnchorHours.value = data.anchorHours;
        if(data.pilotMiles) inputPilotMiles.value = data.pilotMiles;
        if(data.holds) inputHolds.value = data.holds;
        if(data.fuelMts && document.getElementById('input-fuel-mts')) document.getElementById('input-fuel-mts').value = data.fuelMts;
        if(data.exRate) inputExRate.value = data.exRate;
        if(data.port) selectPort.value = data.port;
        if(data.purpose) selectPurpose.value = data.purpose;
        if(data.bank && document.getElementById('select-bank-account')) document.getElementById('select-bank-account').value = data.bank;
        
        if (data.items && Array.isArray(data.items)) {
            epdaItems = data.items;
        }
        
        triggerReactivity();
        alert('Cloud Draft loaded successfully!');
    }

    // --- VESSELFINDER LINK ---
    const linkVesselFinder = document.getElementById('link-vessel-finder');
    if (linkVesselFinder) {
        linkVesselFinder.addEventListener('click', (e) => {
            e.preventDefault();
            const imo = document.getElementById('input-imo').value.trim();
            let name = inputVesselName.value.trim().replace(/^(MV|M\/V|M\.V\.)\s*/i, '').replace(/^['"]|['"]$/g, '');
            const query = imo ? imo : name;
            if (query) {
                window.open(`https://www.vesselfinder.com/vessels?name=${encodeURIComponent(query)}`, '_blank');
            } else {
                alert('Vui lòng nhập Tên tàu hoặc số IMO.');
            }
        });
    }

    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.getElementById('sidebar');
    if (mobileMenuBtn && sidebar) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('mobile-open');
        });
    }

    // --- ADD CUSTOM ITEM LOGIC ---
    const btnAddItem = document.getElementById('btn-add-item');
    const modalAddItem = document.getElementById('modal-add-item');
    const btnCloseAddModal = document.getElementById('btn-close-add-modal');
    const btnCancelAddModal = document.getElementById('btn-cancel-add-modal');
    const btnConfirmAddItem = document.getElementById('btn-confirm-add-item');

    function closeAddModal() {
        modalAddItem.classList.add('hidden');
        document.getElementById('add-item-desc').value = '';
        document.getElementById('add-item-basis').value = '';
        document.getElementById('add-item-amount').value = '0';
        document.getElementById('add-item-remarks').value = '';
    }

    if (btnAddItem) {
        btnAddItem.addEventListener('click', () => {
            modalAddItem.classList.remove('hidden');
        });
    }

    if (btnCloseAddModal) btnCloseAddModal.addEventListener('click', closeAddModal);
    if (btnCancelAddModal) btnCancelAddModal.addEventListener('click', closeAddModal);

    if (btnConfirmAddItem) {
        btnConfirmAddItem.addEventListener('click', () => {
            const cat = document.getElementById('add-item-category').value;
            const desc = document.getElementById('add-item-desc').value.trim() || 'Custom Item';
            const basis = document.getElementById('add-item-basis').value.trim() || '';
            const inputAmount = parseFloat(document.getElementById('add-item-amount').value) || 0;
            const currency = document.getElementById('add-item-currency').value;
            const remarks = document.getElementById('add-item-remarks').value.trim() || '';

            const currentExRate = parseInt(document.getElementById('input-ex-rate').value) || 25400;
            
            const newItem = {
                id: 'custom-' + Date.now(),
                category: cat,
                description: desc,
                basis: basis,
                rate: inputAmount,
                qty: 1,
                calcType: 'fixed',
                currency: currency,
                remarks: remarks,
                included: true
            };

            epdaItems.push(newItem);
            
            // Switch to All tab so the user can see the new item immediately
            currentFilter = 'all';
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            const allTabBtn = document.querySelector('.tab-btn[data-filter="all"]');
            if (allTabBtn) allTabBtn.classList.add('active');

            triggerReactivity();
            closeAddModal();
        });
    }

});
