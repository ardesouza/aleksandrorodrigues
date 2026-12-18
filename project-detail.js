// Enhancements specific to project pages.
(() => {
    document.body.classList.add('project-menu-ready');
    const footer = document.querySelector('.project-page footer');
    const backToTop = document.getElementById('backToTop');
    if (footer && backToTop) {
        const updateFooter = () => {
            const bounds = footer.getBoundingClientRect();
            document.body.classList.toggle('footer-in-view', bounds.top < window.innerHeight && bounds.bottom > 0);
        };
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(updateFooter).observe(footer);
        } else {
            window.addEventListener('scroll', updateFooter, { passive: true });
            window.addEventListener('resize', updateFooter);
        }
        updateFooter();

        backToTop.addEventListener('click', (event) => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                event.stopImmediatePropagation();
                window.scrollTo({ top: 0, behavior: 'instant' });
            }
        }, true);
    }
})();
