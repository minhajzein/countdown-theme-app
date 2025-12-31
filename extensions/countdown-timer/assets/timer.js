(function () {
    const container = document.getElementById('countdown-timer-widget');
    if (!container) return;

    const shop = container.dataset.shop;
    const productId = container.dataset.productId;
    const collectionIds = container.dataset.collectionIds;

    // Replace with your actual deployed App URL or use a proxy if setup.
    // Ideally, use an App Proxy to avoid CORS and dynamic URL issues.
    // For now, we assume the app URL is known or handled via relative path if proxy used.
    // Since we don't have a proxy setup in toml yet, we have to use the absolute URL.
    // In development, this is the ngrok URL. In production, the real URL.
    // To make this dynamic, we often inject it or use an App Proxy (/apps/countdown/api/timers).

    // Let's assume we use an App Proxy for robust production setup, 
    // but for this MVP/Test I will try to fetch from the app URL directly.
    // Since I don't know the dynamic ngrok URL here in the JS file easily without injection,
    // I will TRY to use a known endpoint or we need to instruct user to set it.
    // BETTER APPROACH: Use App Proxy.

    // I will add App Proxy config to toml.
    const API_URL = `/apps/countdown_timer/api/timers?shop=${shop}&productId=${productId}&collectionIds=${collectionIds}`;

    async function fetchTimers() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) return;
            const timers = await response.json();
            if (timers && timers.length > 0) {
                renderTimer(timers[0]);
            }
        } catch (e) {
            console.error("Failed to fetch timers", e);
        }
    }

    function renderTimer(timer) {
        const config = timer.designConfig || {};
        const styles = `
      background-color: ${config.backgroundColor || '#000'};
      color: ${config.textColor || '#fff'};
      font-size: ${config.fontSize || '16px'};
      padding: 10px;
      text-align: center;
      margin: 10px 0;
      border-radius: 4px;
    `;

        container.style.cssText = styles;

        // Logic for countdown
        const update = () => {
            let targetTime;
            const now = new Date().getTime();

            if (timer.type === 'FIXED') {
                targetTime = new Date(timer.endDate).getTime();
            } else {
                // Evergreen logic: check localStorage
                const key = `countdown-evergreen-${timer._id}`;
                let stored = localStorage.getItem(key);
                if (!stored) {
                    stored = new Date(now + timer.durationMinutes * 60000).getTime();
                    localStorage.setItem(key, stored);
                }
                targetTime = parseInt(stored);
            }

            const distance = targetTime - now;

            if (distance < 0) {
                container.innerHTML = "EXPIRED";
                if (timer.type === 'EVERGREEN') {
                    localStorage.removeItem(`countdown-evergreen-${timer._id}`);
                }
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            container.innerHTML = `
            <div style="font-weight:bold; margin-bottom:5px">${timer.title}</div>
            <div style="font-family:monospace; font-size: 1.2em">
                ${days}d ${hours}h ${minutes}m ${seconds}s
            </div>
        `;
        };

        update();
        setInterval(update, 1000);
    }

    fetchTimers();
})();
