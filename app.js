// ==============================
// NEXA - JAVASCRIPT UTAMA
// ==============================

document.addEventListener("DOMContentLoaded", () => {

    // ==============================
    // 1. ELEMENT
    // ==============================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");
    const themeToggle = document.getElementById("themeToggle");

    const dashboardPage = document.getElementById("dashboardPage");
    const tasksPage = document.getElementById("tasksPage");
    const calendarPage = document.getElementById("calendarPage");
    const notesPage = document.getElementById("notesPage");
    const analyticsPage = document.getElementById("analyticsPage");

    const taskList = document.getElementById("dashboardTaskList");
    const allTasksList = document.getElementById("allTasksList");

    const addTaskBtn = document.getElementById("addTaskBtn");
    const tasksAddBtn = document.getElementById("tasksAddBtn");

    const taskSearch = document.getElementById("taskSearch");
    const taskFilter = document.getElementById("taskFilter");

    // Elemen kalender
    const calendarMonth = document.getElementById("calendarMonth");
    const calendarDays = document.getElementById("calendarDays");
    const agendaTitle = document.getElementById("agendaTitle");
    const agendaList = document.getElementById("agendaList");

    const prevMonthBtn = document.getElementById("prevMonth");
    const nextMonthBtn = document.getElementById("nextMonth");
    const todayBtn = document.getElementById("todayBtn");

    // Elemen catatan
    const notesGrid = document.getElementById("notesGrid");
    const noteSearch = document.getElementById("noteSearch");
    const addNoteBtn = document.getElementById("addNoteBtn");


    // ==============================
    // 2. DATA AWAL
    // ==============================

    let tasks = [];

    try {
        const savedTasks = JSON.parse(localStorage.getItem("nexaTasks"));

        tasks = Array.isArray(savedTasks)
            ? savedTasks
            : (typeof initialTasks !== "undefined" ? initialTasks : []);

    } catch (error) {
        tasks = typeof initialTasks !== "undefined" ? initialTasks : [];
    }

    let notes = [];

    try {
        const savedNotes = JSON.parse(localStorage.getItem("nexaNotes"));
        notes = Array.isArray(savedNotes) ? savedNotes : [];

    } catch (error) {
        notes = [];
    }

    const today = new Date();

    let events = [];

    try {
        const savedEvents = JSON.parse(localStorage.getItem("nexaEvents"));
        events = Array.isArray(savedEvents) ? savedEvents : [];

    } catch (error) {
        events = [];
    }

    function saveEvents() {
        localStorage.setItem("nexaEvents", JSON.stringify(events));
    }

    let displayedMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
    );

    let selectedDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );


    // ==============================
    // 3. SIMPAN DATA
    // ==============================

    function saveTasks() {
        localStorage.setItem("nexaTasks", JSON.stringify(tasks));
    }

    function saveNotes() {
        localStorage.setItem("nexaNotes", JSON.stringify(notes));
    }


    // ==============================
    // 4. TAMPILKAN TANGGAL
    // ==============================

    function displayDate() {
        const currentDate = document.getElementById("currentDate");

        if (!currentDate) return;

        currentDate.textContent = new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }


    // ==============================
    // 5. PERBARUI STATISTIK
    // ==============================

    function updateStatistics() {

        const total = tasks.length;

        const completed = tasks.filter(
            task => task.completed
        ).length;

        const pending = total - completed;

        const todayKey = formatDateKey(new Date());

        const overdue = tasks.filter(task => {

            if (task.completed) return false;

            let dueDate = task.dueDate;

            if (dueDate === "Today") {
                dueDate = todayKey;
            }

            if (dueDate === "Tomorrow") {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                dueDate = formatDateKey(tomorrow);
            }

            return /^\d{4}-\d{2}-\d{2}$/.test(dueDate)
                && dueDate < todayKey;

        }).length;

        const values = {
            totalTasks: total,
            completedTasks: completed,
            inProgressTasks: pending,
            overdueTasks: overdue,
            pageTotalTasks: total,
            pageCompletedTasks: completed,
            pagePendingTasks: pending
        };

        Object.entries(values).forEach(([id, value]) => {

            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }

        });

        // Persentase produktivitas
        const percentage = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        const percentageElement = document.getElementById(
            "productivityPercentage"
        );

        const completedElement = document.getElementById(
            "productivityCompleted"
        );

        const remainingElement = document.getElementById(
            "productivityRemaining"
        );

        if (percentageElement) {
            percentageElement.textContent = `${percentage}%`;
        }

        if (completedElement) {
            completedElement.textContent = completed;
        }

        if (remainingElement) {
            remainingElement.textContent = pending;
        }

        // Lingkaran produktivitas
        const progressCircle = document.querySelector(".progress-circle");

        if (progressCircle) {
            progressCircle.style.background =
                `conic-gradient(#9565ff ${percentage}%, #29293d ${percentage}%)`;
        }
    }


    // ==============================
    // 5A. ANALITIK
    // ==============================

    function renderAnalytics() {

        const total = tasks.length;

        const completed = tasks.filter(
            task => task.completed
        ).length;

        const pending = total - completed;

        const rate = total === 0
            ? 0
            : Math.round((completed / total) * 100);

        const analyticsValues = {
            analyticsTotalTasks: total,
            analyticsCompletedTasks: completed,
            analyticsPendingTasks: pending,
            analyticsCompletionRate: `${rate}%`
        };

        Object.entries(analyticsValues).forEach(([id, value]) => {

            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }

        });

        renderAnalyticsChart();
    }


    function renderAnalyticsChart() {

        const chart = document.getElementById("analyticsChart");

        if (!chart) return;

        const total = tasks.length;

        const completed = tasks.filter(
            task => task.completed
        ).length;

        const pending = total - completed;

        const maxValue = Math.max(total, 1);

        const chartData = [
            { label: "Selesai", value: completed },
            { label: "Belum Selesai", value: pending }
        ];

        chart.innerHTML = chartData.map(item => {

            const width = Math.round(
                (item.value / maxValue) * 100
            );

            return `
                <div class="analytics-chart-row">

                    <div class="analytics-chart-label">
                        ${item.label}
                    </div>

                    <div class="analytics-chart-track">
                        <div
                            class="analytics-chart-bar ${item.label === "Selesai" ? "completed" : "pending"}"
                            style="width: ${width}%">
                        </div>
                    </div>

                    <div class="analytics-chart-value">
                        ${item.value}
                    </div>

                </div>
            `;

        }).join("");
    }


    // ==============================
    // 6. BUAT ELEMEN TUGAS
    // ==============================

    function createTaskElement(task, showDelete = false) {

        const item = document.createElement("div");

        item.className = showDelete
            ? "all-task-item"
            : "task-item";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = Boolean(task.completed);

        checkbox.setAttribute(
            "aria-label",
            `Tandai ${task.title} sebagai selesai`
        );

        checkbox.addEventListener("change", () => {

            task.completed = checkbox.checked;

            saveTasks();
            renderTasks();

        });

        const details = document.createElement("div");

        details.className = showDelete
            ? "all-task-info"
            : "task-details";

        const title = document.createElement("h4");
        title.textContent = task.title;

        const info = document.createElement("p");

        const dueDateLabels = {
            Today: "Hari ini",
            Tomorrow: "Besok"
        };

        const displayedDate =
            dueDateLabels[task.dueDate] || task.dueDate || "Hari ini";

        info.textContent =
            `${task.category || "Umum"} • ${displayedDate}`
            + (task.time ? ` • ${task.time}` : "");

        if (task.completed) {
            details.classList.add("task-completed");
        }

        details.append(title, info);

        const priority = document.createElement("span");

        priority.className =
            `task-priority priority-${String(task.priority || "Medium").toLowerCase()}`;

        const priorityLabels = {
            High: "Tinggi",
            Medium: "Sedang",
            Low: "Rendah"
        };

        priority.textContent =
            priorityLabels[task.priority] || "Sedang";

        item.append(checkbox, details);

        if (showDelete) {

            const actions = document.createElement("div");
            actions.className = "all-task-actions";

            const deleteButton = document.createElement("button");

            deleteButton.className = "delete-task-btn";
            deleteButton.type = "button";

            deleteButton.innerHTML =
                '<i class="fa-solid fa-trash"></i>';

            deleteButton.setAttribute(
                "aria-label",
                `Hapus ${task.title}`
            );

            
deleteButton.addEventListener("click", () => {

    // Hindari dialog konfirmasi muncul dua kali
    if (document.querySelector(".nexa-delete-overlay")) return;

    const overlay = document.createElement("div");
    overlay.className = "nexa-delete-overlay";

    const dialog = document.createElement("div");
    dialog.className = "nexa-delete-dialog";
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "deleteDialogTitle");

    dialog.innerHTML = `
        <div class="nexa-delete-icon">
            <i class="fa-solid fa-trash-can"></i>
        </div>

        <h3 id="deleteDialogTitle">Hapus Tugas?</h3>

        <p class="nexa-delete-message">
            Apakah kamu yakin ingin menghapus tugas ini?
        </p>

        <div class="nexa-delete-task-name"></div>

        <p class="nexa-delete-warning">
            Tugas yang dihapus tidak dapat dikembalikan.
        </p>

        <div class="nexa-delete-actions">
            <button class="nexa-delete-cancel" type="button">
                Batal
            </button>

            <button class="nexa-delete-confirm" type="button">
                <i class="fa-solid fa-trash-can"></i>
                Ya, Hapus Tugas
            </button>
        </div>
    `;

    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    // Masukkan nama tugas dengan aman
    dialog.querySelector(".nexa-delete-task-name")
        .textContent = task.title;

    const cancelButton = dialog.querySelector(".nexa-delete-cancel");
    const confirmButton = dialog.querySelector(".nexa-delete-confirm");

    function closeDialog() {
        overlay.remove();
    }

    cancelButton.addEventListener("click", closeDialog);

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeDialog();
        }
    });

    confirmButton.addEventListener("click", () => {

        tasks = tasks.filter(
            item => item.id !== task.id
        );

        saveTasks();
        renderTasks();

        closeDialog();

    });

                // Tutup dialog dengan tombol Escape
                function handleEscape(event) {
                    if (event.key === "Escape") {
                        closeDialog();
                        document.removeEventListener("keydown", handleEscape);
                    }
                }

                document.addEventListener("keydown", handleEscape);

                // Fokus awal ke tombol batal
                cancelButton.focus();

            });

            actions.append(priority, deleteButton);
            item.appendChild(actions);

        } else {

            item.appendChild(priority);

        }

        return item;
    }


    // ==============================
    // 7. TAMPILKAN TUGAS DI RINGKASAN
    // ==============================

    function renderDashboardTasks() {

        if (!taskList) return;

        taskList.innerHTML = "";

        if (tasks.length === 0) {

            taskList.innerHTML = `
                <div class="empty-state">
                    Belum ada tugas. Tambahkan tugas pertamamu!
                </div>
            `;

            return;
        }

        tasks.forEach(task => {

            taskList.appendChild(
                createTaskElement(task)
            );

        });

    }


    // ==============================
    // 8. TAMPILKAN SEMUA TUGAS
    // ==============================

    function renderAllTasks() {

        if (!allTasksList) return;

        allTasksList.innerHTML = "";

        const searchValue = taskSearch
            ? taskSearch.value.toLowerCase().trim()
            : "";

        const filterValue = taskFilter
            ? taskFilter.value
            : "all";

        const filteredTasks = tasks.filter(task => {

            const matchesSearch =
                String(task.title).toLowerCase().includes(searchValue);

            const matchesFilter =
                filterValue === "all" ||
                (filterValue === "completed" && task.completed) ||
                (filterValue === "pending" && !task.completed);

            return matchesSearch && matchesFilter;

        });

        if (filteredTasks.length === 0) {

            allTasksList.innerHTML = `
                <div class="empty-state">
                    Tidak ada tugas yang cocok.
                </div>
            `;

            return;
        }

        filteredTasks.forEach(task => {

            allTasksList.appendChild(
                createTaskElement(task, true)
            );

        });

    }


    // ==============================
    // 9. PERBARUI SEMUA TAMPILAN TUGAS
    // ==============================

    function renderTasks() {

        updateStatistics();
        renderDashboardTasks();
        renderAllTasks();
        renderAnalytics();

        if (calendarPage && !calendarPage.hidden) {
            renderCalendar();
        }

    }


    // ==============================
    // 10. TAMBAH TUGAS BARU
    // ==============================

    function addTask() {

        // Hindari modal muncul dua kali
        if (document.querySelector(".nexa-task-overlay")) return;

        const overlay = document.createElement("div");

        overlay.className = "nexa-modal-overlay nexa-task-overlay";

        const todayKey = formatDateKey(new Date());

        overlay.innerHTML = `
            <div class="nexa-modal nexa-task-modal">

                <div class="nexa-modal-header">

                    <div>
                        <h2>Tambah Tugas Baru</h2>
                        <p>Rencanakan langkah produktif berikutnya</p>
                    </div>

                    <button
                        class="nexa-modal-close"
                        type="button"
                        aria-label="Tutup">
                        &times;
                    </button>

                </div>

                <form class="nexa-modal-form">

                    <div class="nexa-modal-field">
                        <label>Judul Tugas</label>

                        <input
                            name="title"
                            type="text"
                            placeholder="Apa yang perlu kamu kerjakan?"
                            maxlength="120"
                            required>
                    </div>

                    <div class="nexa-modal-field">
                        <label>Kategori</label>

                        <input
                            name="category"
                            type="text"
                            placeholder="Kerja, Belajar, Pribadi...">
                    </div>

                    <div class="nexa-task-form-row">

                        <div class="nexa-modal-field">
                            <label>Tanggal Tenggat</label>

                            <input
                                name="date"
                                type="date"
                                value="${todayKey}"
                                required>
                        </div>

                        <div class="nexa-modal-field">
                            <label>Waktu</label>

                            <input
                                name="time"
                                type="time">
                        </div>

                    </div>

                    <div class="nexa-modal-field">
                        <label>Prioritas</label>

                        <select name="priority">
                            <option value="Low">Rendah</option>
                            <option value="Medium" selected>Sedang</option>
                            <option value="High">Tinggi</option>
                        </select>
                    </div>

                    <div class="nexa-modal-actions">

                        <button
                            class="nexa-modal-cancel"
                            type="button">
                            Batal
                        </button>

                        <button
                            class="nexa-modal-save"
                            type="submit">
                            Simpan Tugas
                        </button>

                    </div>

                </form>

            </div>
        `;

        document.body.appendChild(overlay);

        const form = overlay.querySelector("form");

        function closeModal() {
            overlay.remove();
        }

        overlay.querySelector(".nexa-modal-close")
            .addEventListener("click", closeModal);

        overlay.querySelector(".nexa-modal-cancel")
            .addEventListener("click", closeModal);

        overlay.addEventListener("click", event => {

            if (event.target === overlay) {
                closeModal();
            }

        });

        form.addEventListener("submit", event => {

            event.preventDefault();

            const title = form.elements.title.value.trim();
            const category = form.elements.category.value.trim();
            const dueDate = form.elements.date.value;
            const time = form.elements.time.value;
            const priority = form.elements.priority.value;

            if (!title || !dueDate) return;

            tasks.unshift({

                id: Date.now(),
                title,
                category: category || "Umum",
                dueDate,
                time,
                priority,
                completed: false

            });

            saveTasks();
            renderTasks();
            closeModal();

        });

        form.elements.title.focus();

    }
        // ==============================
    // 11. TAMBAH KEGIATAN KALENDER
    // ==============================

    function addCalendarEvent() {

        if (document.querySelector(".nexa-event-overlay")) return;

        const overlay = document.createElement("div");

        overlay.className = "nexa-modal-overlay nexa-event-overlay";

        overlay.innerHTML = `
            <div class="nexa-modal">

                <div class="nexa-modal-header">

                    <div>
                        <h2>Tambah Jadwal Kegiatan</h2>
                        <p>Tambahkan kegiatan ke kalender kamu</p>
                    </div>

                    <button
                        class="nexa-modal-close"
                        type="button"
                        aria-label="Tutup">
                        &times;
                    </button>

                </div>

                <form class="nexa-modal-form">

                    <div class="nexa-modal-field">
                        <label>Nama Kegiatan</label>

                        <input
                            name="title"
                            type="text"
                            placeholder="Contoh: Rapat tim"
                            maxlength="120"
                            required>
                    </div>

                    <div class="nexa-modal-field">
                        <label>Kategori</label>

                        <input
                            name="category"
                            type="text"
                            placeholder="Rapat, Belajar, Pribadi...">
                    </div>

                    <div class="nexa-task-form-row">

                        <div class="nexa-modal-field">
                            <label>Tanggal</label>

                            <input
                                name="date"
                                type="date"
                                value="${formatDateKey(selectedDate)}"
                                required>
                        </div>

                        <div class="nexa-modal-field">
                            <label>Waktu Mulai</label>

                            <input
                                name="time"
                                type="time"
                                required>
                        </div>

                    </div>

                    <div class="nexa-modal-field">
                        <label>Durasi</label>

                        <select name="duration">
                            <option value="30">30 menit</option>
                            <option value="60" selected>1 jam</option>
                            <option value="90">1 jam 30 menit</option>
                            <option value="120">2 jam</option>
                            <option value="180">3 jam</option>
                        </select>
                    </div>

                    <div class="nexa-modal-actions">

                        <button
                            class="nexa-modal-cancel"
                            type="button">
                            Batal
                        </button>

                        <button
                            class="nexa-modal-save"
                            type="submit">
                            Simpan Jadwal
                        </button>

                    </div>

                </form>

            </div>
        `;

        document.body.appendChild(overlay);

        const form = overlay.querySelector("form");

        function closeModal() {
            overlay.remove();
        }

        overlay.querySelector(".nexa-modal-close")
            .addEventListener("click", closeModal);

        overlay.querySelector(".nexa-modal-cancel")
            .addEventListener("click", closeModal);

        overlay.addEventListener("click", event => {

            if (event.target === overlay) {
                closeModal();
            }

        });

        form.addEventListener("submit", event => {

            event.preventDefault();

            const title = form.elements.title.value.trim();
            const category = form.elements.category.value.trim();
            const date = form.elements.date.value;
            const time = form.elements.time.value;
            const duration = Number(form.elements.duration.value);

            if (!title || !date || !time) return;

            events.push({

                id: Date.now(),
                title,
                category: category || "Kegiatan",
                date,
                time,
                duration

            });

            saveEvents();

            selectedDate = new Date(`${date}T00:00:00`);

            displayedMonth = new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                1
            );

            renderCalendar();
            closeModal();

        });

        form.elements.title.focus();

    }


    // ==============================
    // 12. FUNGSI FORMAT TANGGAL
    // ==============================

    function formatDateKey(date) {

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, "0");

        const day = String(
            date.getDate()
        ).padStart(2, "0");

        return `${year}-${month}-${day}`;

    }


    // ==============================
    // 13. AMBIL KEGIATAN BERDASARKAN TANGGAL
    // ==============================

    function getTasksForDate(date) {

        const key = formatDateKey(date);

        const todayKey = formatDateKey(new Date());

        const tomorrow = new Date();

        tomorrow.setDate(tomorrow.getDate() + 1);

        const tomorrowKey = formatDateKey(tomorrow);

        const dateMatches = dueDate => {

            if (dueDate === "Today") {
                return key === todayKey;
            }

            if (dueDate === "Tomorrow") {
                return key === tomorrowKey;
            }

            return dueDate === key;

        };

        const dateTasks = tasks

            .filter(task => dateMatches(task.dueDate))

            .map(task => ({

                ...task,
                itemType: "task",
                date: key,
                time: task.time || ""

            }));

        const dateEvents = events

            .filter(event => event.date === key)

            .map(event => ({

                ...event,
                itemType: "event",
                dueDate: event.date,
                priority: ""

            }));

        return [...dateTasks, ...dateEvents].sort((a, b) => {

            return (a.time || "99:99").localeCompare(
                b.time || "99:99"
            );

        });

    }


    // ==============================
    // 14. TAMPILKAN AGENDA
    // ==============================

    function renderAgenda() {

        if (!agendaTitle || !agendaList) return;

        agendaTitle.textContent = selectedDate.toLocaleDateString(
            "id-ID",
            {
                weekday: "long",
                month: "long",
                day: "numeric"
            }
        );

        agendaList.innerHTML = "";

        // Tombol tambah jadwal
        const addEventButton = document.createElement("button");

        addEventButton.type = "button";
        addEventButton.className = "agenda-add-event";

        addEventButton.innerHTML =
            '<i class="fa-solid fa-plus"></i> Tambah Jadwal';

        addEventButton.addEventListener(
            "click",
            addCalendarEvent
        );

        agendaList.appendChild(addEventButton);

        const items = getTasksForDate(selectedDate);

        if (items.length === 0) {

            const empty = document.createElement("div");

            empty.className = "empty-state";

            empty.textContent =
                "Tidak ada kegiatan pada tanggal ini.";

            agendaList.appendChild(empty);

            return;

        }

        items.forEach(itemData => {

            const item = document.createElement("div");

            item.className = "agenda-item";

            if (itemData.itemType === "event") {
                item.classList.add("agenda-event");
            }

            const marker = document.createElement("div");

            marker.className = "agenda-item-marker";

            const details = document.createElement("div");

            details.className = "agenda-item-details";

            const title = document.createElement("h4");

            title.textContent = itemData.title;

            const description = document.createElement("p");

            const priorityLabels = {
                High: "Tinggi",
                Medium: "Sedang",
                Low: "Rendah"
            };

            const typeLabel = itemData.itemType === "event"
                ? "Kegiatan terjadwal"
                : `${priorityLabels[itemData.priority] || "Sedang"} Prioritas`;

            description.textContent =
                `${itemData.category || "Umum"} • ${typeLabel}`;

            details.append(title, description);

            const time = document.createElement("span");

            time.className = "agenda-item-time";

            time.textContent = itemData.time || "Sepanjang hari";

           item.append(marker, details, time);

// Tombol hapus khusus untuk jadwal kalender
if (itemData.itemType === "event") {

    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.className = "agenda-delete-btn";
    deleteButton.innerHTML = '<i class="fa-solid fa-trash"></i>';
    deleteButton.setAttribute("aria-label", "Hapus jadwal");

    deleteButton.addEventListener("click", () => {

        
// Cegah dialog muncul lebih dari sekali
if (document.querySelector(".nexa-event-delete-overlay")) return;

const overlay = document.createElement("div");
overlay.className = "nexa-event-delete-overlay";

const dialog = document.createElement("div");
dialog.className = "nexa-event-delete-dialog";

dialog.innerHTML = `
    <div class="event-delete-icon">
        <i class="fa-solid fa-calendar-xmark"></i>
    </div>

    <h3>Hapus Jadwal?</h3>

    <p class="event-delete-description">
        Apakah kamu yakin ingin menghapus jadwal ini?
    </p>

    <div class="event-delete-name"></div>

    <div class="event-delete-warning">
        <i class="fa-solid fa-circle-info"></i>
        Jadwal yang dihapus tidak dapat dikembalikan.
    </div>

    <div class="event-delete-actions">
        <button type="button" class="event-cancel-btn">
            Batal
        </button>

        <button type="button" class="event-confirm-btn">
            <i class="fa-solid fa-trash-can"></i>
            Ya, Hapus Jadwal
        </button>
    </div>
`;

overlay.appendChild(dialog);
document.body.appendChild(overlay);

dialog.querySelector(".event-delete-name").textContent =
    itemData.title;

const closeDialog = () => overlay.remove();

dialog.querySelector(".event-cancel-btn")
    .addEventListener("click", closeDialog);

overlay.addEventListener("click", event => {
    if (event.target === overlay) closeDialog();
});

dialog.querySelector(".event-confirm-btn")
    .addEventListener("click", () => {

        events = events.filter(
            event => event.id !== itemData.id
        );

        saveEvents();
        renderCalendar();
        closeDialog();
    });
    });

    item.appendChild(deleteButton);
}

agendaList.appendChild(item);

        });

    }


    // ==============================
    // 15. TAMPILKAN KALENDER
    // ==============================

    function renderCalendar() {

        if (!calendarMonth || !calendarDays) return;

        const year = displayedMonth.getFullYear();

        const month = displayedMonth.getMonth();

        calendarMonth.textContent =
            displayedMonth.toLocaleDateString("id-ID", {
                month: "long",
                year: "numeric"
            });

        calendarDays.innerHTML = "";

        const firstDay = new Date(year, month, 1).getDay();

        const daysInMonth = new Date(
            year,
            month + 1,
            0
        ).getDate();

        // Ruang kosong sebelum tanggal pertama
        for (let i = 0; i < firstDay; i++) {

            const emptyDay = document.createElement("div");

            emptyDay.className = "calendar-day empty";

            calendarDays.appendChild(emptyDay);

        }

        // Tampilkan tanggal dalam bulan
        for (let day = 1; day <= daysInMonth; day++) {

            const date = new Date(year, month, day);

            const dateKey = formatDateKey(date);

            const button = document.createElement("button");

            button.className = "calendar-day";

            button.type = "button";

            if (dateKey === formatDateKey(today)) {
                button.classList.add("today");
            }

            if (dateKey === formatDateKey(selectedDate)) {
                button.classList.add("selected");
            }

            const number = document.createElement("span");

            number.className = "calendar-day-number";

            number.textContent = day;

            button.appendChild(number);

            // Titik penanda jika ada kegiatan
            if (getTasksForDate(date).length > 0) {

                const dot = document.createElement("span");

                dot.className = "calendar-event-dot";

                button.appendChild(dot);

            }

            button.addEventListener("click", () => {

                selectedDate = date;

                renderCalendar();
                renderAgenda();

            });

            calendarDays.appendChild(button);

        }

        renderAgenda();

    }


    // ==============================
    // 16. KONTROL KALENDER
    // ==============================

    // Bulan sebelumnya
    if (prevMonthBtn) {

        prevMonthBtn.addEventListener("click", () => {

            displayedMonth.setMonth(
                displayedMonth.getMonth() - 1
            );

            renderCalendar();

        });

    }

    // Bulan berikutnya
    if (nextMonthBtn) {

        nextMonthBtn.addEventListener("click", () => {

            displayedMonth.setMonth(
                displayedMonth.getMonth() + 1
            );

            renderCalendar();

        });

    }

    // Kembali ke hari ini
    if (todayBtn) {

        todayBtn.addEventListener("click", () => {

            selectedDate = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate()
            );

            displayedMonth = new Date(
                today.getFullYear(),
                today.getMonth(),
                1
            );

            renderCalendar();

        });

    }
        // ==============================
    // 17. FITUR CATATAN SAYA
    // ==============================

    function renderNotes() {

        if (!notesGrid) return;

        notesGrid.innerHTML = "";

        const searchValue = noteSearch
            ? noteSearch.value.toLowerCase().trim()
            : "";

        const filteredNotes = notes.filter(note => {

            const title = String(note.title || "").toLowerCase();
            const content = String(note.content || "").toLowerCase();
            const category = String(note.category || "").toLowerCase();

            return title.includes(searchValue) ||
                content.includes(searchValue) ||
                category.includes(searchValue);

        });

        if (filteredNotes.length === 0) {

            notesGrid.innerHTML = `
                <div class="empty-state">
                    Catatan tidak ditemukan. Buat catatan pertamamu!
                </div>
            `;

            return;
        }

        filteredNotes.forEach(note => {

            const card = document.createElement("div");

            card.className = "note-card";

            const category = document.createElement("span");

            category.className = "note-category";
            category.textContent = note.category || "Umum";

            const title = document.createElement("h3");

            title.textContent = note.title;

            const content = document.createElement("p");

            content.className = "note-content";
            content.textContent = note.content;

            const date = document.createElement("small");

            date.textContent = note.date || "";

            const actions = document.createElement("div");

            actions.className = "note-actions";

            const editButton = document.createElement("button");

            editButton.type = "button";

            editButton.innerHTML =
                '<i class="fa-solid fa-pen"></i> Ubah';

            editButton.addEventListener("click", () => {
                editNote(note.id);
            });

            const deleteButton = document.createElement("button");

            deleteButton.type = "button";

            deleteButton.innerHTML =
                '<i class="fa-solid fa-trash"></i> Hapus';

            deleteButton.addEventListener("click", () => {
                deleteNote(note.id);
            });

            actions.append(editButton, deleteButton);

            card.append(category, title, content, date, actions);

            notesGrid.appendChild(card);

        });

    }


    // ==============================
    // 18. TAMBAH CATATAN
    // ==============================

    function addNote() {

        if (document.querySelector(".nexa-note-overlay")) return;

        const overlay = document.createElement("div");

        overlay.className = "nexa-modal-overlay nexa-note-overlay";

        overlay.innerHTML = `
            <div class="nexa-modal">

                <div class="nexa-modal-header">

                    <div>
                        <h2>Buat Catatan Baru</h2>
                        <p>Simpan pemikiran dan ide-ide kamu</p>
                    </div>

                    <button
                        class="nexa-modal-close"
                        type="button"
                        aria-label="Tutup">
                        &times;
                    </button>

                </div>

                <form class="nexa-modal-form">

                    <div class="nexa-modal-field">
                        <label>Judul Catatan</label>

                        <input
                            type="text"
                            name="title"
                            placeholder="Masukkan judul catatan..."
                            required>
                    </div>

                    <div class="nexa-modal-field">
                        <label>Isi Catatan</label>

                        <textarea
                            name="content"
                            placeholder="Tuliskan pemikiranmu..."
                            required></textarea>
                    </div>

                    <div class="nexa-modal-field">
                        <label>Kategori</label>

                        <input
                            type="text"
                            name="category"
                            placeholder="Kerja, Pribadi, Ide...">
                    </div>

                    <div class="nexa-modal-actions">

                        <button
                            class="nexa-modal-cancel"
                            type="button">
                            Batal
                        </button>

                        <button
                            class="nexa-modal-save"
                            type="submit">
                            Simpan Catatan
                        </button>

                    </div>

                </form>

            </div>
        `;

        document.body.appendChild(overlay);

        const form = overlay.querySelector(".nexa-modal-form");

        function closeModal() {
            overlay.remove();
        }

        overlay.querySelector(".nexa-modal-close")
            .addEventListener("click", closeModal);

        overlay.querySelector(".nexa-modal-cancel")
            .addEventListener("click", closeModal);

        overlay.addEventListener("click", event => {

            if (event.target === overlay) {
                closeModal();
            }

        });

        form.addEventListener("submit", event => {

            event.preventDefault();

            const title = form.elements.title.value.trim();
            const content = form.elements.content.value.trim();
            const category = form.elements.category.value.trim();

            if (!title || !content) return;

            const newNote = {

                id: Date.now(),
                title: title,
                content: content,
                category: category || "Umum",

                date: new Date().toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                })

            };

            notes.unshift(newNote);

            saveNotes();
            renderNotes();
            closeModal();

        });

        form.elements.title.focus();

    }


    // ==============================
    // 19. EDIT CATATAN
    // ==============================

    function editNote(id) {

        const note = notes.find(item => item.id === id);

        if (!note) return;

        if (document.querySelector(".nexa-note-overlay")) return;

        const overlay = document.createElement("div");

        overlay.className = "nexa-modal-overlay nexa-note-overlay";

        overlay.innerHTML = `
            <div class="nexa-modal">

                <div class="nexa-modal-header">

                    <div>
                        <h2>Ubah Catatan</h2>
                        <p>Perbarui pemikiran dan ide-ide kamu</p>
                    </div>

                    <button
                        class="nexa-modal-close"
                        type="button"
                        aria-label="Tutup">
                        &times;
                    </button>

                </div>

                <form class="nexa-modal-form">

                    <div class="nexa-modal-field">
                        <label>Judul Catatan</label>

                        <input
                            type="text"
                            name="title"
                            required>
                    </div>

                    <div class="nexa-modal-field">
                        <label>Isi Catatan</label>

                        <textarea
                            name="content"
                            required></textarea>
                    </div>

                    <div class="nexa-modal-field">
                        <label>Kategori</label>

                        <input
                            type="text"
                            name="category">
                    </div>

                    <div class="nexa-modal-actions">

                        <button
                            class="nexa-modal-cancel"
                            type="button">
                            Batal
                        </button>

                        <button
                            class="nexa-modal-save"
                            type="submit">
                            Simpan Perubahan
                        </button>

                    </div>

                </form>

            </div>
        `;

        document.body.appendChild(overlay);

        const form = overlay.querySelector(".nexa-modal-form");

        form.elements.title.value = note.title || "";
        form.elements.content.value = note.content || "";
        form.elements.category.value = note.category || "Umum";

        function closeModal() {
            overlay.remove();
        }

        overlay.querySelector(".nexa-modal-close")
            .addEventListener("click", closeModal);

        overlay.querySelector(".nexa-modal-cancel")
            .addEventListener("click", closeModal);

        overlay.addEventListener("click", event => {

            if (event.target === overlay) {
                closeModal();
            }

        });

        form.addEventListener("submit", event => {

            event.preventDefault();

            const title = form.elements.title.value.trim();
            const content = form.elements.content.value.trim();
            const category = form.elements.category.value.trim();

            if (!title || !content) return;

            note.title = title;
            note.content = content;
            note.category = category || "Umum";

            note.date = new Date().toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });

            saveNotes();
            renderNotes();
            closeModal();

        });

        form.elements.title.focus();

    }


    // ==============================
    // 20. HAPUS CATATAN
    // ==============================

    function deleteNote(id) {

        const note = notes.find(item => item.id === id);

        if (!note) return;

        if (document.querySelector(".nexa-note-overlay")) return;

        const overlay = document.createElement("div");

        overlay.className = "nexa-modal-overlay nexa-note-overlay";

        overlay.innerHTML = `
            <div class="nexa-modal nexa-delete-modal">

                <div class="nexa-modal-header">

                    <div>
                        <h2>Hapus Catatan?</h2>
                        <p>Tindakan ini tidak dapat dibatalkan.</p>
                    </div>

                    <button
                        class="nexa-modal-close"
                        type="button"
                        aria-label="Tutup">
                        &times;
                    </button>

                </div>

                <div class="nexa-delete-content">

                    <div class="nexa-delete-icon">
                        <i class="fa-solid fa-trash"></i>
                    </div>

                    <p>
                        Apakah kamu yakin ingin menghapus
                        <strong></strong>?
                    </p>

                </div>

                <div class="nexa-modal-actions">

                    <button
                        class="nexa-modal-cancel"
                        type="button">
                        Batal
                    </button>

                    <button
                        class="nexa-modal-delete"
                        type="button">
                        <i class="fa-solid fa-trash"></i>
                        Hapus Catatan
                    </button>

                </div>

            </div>
        `;

        document.body.appendChild(overlay);

        overlay.querySelector(".nexa-delete-content strong")
            .textContent = note.title;

        function closeModal() {
            overlay.remove();
        }

        overlay.querySelector(".nexa-modal-close")
            .addEventListener("click", closeModal);

        overlay.querySelector(".nexa-modal-cancel")
            .addEventListener("click", closeModal);

        overlay.addEventListener("click", event => {

            if (event.target === overlay) {
                closeModal();
            }

        });

        overlay.querySelector(".nexa-modal-delete")
            .addEventListener("click", () => {

                notes = notes.filter(item => item.id !== id);

                saveNotes();
                renderNotes();
                closeModal();

            });

    }


    // ==============================
    // 21. TOMBOL DAN PENCARIAN CATATAN
    // ==============================

    if (addNoteBtn) {

        addNoteBtn.addEventListener("click", addNote);

    }

    if (noteSearch) {

        noteSearch.addEventListener(
            "input",
            renderNotes
        );

    }


    // ==============================
    // PENGATURAN NEXA
    // ==============================

    const settingsPage = document.getElementById("settingsPage");
    const settingsThemeToggle = document.getElementById("settingsThemeToggle");
    const notificationToggle = document.getElementById("notificationToggle");
    const settingsProfileName = document.getElementById("settingsProfileName");

    const savedProfileName =
        localStorage.getItem("nexaProfileName") || "Alex Morgan";

    function updateProfileName(name) {
        const cleanName = name.trim();

        if (!cleanName) return;

        localStorage.setItem("nexaProfileName", cleanName);

        if (settingsProfileName) {
            settingsProfileName.textContent = cleanName;
        }

        const profileHeading = document.querySelector(".profile-info h4");
        const profileAvatar = document.querySelector(".profile-avatar");

        if (profileHeading) {
            profileHeading.textContent = cleanName;
        }

        if (profileAvatar) {
            profileAvatar.textContent = cleanName.charAt(0).toUpperCase();
        }

        const dashboardHeading = document.querySelector(
            "#dashboardPage .welcome-section h1"
        );

        if (dashboardHeading) {
            dashboardHeading.innerHTML =
                `Selamat datang, ${cleanName}`;
        }
    }

    updateProfileName(savedProfileName);


  
