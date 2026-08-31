async function loadDashboardStats() {
    try {
        const res = await fetch('/employees/stats');
        if (!res.ok) return;
        const stats = await res.json();

        const totalEl = document.getElementById('statTotalEmployees');
        const avgSalEl = document.getElementById('statAvgSalary');
        const avgExpEl = document.getElementById('statAvgExp');
        const deptCountEl = document.getElementById('statDeptCount');

        if (totalEl) totalEl.innerText = stats.total_employees || 0;
        if (avgSalEl) avgSalEl.innerText = `$${(stats.avg_salary || 0).toLocaleString()}`;
        if (avgExpEl) avgExpEl.innerText = `${stats.avg_experience || 0} Yrs`;

        const depts = stats.department_distribution || {};
        const deptKeys = Object.keys(depts);
        if (deptCountEl) deptCountEl.innerText = deptKeys.length;

        const container = document.getElementById('deptDistributionList');
        if (!container) return;

        if (deptKeys.length === 0) {
            container.innerHTML = `<div class="text-center text-muted py-3">No departments found.</div>`;
            return;
        }

        const maxCount = Math.max(...Object.values(depts), 1);
        container.innerHTML = deptKeys.map(dept => {
            const count = depts[dept];
            const pct = Math.round((count / maxCount) * 100);
            return `
                <div>
                    <div class="d-flex justify-content-between small fw-semibold mb-1">
                        <span>${escapeHtml(dept)}</span>
                        <span>${count} employee${count > 1 ? 's' : ''}</span>
                    </div>
                    <div class="progress rounded-pill" style="height: 8px;">
                        <div class="progress-bar bg-primary rounded-pill" role="progressbar" style="width: ${pct}%;"></div>
                    </div>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error('Failed to load dashboard stats:', err);
    }
}
