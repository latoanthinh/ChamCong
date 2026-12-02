export function cleanupMobileNavScrollTracking(state = window.mobileBottomNavState) {
    if (!state) return;
    if (state.mobileNavScrollHandler) {
        window.removeEventListener('scroll', state.mobileNavScrollHandler);
        state.mobileNavScrollHandler = null;
    }
    if (state.mobileNavResizeHandler) {
        window.removeEventListener('resize', state.mobileNavResizeHandler);
        state.mobileNavResizeHandler = null;
    }
    window.clearTimeout(state.mobileNavScrollTimer);
    state.mobileNavScrollTimer = 0;
    state.mobileNavScrollLocked = false;
}

export function configureMobileBottomNav(isAdmin) {
    const nav = document.getElementById('mobileBottomNav');
    if (!nav) return;

    const links = [...nav.querySelectorAll('[data-nav-target]')];
    const state = window.mobileBottomNavState = window.mobileBottomNavState || {
        mobileNavScrollHandler: null,
        mobileNavResizeHandler: null,
        mobileNavScrollTimer: 0,
        mobileNavScrollLocked: false,
        mobileNavX: 0,
        mobileNavVelocity: 0,
        mobileNavTarget: 0,
        mobileNavAnimationFrame: 0
    };
    const role = isAdmin ? 'admin' : 'employee';
    const visibleLinks = links.filter(link => {
        const visible = link.dataset.role === role;
        link.classList.toggle('hidden', !visible);
        link.parentElement.classList.toggle('hidden', !visible);
        return visible;
    });

    cleanupMobileNavScrollTracking(state);
    nav.classList.remove('hidden');

    const setActive = activeLink => {
        links.forEach(link => {
            if (link === activeLink && !link.classList.contains('hidden')) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
        animateNavIndicator(nav, links, state);
    };

    const updateFromScroll = () => {
        if (!visibleLinks.length) return;
        const isAtPageEnd = window.scrollY > 2
            && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        let activeLink = isAtPageEnd ? visibleLinks[visibleLinks.length - 1] : visibleLinks[0];
        if (!isAtPageEnd) {
            const activationLine = window.innerHeight * 0.3;
            visibleLinks.forEach(link => {
                const target = document.getElementById(link.dataset.navTarget);
                if (target && target.getBoundingClientRect().top <= activationLine) activeLink = link;
            });
        }
        setActive(activeLink);
    };

    const scheduleUpdate = (delay = 90) => {
        window.clearTimeout(state.mobileNavScrollTimer);
        state.mobileNavScrollTimer = window.setTimeout(() => {
            state.mobileNavScrollTimer = 0;
            state.mobileNavScrollLocked = false;
            updateFromScroll();
        }, delay);
    };

    links.forEach(link => {
        link.onclick = event => {
            event.preventDefault();
            const target = document.getElementById(link.dataset.navTarget);
            if (!target) return;
            state.mobileNavScrollLocked = true;
            setActive(link);
            target.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
                block: 'start'
            });
            scheduleUpdate(180);
        };
        link.onkeydown = event => {
            const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
            if (!direction) return;
            const index = visibleLinks.indexOf(link);
            if (index < 0) return;
            event.preventDefault();
            const nextLink = visibleLinks[(index + direction + visibleLinks.length) % visibleLinks.length];
            nextLink.focus();
            nextLink.click();
        };
    });

    state.mobileNavScrollHandler = () => scheduleUpdate(state.mobileNavScrollLocked ? 180 : 90);
    state.mobileNavResizeHandler = () => scheduleUpdate();
    window.addEventListener('scroll', state.mobileNavScrollHandler, { passive: true });
    window.addEventListener('resize', state.mobileNavResizeHandler);
    setActive(visibleLinks[0]);
    updateFromScroll();

    return state;
}

function animateNavIndicator(nav, links, state) {
    const activeLink = links.find(link => link.getAttribute('aria-current') === 'page');
    if (!activeLink) return;
    state.mobileNavTarget = activeLink.parentElement.offsetLeft + activeLink.offsetWidth / 2;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (state.mobileNavAnimationFrame) cancelAnimationFrame(state.mobileNavAnimationFrame);
        state.mobileNavX = state.mobileNavTarget;
        state.mobileNavVelocity = 0;
        state.mobileNavAnimationFrame = 0;
        nav.style.setProperty('--x', `${state.mobileNavX}px`);
        return;
    }
    const step = () => {
        const acceleration = (state.mobileNavTarget - state.mobileNavX) * 0.16 - state.mobileNavVelocity * 0.42;
        state.mobileNavVelocity += acceleration;
        state.mobileNavX += state.mobileNavVelocity;
        nav.style.setProperty('--x', `${state.mobileNavX.toFixed(2)}px`);
        if (Math.abs(state.mobileNavTarget - state.mobileNavX) > 0.3 || Math.abs(state.mobileNavVelocity) > 0.3) {
            state.mobileNavAnimationFrame = requestAnimationFrame(step);
        } else {
            state.mobileNavX = state.mobileNavTarget;
            state.mobileNavVelocity = 0;
            nav.style.setProperty('--x', `${state.mobileNavX}px`);
            state.mobileNavAnimationFrame = 0;
        }
    };
    if (!state.mobileNavAnimationFrame) state.mobileNavAnimationFrame = requestAnimationFrame(step);
}