// UBAH NAMA PROFIL - MODAL KHUSUS NEXA
const editProfileBtn = document.getElementById("editProfileBtn");

if (editProfileBtn) {
    editProfileBtn.addEventListener("click", () => {

        if (document.querySelector(".profile-modal-overlay")) return;

        const currentName =
            localStorage.getItem("nexaProfileName") || "Alex Morgan";

        const overlay = document.createElement("div");
        overlay.className = "profile-modal-overlay";

        overlay.innerHTML = `
            <div class="profile-modal" role="dialog"
                 aria-modal="true" aria-labelledby="profileModalTitle">

                <button class="profile-modal-close" type="button"
                        aria-label="Tutup">&times;</button>

                <div class="profile-modal-avatar">
                    <i class="fa-solid fa-user"></i>
                </div>

                <span class="profile-modal-label">PERSONALISASI AKUN</span>

                <h2 id="profileModalTitle">Ubah Profil</h2>
                <p class="profile-modal-description">
                    Perbarui nama yang akan ditampilkan di ruang kerja Nexa.
                </p>

                <form class="profile-modal-form">
                    <label for="profileNameInput">Nama Pengguna</label>

                    <div class="profile-input-wrap">
                        <i class="fa-solid fa-user"></i>
                        <input id="profileNameInput" name="profileName"
                               type="text" maxlength="40"
                               autocomplete="name" required>
                    </div>

                    <div class="profile-modal-actions">
                        <button class="profile-cancel" type="button">
                            Batal
                        </button>
                        <button class="profile-save" type="submit">
                            <i class="fa-solid fa-check"></i>
                            Simpan Perubahan
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(overlay);

        const form = overlay.querySelector(".profile-modal-form");
        const input = overlay.querySelector("#profileNameInput");
        const closeBtn = overlay.querySelector(".profile-modal-close");

        input.value = currentName;

        function closeModal() {
            overlay.remove();
            document.removeEventListener("keydown", handleEscape);
        }

        function handleEscape(event) {
            if (event.key === "Escape") closeModal();
        }

        closeBtn.addEventListener("click", closeModal);
        overlay.querySelector(".profile-cancel")
            .addEventListener("click", closeModal);

        overlay.addEventListener("click", event => {
            if (event.target === overlay) closeModal();
        });

        form.addEventListener("submit", event => {
            event.preventDefault();

            const newName = input.value.trim();

            if (!newName) {
                input.focus();
                return;
            }

            updateProfileName(newName);
            closeModal();
        });

        document.addEventListener("keydown", handleEscape);
        input.focus();
        input.select();
    });
}

    // GANTI TEMA DARI PENGATURAN
    if (settingsThemeToggle) {
        settingsThemeToggle.addEventListener("click", () => {
            if (themeToggle) {
                themeToggle.click();
            } else {
                document.body.classList.toggle("light-theme");

                localStorage.setItem(
                    "nexaTheme",
                    document.body.classList.contains("light-theme")
                        ? "light"
                        : "dark"
                );
            }
        });
    }


    // PREFERENSI NOTIFIKASI
    if (notificationToggle) {
        notificationToggle.checked =
            localStorage.getItem("nexaNotifications") === "enabled";

        notificationToggle.addEventListener("change", () => {
            localStorage.setItem(
                "nexaNotifications",
                notificationToggle.checked ? "enabled" : "disabled"
            );
        });
    }


    // EKSPOR DATA
    const exportDataBtn = document.getElementById("exportDataBtn");

    if (exportDataBtn) {
        exportDataBtn.addEventListener("click", () => {
            const backup = {
                tasks: tasks,
                notes: notes,
                events: events,
                profileName:
                    localStorage.getItem("nexaProfileName") || "Alex Morgan"
            };

            const file = new Blob(
                [JSON.stringify(backup, null, 2)],
                { type: "application/json" }
            );

            const url = URL.createObjectURL(file);
            const link = document.createElement("a");

            link.href = url;
            link.download = "nexa-backup.json";
            link.click();

            URL.revokeObjectURL(url);
        });
    }


    // IMPOR DATA
    const importDataBtn = document.getElementById("importDataBtn");
    const importDataInput = document.getElementById("importDataInput");

    if (importDataBtn && importDataInput) {
        importDataBtn.addEventListener("click", () => {
            importDataInput.click();
        });

        importDataInput.addEventListener("change", async () => {
            const file = importDataInput.files[0];

            if (!file) return;

            try {
                const content = await file.text();
                const backup = JSON.parse(content);

                if (
                    !backup ||
                    !Array.isArray(backup.tasks) ||
                    !Array.isArray(backup.notes) ||
                    !Array.isArray(backup.events)
                ) {
                    throw new Error("Format file tidak sesuai.");
                }

                const confirmed = confirm(
                    "Impor data akan mengganti tugas, catatan, dan agenda saat ini. Lanjutkan?"
                );

                if (!confirmed) {
                    importDataInput.value = "";
                    return;
                }

                tasks = backup.tasks;
                notes = backup.notes;
                events = backup.events;

                saveTasks();
                saveNotes();
                saveEvents();

                if (backup.profileName) {
                    updateProfileName(backup.profileName);
                }

                renderTasks();
                renderCalendar();
                renderNotes();

                alert("Data Nexa berhasil diimpor!");

            } catch (error) {
                alert("Gagal mengimpor data. Pastikan file JSON Nexa valid.");
                console.error(error);

            } finally {
                importDataInput.value = "";
            }
        });
    }


    // HAPUS SEMUA DATA
    const clearAllDataBtn = document.getElementById("clearAllDataBtn");

    if (clearAllDataBtn) {
        clearAllDataBtn.addEventListener("click", () => {
            const confirmed = confirm(
                "PERINGATAN: Semua tugas, catatan, dan agenda akan dihapus permanen. Lanjutkan?"
            );

            if (!confirmed) return;

            tasks = [];
            notes = [];
            events = [];

            saveTasks();
            saveNotes();
            saveEvents();

            renderTasks();
            renderCalendar();
            renderNotes();

            alert("Semua data Nexa berhasil dihapus.");
        });
    }

    // ==============================
    // 22. NAVIGASI HALAMAN
    // ==============================

    function showPage(page) {

        const pages = [
            "dashboard",
            "tasks",
            "calendar",
            "notes",
            "analytics",
            "settings"
        ];

        if (!pages.includes(page)) {
            alert("Halaman ini akan segera tersedia!");
            return;
        }

        if (dashboardPage) {
            dashboardPage.hidden = page !== "dashboard";
        }

        if (tasksPage) {
            tasksPage.hidden = page !== "tasks";
        }

        if (calendarPage) {
            calendarPage.hidden = page !== "calendar";
        }

        if (notesPage) {
            notesPage.hidden = page !== "notes";
        }

        if (analyticsPage) {
            analyticsPage.hidden = page !== "analytics";
        }

        if (settingsPage) {
    settingsPage.hidden = page !== "settings";
}

        document.querySelectorAll(".nav-link").forEach(link => {

            link.classList.toggle(
                "active",
                link.dataset.page === page
            );

        });

        const breadcrumb = document.querySelector(
            ".breadcrumb strong"
        );

        const pageNames = {
            dashboard: "Ringkasan",
            tasks: "Tugas Saya",
            calendar: "Kalender",
            notes: "Catatan Saya",
            analytics: "Analitik",
            settings: "Pengaturan"
        };

        if (breadcrumb) {
            breadcrumb.textContent = pageNames[page];
        }

        if (window.innerWidth <= 900 && sidebar) {
            sidebar.classList.remove("show");
        }

        if (page === "tasks") {
            renderAllTasks();
        }

        if (page === "calendar") {
            renderCalendar();
        }

        if (page === "notes") {
            renderNotes();
        }

        if (page === "analytics") {
            renderAnalytics();
        }

    }


    // Klik navigasi
    document.querySelectorAll(".nav-link").forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            showPage(link.dataset.page);

        });

    });


    // ==============================
    // 23. SIDEBAR MOBILE
    // ==============================

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", () => {

            sidebar.classList.toggle("show");

        });

    }


    // ==============================
    // 24. GANTI TEMA
    // ==============================

    if (themeToggle) {

        themeToggle.addEventListener("click", () => {

            document.body.classList.toggle("light-theme");

            const icon = themeToggle.querySelector("i");

            if (document.body.classList.contains("light-theme")) {

                if (icon) {
                    icon.className = "fa-solid fa-sun";
                }

                localStorage.setItem("nexaTheme", "light");

            } else {

                if (icon) {
                    icon.className = "fa-regular fa-moon";
                }

                localStorage.setItem("nexaTheme", "dark");

            }

        });

    }


    // Muat tema tersimpan
    if (localStorage.getItem("nexaTheme") === "light") {

        document.body.classList.add("light-theme");

        const icon = themeToggle?.querySelector("i");

        if (icon) {
            icon.className = "fa-solid fa-sun";
        }

    }


    // ==============================
    // 25. PENCARIAN DAN FILTER TUGAS
    // ==============================

    if (taskSearch) {

        taskSearch.addEventListener(
            "input",
            renderAllTasks
        );

    }

    if (taskFilter) {

        taskFilter.addEventListener(
            "change",
            renderAllTasks
        );

    }


    // ==============================
    // 26. TOMBOL TAMBAH TUGAS
    // ==============================

    if (addTaskBtn) {

        addTaskBtn.addEventListener(
            "click",
            addTask
        );

    }

    if (tasksAddBtn) {

        tasksAddBtn.addEventListener(
            "click",
            addTask
        );

    }


    // ==============================
    // 27. TOMBOL MODE FOKUS
    // ==============================

    const focusBtn = document.getElementById("focusBtn");

    if (focusBtn) {

        focusBtn.addEventListener("click", () => {

            alert(
                "Mode Fokus akan segera tersedia! Tetap produktif."
            );

        });

    }


    // ==============================
    // 28. JALANKAN APLIKASI
    // ==============================

    displayDate();

    saveTasks();
    saveNotes();
    saveEvents();

    renderTasks();
    renderCalendar();
    renderNotes();
    renderAnalytics();

    showPage("dashboard");

    console.log("Ruang kerja Nexa berhasil dijalankan!");

});