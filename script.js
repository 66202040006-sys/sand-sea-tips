document.addEventListener('DOMContentLoaded', () => {
    const header = document.getElementById('header');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Booking Modal Elements
    const bookingModal = document.getElementById('bookingModal');
    const openBookingBtns = document.querySelectorAll('.open-booking');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const bookingForm = document.getElementById('bookingForm');
    const bookingSuccess = document.getElementById('bookingSuccess');
    const resetBookingBtn = document.getElementById('resetBookingBtn');
    const packageSelect = document.getElementById('packageSelect');
    const guestCount = document.getElementById('guestCount');
    const travelDate = document.getElementById('travelDate');
    const priceSummary = document.getElementById('priceSummary');
    const successDetail = document.getElementById('successDetail');

    // กำหนดวันที่เริ่มต้นขั้นต่ำเป็นวันพรุ่งนี้
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const minDateStr = tomorrow.toISOString().split('T')[0];
    travelDate.min = minDateStr;
    travelDate.value = minDateStr;

    // เปิด-ปิดเมนูบนมือถือ
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        navMenu.classList.toggle('open');
    });

    // ปิดเมนูมือถือเมื่อคลิกลิงก์
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            navMenu.classList.remove('open');
        });
    });

    // ไฮไลต์เมนูตามตำแหน่งการเลื่อนหน้าจอ (Scroll Spy)
    const sections = document.querySelectorAll('section[id], footer[id]');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 30) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        let currentId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (window.scrollY >= sectionTop) {
                currentId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentId}`) {
                link.classList.add('active');
            }
        });
    });

    // คำนวณราคาและส่วนลด 10% อัตโนมัติเมื่อจอง 2 คนขึ้นไป
    function updatePriceSummary() {
        const selectedOption = packageSelect.options[packageSelect.selectedIndex];
        const unitPrice = Number(selectedOption.dataset.price || 899);
        const guests = Math.max(1, Number(guestCount.value || 1));
        const subtotal = unitPrice * guests;
        const hasPromo = guests >= 2;
        const discount = hasPromo ? Math.round(subtotal * 0.10) : 0;
        const total = subtotal - discount;

        if (hasPromo) {
            priceSummary.innerHTML = `
                <div>ยอดปกติ (${guests} ท่าน): <strong>${subtotal.toLocaleString()} บาท</strong></div>
                <div style="color:#176B87;">ส่วนลดโปรโมชั่นคู่/กลุ่ม 10%: <strong>-${discount.toLocaleString()} บาท</strong></div>
                <div style="font-size:1.05rem; margin-top:4px; color:#176B87;">ยอดสุทธิ: <strong>${total.toLocaleString()} บาท</strong></div>
            `;
        } else {
            priceSummary.innerHTML = `
                <div>ยอดสุทธิ (1 ท่าน): <strong>${total.toLocaleString()} บาท</strong></div>
                <div style="font-size:0.82rem; color:#4b6570;">*จองเพิ่มอีก 1 ท่าน รับส่วนลดทันที 10%</div>
            `;
        }
        return { packageName: selectedOption.value, guests, total, hasPromo };
    }

    packageSelect.addEventListener('change', updatePriceSummary);
    guestCount.addEventListener('input', updatePriceSummary);

    // เปิด Modal จองทริป
    openBookingBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            mobileMenuBtn.classList.remove('active');
            navMenu.classList.remove('open');

            const pkg = btn.dataset.package || '';
            const isPromo = btn.dataset.promo === 'true';

            if (pkg.includes('Sunset')) {
                packageSelect.selectedIndex = 1;
            } else {
                packageSelect.selectedIndex = 0;
            }

            if (isPromo && Number(guestCount.value) < 2) {
                guestCount.value = 2;
            }

            bookingForm.hidden = false;
            bookingSuccess.hidden = true;
            updatePriceSummary();
            bookingModal.classList.add('open');
            bookingModal.setAttribute('aria-hidden', 'false');
        });
    });

    // ปิด Modal
    function closeModal() {
        bookingModal.classList.remove('open');
        bookingModal.setAttribute('aria-hidden', 'true');
    }

    closeModalBtn.addEventListener('click', closeModal);
    resetBookingBtn.addEventListener('click', closeModal);
    bookingModal.addEventListener('click', (e) => {
        if (e.target === bookingModal) closeModal();
    });

    // ส่งฟอร์มการจอง
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const summary = updatePriceSummary();
        const name = document.getElementById('customerName').value.trim();
        const phone = document.getElementById('customerPhone').value.trim();
        const date = travelDate.value;

        successDetail.innerHTML = `
            คุณ <strong>${name}</strong> (${phone})<br>
            แพ็กเกจ: <strong>${summary.packageName}</strong><br>
            วันเดินทาง: <strong>${date}</strong> | จำนวน: <strong>${summary.guests} ท่าน</strong><br>
            ยอดรวมสุทธิ: <strong>${summary.total.toLocaleString()} บาท</strong><br>
            เจ้าหน้าที่จะติดต่อกลับเพื่อยืนยันการเดินทางโดยเร็วที่สุด
        `;

        bookingForm.hidden = true;
        bookingSuccess.hidden = false;
        bookingForm.reset();
        travelDate.value = minDateStr;
        guestCount.value = 2;
    });
});