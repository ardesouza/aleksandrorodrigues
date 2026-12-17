// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');

function setMenuOpen(isOpen) {
    if (!nav) return;

    nav.classList.toggle('active', isOpen);
    if (menuToggle?.hasAttribute('aria-expanded')) {
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute(
            'aria-label',
            isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
        );
    }
}

if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
        setMenuOpen(!nav.classList.contains('active'));
    });

    nav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
        if (nav.classList.contains('active') && !nav.contains(event.target)) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && nav.classList.contains('active')) {
            setMenuOpen(false);
            if (menuToggle.hasAttribute('aria-expanded')) menuToggle.focus();
        }
    });
}

// Theme toggle; dark is the default, and an explicit choice persists locally.
const themeToggle = document.querySelector('.theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const themeLabel = themeToggle?.querySelector('.theme-label');

function setTheme(theme, persist = false) {
    const selectedTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = selectedTheme;

    if (themeToggle) {
        const useLight = selectedTheme === 'light';
        themeToggle.setAttribute(
            'aria-label',
            useLight ? 'Alternar para o tema escuro' : 'Alternar para o tema claro'
        );
        if (themeLabel) themeLabel.textContent = useLight ? 'Tema escuro' : 'Tema claro';
    }

    if (themeMeta) {
        themeMeta.content = selectedTheme === 'light' ? '#F5F6F8' : '#101216';
    }
    if (colorSchemeMeta) colorSchemeMeta.content = selectedTheme;

    if (persist) {
        try {
            localStorage.setItem('portfolio-theme', selectedTheme);
        } catch {
            // The theme still changes for this page view if storage is unavailable.
        }
    }
}

if (themeToggle) {
    setTheme(document.documentElement.dataset.theme || 'dark');
    themeToggle.addEventListener('click', () => {
        const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        setTheme(nextTheme, true);
    });

    window.addEventListener('storage', (event) => {
        if (event.key === 'portfolio-theme' || event.key === null) {
            setTheme(event.newValue === 'light' ? 'light' : 'dark');
        }
    });
}

// Reveal content as it enters view. Without JS, IO, or motion permission,
// content stays visible in its normal layout.
if ('IntersectionObserver' in window) {
    const sections = document.querySelectorAll('section');
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    sectionObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15 }
    );

    sections.forEach((section) => sectionObserver.observe(section));

    const reducedMotion = window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    if (!reducedMotion) {
        const revealTargets = document.querySelectorAll(
            '.hero-copy > *, .portrait-stack, .coordinate, .head, .about-copy > p, ' +
            '.systems > .system, .skill-grid > article, .project-grid > .project, ' +
            '.edu-intro, .edu-cols, .edu-item, .contact-copy > *'
        );
        const staggerGroups = [
            '.systems > .system',
            '.skill-grid > article',
            '.project-grid > .project',
            '.edu-item'
        ];

        revealTargets.forEach((target) => {
            target.classList.add('motion-in');
        });

        staggerGroups.forEach((selector) => {
            document.querySelectorAll(selector).forEach((target, index) => {
                target.style.setProperty('--reveal-delay', `${Math.min(index * 70, 350)}ms`);
            });
        });

        document.body.classList.add('motion-ready');
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('motion-visible');
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
        );

        revealTargets.forEach((target) => revealObserver.observe(target));
    }
}

// Scroll progress uses the document's actual scrollable range and updates
// at most once per animation frame.
const progressFill = document.querySelector('.scroll-progress > span');
if (progressFill) {
    let progressFrame = 0;
    const updateProgress = () => {
        progressFrame = 0;
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0 ? Math.min(window.scrollY / scrollableHeight, 1) : 0;
        progressFill.style.transform = `scaleX(${progress})`;
    };
    const scheduleProgress = () => {
        if (progressFrame) return;
        if (typeof window.requestAnimationFrame === 'function') {
            progressFrame = window.requestAnimationFrame(updateProgress);
        } else {
            updateProgress();
        }
    };

    window.addEventListener('scroll', scheduleProgress, { passive: true });
    window.addEventListener('resize', scheduleProgress, { passive: true });
    updateProgress();
}

// Current year in the footer
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

// Back to top
const backToTop = document.getElementById('backToTop');
if (backToTop) {
    const portfolioFooter = document.querySelector('.portfolio-page footer');
    let footerIsVisible = Boolean(
        portfolioFooter &&
        portfolioFooter.getBoundingClientRect().top < window.innerHeight &&
        portfolioFooter.getBoundingClientRect().bottom > 0
    );

    const updateBackToTop = () => {
        if (portfolioFooter && !('IntersectionObserver' in window)) {
            const footerBounds = portfolioFooter.getBoundingClientRect();
            footerIsVisible = footerBounds.top < window.innerHeight && footerBounds.bottom > 0;
        }

        backToTop.classList.toggle('show', window.scrollY > 2000 && !footerIsVisible);
    };

    window.addEventListener('scroll', updateBackToTop, { passive: true });

    if (portfolioFooter && 'IntersectionObserver' in window) {
        const footerObserver = new IntersectionObserver((entries) => {
            footerIsVisible = entries.some((entry) => entry.isIntersecting);
            updateBackToTop();
        }, { threshold: 0 });

        footerObserver.observe(portfolioFooter);
    }

    updateBackToTop();

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}
