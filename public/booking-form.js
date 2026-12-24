(() => {
  const PACKAGES = {
    'Ocean Explorer · 100 m': { price: 129000, depth: '100 METERS', img: 'package-1.jpg' },
    'Deep Explorer · 1,000 m': { price: 590000, depth: '1,000 METERS', img: 'package-2.jpg' },
    'Abyss Explorer · 4,000 m': { price: 2490000, depth: '4,000 METERS', img: 'package-3.jpg' },
    'Challenger Mission · 10,000 m': { price: 9900000, depth: '10,000 METERS', img: 'package-4.jpg' }
  };

  const form = document.getElementById('bookingPageForm');
  const formAlert = document.getElementById('formAlert');
  const formTitle = document.getElementById('formTitle');
  const formSubtitle = document.getElementById('formSubtitle');
  const editCodeBanner = document.getElementById('editCodeBanner');
  const displayBookingCode = document.getElementById('displayBookingCode');
  const submitBtn = document.getElementById('submitBtn');

  // ช่องกรอกข้อมูล
  const packageNameEl = document.getElementById('packageName');
  const customerNameEl = document.getElementById('customerName');
  const emailEl = document.getElementById('email');
  const travelDateEl = document.getElementById('travelDate');
  const peopleEl = document.getElementById('people');
  const statusEl = document.getElementById('status');
  const notesEl = document.getElementById('notes');

  // ส่วนแสดงสรุปค่าใช้จ่ายแบบเรียลไทม์ (DOM)
  const summaryImg = document.getElementById('summaryImg');
  const summaryPkgName = document.getElementById('summaryPkgName');
  const summaryDepth = document.getElementById('summaryDepth');
  const summaryUnitPrice = document.getElementById('summaryUnitPrice');
  const summaryPeople = document.getElementById('summaryPeople');
  const summaryTotal = document.getElementById('summaryTotal');

  const params = new URLSearchParams(window.location.search);
  const editId = params.get('id');
  const preselectedPkg = params.get('pkg');
  const todayStr = new Date().toISOString().split('T')[0];

  function showAlert(message, type = 'danger') {
    formAlert.className = `alert alert-${type}`;
    formAlert.textContent = message;
  }

  function clearAlert() {
    formAlert.className = 'alert d-none';
    formAlert.textContent = '';
  }

  // อัปเดตการ์ดสรุปราคาด้านขวาด้วย JavaScript & DOM
  function updateSummary() {
    const pkgKey = packageNameEl.value;
    const info = PACKAGES[pkgKey] || PACKAGES['Ocean Explorer · 100 m'];
    const people = Math.min(4, Math.max(1, Number(peopleEl.value) || 1));
    const total = info.price * people;

    summaryImg.src = info.img;
    summaryPkgName.textContent = pkgKey;
    summaryDepth.textContent = info.depth;
    summaryUnitPrice.textContent = '฿' + info.price.toLocaleString('th-TH');
    summaryPeople.textContent = `${people} คน`;
    summaryTotal.textContent = '฿' + total.toLocaleString('th-TH');
  }

  // ตรวจสอบความถูกต้องของฟอร์มก่อนส่งด้วย JavaScript & DOM
  function validateForm() {
    let isValid = true;

    const setFieldState = (el, ok, errorElId, msg) => {
      el.classList.remove('is-valid', 'is-invalid');
      if (ok) {
        el.classList.add('is-valid');
      } else {
        el.classList.add('is-invalid');
        if (errorElId && msg) {
          document.getElementById(errorElId).textContent = msg;
        }
        isValid = false;
      }
    };

    const nameVal = customerNameEl.value.trim();
    setFieldState(
      customerNameEl,
      nameVal.length >= 2,
      'customerNameError',
      'กรุณากรอกชื่อ-นามสกุลอย่างน้อย 2 ตัวอักษร'
    );

    const emailVal = emailEl.value.trim();
    const emailRegex = /^\S+@\S+\.\S+$/;
    setFieldState(
      emailEl,
      emailRegex.test(emailVal),
      'emailError',
      'กรุณากรอกอีเมลให้ถูกต้อง เช่น name@example.com'
    );

    const dateVal = travelDateEl.value;
    if (!dateVal) {
      setFieldState(travelDateEl, false, 'travelDateError', 'กรุณาเลือกวันที่เดินทาง');
    } else if (!editId && dateVal < todayStr) {
      setFieldState(
        travelDateEl,
        false,
        'travelDateError',
        'วันที่เดินทางต้องเป็นวันนี้หรือวันในอนาคต'
      );
    } else {
      setFieldState(travelDateEl, true);
    }

    const peopleVal = Number(peopleEl.value);
    setFieldState(
      peopleEl,
      Number.isInteger(peopleVal) && peopleVal >= 1 && peopleVal <= 4,
      'peopleError',
      'จำนวนผู้เดินทางต้องเป็นตัวเลขตั้งแต่ 1 ถึง 4 คน'
    );

    return isValid;
  }

  // โหลดข้อมูลเดิมเมื่ออยู่ในโหมดแก้ไข (GET /api/bookings/:id)
  async function initPage() {
    if (editId) {
      formTitle.textContent = 'แก้ไขข้อมูลการจองทริปดำน้ำ';
      formSubtitle.textContent = 'ปรับปรุงข้อมูลที่ต้องการแล้วกดบันทึก ระบบจะส่งคำขอ PUT ไปยัง MongoDB';
      submitBtn.innerHTML = '<i class="bi bi-save me-1"></i>บันทึกการแก้ไข';

      try {
        const res = await fetch(`/api/bookings/${encodeURIComponent(editId)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'ไม่พบข้อมูลการจองนี้');

        editCodeBanner.classList.remove('d-none');
        displayBookingCode.textContent = data.bookingCode;

        // ตั้งค่าแพ็กเกจ (ถ้าแพ็กเกจเดิมไม่อยู่ในรายการมาตรฐานให้เพิ่ม option ชั่วคราว)
        if (![...packageNameEl.options].some((o) => o.value === data.packageName)) {
          const opt = document.createElement('option');
          opt.value = data.packageName;
          opt.textContent = data.packageName;
          packageNameEl.appendChild(opt);
        }

        packageNameEl.value = data.packageName;
        customerNameEl.value = data.customerName;
        emailEl.value = data.email;
        travelDateEl.value = data.travelDate;
        peopleEl.value = data.people;
        statusEl.value = data.status || 'Confirmed';
        notesEl.value = data.notes || '';
        updateSummary();
      } catch (err) {
        showAlert(`ไม่สามารถโหลดข้อมูลเดิมได้: ${err.message}`, 'danger');
        submitBtn.disabled = true;
      }
    } else {
      travelDateEl.min = todayStr;
      if (preselectedPkg && PACKAGES[preselectedPkg]) {
        packageNameEl.value = preselectedPkg;
      }
      updateSummary();
    }
  }

  // ส่งฟอร์มไปยัง Backend: POST /api/bookings หรือ PUT /api/bookings/:id
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();

    if (!validateForm()) {
      showAlert('กรุณาตรวจสอบข้อมูลในช่องที่ขึ้นสีแดงให้ครบถ้วนก่อนบันทึก', 'warning');
      return;
    }

    const payload = {
      packageName: packageNameEl.value,
      customerName: customerNameEl.value.trim(),
      email: emailEl.value.trim(),
      travelDate: travelDateEl.value,
      people: Number(peopleEl.value),
      status: statusEl.value,
      notes: notesEl.value.trim()
    };

    const url = editId ? `/api/bookings/${encodeURIComponent(editId)}` : '/api/bookings';
    const method = editId ? 'PUT' : 'POST';

    try {
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังบันทึกข้อมูล...';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'ไม่สามารถบันทึกข้อมูลได้');
      }

      const queryMsg = editId ? 'updated' : 'created';
      window.location.href = `bookings.html?msg=${queryMsg}`;
    } catch (err) {
      showAlert(`เกิดข้อผิดพลาด: ${err.message}`, 'danger');
      submitBtn.disabled = false;
      submitBtn.innerHTML = editId
        ? '<i class="bi bi-save me-1"></i>บันทึกการแก้ไข'
        : '<i class="bi bi-check2-circle me-1"></i>บันทึกการจอง';
    }
  });

  packageNameEl.addEventListener('change', updateSummary);
  peopleEl.addEventListener('input', updateSummary);

  initPage();
})();
