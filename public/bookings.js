(() => {
  const grid = document.getElementById('bookingsGrid');
  const loadingBox = document.getElementById('loadingBox');
  const emptyBox = document.getElementById('emptyBox');
  const statusAlert = document.getElementById('statusAlert');

  const statCount = document.getElementById('statCount');
  const statPeople = document.getElementById('statPeople');
  const statRevenue = document.getElementById('statRevenue');

  const searchInput = document.getElementById('searchInput');
  const filterPackage = document.getElementById('filterPackage');
  const filterStatus = document.getElementById('filterStatus');
  const btnRefresh = document.getElementById('btnRefresh');

  const deleteModalEl = document.getElementById('deleteModal');
  const deleteModal = new bootstrap.Modal(deleteModalEl);
  const deleteSummary = document.getElementById('deleteSummary');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

  let allBookings = [];
  let pendingDeleteId = null;

  function escapeHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showAlert(message, type = 'success') {
    statusAlert.className = `alert alert-${type} alert-dismissible fade show`;
    statusAlert.innerHTML = `${escapeHtml(message)}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>`;
  }

  // แสดงแจ้งเตือนเมื่อเปลี่ยนหน้ากลับมาจากหน้าเพิ่ม/แก้ไข
  const params = new URLSearchParams(window.location.search);
  const msg = params.get('msg');
  if (msg === 'created') {
    showAlert('เพิ่มรายการจองใหม่ลงใน MongoDB เรียบร้อยแล้ว!', 'success');
    window.history.replaceState({}, '', 'bookings.html');
  } else if (msg === 'updated') {
    showAlert('อัปเดตข้อมูลการจองใน MongoDB เรียบร้อยแล้ว!', 'info');
    window.history.replaceState({}, '', 'bookings.html');
  }

  // อัปเดตตัวเลขสรุปด้านบน (DOM)
  function updateStats(list) {
    const active = list.filter((b) => b.status !== 'Cancelled');
    const peopleSum = active.reduce((sum, b) => sum + (Number(b.people) || 0), 0);
    const revenueSum = active.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);

    statCount.textContent = list.length.toLocaleString('th-TH');
    statPeople.textContent = peopleSum.toLocaleString('th-TH');
    statRevenue.textContent = '฿' + revenueSum.toLocaleString('th-TH');
  }

  // แสดงรายการจองเป็นการ์ดใน Bootstrap Grid
  function renderBookings() {
    const q = searchInput.value.trim().toLowerCase();
    const pkg = filterPackage.value;
    const st = filterStatus.value;

    const filtered = allBookings.filter((b) => {
      const matchQuery =
        !q ||
        (b.bookingCode || '').toLowerCase().includes(q) ||
        (b.customerName || '').toLowerCase().includes(q) ||
        (b.email || '').toLowerCase().includes(q) ||
        (b.packageName || '').toLowerCase().includes(q);
      const matchPkg = pkg === 'All' || b.packageName === pkg;
      const matchSt = st === 'All' || b.status === st;
      return matchQuery && matchPkg && matchSt;
    });

    updateStats(filtered);

    if (filtered.length === 0) {
      grid.innerHTML = '';
      emptyBox.classList.remove('d-none');
      return;
    }

    emptyBox.classList.add('d-none');
    grid.innerHTML = filtered
      .map((b) => {
        const statusClass = `status-${b.status || 'Confirmed'}`;
        const priceText = '฿' + Number(b.totalPrice || 0).toLocaleString('th-TH');
        const notesHtml = b.notes
          ? `<div class="booking-meta mt-2 pt-2 border-top border-secondary border-opacity-25 small opacity-75">
               <i class="bi bi-chat-left-text"></i> หมายเหตุ: ${escapeHtml(b.notes)}
             </div>`
          : '';

        return `
          <div class="col-lg-6 col-12">
            <article class="glass booking-card">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <div class="booking-code">${escapeHtml(b.bookingCode)}</div>
                  <h2 class="fs-5 fw-semibold mb-0">${escapeHtml(b.packageName)}</h2>
                </div>
                <span class="status-badge ${statusClass}">${escapeHtml(b.status)}</span>
              </div>

              <div class="row g-2 my-2 booking-meta">
                <div class="col-sm-6 col-12">
                  <i class="bi bi-person"></i> ${escapeHtml(b.customerName)}
                </div>
                <div class="col-sm-6 col-12 text-truncate" title="${escapeHtml(b.email)}">
                  <i class="bi bi-envelope"></i> ${escapeHtml(b.email)}
                </div>
                <div class="col-sm-6 col-12">
                  <i class="bi bi-calendar-event"></i> เดินทาง: ${escapeHtml(b.travelDate)}
                </div>
                <div class="col-sm-6 col-12">
                  <i class="bi bi-people"></i> จำนวน: ${escapeHtml(b.people)} คน
                </div>
              </div>

              ${notesHtml}

              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-auto pt-3 border-top border-secondary border-opacity-50">
                <div>
                  <span class="small opacity-75 d-block">ยอดรวม</span>
                  <strong class="fs-4 text-warning">${priceText}</strong>
                </div>
                <div class="d-flex gap-2">
                  <a href="booking-form.html?id=${encodeURIComponent(b._id)}" class="btn btn-cyan-outline btn-sm">
                    <i class="bi bi-pencil-square me-1"></i>แก้ไข
                  </a>
                  <button type="button" class="btn btn-outline-danger btn-sm rounded-pill px-3 btn-delete" data-id="${escapeHtml(b._id)}">
                    <i class="bi bi-trash me-1"></i>ลบ
                  </button>
                </div>
              </div>
            </article>
          </div>
        `;
      })
      .join('');

    // ผูก Event ปุ่มลบในแต่ละการ์ด
    grid.querySelectorAll('.btn-delete').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = allBookings.find((item) => item._id === btn.dataset.id);
        if (!target) return;
        pendingDeleteId = target._id;
        deleteSummary.innerHTML = `
          <div><strong>รหัส:</strong> ${escapeHtml(target.bookingCode)}</div>
          <div><strong>ผู้จอง:</strong> ${escapeHtml(target.customerName)}</div>
          <div><strong>แพ็กเกจ:</strong> ${escapeHtml(target.packageName)} (${escapeHtml(target.people)} คน)</div>
        `;
        deleteModal.show();
      });
    });
  }

  // ดึงข้อมูลจาก REST API: GET /api/bookings
  async function loadBookings() {
    loadingBox.classList.remove('d-none');
    emptyBox.classList.add('d-none');
    grid.innerHTML = '';

    try {
      const res = await fetch('/api/bookings');
      if (!res.ok) throw new Error('ไม่สามารถโหลดรายการจองจากเซิร์ฟเวอร์ได้');
      allBookings = await res.json();
      renderBookings();
    } catch (err) {
      showAlert(`เกิดข้อผิดพลาด: ${err.message}`, 'danger');
    } finally {
      loadingBox.classList.add('d-none');
    }
  }

  // ยืนยันการลบผ่าน REST API: DELETE /api/bookings/:id
  confirmDeleteBtn.addEventListener('click', async () => {
    if (!pendingDeleteId) return;
    try {
      confirmDeleteBtn.disabled = true;
      confirmDeleteBtn.textContent = 'กำลังลบ...';

      const res = await fetch(`/api/bookings/${encodeURIComponent(pendingDeleteId)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ลบรายการจองไม่สำเร็จ');

      deleteModal.hide();
      showAlert(`ลบรายการจอง ${data.deleted?.bookingCode || ''} ออกจาก MongoDB แล้ว`, 'warning');
      await loadBookings();
    } catch (err) {
      showAlert(`เกิดข้อผิดพลาด: ${err.message}`, 'danger');
    } finally {
      confirmDeleteBtn.disabled = false;
      confirmDeleteBtn.textContent = 'ยืนยันการลบ';
      pendingDeleteId = null;
    }
  });

  // Event สำหรับค้นหา กรอง และรีเฟรช
  searchInput.addEventListener('input', renderBookings);
  filterPackage.addEventListener('change', renderBookings);
  filterStatus.addEventListener('change', renderBookings);
  btnRefresh.addEventListener('click', loadBookings);

  loadBookings();
})();
