(() => {
  // 1. Depth meter: คำนวณระดับความลึกตามระยะการเลื่อนหน้าจอ (0 - 10,000 m)
  const dm = document.getElementById('dm');
  const dz = document.getElementById('dz');
  if (dm && dz) {
    const zones = [
      [200, 'Sunlight zone'],
      [1000, 'Twilight zone'],
      [4000, 'Midnight zone'],
      [6000, 'Abyssal zone'],
      [11000, 'Hadal zone']
    ];
    function updateDepth() {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const d = Math.round((h > 0 ? window.scrollY / h : 0) * 1000) * 10;
      dm.textContent = d.toLocaleString('en-US');
      const found = zones.find((z) => d <= z[0]);
      dz.textContent = found ? found[1] : 'Hadal zone';
    }
    window.addEventListener('scroll', updateDepth, { passive: true });
    window.addEventListener('resize', updateDepth);
    updateDepth();
  }

  // 2. โหลดจำนวนรายการจองปัจจุบันมาแสดงบนหน้าแรก (GET /api/bookings)
  const liveCountEl = document.getElementById('liveBookingCount');
  async function loadLiveBookingCount() {
    if (!liveCountEl) return;
    try {
      const res = await fetch('/api/bookings');
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      liveCountEl.textContent = Array.isArray(data) ? data.length : 0;
    } catch {
      liveCountEl.textContent = '-';
    }
  }
  loadLiveBookingCount();

  // 3. ระบบจองด่วนในหน้าแรก (เชื่อม REST API: POST /api/bookings)
  const modal = document.getElementById('bookModal');
  if (!modal) return;

  const form = document.getElementById('bookForm');
  const okBox = document.getElementById('bookOk');
  const modalError = document.getElementById('modalError');
  const totalEl = document.getElementById('modalTotalPrice');
  const submitBtn = document.getElementById('modalSubmitBtn');

  form.travelDate.min = new Date().toISOString().split('T')[0];

  function updateModalTotal() {
    const opt = form.packageName.selectedOptions[0];
    const unitPrice = Number(opt?.dataset.price || 129000);
    const people = Math.min(4, Math.max(1, Number(form.people.value) || 1));
    totalEl.textContent = '฿' + (unitPrice * people).toLocaleString('th-TH');
  }

  form.packageName.addEventListener('change', updateModalTotal);
  form.people.addEventListener('input', updateModalTotal);
  updateModalTotal();

  // กดปุ่ม Reserve seat จากการ์ดแพ็กเกจ -> เลือกแพ็กเกจใน Modal ให้อัตโนมัติ
  document.querySelectorAll('[data-pkg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = [...form.packageName.options].find(
        (o) => o.value.toLowerCase() === btn.dataset.pkg.toLowerCase()
      );
      if (target) {
        form.packageName.value = target.value;
        updateModalTotal();
      }
    });
  });

  // ตรวจสอบฟอร์มด้วย JavaScript/DOM และส่งข้อมูลไปบันทึกที่ MongoDB ผ่าน POST /api/bookings
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    modalError.classList.add('d-none');

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    const payload = {
      packageName: form.packageName.value,
      customerName: form.customerName.value.trim(),
      email: form.email.value.trim(),
      travelDate: form.travelDate.value,
      people: Number(form.people.value),
      status: 'Confirmed'
    };

    try {
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังบันทึกลงฐานข้อมูล...';

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถบันทึกข้อมูลการจองได้');
      }

      document.getElementById('okCode').textContent = data.bookingCode;
      document.getElementById('okText').textContent =
        `${data.packageName} · ${data.people} คน · วันที่ ${data.travelDate} · รวม ฿${Number(data.totalPrice).toLocaleString('th-TH')}`;
      form.classList.add('d-none');
      okBox.classList.remove('d-none');
      loadLiveBookingCount();
    } catch (err) {
      modalError.textContent = err.message;
      modalError.classList.remove('d-none');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'ยืนยันการจอง (บันทึกลงฐานข้อมูล)';
    }
  });

  modal.addEventListener('hidden.bs.modal', () => {
    form.reset();
    form.classList.remove('was-validated', 'd-none');
    okBox.classList.add('d-none');
    modalError.classList.add('d-none');
    updateModalTotal();
  });
})();
