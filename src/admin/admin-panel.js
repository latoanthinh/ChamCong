export async function mountAdminPanel({ today, callbacks }) {
    const mount = document.getElementById('adminMount');
    if (!mount) return null;

    if (!document.getElementById('adminPanel')) {
        try {
            const response = await fetch('./src/admin/admin-panel.html');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            mount.innerHTML = await response.text();
        } catch (error) {
            console.warn('Không thể tải file giao diện admin; đang dùng giao diện dự phòng.', error);
            mount.innerHTML = `
                <section id="adminPanel" class="admin-panel">
                    <div class="section-heading"><div><span class="eyebrow">QUẢN TRỊ</span><h2>Đội ngũ nhân viên</h2></div>
                        <div class="admin-heading-actions">
                            <button id="createEmployeeBtn" type="button" class="btn-primary">+ Tạo tài khoản</button>
                            <button id="refreshEmployeesBtn" type="button" class="btn-secondary">↻ Làm mới</button>
                        </div>
                    </div>
                    <div class="admin-summary">
                        <div class="admin-stat"><strong id="totalEmployees">0</strong><span>Tổng nhân viên</span></div>
                        <div class="admin-stat is-active"><strong id="activeEmployees">0</strong><span>Đang hoạt động</span></div>
                        <div class="admin-stat is-checked"><strong id="checkedEmployees">0</strong><span>Đã chấm hôm nay</span></div>
                        <div class="admin-stat is-late"><strong id="lateEmployees">0</strong><span>Đi trễ</span></div>
                        <div class="admin-stat is-missing"><strong id="missingEmployees">0</strong><span>Thiếu công</span></div>
                        <div class="admin-stat is-leave"><strong id="leaveEmployees">0</strong><span>Đang nghỉ</span></div>
                    </div>
                    <section class="overtime-schedule">
                        <div><span class="eyebrow">ĐIỀU CHỈNH THỜI GIAN LÀM VIỆC</span><h3>Thời gian làm việc theo ngày</h3></div>
                        <div class="overtime-schedule-fields">
                            <label><span>Chế độ áp dụng</span><select id="overtimeScheduleMode"><option value="day">Theo ngày</option><option value="month">Theo tháng</option></select></label>
                            <label><span id="overtimeScheduleDateLabel">Ngày áp dụng</span><input id="overtimeScheduleDate" type="date"></label>
                            <label><span>Giờ bắt đầu làm việc</span><input id="overtimeScheduleCheckIn" type="time" value="08:00"></label>
                            <label><span>Giờ kết thúc làm việc</span><input id="overtimeScheduleCheckOut" type="time" value="18:30"></label>
                        </div>
                        <div class="overtime-schedule-actions"><span id="overtimeScheduleStatus" role="status"></span><button id="clearOvertimeScheduleBtn" type="button" class="btn-outline">Khôi phục giờ mặc định</button><button id="saveOvertimeScheduleBtn" type="button" class="btn-primary">Áp dụng thời gian</button></div>
                    </section>
                    <section id="holidaySchedulePanel" class="overtime-schedule holiday-schedule">
                        <div><span class="eyebrow">ĐIỀU CHỈNH NGÀY NGHỈ</span><h3>Lịch nghỉ của nhân viên</h3></div>
                        <div class="overtime-schedule-fields holiday-schedule-fields">
                            <label><span>Ngày nghỉ</span><input id="holidayScheduleDate" type="date"></label>
                            <label><span>Tên ngày nghỉ</span><input id="holidayScheduleName" type="text" maxlength="80" placeholder="Ví dụ: Nghỉ bù"></label>
                        </div>
                        <div class="overtime-schedule-actions"><span id="holidayScheduleStatus" role="status"></span><button id="clearHolidayScheduleBtn" type="button" class="btn-outline">Xóa lịch ngày này</button><button id="saveHolidayScheduleBtn" type="button" class="btn-primary">Áp dụng ngày nghỉ</button></div>
                    </section>
                    <div id="adminDashboard" class="admin-dashboard">
                        <div class="admin-dashboard-heading"><div><span class="eyebrow">PHÂN TÍCH NHANH</span><h3>Toàn cảnh chấm công</h3></div><span id="adminDashboardPeriod" class="dashboard-period"></span></div>
                        <div class="admin-insight-grid">
                            <article class="insight-card"><div class="insight-card-heading"><div><span class="insight-kicker">NHỊP ĐỘ ĐI LÀM</span><h4>Số lượt chấm theo ngày</h4></div><span id="attendanceRateLabel" class="insight-value">0%</span></div><div id="attendanceChart" class="attendance-chart"></div></article>
                            <article class="insight-card"><div class="insight-card-heading"><div><span class="insight-kicker">PHÂN BỔ TRẠNG THÁI</span><h4>Tình hình tháng</h4></div></div><div class="status-chart-wrap"><div id="statusDonut" class="status-donut"><span id="statusDonutTotal">0</span></div><div id="statusLegend" class="status-legend"></div></div></article>
                        </div>
                        <div class="admin-insight-grid admin-insight-grid-bottom">
                            <article class="insight-card"><div class="insight-card-heading"><div><span class="insight-kicker">CẦN QUAN TÂM</span><h4>Trạng thái hôm nay</h4></div><span id="todayCoverageLabel" class="subtle-label">0/0 đã chấm</span></div><div id="todayAttentionList" class="attention-list"></div></article>
                            <article class="insight-card"><div class="insight-card-heading"><div><span class="insight-kicker">HIỆU SUẤT ĐỘI NGŨ</span><h4>Nhân viên nổi bật</h4></div></div><div id="employeeLeaderboard" class="leaderboard"></div></article>
                        </div>
                    </div>
                    <div id="adminEmployees" class="admin-tools">
                        <input id="adminMonth" type="month" aria-label="Tháng báo cáo">
                        <select id="adminStatusFilter" aria-label="Lọc trạng thái">
                            <option value="">Tất cả trạng thái</option><option value="Đi làm">Đi làm</option><option value="Đi trễ">Đi trễ</option><option value="Về sớm">Về sớm</option><option value="Nghỉ">Nghỉ</option><option value="Quên chấm công">Quên chấm công</option><option value="Thiếu giờ">Thiếu giờ</option>
                        </select>
                        <input id="employeeSearch" type="search" placeholder="Tìm tên hoặc email nhân viên" aria-label="Tìm nhân viên">
                    </div>
                    <div id="employeeList" class="employee-list" aria-busy="true"></div>
                </section>`;
        }
    }

    document.getElementById('adminMonth').value = today.slice(0, 7);
    document.getElementById('overtimeScheduleDate').value = today;
    document.getElementById('holidayScheduleDate').value = today;
    document.getElementById('adminPanel').classList.remove('hidden');

    if (mount.dataset.adminMounted === 'true') {
        return document.getElementById('adminPanel');
    }
    mount.dataset.adminMounted = 'true';

    document.getElementById('employeeSearch').addEventListener('input', callbacks.renderEmployees);
    document.getElementById('refreshEmployeesBtn').addEventListener('click', callbacks.loadEmployees);
    document.getElementById('createEmployeeBtn').addEventListener('click', callbacks.createEmployee);
    document.getElementById('adminMonth').addEventListener('change', () => {
        callbacks.updateAdminSummary();
        callbacks.renderEmployees();
    });
    document.getElementById('adminStatusFilter').addEventListener('change', callbacks.renderEmployees);
    document.getElementById('overtimeScheduleDate').addEventListener('change', callbacks.updateOvertimeSchedule);
    document.getElementById('overtimeScheduleMode').addEventListener('change', event => {
        const dateInput = document.getElementById('overtimeScheduleDate');
        const dateLabel = document.getElementById('overtimeScheduleDateLabel');
        const title = document.querySelector('#overtimeScheduleTitle');
        if (event.target.value === 'month') {
            dateInput.type = 'month';
            dateInput.value = dateInput.value.slice(0, 7);
            dateLabel.textContent = 'Tháng áp dụng';
            if (title) title.textContent = 'Thời gian làm việc theo tháng';
        } else {
            dateInput.type = 'date';
            dateInput.value = dateInput.value.length === 7 ? `${dateInput.value}-01` : dateInput.value;
            dateLabel.textContent = 'Ngày áp dụng';
            if (title) title.textContent = 'Thời gian làm việc theo ngày';
        }
        callbacks.updateOvertimeSchedule();
    });
    document.getElementById('saveOvertimeScheduleBtn').addEventListener('click', () => callbacks.saveOvertimeSchedule(false));
    document.getElementById('clearOvertimeScheduleBtn').addEventListener('click', () => callbacks.saveOvertimeSchedule(true));
    document.getElementById('holidayScheduleDate').addEventListener('change', callbacks.updateHolidaySchedule);
    document.getElementById('saveHolidayScheduleBtn').addEventListener('click', () => callbacks.saveHolidaySchedule(false));
    document.getElementById('clearHolidayScheduleBtn').addEventListener('click', () => callbacks.saveHolidaySchedule(true));

    return document.getElementById('adminPanel');
}
