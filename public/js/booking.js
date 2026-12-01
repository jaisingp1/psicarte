// ----------------------------------------------------
// BOOKING WIDGET LOGIC (Interactive Card Pickers + 5-Minute Grid Availability)
// ----------------------------------------------------
function getProviderInitials(name) {
    return String(name || 'P')
        .split(/\s+/)
        .filter(Boolean)
        .map(part => part[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();
}

function getProviderModalitySummary(provider) {
    const shifts = provider?.shifts || [];
    const hasVirtual = shifts.some(s => s.room_type === 'Virtual');
    const hasPhysical = shifts.some(s => s.room_type === 'Física');
    if (hasVirtual && hasPhysical) return 'Online y Presencial';
    if (hasVirtual) return 'Online';
    if (hasPhysical) return 'Presencial';
    return 'Atención agendable';
}

function initBookingWidget() {
    const provSelect = document.getElementById("booking-provider");
    if (!provSelect) return;

    provSelect.innerHTML = '<option value="">Selecciona profesional...</option>';
    (state.providers || []).forEach(p => {
        provSelect.innerHTML += `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml((p.specialty || p.role || '').split(" (")[0])})</option>`;
    });

    const servSelect = document.getElementById("booking-service");
    if (servSelect) {
        servSelect.innerHTML = '<option value="">Selecciona un profesional primero...</option>';
    }

    renderBookingProviderCards();
    renderBookingProviderServicesCards('');
    setSearchMethod('provider');
    initBookingServiceAll();
}

function renderBookingProviderCards() {
    const container = document.getElementById("booking-provider-cards");
    const provSelect = document.getElementById("booking-provider");
    if (!container || !provSelect) return;

    const selectedId = provSelect.value;
    const providers = state.providers || [];

    if (providers.length === 0) {
        container.innerHTML = '<div class="booking-picker-empty">No hay profesionales disponibles en este momento.</div>';
        return;
    }

    container.innerHTML = providers.map(p => {
        const isSelected = p.id === selectedId;
        const specialty = (p.specialty || p.role || 'Profesional').split(" (")[0];
        const servicesCount = (p.services || []).length;
        const modalityText = getProviderModalitySummary(p);
        return `
            <button type="button"
                class="booking-choice-card${isSelected ? ' selected' : ''}"
                data-provider-id="${escapeHtml(p.id)}"
                aria-pressed="${isSelected}"
                onclick="selectBookingProviderCard('${escapeHtml(p.id)}')">
                <i class="fa-solid fa-circle-check booking-choice-check" aria-hidden="true"></i>
                <div class="booking-choice-top">
                    <span class="booking-choice-avatar" aria-hidden="true">${escapeHtml(getProviderInitials(p.name))}</span>
                    <div>
                        <div class="booking-choice-title">${escapeHtml(p.name)}</div>
                        <div class="booking-choice-sub">${escapeHtml(specialty)}</div>
                    </div>
                </div>
                <div class="booking-choice-meta">
                    <span><i class="fa-solid fa-laptop-medical"></i> ${escapeHtml(modalityText)}</span>
                    <span>${servicesCount} servicio${servicesCount !== 1 ? 's' : ''}</span>
                </div>
            </button>
        `;
    }).join('');
}

function renderBookingProviderServicesCards(provId) {
    const container = document.getElementById("booking-service-cards");
    const servSelect = document.getElementById("booking-service");
    if (!container) return;

    if (!provId) {
        container.innerHTML = '<div class="booking-picker-empty">Selecciona un profesional arriba para ver sus prestaciones y aranceles.</div>';
        return;
    }

    const provider = (state.providers || []).find(p => p.id === provId);
    const services = provider?.services || [];
    const selectedServId = servSelect ? servSelect.value : '';

    if (services.length === 0) {
        container.innerHTML = '<div class="booking-picker-empty">Este profesional aún no tiene servicios configurados.</div>';
        return;
    }

    container.innerHTML = services.map(s => {
        const sId = s.service_id || s.id;
        const isSelected = sId === selectedServId;
        return `
            <button type="button"
                class="booking-choice-card${isSelected ? ' selected' : ''}"
                data-service-id="${escapeHtml(sId)}"
                aria-pressed="${isSelected}"
                onclick="selectBookingProviderServiceCard('${escapeHtml(sId)}')">
                <i class="fa-solid fa-circle-check booking-choice-check" aria-hidden="true"></i>
                <div class="booking-choice-title">${escapeHtml(s.name)}</div>
                <div class="booking-choice-sub"><i class="fa-solid fa-clock"></i> ${Number(s.duration || 50)} minutos</div>
                <div class="booking-choice-meta">
                    <span>Arancel por sesión</span>
                    <span class="booking-choice-price">$${Number(s.price || 0).toLocaleString("es-CL")}</span>
                </div>
            </button>
        `;
    }).join('');
}

function selectBookingProviderCard(provId) {
    const provSelect = document.getElementById("booking-provider");
    if (!provSelect) return;
    provSelect.value = provId;
    onBookingProviderChange();
}

function selectBookingProviderServiceCard(serviceId) {
    const servSelect = document.getElementById("booking-service");
    if (!servSelect) return;
    servSelect.value = serviceId;
    renderBookingProviderServicesCards(document.getElementById("booking-provider")?.value || '');
}

function setSearchMethod(method) {
    bookingSearchMethod = method;

    const tabProvider = document.getElementById("tab-provider");
    const tabService = document.getElementById("tab-service");
    const groupProvider = document.getElementById("search-by-provider-group");
    const groupService = document.getElementById("search-by-service-group");

    if (!tabProvider || !tabService || !groupProvider || !groupService) return;

    if (method === 'provider') {
        tabProvider.classList.add("active");
        tabProvider.setAttribute("aria-selected", "true");
        tabService.classList.remove("active");
        tabService.setAttribute("aria-selected", "false");
        groupProvider.style.display = "block";
        groupService.style.display = "none";
    } else {
        tabService.classList.add("active");
        tabService.setAttribute("aria-selected", "true");
        tabProvider.classList.remove("active");
        tabProvider.setAttribute("aria-selected", "false");
        groupService.style.display = "block";
        groupProvider.style.display = "none";
    }
}

function initBookingServiceAll() {
    const servAllSelect = document.getElementById("booking-service-all");
    if (!servAllSelect) return;

    servAllSelect.innerHTML = '<option value="">Selecciona un servicio...</option>';
    (state.services || []).forEach(s => {
        servAllSelect.innerHTML += `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)}</option>`;
    });

    const provAutoSelect = document.getElementById("booking-provider-auto");
    if (provAutoSelect) {
        provAutoSelect.innerHTML = '<option value="">Cualquier profesional disponible</option>';
    }

    const searchInput = document.getElementById("booking-service-search");
    if (searchInput && !searchInput.dataset.bound) {
        searchInput.dataset.bound = "true";
        searchInput.addEventListener("input", () => {
            renderBookingAllServicesCards(searchInput.value);
        });
    }

    renderBookingAllServicesCards(searchInput ? searchInput.value : '');
    renderBookingAutoProvidersCards('');
}

function renderBookingAllServicesCards(filterText = '') {
    const container = document.getElementById("booking-service-all-cards");
    const servAllSelect = document.getElementById("booking-service-all");
    if (!container || !servAllSelect) return;

    const selectedServiceId = servAllSelect.value;
    const query = String(filterText || '').trim().toLowerCase();
    const services = (state.services || []).filter(s =>
        !query || (s.name || '').toLowerCase().includes(query)
    );

    if (services.length === 0) {
        container.innerHTML = '<div class="booking-picker-empty">No se encontraron servicios con ese criterio.</div>';
        return;
    }

    container.innerHTML = services.map(s => {
        const isSelected = s.id === selectedServiceId;
        const providersList = Array.isArray(s.providers) ? s.providers : [];
        const prices = providersList.map(p => Number(p.price)).filter(v => !Number.isNaN(v) && v > 0);
        const minPrice = prices.length ? Math.min(...prices) : null;
        const priceLabel = minPrice !== null ? `Desde $${minPrice.toLocaleString("es-CL")}` : 'Consultar';

        return `
            <button type="button"
                class="booking-choice-card${isSelected ? ' selected' : ''}"
                data-service-id="${escapeHtml(s.id)}"
                aria-pressed="${isSelected}"
                onclick="selectBookingAllServiceCard('${escapeHtml(s.id)}')">
                <i class="fa-solid fa-circle-check booking-choice-check" aria-hidden="true"></i>
                <div class="booking-choice-title">${escapeHtml(s.name)}</div>
                <div class="booking-choice-sub">${providersList.length} profesional${providersList.length !== 1 ? 'es' : ''} disponible${providersList.length !== 1 ? 's' : ''}</div>
                <div class="booking-choice-meta">
                    <span>Referencia</span>
                    <span class="booking-choice-price">${priceLabel}</span>
                </div>
            </button>
        `;
    }).join('');
}

function renderBookingAutoProvidersCards(serviceId) {
    const container = document.getElementById("booking-provider-auto-cards");
    const provAutoSelect = document.getElementById("booking-provider-auto");
    if (!container || !provAutoSelect) return;

    if (!serviceId) {
        container.innerHTML = '<div class="booking-picker-empty">Selecciona un servicio para ver los profesionales disponibles o continuar con cualquiera disponible.</div>';
        return;
    }

    const selectedProvId = provAutoSelect.value;
    const service = (state.services || []).find(s => s.id === serviceId);
    const serviceProviders = Array.isArray(service?.providers) ? service.providers : [];

    let html = `
        <button type="button"
            class="booking-choice-card${selectedProvId === '' ? ' selected' : ''}"
            data-provider-id=""
            aria-pressed="${selectedProvId === ''}"
            onclick="selectBookingAutoProviderCard('')">
            <i class="fa-solid fa-circle-check booking-choice-check" aria-hidden="true"></i>
            <div class="booking-choice-top">
                <span class="booking-choice-avatar" aria-hidden="true"><i class="fa-solid fa-wand-magic-sparkles"></i></span>
                <div>
                    <div class="booking-choice-title">Cualquier profesional disponible</div>
                    <div class="booking-choice-sub">Muestra todos los horarios abiertos</div>
                </div>
            </div>
            <div class="booking-choice-meta">
                <span>Mayor flexibilidad</span>
                <span class="booking-choice-price">Automático</span>
            </div>
        </button>
    `;

    serviceProviders.forEach(p => {
        const provUser = (state.providers || []).find(u => u.id === p.provider_id);
        const name = provUser ? provUser.name : (p.provider_name || 'Profesional');
        const specialty = provUser ? (provUser.specialty || provUser.role || '').split(" (")[0] : 'Especialista';
        const isSelected = selectedProvId === p.provider_id;
        html += `
            <button type="button"
                class="booking-choice-card${isSelected ? ' selected' : ''}"
                data-provider-id="${escapeHtml(p.provider_id)}"
                aria-pressed="${isSelected}"
                onclick="selectBookingAutoProviderCard('${escapeHtml(p.provider_id)}')">
                <i class="fa-solid fa-circle-check booking-choice-check" aria-hidden="true"></i>
                <div class="booking-choice-top">
                    <span class="booking-choice-avatar" aria-hidden="true">${escapeHtml(getProviderInitials(name))}</span>
                    <div>
                        <div class="booking-choice-title">${escapeHtml(name)}</div>
                        <div class="booking-choice-sub">${escapeHtml(specialty)} • ${Number(p.duration || 50)} min</div>
                    </div>
                </div>
                <div class="booking-choice-meta">
                    <span>Arancel</span>
                    <span class="booking-choice-price">$${Number(p.price || 0).toLocaleString("es-CL")}</span>
                </div>
            </button>
        `;
    });

    container.innerHTML = html;
}

function selectBookingAllServiceCard(serviceId) {
    const servAllSelect = document.getElementById("booking-service-all");
    if (!servAllSelect) return;
    servAllSelect.value = serviceId;
    onBookingServiceAllChange();
}

function selectBookingAutoProviderCard(providerId) {
    const provAutoSelect = document.getElementById("booking-provider-auto");
    if (!provAutoSelect) return;
    provAutoSelect.value = providerId;
    const servAllSelect = document.getElementById("booking-service-all");
    renderBookingAutoProvidersCards(servAllSelect ? servAllSelect.value : '');
}

function onBookingServiceAllChange() {
    const serviceId = document.getElementById("booking-service-all").value;
    const provAutoSelect = document.getElementById("booking-provider-auto");
    if (!provAutoSelect) return;

    provAutoSelect.innerHTML = '<option value="">Cualquier profesional disponible</option>';
    const searchInput = document.getElementById("booking-service-search");
    renderBookingAllServicesCards(searchInput ? searchInput.value : '');

    if (!serviceId) {
        renderBookingAutoProvidersCards('');
        return;
    }

    const service = (state.services || []).find(s => s.id === serviceId);
    if (!service || !Array.isArray(service.providers)) {
        renderBookingAutoProvidersCards(serviceId);
        return;
    }

    service.providers.forEach(p => {
        const provUser = (state.providers || []).find(u => u.id === p.provider_id);
        const name = provUser ? provUser.name : p.provider_name || 'Profesional';
        provAutoSelect.innerHTML += `<option value="${escapeHtml(p.provider_id)}">${escapeHtml(name)} - $${Number(p.price).toLocaleString("es-CL")} (${p.duration} min)</option>`;
    });

    renderBookingAutoProvidersCards(serviceId);
}

function onBookingProviderChange() {
    const provId = document.getElementById("booking-provider").value;
    const servSelect = document.getElementById("booking-service");

    renderBookingProviderCards();

    if (!provId) {
        servSelect.innerHTML = '<option value="">Selecciona un profesional primero...</option>';
        renderBookingProviderServicesCards('');
        return;
    }

    const provider = (state.providers || []).find(p => p.id === provId);
    servSelect.innerHTML = '<option value="">Selecciona servicio...</option>';
    (provider?.services || []).forEach(s => {
        servSelect.innerHTML += `<option value="${escapeHtml(s.service_id || s.id)}">${escapeHtml(s.name)} - $${Number(s.price).toLocaleString("es-CL")} (${s.duration} min)</option>`;
    });

    renderBookingProviderServicesCards(provId);
}

function goToStep(stepNum) {
    if (stepNum === 1) {
        renderBookingProviderCards();
        const currentProvId = document.getElementById("booking-provider")?.value || '';
        renderBookingProviderServicesCards(currentProvId);
    }

    if (stepNum === 2 && bookingState.step === 1) {
        if (bookingSearchMethod === 'provider') {
            const provId = document.getElementById("booking-provider").value;
            const servId = document.getElementById("booking-service").value;

            if (!provId || !servId) {
                showToast("Por favor complete todas las selecciones del Paso 1", "error");
                return;
            }

            bookingState.provider = state.providers.find(p => p.id === provId);
            bookingState.service = bookingState.provider.services.find(s => (s.service_id || s.id) === servId);
            bookingState.service.id = servId;
        } else {
            const servId = document.getElementById("booking-service-all").value;
            const provId = document.getElementById("booking-provider-auto").value;

            if (!servId) {
                showToast("Por favor selecciona un servicio en el Paso 1", "error");
                return;
            }

            bookingState.service = (state.services || []).find(s => s.id === servId);
            bookingState.provider = provId ? state.providers.find(p => p.id === provId) : null;
        }

        bookingState.room = null;
        bookingState.date = null;
        bookingState.timeSlot = null;
        bookingState.startTime = null;
        bookingState.endTime = null;
        bookingState.availableDates = [];
        bookingState.daySpots = [];

        // Preview en Paso 2
        const s2Prov = document.getElementById("step2-sum-provider");
        const s2Serv = document.getElementById("step2-sum-service");
        const s2Price = document.getElementById("step2-sum-price");

        if (s2Prov) s2Prov.innerText = bookingState.provider ? bookingState.provider.name : 'Cualquiera disponible';
        if (s2Serv) s2Serv.innerText = bookingState.service ? bookingState.service.name : '-';
        if (s2Price) s2Price.innerText = bookingState.provider && bookingState.service?.price ? `$${Number(bookingState.service.price).toLocaleString("es-CL")}` : 'Según profesional';

        const dateLabel = document.getElementById("selected-date-label");
        if (dateLabel) dateLabel.innerText = "Selecciona una fecha en el calendario";

        loadAvailabilityForStep2();
    }

    if (stepNum === 3 && bookingState.step === 2) {
        if (!bookingState.date || !bookingState.startTime || !bookingState.room) {
            showToast("Debe seleccionar una Fecha y un Bloque Horario disponible", "error");
            return;
        }

        // Preview en Paso 3
        const s3Prov = document.getElementById("step3-sum-provider");
        const s3Serv = document.getElementById("step3-sum-service");
        const s3Date = document.getElementById("step3-sum-datetime");
        const s3Price = document.getElementById("step3-sum-price");

        if (s3Prov) s3Prov.innerText = bookingState.provider?.name || '-';
        if (s3Serv) s3Serv.innerText = `${bookingState.service.name} (${bookingState.duration} min)`;

        const [y, m, d] = bookingState.date.split("-");
        const dateObj = new Date(y, parseInt(m, 10) - 1, d);
        const friendlyDate = dateObj.toLocaleDateString("es-CL", { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
        if (s3Date) s3Date.innerText = `${friendlyDate} • ${bookingState.timeSlot} hrs`;
        if (s3Price) s3Price.innerText = `$${Number(bookingState.price).toLocaleString("es-CL")}`;

        // Auto-fill si está autenticado
        if (state.currentUser && state.currentUser.role === "usuario") {
            const nameEl = document.getElementById("client-name");
            const emailEl = document.getElementById("client-email");
            const rutEl = document.getElementById("client-rut");
            const phoneEl = document.getElementById("client-phone");
            if (nameEl) nameEl.value = state.currentUser.name || '';
            if (emailEl) emailEl.value = state.currentUser.email || '';
            if (rutEl) rutEl.value = state.currentUser.rut || '';
            if (phoneEl) phoneEl.value = state.currentUser.phone || '';
            const msgEl = document.getElementById("logged-in-autofill-msg");
            if (msgEl) msgEl.style.display = "block";
        }
    }

    if (stepNum === 4 && bookingState.step === 3) {
        const form = document.getElementById("booking-form");
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        bookingState.client = {
            name: document.getElementById("client-name").value,
            rut: document.getElementById("client-rut").value,
            email: document.getElementById("client-email").value,
            phone: document.getElementById("client-phone").value
        };

        // Render Summary Paso 4
        document.getElementById("sum-provider").innerText = bookingState.provider?.name || '-';
        document.getElementById("sum-service").innerText = bookingState.service.name;
        document.getElementById("sum-room").innerText = `${bookingState.room.name} (${bookingState.room.type === 'Virtual' ? 'Online' : 'Presencial'})`;
        document.getElementById("sum-datetime").innerText = `${bookingState.date} a las ${bookingState.timeSlot}`;
        document.getElementById("sum-patient").innerText = `${bookingState.client.name} (RUT: ${bookingState.client.rut})`;
        document.getElementById("sum-price").innerText = `$${Number(bookingState.price).toLocaleString("es-CL")}`;
    }

    document.querySelectorAll(".booking-pane").forEach(pane => pane.classList.remove("active"));
    const targetPane = document.getElementById(`pane-step-${stepNum}`);
    if (targetPane) targetPane.classList.add("active");

    document.querySelectorAll(".step-indicator").forEach((ind, idx) => {
        ind.classList.remove("active", "completed");
        if (idx + 1 === stepNum) {
            ind.classList.add("active");
        } else if (idx + 1 < stepNum) {
            ind.classList.add("completed");
        }
    });

    bookingState.step = stepNum;
}

// Carga disponibilidad mensual para el calendario
async function loadAvailabilityForStep2() {
    if (!bookingState.service) return;

    const slotsGrid = document.getElementById("booking-slots");
    if (slotsGrid) {
        slotsGrid.innerHTML = '<div class="slots-status-message"><i class="fa-solid fa-calendar-day"></i> Selecciona un día marcado con punto para ver horarios disponibles.</div>';
    }

    try {
        const params = new URLSearchParams({
            serviceId: bookingState.service.id,
            year: currentYear,
            month: currentMonth + 1
        });
        if (bookingState.provider?.id) {
            params.set('providerId', bookingState.provider.id);
        }

        const res = await fetch(`/api/availability?${params.toString()}`);
        if (res.ok) {
            const data = await res.json();
            bookingState.availableDates = data.availableDates || [];
        } else {
            bookingState.availableDates = [];
        }
    } catch (e) {
        console.error("Error al cargar disponibilidad:", e);
        bookingState.availableDates = [];
    }

    renderCalendar();
}

function renderCalendar() {
    const calendarMonthYear = document.getElementById("calendar-month-year");
    const calendarGrid = document.getElementById("booking-calendar");
    if (!calendarMonthYear || !calendarGrid) return;

    calendarMonthYear.innerText = `${MONTH_NAMES[currentMonth]} ${currentYear}`;
    calendarGrid.innerHTML = "";

    const headers = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"];
    headers.forEach(h => {
        calendarGrid.innerHTML += `<div class="calendar-day-header">${h}</div>`;
    });

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        calendarGrid.innerHTML += '<div class="calendar-cell empty" aria-hidden="true"></div>';
    }

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    for (let day = 1; day <= daysInMonth; day++) {
        const monthStr = String(currentMonth + 1).padStart(2, '0');
        const dayStr = String(day).padStart(2, '0');
        const dateStr = `${currentYear}-${monthStr}-${dayStr}`;

        let cellClass = "calendar-cell";
        let tooltipAttr;

        const isPastDate = dateStr < todayStr;
        const isAvailable = (bookingState.availableDates || []).includes(dateStr);
        const isDisabled = isPastDate || !isAvailable;

        if (isPastDate) {
            cellClass += " disabled";
            tooltipAttr = 'title="Fecha pasada" disabled';
        } else if (!isAvailable) {
            cellClass += " disabled";
            tooltipAttr = 'title="Sin horarios disponibles" disabled';
        } else {
            cellClass += " available";
            tooltipAttr = `aria-label="Seleccionar ${dayStr} de ${MONTH_NAMES[currentMonth]} ${currentYear}"`;
        }

        if (dateStr === todayStr) {
            cellClass += " today";
        }

        if (bookingState.date === dateStr) {
            cellClass += " selected";
        }

        calendarGrid.innerHTML += `<button type="button" class="${cellClass}" ${tooltipAttr} ${isDisabled ? '' : `onclick="selectDate('${dateStr}', this)"`}>${day}</button>`;
    }
}

function prevMonth() {
    const today = new Date();
    if (currentYear === today.getFullYear() && currentMonth <= today.getMonth()) {
        showToast("No puedes agendar en meses pasados", "error");
        return;
    }
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    loadAvailabilityForStep2();
}

function nextMonth() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    loadAvailabilityForStep2();
}

function buildGroupedSlotsHtml(daySpots) {
    const groups = [
        { key: 'morning', label: 'Mañana', icon: 'fa-sun', items: [] },
        { key: 'afternoon', label: 'Tarde', icon: 'fa-cloud-sun', items: [] },
        { key: 'evening', label: 'Noche', icon: 'fa-moon', items: [] }
    ];

    daySpots.forEach((spot, idx) => {
        const hour = parseInt(String(spot.startTime || '00:00').split(':')[0], 10);
        const entry = { spot, idx };
        if (hour < 12) {
            groups[0].items.push(entry);
        } else if (hour < 19) {
            groups[1].items.push(entry);
        } else {
            groups[2].items.push(entry);
        }
    });

    const nonEmptyGroups = groups.filter(g => g.items.length > 0);
    return `
        <div class="slots-groups-stack">
            ${nonEmptyGroups.map(group => `
                <div class="slot-period-group">
                    <div class="slot-period-title"><i class="fa-solid ${group.icon}"></i> ${group.label}</div>
                    <div class="time-slots-grid">
                        ${group.items.map(({ spot, idx }) => {
                            const isSelected = bookingState.startTime === spot.startTime &&
                                bookingState.room?.id === spot.roomId &&
                                bookingState.provider?.id === spot.providerId;
                            const btnClass = "slot-btn" + (isSelected ? " selected" : "");
                            const isVirtual = spot.roomType === 'Virtual';
                            const icon = isVirtual ? 'fa-wifi' : 'fa-building';
                            const modLabel = isVirtual ? 'Online' : 'Presencial';
                            return `
                                <button class="${btnClass}" type="button" data-spot-index="${idx}" onclick="selectSpotIndex(${idx})">
                                    <span class="slot-time">${escapeHtml(spot.startTime)} - ${escapeHtml(spot.endTime)}</span>
                                    <span class="slot-meta">
                                        <i class="fa-solid ${icon}"></i> ${modLabel} • ${escapeHtml((spot.providerName || '').split(' ')[0])}
                                    </span>
                                    <span class="slot-meta slot-price">
                                        $${Number(spot.price).toLocaleString("es-CL")}
                                    </span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

async function selectDate(dateStr, element) {
    if (element.classList.contains("disabled")) return;

    bookingState.date = dateStr;
    bookingState.timeSlot = null;
    bookingState.startTime = null;
    bookingState.endTime = null;
    bookingState.room = null;

    document.querySelectorAll("#booking-calendar .calendar-cell").forEach(c => c.classList.remove("selected"));
    element.classList.add("selected");

    const slotsGrid = document.getElementById("booking-slots");
    const label = document.getElementById("selected-date-label");
    if (!slotsGrid || !label) return;

    const [year, month, day] = dateStr.split("-");
    const dateObj = new Date(year, parseInt(month, 10) - 1, day);
    const friendlyDate = dateObj.toLocaleDateString("es-CL", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    label.innerText = `Horas para: ${friendlyDate}`;
    slotsGrid.innerHTML = `
        <div class="time-slots-grid" aria-busy="true">
            <div class="skeleton skeleton-btn"></div>
            <div class="skeleton skeleton-btn"></div>
            <div class="skeleton skeleton-btn"></div>
        </div>
    `;

    try {
        const params = new URLSearchParams({
            serviceId: bookingState.service.id,
            date: dateStr
        });
        if (bookingState.provider?.id) {
            params.set('providerId', bookingState.provider.id);
        }

        const res = await fetch(`/api/availability?${params.toString()}`);
        if (!res.ok) {
            slotsGrid.innerHTML = '<div class="slots-status-message">No se pudieron cargar los horarios.</div>';
            return;
        }

        const data = await res.json();
        bookingState.daySpots = data.spots || [];
        bookingState.daySpots.sort((a, b) => {
            if (a.spotStartMins != null && b.spotStartMins != null) {
                return a.spotStartMins - b.spotStartMins;
            }
            return (a.startTime || '').localeCompare(b.startTime || '');
        });

        if (bookingState.daySpots.length === 0) {
            slotsGrid.innerHTML = '<div class="slots-status-message">No hay horarios disponibles para este día.</div>';
            return;
        }

        slotsGrid.innerHTML = buildGroupedSlotsHtml(bookingState.daySpots);
    } catch (e) {
        console.error("Error al obtener spots del día:", e);
        slotsGrid.innerHTML = '<div class="slots-status-message">Error consultando disponibilidad.</div>';
    }
}

function selectSpotIndex(idx) {
    const spot = bookingState.daySpots?.[idx];
    if (!spot) return;

    bookingState.provider = { id: spot.providerId, name: spot.providerName };
    bookingState.room = { id: spot.roomId, name: spot.roomName, type: spot.roomType, meet_enabled: spot.roomMeetEnabled };
    bookingState.startTime = spot.startTime;
    bookingState.endTime = spot.endTime;
    bookingState.timeSlot = spot.timeSlot;
    bookingState.duration = spot.duration;
    bookingState.price = spot.price;

    document.querySelectorAll("#booking-slots .slot-btn").forEach((b) => {
        const btnIndex = Number(b.dataset.spotIndex);
        b.classList.toggle("selected", btnIndex === idx);
    });
}

// Procesa el agendamiento y pago con Khipu
async function processPayment() {
    showToast("Creando solicitud de agendamiento...", "info");

    const newBooking = {
        serviceId: bookingState.service.id,
        providerId: bookingState.provider.id,
        roomId: bookingState.room.id,
        date: bookingState.date,
        startTime: bookingState.startTime,
        clientEmail: bookingState.client.email,
        clientName: bookingState.client.name,
        clientRut: bookingState.client.rut,
        clientPhone: bookingState.client.phone
    };

    try {
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(newBooking)
        });

        const result = await response.json();

        if (!response.ok) {
            showToast(result.error || "Error al registrar la reserva", "error");
            return;
        }

        const bookingId = result.id;

        // Iniciar pago con Khipu
        showToast("Generando cobro seguro con Khipu...", "info");
        const khipuResponse = await fetch('/api/khipu/create-payment', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ bookingId })
        });

        const khipuResult = await khipuResponse.json();
        if (!khipuResponse.ok) {
            showToast(khipuResult.error || "Error al iniciar pasarela Khipu", "error");
            return;
        }

        const { paymentId } = khipuResult;

        if (typeof Khipu === 'undefined') {
            showToast("Error: SDK de Khipu no cargado. Reintentando...", "error");
            window.location.reload();
            return;
        }

        const mountEl = document.getElementById('khipu-web-root') || document.body;
        mountEl.innerHTML = '';

        const khipuPrimaryColor = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim();
        const khipu = new Khipu();
        khipu.startOperation(paymentId, (res) => {
            handleKhipuResult(res, bookingId);
        }, {
            mountElement: mountEl,
            modal: true,
            modalOptions: { maxWidth: 450, maxHeight: 860 },
            options: {
                style: { primaryColor: khipuPrimaryColor, fontFamily: 'Inter' },
                skipExitPage: false
            }
        });

    } catch (e) {
        showToast("Error de conexión al procesar el pago.", "error");
    }
}

async function handleKhipuResult(result, bookingId) {
    if (result.result === 'OK') {
        showToast("Pago registrado por Khipu. Confirmando reserva...", "info");
        await pollPaymentStatus(bookingId);
    } else if (result.result === 'ERROR') {
        showToast(result.exitTitle || 'Error en el proceso de pago con Khipu.', "error");
    } else if (result.result === 'WARNING') {
        showToast(result.exitTitle || 'El pago está pendiente de confirmación.', "warning");
        await pollPaymentStatus(bookingId);
    }
}

async function pollPaymentStatus(bookingId, maxAttempts = 15, intervalMs = 2000) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const response = await fetch(`/api/bookings/${bookingId}/payment-status`);
            if (response.ok) {
                const data = await response.json();
                if (data.status === 'Paid') {
                    showToast("¡Pago confirmado y cita agendada exitosamente!", "success");
                    window.location.href = `/exito?bookingId=${bookingId}`;
                    return true;
                } else if (data.status === 'Payment_Conflict') {
                    window.location.href = `/exito?bookingId=${bookingId}`;
                    return false;
                }
            }
        } catch (_) {
            // Reintento silencioso
        }
        await new Promise(resolve => setTimeout(resolve, intervalMs));
    }

    showToast("Tu pago está siendo procesado por Khipu. Te enviaremos un correo de confirmación tan pronto sea validado.", "info");

    bookingState = {
        step: 1, provider: null, service: null, room: null,
        date: null, timeSlot: null, startTime: null, endTime: null,
        daySpots: [], availableDates: [],
        client: { name: "", rut: "", email: "", phone: "" }
    };
    await loadAllData();
    initBookingWidget();
    goToStep(1);

    return false;
}
