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
